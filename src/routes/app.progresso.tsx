import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useFranqueado } from "@/hooks/use-franqueado";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle2, Lock, Sprout, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calcularPrevisao,
  carregarEtapasEMissoes,
  ETAPA_FORA,
  formatarData,
  missoesDaEtapa,
  UNIDADE_COLS,
  type Etapa,
  type Missao,
  type ProgressoMissao,
  type UnidadeJornada,
} from "@/lib/jornada";

export const Route = createFileRoute("/app/progresso")({
  head: () => ({ meta: [{ title: "Jornada — Sistema Lavoura" }] }),
  component: Progresso,
});

function Progresso() {
  const { unidadeId, loading: loadingUnidade } = useFranqueado();
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [unidade, setUnidade] = useState<UnidadeJornada | null>(null);
  const [progresso, setProgresso] = useState<ProgressoMissao[]>([]);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!unidadeId) return;
    try {
      const [{ etapas, missoes }, u, p] = await Promise.all([
        carregarEtapasEMissoes(),
        supabase.from("unidades").select(UNIDADE_COLS).eq("id", unidadeId).maybeSingle(),
        supabase.from("jornada_progresso").select("unidade_id, subitem_id, concluido, concluido_em, origem").eq("unidade_id", unidadeId),
      ]);
      setEtapas(etapas);
      setMissoes(missoes);
      setUnidade((u.data as unknown as UnidadeJornada) ?? null);
      setProgresso((p.data ?? []) as unknown as ProgressoMissao[]);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [unidadeId]);

  useEffect(() => {
    if (!loadingUnidade && !unidadeId) setLoading(false);
    carregar();
  }, [carregar, loadingUnidade, unidadeId]);

  const ok = (id: string) => progresso.some((p) => p.subitem_id === id && p.concluido);

  const marcar = async (m: Missao) => {
    if (!unidadeId || m.responsavel !== "franqueado" || m.automatica) return;
    const novo = !ok(m.id);
    setSalvando(m.id);
    setProgresso((prev) => [
      ...prev.filter((p) => p.subitem_id !== m.id),
      { unidade_id: unidadeId, subitem_id: m.id, concluido: novo, concluido_em: novo ? new Date().toISOString() : null, origem: "franqueado" },
    ]);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase.from("jornada_progresso").upsert(
      {
        unidade_id: unidadeId,
        subitem_id: m.id,
        concluido: novo,
        concluido_em: novo ? new Date().toISOString() : null,
        concluido_por: auth.user?.id ?? null,
        origem: "franqueado",
      },
      { onConflict: "unidade_id,subitem_id" },
    );
    setSalvando(null);
    if (error) {
      toast.error("Não foi possível salvar. Tente de novo.");
      return carregar();
    }
    const etapaAntes = unidade?.etapa_atual;
    await carregar();
    if (novo) toast.success("Missão concluída");
    // Se a última missão da etapa foi feita, o banco avança a etapa sozinho
    const { data: u } = await supabase.from("unidades").select("etapa_atual").eq("id", unidadeId).maybeSingle();
    if (u && etapaAntes && u.etapa_atual > etapaAntes) toast.success("Etapa concluída! Sua unidade avançou na jornada.");
  };

  if (loadingUnidade || loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!unidade) {
    return <p className="text-sm text-muted-foreground">Sua unidade ainda não foi vinculada. Fale com a franqueadora.</p>;
  }

  const prev = calcularPrevisao(unidade, etapas);
  const atual = Math.min(unidade.etapa_atual, 7);
  const etapasVisiveis = etapas.filter((e) => e.numero <= 7);
  const minhasPendentes = missoesDaEtapa(missoes, etapas, atual).filter((m) => m.responsavel === "franqueado" && !ok(m.id));

  return (
    <div className="space-y-6">
      <div className="lv-rise">
        <p className="lv-kicker">Jornada do franqueado</p>
        <h1 className="lv-title text-3xl md:text-4xl">
          <span className="lv-tarja">Sua</span> <span className="lv-imp">jornada</span>
        </h1>
      </div>

      <div className={cn("lv-prev lv-rise rounded-3xl p-6", prev.atrasoDias > 0 && !prev.inaugurada && "lv-prev-atraso")} style={{ animationDelay: "80ms" }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">
              {prev.inaugurada ? "Inaugurada em" : "Previsão de inauguração"}
            </p>
            <p className="mt-1 text-4xl font-black leading-none md:text-5xl">
              {formatarData(prev.data, { day: "2-digit", month: "long" })}
            </p>
            <p className="mt-1 text-sm font-bold opacity-90">{prev.data?.getFullYear()}</p>
          </div>
          {!prev.inaugurada && prev.faltamDias != null && (
            <div className="lv-drum">
              <b>{prev.faltamDias}</b>
              <small>dias</small>
            </div>
          )}
        </div>
        <p className="mt-4 text-sm opacity-90">
          {prev.inaugurada
            ? "Agora é cuidar da Lavoura: conclua as aulas da etapa 7."
            : prev.atrasoDias > 0
              ? `A previsão andou ${prev.atrasoDias} dias. Conclua as missões da etapa para recuperar o prazo.`
              : "Tudo no prazo. Siga as missões da etapa atual."}
        </p>
      </div>

      {unidade.etapa_atual < ETAPA_FORA && minhasPendentes.length > 0 && (
        <div className="rounded-2xl border bg-card p-4 lv-rise" style={{ animationDelay: "140ms" }}>
          <p className="text-sm font-black">
            Você tem {minhasPendentes.length} {minhasPendentes.length === 1 ? "missão" : "missões"} nesta etapa
          </p>
          <p className="text-xs text-muted-foreground">
            Marque cada uma assim que concluir. Quando todas as obrigatórias estiverem feitas, a etapa avança sozinha.
          </p>
        </div>
      )}

      <div className="relative space-y-4">
        {etapasVisiveis.map((etapa, i) => {
          const subs = missoesDaEtapa(missoes, etapas, etapa.numero);
          const feitas = subs.filter((s) => ok(s.id)).length;
          const concluida = etapa.numero < unidade.etapa_atual;
          const ativa = etapa.numero === unidade.etapa_atual;
          const bloqueada = etapa.numero > unidade.etapa_atual;
          const pct = subs.length ? Math.round((feitas / subs.length) * 100) : 0;
          return (
            <div
              key={etapa.id}
              className={cn("lv-etapa lv-rise rounded-2xl border bg-card p-4", ativa && "lv-etapa-atual", bloqueada && "opacity-60")}
              style={{ animationDelay: `${180 + i * 50}ms` }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={cn("lv-num", concluida && "lv-num-ok")}>
                    {concluida ? <CheckCircle2 className="h-4 w-4" /> : bloqueada ? <Lock className="h-3.5 w-3.5" /> : etapa.numero}
                  </span>
                  <div>
                    <p className="text-sm font-black">{etapa.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {etapa.numero === 6 ? "Inauguração" : etapa.numero === 7 ? "Depois da inauguração" : etapa.descricao} · {etapa.prazo_dias} dias
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-muted-foreground">
                  {feitas}/{subs.length}
                </span>
              </div>

              {!bloqueada && (
                <>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="lv-bar h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-3 space-y-1">
                    {subs.map((m) => {
                      const feito = ok(m.id);
                      const minha = m.responsavel === "franqueado" && !m.automatica;
                      return (
                        <label
                          key={m.id}
                          className={cn("flex items-start gap-2.5 rounded-lg p-1.5", minha ? "cursor-pointer hover:bg-muted/60" : "cursor-default")}
                        >
                          {minha ? (
                            <Checkbox checked={feito} disabled={salvando === m.id} onCheckedChange={() => marcar(m)} className="mt-0.5" />
                          ) : feito ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                          ) : (
                            <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-muted-foreground/30" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className={cn("text-sm", feito && "text-muted-foreground line-through")}>{m.texto}</span>
                            {m.automatica === "link_publicado" && !feito && (
                              <Link to="/app/marketing" className="ml-1 text-xs font-bold text-accent underline">
                                ir para Marketing
                              </Link>
                            )}
                          </span>
                          {m.automatica && <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-label="Concluída pelo sistema" />}
                          {!minha && !m.automatica && <span className="lv-resp lv-resp-fra shrink-0">Franqueadora</span>}
                        </label>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {unidade.etapa_atual >= ETAPA_FORA && (
        <div className="flex items-center gap-2 rounded-2xl border bg-card p-4 text-sm font-bold">
          <Sprout className="h-5 w-5 text-success" /> Jornada concluída. Sua unidade está em operação.
        </div>
      )}
    </div>
  );
}
