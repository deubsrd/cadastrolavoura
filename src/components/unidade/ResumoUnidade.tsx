import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, CalendarClock, Link2 } from "lucide-react";
import { DeliveryToggle } from "@/components/unidade/DeliveryToggle";
import { calcularPrevisao, carregarEtapasEMissoes, ETAPA_FORA, formatarData, UNIDADE_COLS, type Etapa, type UnidadeJornada } from "@/lib/jornada";
import { cn } from "@/lib/utils";

/** Topo da "Minha Unidade": jornada com previsão, link da unidade e delivery. */
export function ResumoUnidade({ unidadeId }: { unidadeId: string }) {
  const [u, setU] = useState<UnidadeJornada | null>(null);
  const [etapas, setEtapas] = useState<Etapa[]>([]);
  const [link, setLink] = useState<{ publicado: boolean } | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from("unidades").select(UNIDADE_COLS).eq("id", unidadeId).maybeSingle(),
      carregarEtapasEMissoes(),
      supabase.from("unidade_link").select("publicado").eq("unidade_id", unidadeId).maybeSingle(),
    ])
      .then(([un, em, l]) => {
        setU((un.data as unknown as UnidadeJornada) ?? null);
        setEtapas(em.etapas);
        setLink((l.data as { publicado: boolean } | null) ?? null);
      })
      .catch(() => {});
  }, [unidadeId]);

  if (!u) return null;
  const p = calcularPrevisao(u, etapas);
  const etapa = etapas.find((e) => e.numero === u.etapa_atual);

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Link
        to="/app/progresso"
        className={cn("lv-prev lv-rise group rounded-2xl p-4 md:col-span-1", p.atrasoDias > 0 && !p.inaugurada && "lv-prev-atraso")}
      >
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest opacity-80">
          <CalendarClock className="h-3.5 w-3.5" /> {u.etapa_atual >= ETAPA_FORA ? "Em operação" : p.inaugurada ? "Inaugurada" : "Inauguração prevista"}
        </p>
        <p className="mt-1 text-2xl font-black">
          {p.data ? formatarData(p.data, { day: "2-digit", month: "short", year: "numeric" }) : "Unidade ativa"}
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm font-bold opacity-90">
          {u.etapa_atual < ETAPA_FORA ? `Etapa ${u.etapa_atual}: ${etapa?.nome ?? ""}` : "Jornada concluída"}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </p>
      </Link>

      <Link to="/app/marketing" className="lv-rise lv-hover rounded-2xl border bg-card p-4" style={{ animationDelay: "60ms" }}>
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Link2 className="h-3.5 w-3.5" /> Link da unidade
        </p>
        <p className="mt-1 truncate text-lg font-black">{u.codigo ?? "—"}</p>
        <p className="text-sm text-muted-foreground">{link?.publicado ? "No ar. Toque para editar." : "Rascunho. Toque para preencher e publicar."}</p>
      </Link>

      <div className="lv-rise" style={{ animationDelay: "120ms" }}>
        <DeliveryToggle unidadeId={unidadeId} compacto />
      </div>
    </div>
  );
}
