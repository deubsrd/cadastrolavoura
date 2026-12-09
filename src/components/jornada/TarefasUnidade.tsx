import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarPlus, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { carregarEquipe, corDe, dataHora, type Pessoa } from "@/lib/agenda";

type Tarefa = { id: string; titulo: string; vence_em: string; dia_inteiro: boolean; attendant_id: string | null; concluida_em: string | null };

const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Tarefas da unidade, com data e responsável. Aparecem na agenda do CRM e do sistema. */
export function TarefasUnidade({ unidadeId, onMudou }: { unidadeId: string; onMudou?: () => void }) {
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [titulo, setTitulo] = useState("");
  const [dia, setDia] = useState(hoje());
  const [hora, setHora] = useState("09:00");
  const [quem, setQuem] = useState<string>("");
  const [salvando, setSalvando] = useState(false);

  const carregar = async () => {
    const { data, error } = await supabase
      .from("unidade_tarefas" as never)
      .select("id, titulo, vence_em, dia_inteiro, attendant_id, concluida_em")
      .eq("unidade_id", unidadeId)
      .order("concluida_em", { ascending: true, nullsFirst: true })
      .order("vence_em");
    if (error) toast.error(error.message);
    setTarefas((data as Tarefa[] | null) ?? []);
  };

  useEffect(() => {
    carregar();
    carregarEquipe().then(({ pessoas, eu }) => {
      setPessoas(pessoas);
      if (eu) setQuem(eu);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unidadeId]);

  const criar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim()) return;
    setSalvando(true);
    const { error } = await supabase.from("unidade_tarefas" as never).insert({
      unidade_id: unidadeId,
      titulo: titulo.trim(),
      vence_em: dataHora(dia, hora).toISOString(),
      attendant_id: quem || null,
    } as never);
    setSalvando(false);
    if (error) return toast.error(error.message);
    setTitulo("");
    toast.success("Tarefa criada. Já aparece na agenda do CRM.");
    carregar();
    onMudou?.();
  };

  const alternar = async (t: Tarefa) => {
    const { error } = await supabase
      .from("unidade_tarefas" as never)
      .update({ concluida_em: t.concluida_em ? null : new Date().toISOString(), updated_at: new Date().toISOString() } as never)
      .eq("id", t.id);
    if (error) return toast.error(error.message);
    carregar();
    onMudou?.();
  };

  const apagar = async (t: Tarefa) => {
    if (!confirm(`Apagar a tarefa "${t.titulo}"?`)) return;
    const { error } = await supabase.from("unidade_tarefas" as never).delete().eq("id", t.id);
    if (error) return toast.error(error.message);
    carregar();
    onMudou?.();
  };

  const agora = Date.now();

  return (
    <div className="space-y-3">
      <form onSubmit={criar} className="space-y-2 rounded-xl border bg-card p-3">
        <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Nova tarefa: ligar para o franqueado, visitar o ponto..." />
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={dia} onChange={(e) => setDia(e.target.value)} className="w-40" />
          <Input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="w-28" />
          <Select value={quem || "ninguem"} onValueChange={(v) => setQuem(v === "ninguem" ? "" : v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Responsável" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ninguem">Sem responsável</SelectItem>
              {pessoas.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button type="submit" size="sm" disabled={salvando || !titulo.trim()} className="ml-auto">
            {salvando ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <CalendarPlus className="mr-1.5 h-3.5 w-3.5" />} Agendar
          </Button>
        </div>
      </form>

      {tarefas.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Nenhuma tarefa para esta unidade.</p>
      ) : (
        <ul className="space-y-1.5">
          {tarefas.map((t) => {
            const atrasada = !t.concluida_em && new Date(t.vence_em).getTime() < agora;
            const dono = pessoas.find((p) => p.id === t.attendant_id);
            return (
              <li key={t.id} className="group flex items-start gap-2.5 rounded-lg p-1.5 hover:bg-muted/60">
                <Checkbox checked={!!t.concluida_em} onCheckedChange={() => alternar(t)} className="mt-0.5" />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-sm", t.concluida_em && "text-muted-foreground line-through")}>{t.titulo}</span>
                  <span className={cn("flex items-center gap-1.5 text-[11px]", atrasada ? "font-bold text-destructive" : "text-muted-foreground")}>
                    {new Date(t.vence_em).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                    {atrasada && " · atrasada"}
                    <i className="ml-1 inline-block h-2 w-2 rounded-full" style={{ background: corDe(pessoas, t.attendant_id) }} />
                    {dono?.name ?? "Sem responsável"}
                  </span>
                </span>
                <button type="button" onClick={() => apagar(t)} className="opacity-0 transition-opacity group-hover:opacity-100" aria-label="Apagar tarefa">
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
