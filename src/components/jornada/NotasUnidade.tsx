import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, StickyNote, Trash2 } from "lucide-react";

type Nota = { id: string; corpo: string; autor_id: string | null; autor_nome: string | null; created_at: string };

/** Anotações internas da unidade (como as notas do lead no CRM). */
export function NotasUnidade({ unidadeId, onMudou }: { unidadeId: string; onMudou?: () => void }) {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [eu, setEu] = useState<string | null>(null);

  const carregar = async () => {
    const { data, error } = await supabase
      .from("unidade_notas" as never)
      .select("id, corpo, autor_id, autor_nome, created_at")
      .eq("unidade_id", unidadeId)
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setNotas((data as Nota[] | null) ?? []);
    setCarregando(false);
  };

  useEffect(() => {
    carregar();
    supabase.auth.getUser().then(({ data }) => setEu(data.user?.id ?? null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unidadeId]);

  const salvar = async () => {
    const corpo = texto.trim();
    if (!corpo) return;
    setSalvando(true);
    const { error } = await supabase.from("unidade_notas" as never).insert({ unidade_id: unidadeId, corpo } as never);
    setSalvando(false);
    if (error) return toast.error(error.message);
    setTexto("");
    carregar();
    onMudou?.();
  };

  const apagar = async (n: Nota) => {
    if (!confirm("Apagar esta anotação?")) return;
    const { error } = await supabase.from("unidade_notas" as never).delete().eq("id", n.id);
    if (error) return toast.error(error.message);
    carregar();
    onMudou?.();
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <Textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) salvar();
          }}
          rows={3}
          placeholder="O que o franqueado quer fazer, combinados, pendências..."
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-muted-foreground">Ctrl + Enter salva. Só a equipe da franqueadora vê.</span>
          <Button size="sm" onClick={salvar} disabled={salvando || !texto.trim()}>
            {salvando && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />} Salvar anotação
          </Button>
        </div>
      </div>

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : notas.length === 0 ? (
        <p className="flex items-center gap-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          <StickyNote className="h-4 w-4" /> Nenhuma anotação ainda.
        </p>
      ) : (
        <ul className="space-y-2">
          {notas.map((n) => (
            <li key={n.id} className="group rounded-xl border bg-card p-3">
              <p className="whitespace-pre-wrap text-sm">{n.corpo}</p>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {n.autor_nome ?? "Equipe"} ·{" "}
                  {new Date(n.created_at).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
                {n.autor_id === eu && (
                  <button type="button" onClick={() => apagar(n)} className="opacity-0 transition-opacity group-hover:opacity-100" aria-label="Apagar anotação">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
