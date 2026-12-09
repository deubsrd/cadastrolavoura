import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, CalendarDays, ExternalLink, Map, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { carregarAgenda, carregarEquipe, corDe, horaCurta, linkLeadCrm, type ItemAgenda, type Pessoa } from "@/lib/agenda";

const DIA = 86_400_000;
const inicioDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

type Grupo = { chave: string; titulo: string; itens: ItemAgenda[]; alerta?: boolean };

/** Agenda única: o que você tem do CRM e o que tem da jornada, por dia. */
export function AgendaUnificada({ onAbrirUnidade }: { onAbrirUnidade: (unidadeId: string) => void }) {
  const [itens, setItens] = useState<ItemAgenda[]>([]);
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [quem, setQuem] = useState<string>("todos");
  const [fonte, setFonte] = useState<"todas" | "crm" | "jornada">("todas");
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(async () => {
    setCarregando(true);
    try {
      const hoje = inicioDia(new Date());
      const [lista, eq] = await Promise.all([carregarAgenda(new Date(hoje.getTime() - 60 * DIA), new Date(hoje.getTime() + 45 * DIA)), carregarEquipe()]);
      setItens(lista);
      setPessoas(eq.pessoas);
      setQuem((q) => (q === "todos" && eq.eu ? eq.eu : q));
    } catch (e) {
      toast.error(`Não foi possível carregar a agenda: ${(e as Error).message}`);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const grupos = useMemo<Grupo[]>(() => {
    const hoje = inicioDia(new Date()).getTime();
    const filtrados = itens.filter(
      (i) =>
        (fonte === "todas" || i.fonte === fonte) &&
        (quem === "todos" || i.attendant_id === quem || (quem !== "todos" && i.tipo === "missao")),
    );
    const g: Grupo[] = [
      { chave: "atrasadas", titulo: "Atrasadas", itens: [], alerta: true },
      { chave: "hoje", titulo: "Hoje", itens: [] },
      { chave: "amanha", titulo: "Amanhã", itens: [] },
      { chave: "semana", titulo: "Próximos 7 dias", itens: [] },
      { chave: "depois", titulo: "Mais adiante", itens: [] },
    ];
    for (const i of filtrados) {
      const t = new Date(i.inicio).getTime();
      if (t < hoje) {
        if (!i.feito && i.tipo !== "evento") g[0].itens.push(i);
      } else if (t < hoje + DIA) g[1].itens.push(i);
      else if (t < hoje + 2 * DIA) g[2].itens.push(i);
      else if (t < hoje + 8 * DIA) g[3].itens.push(i);
      else g[4].itens.push(i);
    }
    return g.filter((x) => x.itens.length > 0);
  }, [itens, fonte, quem]);

  const contagem = useMemo(() => {
    const abertos = itens.filter((i) => !i.feito && (quem === "todos" || i.attendant_id === quem || i.tipo === "missao"));
    return { crm: abertos.filter((i) => i.fonte === "crm").length, jornada: abertos.filter((i) => i.fonte === "jornada").length };
  }, [itens, quem]);

  const concluirTarefa = async (i: ItemAgenda) => {
    const { error } = await supabase
      .from("unidade_tarefas" as never)
      .update({ concluida_em: i.feito ? null : new Date().toISOString() } as never)
      .eq("id", i.id);
    if (error) return toast.error(error.message);
    setItens((prev) => prev.map((x) => (x.id === i.id && x.fonte === "jornada" ? { ...x, feito: !x.feito } : x)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={quem} onValueChange={setQuem}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Toda a equipe</SelectItem>
            {pessoas.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex rounded-full border p-0.5">
          {(
            [
              ["todas", "Tudo", null],
              ["crm", "CRM", contagem.crm],
              ["jornada", "Jornada", contagem.jornada],
            ] as const
          ).map(([v, rotulo, n]) => (
            <button
              key={v}
              type="button"
              onClick={() => setFonte(v)}
              className={cn("rounded-full px-3 py-1 text-xs font-extrabold transition-colors", fonte === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {rotulo}
              {n != null && <span className="ml-1 opacity-70">{n}</span>}
            </button>
          ))}
        </div>
        <Button variant="ghost" size="sm" onClick={carregar} className="ml-auto">
          <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", carregando && "animate-spin")} /> Atualizar
        </Button>
      </div>

      {carregando && itens.length === 0 ? (
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
      ) : grupos.length === 0 ? (
        <p className="flex items-center gap-2 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" /> Nada na agenda por aqui.
        </p>
      ) : (
        grupos.map((g) => (
          <div key={g.chave} className="lv-rise">
            <p className={cn("mb-2 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest", g.alerta ? "text-destructive" : "text-muted-foreground")}>
              {g.titulo} <Badge variant={g.alerta ? "destructive" : "secondary"}>{g.itens.length}</Badge>
            </p>
            <ul className="divide-y rounded-2xl border bg-card">
              {g.itens.map((i) => {
                const dono = pessoas.find((p) => p.id === i.attendant_id);
                const jornada = i.fonte === "jornada";
                return (
                  <li key={i.fonte + i.id} className="flex items-start gap-3 p-3">
                    {i.tipo === "tarefa" ? (
                      <Checkbox checked={i.feito} onCheckedChange={() => concluirTarefa(i)} className="mt-1" aria-label="Concluir tarefa" />
                    ) : (
                      <span className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: i.tipo === "missao" ? "var(--lv-lj)" : corDe(pessoas, i.attendant_id) }} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm font-bold", i.feito && "text-muted-foreground line-through")}>{i.titulo}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(i.inicio).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })}
                        {!i.dia_inteiro && ` · ${horaCurta(i.inicio)}`}
                        {" · "}
                        {i.tipo === "missao" ? "Franqueadora" : dono?.name ?? "Sem responsável"}
                        {i.tipo_nome ? ` · ${i.tipo_nome}` : ""}
                        {i.tipo === "missao" && i.descricao ? ` · ${i.descricao.replace("Missão da franqueadora · ", "")}` : ""}
                      </p>
                    </div>
                    {jornada && i.unidade_id ? (
                      <button
                        type="button"
                        onClick={() => onAbrirUnidade(i.unidade_id!)}
                        className="lv-resp lv-resp-fdo flex shrink-0 items-center gap-1"
                        title="Abrir a unidade"
                      >
                        <Map className="h-3 w-3" /> {i.unidade_codigo}
                      </button>
                    ) : i.lead_id ? (
                      <a href={linkLeadCrm(i.lead_id)} target="_blank" rel="noreferrer" className="lv-resp lv-resp-fra flex shrink-0 items-center gap-1" title="Abrir no CRM">
                        <Briefcase className="h-3 w-3" /> {i.lead_nome ?? "CRM"} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="lv-resp lv-resp-fra flex shrink-0 items-center gap-1">
                        <Briefcase className="h-3 w-3" /> {i.tipo === "evento" ? "Evento" : "CRM"}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}
