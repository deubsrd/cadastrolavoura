import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  GripVertical,
  Link2,
  ListTodo,
  StickyNote,
  Plus,
  Presentation,
  Search,
  Sprout,
  Trash2,
  Truck,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calcularPrevisao,
  carregarEtapasEMissoes,
  diasEntre,
  ETAPA_FORA,
  formatarData,
  missoesDaEtapa,
  nomeUnidade,
  ORIGEM_LABEL,
  parseData,
  UNIDADE_COLS,
  type Etapa,
  type Missao,
  type ProgressoMissao,
  type UnidadeJornada,
} from "@/lib/jornada";
import { DeliveryToggle } from "@/components/unidade/DeliveryToggle";
import { NotasUnidade } from "@/components/jornada/NotasUnidade";
import { TarefasUnidade } from "@/components/jornada/TarefasUnidade";
import { AgendaUnificada } from "@/components/jornada/AgendaUnificada";
import { gerarApresentacaoHTML, type ApresentacaoData } from "@/lib/gerar-apresentacao-quinzenal";

export const Route = createFileRoute("/admin/jornada")({
  // ?unidade=<id> abre o painel da unidade (usado pela Agenda)
  validateSearch: (s: Record<string, unknown>): { unidade?: string } => (typeof s.unidade === "string" ? { unidade: s.unidade } : {}),
  head: () => ({ meta: [{ title: "Jornada do franqueado — Lavoura" }] }),
  component: AdminJornada,
});

type Movimento = { id: string; unidade_id: string; de_etapa: number | null; para_etapa: number; origem: string; com_pendencia: boolean; em: string };

