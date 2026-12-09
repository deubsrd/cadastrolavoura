// Jornada do franqueado: tipos, carregamento e previsão de inauguração.
// Regras:
// - Cada etapa tem um prazo em dias (padrão 15). Etapas 1 a 6 vão até a
//   inauguração; a 7 (Cuidando da Lavoura) acontece depois dela.
// - Previsão = fim previsto da etapa atual + prazos das etapas seguintes até a 6.
//   Se a etapa atual já passou do prazo, o fim dela passa a ser "hoje", então
//   cada dia de atraso empurra a previsão um dia para frente.
// - Etapa 8 = unidade fora do quadro (em operação, jornada concluída).
import { supabase } from "@/integrations/supabase/client";

export type Etapa = {
  id: string;
  numero: number;
  nome: string;
  descricao: string | null;
  ordem: number;
  prazo_dias: number;
  video_url?: string | null;
};

export type Missao = {
  id: string;
  etapa_id: string;
  texto: string;
  ordem: number;
  responsavel: "franqueado" | "franqueadora";
  obrigatoria: boolean;
  automatica: string | null;
  descricao: string | null;
};

export type ProgressoMissao = {
  unidade_id: string;
  subitem_id: string;
  concluido: boolean;
  concluido_em: string | null;
  origem: string | null;
};

export type UnidadeJornada = {
  id: string;
  numero: string;
  nome: string | null;
  codigo: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  fase: string;
  ativo: boolean;
  jornada_inicio: string;
  etapa_atual: number;
  etapa_desde: string;
  inaugurada_em: string | null;
  delivery_ativo: boolean;
};

export const ETAPA_FORA = 8;
export const ETAPA_INAUGURACAO = 6;

export const UNIDADE_COLS =
  "id, numero, nome, codigo, bairro, cidade, uf, fase, ativo, jornada_inicio, etapa_atual, etapa_desde, inaugurada_em, delivery_ativo";

const DIA = 86_400_000;

function inicioDoDia(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function parseData(s: string) {
  // "2026-12-09" vira meia-noite local (sem pular um dia por causa do fuso)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [a, m, d] = s.split("-").map(Number);
    return new Date(a, m - 1, d);
  }
  return new Date(s);
}

export function somarDias(d: Date, dias: number) {
  return new Date(d.getTime() + dias * DIA);
}

export function diasEntre(a: Date, b: Date) {
  return Math.round((inicioDoDia(b).getTime() - inicioDoDia(a).getTime()) / DIA);
}

export function formatarData(d: Date | null, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) {
  if (!d) return "—";
  return d.toLocaleDateString("pt-BR", opts).replace(".", "");
}

export function nomeUnidade(u: Pick<UnidadeJornada, "codigo" | "nome" | "numero">) {
  return u.codigo || u.nome || `Unidade ${u.numero}`;
}

export type Previsao = {
  /** Data prevista (ou real) da inauguração */
  data: Date | null;
  /** Data que seria a inauguração se tudo andasse no prazo desde o início */
  base: Date | null;
  /** Dias de atraso acumulados em relação à base (0 se em dia) */
  atrasoDias: number;
  /** Dias na etapa atual */
  diasNaEtapa: number;
  /** Prazo da etapa atual */
  prazoEtapa: number;
  /** Passou do prazo da etapa atual */
  etapaAtrasada: boolean;
  /** Já inaugurou */
  inaugurada: boolean;
  /** Dias que faltam até a previsão */
  faltamDias: number | null;
};

export function calcularPrevisao(u: UnidadeJornada, etapas: Etapa[], hoje = new Date()): Previsao {
  const prazo = (n: number) => etapas.find((e) => e.numero === n)?.prazo_dias ?? 15;
  const inicio = parseData(u.jornada_inicio);
  const somaAte6 = (de: number) =>
    etapas.filter((e) => e.numero >= de && e.numero <= ETAPA_INAUGURACAO).reduce((s, e) => s + e.prazo_dias, 0);
  const base = somarDias(inicio, somaAte6(1));
  const desde = parseData(u.etapa_desde);
  const diasNaEtapa = Math.max(0, diasEntre(desde, hoje));
  const prazoEtapa = prazo(u.etapa_atual);

  if (u.etapa_atual > ETAPA_INAUGURACAO || u.inaugurada_em) {
    const real = u.inaugurada_em ? parseData(u.inaugurada_em) : null;
    return {
      data: real,
      base,
      atrasoDias: real ? Math.max(0, diasEntre(base, real)) : 0,
      diasNaEtapa,
      prazoEtapa,
      etapaAtrasada: u.etapa_atual === 7 && diasNaEtapa > prazoEtapa,
      inaugurada: true,
      faltamDias: null,
    };
  }

  const fimPrevisto = somarDias(inicioDoDia(desde), prazoEtapa);
  const fimAtual = fimPrevisto.getTime() < inicioDoDia(hoje).getTime() ? inicioDoDia(hoje) : fimPrevisto;
  const data = somarDias(fimAtual, somaAte6(u.etapa_atual + 1));
  return {
    data,
    base,
    atrasoDias: Math.max(0, diasEntre(base, data)),
    diasNaEtapa,
    prazoEtapa,
    etapaAtrasada: diasNaEtapa > prazoEtapa,
    inaugurada: false,
    faltamDias: Math.max(0, diasEntre(hoje, data)),
  };
}

export async function carregarEtapasEMissoes() {
  const [et, mi] = await Promise.all([
    supabase.from("jornada_etapas").select("*").order("ordem"),
    supabase.from("jornada_subitens").select("*").order("ordem"),
  ]);
  if (et.error) throw et.error;
  if (mi.error) throw mi.error;
  return {
    etapas: (et.data ?? []) as unknown as Etapa[],
    missoes: (mi.data ?? []) as unknown as Missao[],
  };
}

export function missoesDaEtapa(missoes: Missao[], etapas: Etapa[], numero: number) {
  const etapa = etapas.find((e) => e.numero === numero);
  return etapa ? missoes.filter((m) => m.etapa_id === etapa.id).sort((a, b) => a.ordem - b.ordem) : [];
}

export const ORIGEM_LABEL: Record<string, string> = {
  franqueado: "Franqueado",
  franqueadora: "Franqueadora",
  sistema: "Sistema",
};