function AdminJornada() {
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [unidades, setUnidades] = useState<UnidadeJornada[]>([]);
  const [progresso, setProgresso] = useState<ProgressoMissao[]>([]);
  const [donos, setDonos] = useState<Record<string, string>>({});
  const [contadores, setContadores] = useState<Record<string, { tarefas: number; atrasadas: number; notas: number }>>({});
  const [loading, setLoading] = useState(true);
  const { unidade: unidadeDoLink } = Route.useSearch();
  const [aberta, setAberta] = useState<string | null>(unidadeDoLink ?? null);
  const [busca, setBusca] = useState("");
  const [soAtrasadas, setSoAtrasadas] = useState(false);
  const [arrastando, setArrastando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);

  const carregar = useCallback(async () => {
    try {
      const [{ etapas, missoes }, un, pr, so] = await Promise.all([
        carregarEtapasEMissoes(),
        supabase.from("unidades").select(UNIDADE_COLS).eq("ativo", true).order("numero"),
        supabase.from("jornada_progresso").select("unidade_id, subitem_id, concluido, concluido_em, origem"),
        supabase.from("socios").select("unidade_id, nome_completo, tipo"),
      ]);
      carregarContadores();
      if (un.error) throw un.error;
      if (pr.error) throw pr.error;
      setEtapas(etapas);
      setMissoes(missoes);
      setUnidades((un.data ?? []) as unknown as UnidadeJornada[]);
      setProgresso((pr.data ?? []) as unknown as ProgressoMissao[]);
      const d: Record<string, string> = {};
      for (const s of (so.data ?? []) as { unidade_id: string | null; nome_completo: string; tipo: string }[]) {
        if (!s.unidade_id) continue;
        if (!d[s.unidade_id] || s.tipo === "administrador") d[s.unidade_id] = s.nome_completo.split(" ").slice(0, 2).join(" ");
      }
      setDonos(d);
    } catch (e) {
      toast.error(`Não foi possível carregar a jornada: ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const carregarContadores = useCallback(async () => {
    const [t, n] = await Promise.all([
      supabase.from("unidade_tarefas" as never).select("unidade_id, vence_em").is("concluida_em", null),
      supabase.from("unidade_notas" as never).select("unidade_id"),
    ]);
    const c: Record<string, { tarefas: number; atrasadas: number; notas: number }> = {};
    const item = (id: string) => (c[id] ??= { tarefas: 0, atrasadas: 0, notas: 0 });
    const agora = Date.now();
    for (const x of (t.data as { unidade_id: string; vence_em: string }[] | null) ?? []) {
      item(x.unidade_id).tarefas++;
      if (new Date(x.vence_em).getTime() < agora) item(x.unidade_id).atrasadas++;
    }
    for (const x of (n.data as { unidade_id: string }[] | null) ?? []) item(x.unidade_id).notas++;
    setContadores(c);
  }, []);

  const recarregarUnidade = async (id: string) => {
    const [{ data: u }, { data: p }] = await Promise.all([
      supabase.from("unidades").select(UNIDADE_COLS).eq("id", id).maybeSingle(),
      supabase.from("jornada_progresso").select("unidade_id, subitem_id, concluido, concluido_em, origem").eq("unidade_id", id),
    ]);
    if (u) setUnidades((prev) => prev.map((x) => (x.id === id ? (u as unknown as UnidadeJornada) : x)));
    if (p) setProgresso((prev) => [...prev.filter((x) => x.unidade_id !== id), ...((p as unknown as ProgressoMissao[]) ?? [])]);
  };

  const feito = useCallback(
    (unidadeId: string, missaoId: string) => progresso.some((p) => p.unidade_id === unidadeId && p.subitem_id === missaoId && p.concluido),
    [progresso],
  );

  const colunas = useMemo(() => etapas.filter((e) => e.numero >= 1 && e.numero <= 7), [etapas]);

  const visiveis = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return unidades
      .filter((u) => u.etapa_atual < ETAPA_FORA)
      .filter((u) => !q || [u.codigo, u.nome, u.cidade, u.numero, donos[u.id]].some((v) => v?.toLowerCase().includes(q)))
      .filter((u) => !soAtrasadas || calcularPrevisao(u, etapas).etapaAtrasada);
  }, [unidades, busca, soAtrasadas, etapas, donos]);

  const resumo = useMemo(() => {
    const emJornada = unidades.filter((u) => u.etapa_atual < ETAPA_FORA);
    const prev = emJornada.map((u) => ({ u, p: calcularPrevisao(u, etapas) }));
    const atrasadas = prev.filter((x) => x.p.etapaAtrasada).length;
    const proximas = prev
      .filter((x) => !x.p.inaugurada && x.p.data)
      .sort((a, b) => a.p.data!.getTime() - b.p.data!.getTime());
    const em90 = proximas.filter((x) => (x.p.faltamDias ?? 999) <= 90).length;
    return { total: emJornada.length, atrasadas, proxima: proximas[0], em90, operando: unidades.length - emJornada.length };
  }, [unidades, etapas]);

  const mover = async (unidadeId: string, para: number) => {
    const u = unidades.find((x) => x.id === unidadeId);
    if (!u || u.etapa_atual === para) return;
    const { error } = await supabase.rpc("jornada_mover", { _unidade: unidadeId, _para: para });
    if (error) return toast.error(error.message);
    const nome = para >= ETAPA_FORA ? "em operação" : etapas.find((e) => e.numero === para)?.nome;
    toast.success(`${nomeUnidade(u)} → ${nome}`);
    recarregarUnidade(unidadeId);
  };

  const onDrop = (e: DragEvent, numero: number) => {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    setSobre(null);
    setArrastando(null);
    if (id) mover(id, numero);
  };

  const unidadeAberta = unidades.find((u) => u.id === aberta) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 lv-rise">
        <div>
          <p className="lv-kicker">Área da franqueadora</p>
          <h1 className="lv-title text-3xl md:text-4xl">
            <span className="lv-tarja">Jornada</span> <span className="lv-imp">do franqueado</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cada card é uma unidade. Ela avança sozinha quando conclui as missões obrigatórias da etapa — ou arraste para mover.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi rotulo="Em implantação" valor={resumo.total} icone={<Sprout className="h-4 w-4" />} />
        <Kpi rotulo="Com etapa atrasada" valor={resumo.atrasadas} icone={<AlertTriangle className="h-4 w-4" />} alerta={resumo.atrasadas > 0} />
        <Kpi rotulo="Inauguram em 90 dias" valor={resumo.em90} icone={<CalendarClock className="h-4 w-4" />} />
        <Kpi
          rotulo="Próxima inauguração"
          valor={resumo.proxima ? formatarData(resumo.proxima.p.data, { day: "2-digit", month: "short" }) : "—"}
          sub={resumo.proxima ? nomeUnidade(resumo.proxima.u) : undefined}
          icone={<Sprout className="h-4 w-4" />}
        />
      </div>

      <Tabs defaultValue="quadro">
        <TabsList>
          <TabsTrigger value="quadro">Quadro</TabsTrigger>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
          <TabsTrigger value="missoes">Etapas e missões</TabsTrigger>
        </TabsList>

        <TabsContent value="quadro" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar unidade, cidade ou franqueado" className="pl-9" />
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Switch checked={soAtrasadas} onCheckedChange={setSoAtrasadas} /> Só atrasadas
            </label>
            <span className="ml-auto text-xs text-muted-foreground">{resumo.operando} unidades em operação fora do quadro</span>
          </div>

          {loading ? (
            <div className="flex gap-3 overflow-hidden">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-80 w-72 shrink-0 animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
          ) : (
            <div className="-mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
              <div className="flex gap-3" style={{ minWidth: colunas.length * 284 }}>
                {colunas.map((etapa) => {
                  const lista = visiveis.filter((u) => u.etapa_atual === etapa.numero);
                  return (
                    <div
                      key={etapa.id}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setSobre(etapa.numero);
                      }}
                      onDragLeave={() => setSobre((s) => (s === etapa.numero ? null : s))}
                      onDrop={(e) => onDrop(e, etapa.numero)}
                      className={cn(
                        "lv-col flex w-[272px] shrink-0 flex-col rounded-2xl p-2 transition-colors",
                        sobre === etapa.numero && arrastando && "lv-col-sobre",
                        etapa.numero === 7 && "lv-col-pos",
                      )}
                    >
                      <div className="px-2 pb-2 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[13px] font-extrabold leading-tight text-foreground">
                            <span className="lv-num">{etapa.numero}</span> {etapa.nome}
                          </p>
                          <Badge variant="secondary" className="shrink-0">{lista.length}</Badge>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {etapa.numero === 7 ? "Pós-inauguração" : etapa.numero === 6 ? "Inauguração"
                            : `${missoesDaEtapa(missoes, etapas, etapa.numero).length} missões`} · {etapa.prazo_dias} dias
                        </p>
                      </div>
                      <div className="flex min-h-24 flex-1 flex-col gap-2">
                        {lista.map((u, i) => (
                          <CardUnidade
                            key={u.id}
                            u={u}
                            dono={donos[u.id]}
                            contador={contadores[u.id]}
                            etapas={etapas}
                            missoes={missoesDaEtapa(missoes, etapas, u.etapa_atual)}
                            feito={feito}
                            ordem={i}
                            onAbrir={() => setAberta(u.id)}
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", u.id);
                              e.dataTransfer.effectAllowed = "move";
                              setArrastando(u.id);
                            }}
                            onDragEnd={() => {
                              setArrastando(null);
                              setSobre(null);
                            }}
                            arrastando={arrastando === u.id}
                          />
                        ))}
                        {lista.length === 0 && (
                          <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-xs text-muted-foreground">
                            Nenhuma unidade aqui
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="agenda">
          <AgendaUnificada onAbrirUnidade={setAberta} />
        </TabsContent>

        <TabsContent value="missoes">
          <ConfigMissoes etapas={etapas} missoes={missoes} onMudou={carregar} />
        </TabsContent>
      </Tabs>

      <Sheet open={!!unidadeAberta} onOpenChange={(o) => !o && setAberta(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {unidadeAberta && (
            <DetalheUnidade
              u={unidadeAberta}
              dono={donos[unidadeAberta.id]}
              etapas={etapas}
              missoes={missoes}
              progresso={progresso.filter((p) => p.unidade_id === unidadeAberta.id)}
              onMover={(para) => mover(unidadeAberta.id, para)}
              onMudou={() => recarregarUnidade(unidadeAberta.id)}
              onMudouAgenda={carregarContadores}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Kpi({ rotulo, valor, sub, icone, alerta }: { rotulo: string; valor: string | number; sub?: string; icone: React.ReactNode; alerta?: boolean }) {
  return (
    <div className={cn("lv-kpi rounded-2xl border p-4", alerta && "lv-kpi-alerta")}>
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
        {icone}
        {rotulo}
      </div>
      <p className="mt-1 text-2xl font-black text-foreground">{valor}</p>
      {sub && <p className="truncate text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function CardUnidade({
  u,
  dono,
  contador,
  etapas,
  missoes,
  feito,
  ordem,
  onAbrir,
  onDragStart,
  onDragEnd,
  arrastando,
}: {
  u: UnidadeJornada;
  dono?: string;
  contador?: { tarefas: number; atrasadas: number; notas: number };
  etapas: Etapa[];
  missoes: Missao[];
  feito: (u: string, m: string) => boolean;
  ordem: number;
  onAbrir: () => void;
  onDragStart: (e: DragEvent) => void;
  onDragEnd: () => void;
  arrastando: boolean;
}) {
  const p = calcularPrevisao(u, etapas);
  const obrig = missoes.filter((m) => m.obrigatoria);
  const ok = obrig.filter((m) => feito(u.id, m.id)).length;
  const pct = obrig.length ? Math.round((ok / obrig.length) * 100) : 0;
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onAbrir}
      style={{ animationDelay: `${ordem * 40}ms` }}
      className={cn(
        "lv-ucard group w-full cursor-pointer rounded-xl border bg-card p-3 text-left",
        p.etapaAtrasada && "lv-ucard-atraso",
        arrastando && "opacity-40",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-foreground">{nomeUnidade(u)}</p>
          <p className="truncate text-xs text-muted-foreground">
            {dono ?? "Sem franqueado"}
            {u.cidade ? ` · ${u.cidade}` : ""}
          </p>
        </div>
        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground" />
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="lv-bar h-full rounded-full" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px]">
        <span className={cn("font-bold", p.etapaAtrasada ? "text-destructive" : "text-muted-foreground")}>
          {ok}/{obrig.length} · {p.diasNaEtapa}/{p.prazoEtapa} dias
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          {!!contador?.tarefas && (
            <span className={cn("flex items-center gap-0.5 font-bold", contador.atrasadas > 0 && "text-destructive")} title={`${contador.tarefas} tarefas abertas`}>
              <ListTodo className="h-3.5 w-3.5" />
              {contador.tarefas}
            </span>
          )}
          {!!contador?.notas && (
            <span className="flex items-center gap-0.5 font-bold" title={`${contador.notas} anotações`}>
              <StickyNote className="h-3.5 w-3.5" />
              {contador.notas}
            </span>
          )}
          {u.delivery_ativo && <Truck className="h-3.5 w-3.5" aria-label="Delivery ligado" />}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border/70 pt-2 text-[11px]">
        <span className="text-muted-foreground">{p.inaugurada ? "Inaugurada" : "Inauguração"}</span>
        <span className="font-extrabold text-foreground">
          {formatarData(p.data, { day: "2-digit", month: "short", year: "2-digit" })}
          {p.atrasoDias > 0 && <span className="ml-1 text-destructive">+{p.atrasoDias}d</span>}
        </span>
      </div>
    </button>
  );
}

function DetalheUnidade({
  u,
  dono,
  etapas,
  missoes,
  progresso,
  onMover,
  onMudou,
  onMudouAgenda,
}: {
  u: UnidadeJornada;
  dono?: string;
  etapas: Etapa[];
  missoes: Missao[];
  progresso: ProgressoMissao[];
  onMover: (para: number) => void;
  onMudou: () => void;
  onMudouAgenda: () => void;
}) {
  const [salvando, setSalvando] = useState<string | null>(null);
  const [movs, setMovs] = useState<Movimento[]>([]);
  const p = calcularPrevisao(u, etapas);

  useEffect(() => {
    supabase
      .from("jornada_movimentos")
      .select("id, unidade_id, de_etapa, para_etapa, origem, com_pendencia, em")
      .eq("unidade_id", u.id)
      .order("em", { ascending: false })
      .limit(8)
      .then(({ data }) => setMovs((data ?? []) as Movimento[]));
  }, [u.id, u.etapa_atual]);

  const prog = (id: string) => progresso.find((x) => x.subitem_id === id);

  const alternar = async (m: Missao) => {
    const atual = prog(m.id)?.concluido ?? false;
    setSalvando(m.id);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("jornada_progresso").upsert(
      {
        unidade_id: u.id,
        subitem_id: m.id,
        concluido: !atual,
        concluido_em: !atual ? new Date().toISOString() : null,
        concluido_por: auth.user?.id ?? null,
        origem: "franqueadora",
      },
      { onConflict: "unidade_id,subitem_id" },
    );
    setSalvando(null);
    if (error) return toast.error(error.message);
    onMudou();
  };

  const nomeEtapa = (n: number | null) => (n == null ? "Início" : n >= ETAPA_FORA ? "Em operação" : etapas.find((e) => e.numero === n)?.nome ?? `Etapa ${n}`);

  const apresentacao = () => {
    const concl = (id: string) => prog(id)?.concluido ?? false;
    const ate7 = etapas.filter((e) => e.numero <= 7);
    const atual = Math.min(u.etapa_atual, 7);
    const subsAtual = missoesDaEtapa(missoes, etapas, atual);
    const quinze = new Date(Date.now() - 15 * 86_400_000);
    const total = missoes.filter((m) => ate7.some((e) => e.id === m.etapa_id));
    const pend = subsAtual.filter((s) => !concl(s.id));
    const data: ApresentacaoData = {
      unidadeNumero: u.numero,
      unidadeNome: nomeUnidade(u),
      dataReuniao: new Date().toLocaleDateString("pt-BR"),
      etapaAtualNumero: atual,
      etapaAtualNome: nomeEtapa(atual),
      proximaEtapaNome: atual < 7 ? nomeEtapa(atual + 1) : null,
      pctGeral: total.length ? Math.round((total.filter((m) => concl(m.id)).length / total.length) * 100) : 0,
      totalConcluidos: total.filter((m) => concl(m.id)).length,
      totalSubitens: total.length,
      etapas: ate7.map((e) => {
        const subs = missoesDaEtapa(missoes, etapas, e.numero);
        const c = subs.filter((s) => concl(s.id)).length;
        return {
          numero: e.numero,
          nome: e.nome,
          pct: subs.length ? Math.round((c / subs.length) * 100) : 0,
          concluidos: c,
          total: subs.length,
          status: e.numero < atual ? "done" : e.numero === atual ? "current" : "next",
        };
      }),
      feito: progresso
        .filter((x) => x.concluido && x.concluido_em && new Date(x.concluido_em) >= quinze)
        .map((x) => missoes.find((m) => m.id === x.subitem_id)?.texto ?? "")
        .filter(Boolean),
      semana: pend.slice(0, 5).map((s) => s.texto),
      proximaSemana: pend.slice(5, 9).map((s) => s.texto),
    };
    const blob = new Blob([gerarApresentacaoHTML(data)], { type: "text/html" });
    window.open(URL.createObjectURL(blob), "_blank");
  };

  return (
    <div className="space-y-5">
      <SheetHeader>
        <p className="lv-kicker">Unidade {u.numero}</p>
        <SheetTitle className="text-2xl font-black">{nomeUnidade(u)}</SheetTitle>
        <SheetDescription>
          {dono ?? "Sem franqueado cadastrado"}
          {u.cidade ? ` · ${u.cidade}${u.uf ? `/${u.uf}` : ""}` : ""}
        </SheetDescription>
      </SheetHeader>

      <div className={cn("lv-prev rounded-2xl p-4", p.atrasoDias > 0 && "lv-prev-atraso")}>
        <p className="text-xs font-bold uppercase tracking-widest opacity-80">{p.inaugurada ? "Inaugurada em" : "Previsão de inauguração"}</p>
        <p className="mt-1 text-3xl font-black">{formatarData(p.data, { day: "2-digit", month: "long", year: "numeric" })}</p>
        <p className="mt-1 text-sm opacity-90">
          {p.inaugurada
            ? p.atrasoDias > 0
              ? `${p.atrasoDias} dias depois do previsto no início`
              : "No prazo previsto"
            : p.atrasoDias > 0
              ? `${p.atrasoDias} dias de atraso em relação ao plano (${formatarData(p.base)}) · faltam ${p.faltamDias} dias`
              : `No prazo · faltam ${p.faltamDias} dias`}
        </p>
        <p className="mt-2 text-xs opacity-80">
          Início da jornada: {formatarData(parseData(u.jornada_inicio))} · {p.diasNaEtapa} de {p.prazoEtapa} dias na etapa atual
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={String(Math.min(u.etapa_atual, ETAPA_FORA))} onValueChange={(v) => onMover(Number(v))}>
          <SelectTrigger className="w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {etapas
              .filter((e) => e.numero <= 7)
              .map((e) => (
                <SelectItem key={e.id} value={String(e.numero)}>
                  {e.numero}. {e.nome}
                </SelectItem>
              ))}
            <SelectItem value={String(ETAPA_FORA)}>Em operação (sai do quadro)</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="sm" onClick={apresentacao}>
          <Presentation className="mr-1.5 h-4 w-4" /> Apresentação quinzenal
        </Button>
        {u.codigo && (
          <Button variant="outline" size="sm" asChild>
            <Link to="/l/$codigo" params={{ codigo: u.codigo }} target="_blank">
              <Link2 className="mr-1.5 h-4 w-4" /> Link da unidade
            </Link>
          </Button>
        )}
      </div>

      <DeliveryToggle unidadeId={u.id} compacto />

      <Tabs defaultValue="missoes">
        <TabsList className="w-full">
          <TabsTrigger value="missoes" className="flex-1">Missões</TabsTrigger>
          <TabsTrigger value="notas" className="flex-1">
            <StickyNote className="mr-1.5 h-3.5 w-3.5" /> Anotações
          </TabsTrigger>
          <TabsTrigger value="tarefas" className="flex-1">
            <ListTodo className="mr-1.5 h-3.5 w-3.5" /> Tarefas
          </TabsTrigger>
        </TabsList>
        <TabsContent value="notas" className="mt-3">
          <NotasUnidade unidadeId={u.id} onMudou={onMudouAgenda} />
        </TabsContent>
        <TabsContent value="tarefas" className="mt-3">
          <TarefasUnidade unidadeId={u.id} onMudou={onMudouAgenda} />
        </TabsContent>
        <TabsContent value="missoes" className="mt-3 space-y-5">
      <div className="space-y-3">
        {etapas
          .filter((e) => e.numero <= 7)
          .map((e) => {
            const subs = missoesDaEtapa(missoes, etapas, e.numero);
            const c = subs.filter((s) => prog(s.id)?.concluido).length;
            const atual = e.numero === u.etapa_atual;
            const passada = e.numero < u.etapa_atual;
            return (
              <details key={e.id} open={atual} className={cn("rounded-xl border p-3", atual && "lv-etapa-atual")}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-extrabold">
                    {passada && c === subs.length ? <CheckCircle2 className="h-4 w-4 text-success" /> : <span className="lv-num">{e.numero}</span>}
                    {e.nome}
                  </span>
                  <Badge variant={atual ? "default" : "outline"}>
                    {c}/{subs.length}
                  </Badge>
                </summary>
                <div className="mt-2 space-y-1">
                  {subs.map((m) => {
                    const pm = prog(m.id);
                    const ok = pm?.concluido ?? false;
                    return (
                      <label key={m.id} className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 hover:bg-muted/60">
                        <Checkbox checked={ok} disabled={salvando === m.id} onCheckedChange={() => alternar(m)} className="mt-0.5" />
                        <span className="min-w-0 flex-1">
                          <span className={cn("text-sm", ok && "text-muted-foreground line-through")}>
                            {m.texto}
                            {!m.obrigatoria && <span className="ml-1 text-xs text-muted-foreground">(opcional)</span>}
                          </span>
                          {ok && pm?.origem && (
                            <span className="block text-[11px] text-muted-foreground">
                              {ORIGEM_LABEL[pm.origem] ?? pm.origem}
                              {pm.concluido_em ? ` · ${formatarData(new Date(pm.concluido_em), { day: "2-digit", month: "short" })}` : ""}
                            </span>
                          )}
                        </span>
                        {m.automatica && <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Concluída pelo sistema" />}
                        <span className={cn("lv-resp shrink-0", m.responsavel === "franqueadora" ? "lv-resp-fra" : "lv-resp-fdo")}>
                          {m.responsavel === "franqueadora" ? "Franqueadora" : "Franqueado"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </details>
            );
          })}
      </div>

      {movs.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Histórico</p>
          <ul className="space-y-1.5 text-xs">
            {movs.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2">
                <span>
                  {nomeEtapa(m.de_etapa)} → <b>{nomeEtapa(m.para_etapa)}</b>
                  {m.com_pendencia && <span className="ml-1 text-warning">com pendência</span>}
                </span>
                <span className="text-muted-foreground">
                  {m.origem === "automatico" ? "automático" : m.origem === "crm" ? "venda no CRM" : "manual"} ·{" "}
                  {diasEntre(new Date(m.em), new Date()) === 0 ? "hoje" : formatarData(new Date(m.em), { day: "2-digit", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

        </TabsContent>
      </Tabs>

      <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Zap className="h-3 w-3" /> Missões com raio são concluídas pelo próprio sistema. <ExternalLink className="h-3 w-3" />
        <Link to="/admin/unidades" className="underline">Dados da unidade</Link>
      </p>
    </div>
  );
}

function ConfigMissoes({ etapas, missoes, onMudou }: { etapas: Etapa[]; missoes: Missao[]; onMudou: () => void }) {
  const [novo, setNovo] = useState<Record<string, string>>({});

  const salvarMissao = async (m: Missao, patch: Partial<Missao>) => {
    const { error } = await supabase.from("jornada_subitens").update(patch).eq("id", m.id);
    if (error) return toast.error(error.message);
    onMudou();
  };
  const salvarEtapa = async (e: Etapa, patch: Partial<Etapa>) => {
    const { error } = await supabase.from("jornada_etapas").update(patch).eq("id", e.id);
    if (error) return toast.error(error.message);
    toast.success("Etapa atualizada");
    onMudou();
  };
  const adicionar = async (e: Etapa) => {
    const texto = (novo[e.id] ?? "").trim();
    if (!texto) return;
    const ordem = Math.max(0, ...missoes.filter((m) => m.etapa_id === e.id).map((m) => m.ordem)) + 1;
    const { error } = await supabase.from("jornada_subitens").insert({ etapa_id: e.id, texto, ordem, responsavel: "franqueado", obrigatoria: true });
    if (error) return toast.error(error.message);
    setNovo((n) => ({ ...n, [e.id]: "" }));
    onMudou();
  };
  const excluir = async (m: Missao) => {
    if (!confirm(`Excluir a missão "${m.texto}"? O progresso dela em todas as unidades também sai.`)) return;
    const { error } = await supabase.from("jornada_subitens").delete().eq("id", m.id);
    if (error) return toast.error(error.message);
    onMudou();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        O prazo de cada etapa alimenta a previsão de inauguração. Missões obrigatórias seguram a etapa; quando todas estão feitas, a unidade avança sozinha.
      </p>
      {etapas
        .filter((e) => e.numero <= 7)
        .map((e) => (
          <div key={e.id} className="rounded-2xl border bg-card p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="lv-num">{e.numero}</span>
              <Input defaultValue={e.nome} className="max-w-xs font-bold" onBlur={(ev) => ev.target.value.trim() && ev.target.value !== e.nome && salvarEtapa(e, { nome: ev.target.value.trim() })} />
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                Prazo
                <Input
                  type="number"
                  min={1}
                  defaultValue={e.prazo_dias}
                  className="w-20"
                  onBlur={(ev) => {
                    const v = Number(ev.target.value);
                    if (v > 0 && v !== e.prazo_dias) salvarEtapa(e, { prazo_dias: v });
                  }}
                />
                dias
              </label>
            </div>
            <div className="mt-3 divide-y divide-border/70">
              {missoesDaEtapa(missoes, etapas, e.numero).map((m) => (
                <div key={m.id} className="flex flex-wrap items-center gap-2 py-2">
                  <Input defaultValue={m.texto} className="min-w-52 flex-1" onBlur={(ev) => ev.target.value.trim() && ev.target.value !== m.texto && salvarMissao(m, { texto: ev.target.value.trim() })} />
                  <Select value={m.responsavel} onValueChange={(v) => salvarMissao(m, { responsavel: v as Missao["responsavel"] })}>
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="franqueado">Franqueado</SelectItem>
                      <SelectItem value="franqueadora">Franqueadora</SelectItem>
                    </SelectContent>
                  </Select>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Switch checked={m.obrigatoria} onCheckedChange={(v) => salvarMissao(m, { obrigatoria: v })} /> Obrigatória
                  </label>
                  {m.automatica ? (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground" title="Concluída pelo sistema">
                      <Zap className="h-3.5 w-3.5" /> automática
                    </span>
                  ) : (
                    <Button variant="ghost" size="icon" onClick={() => excluir(m)} aria-label="Excluir missão">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(ev) => {
                ev.preventDefault();
                adicionar(e);
              }}
            >
              <Input value={novo[e.id] ?? ""} onChange={(ev) => setNovo((n) => ({ ...n, [e.id]: ev.target.value }))} placeholder="Nova missão nesta etapa" />
              <Button type="submit" variant="outline">
                <Plus className="mr-1 h-4 w-4" /> Adicionar
              </Button>
            </form>
          </div>
        ))}
    </div>
  );
}

