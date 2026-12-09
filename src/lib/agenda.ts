// Agenda única: atividades e eventos do CRM + tarefas e prazos de missões da jornada.
import { supabase } from "@/integrations/supabase/client";
import { CRM_URL } from "@/lib/links";

export type ItemAgenda = {
  id: string;
  fonte: "crm" | "jornada";
  tipo: "atividade" | "evento" | "tarefa" | "missao";
  titulo: string;
  descricao: string | null;
  inicio: string;
  fim: string;
  dia_inteiro: boolean;
  attendant_id: string | null;
  feito: boolean;
  lead_id?: string | null;
  lead_nome?: string | null;
  tipo_nome?: string | null;
  unidade_id?: string | null;
  unidade_codigo?: string | null;
};

export type Pessoa = { id: string; name: string };

type Linha = Record<string, unknown>;

export async function carregarAgenda(de: Date, ate: Date): Promise<ItemAgenda[]> {
  const args = { p_de: de.toISOString(), p_ate: ate.toISOString() };
  const [crm, jor] = await Promise.all([supabase.rpc("agenda_crm" as never, args as never), supabase.rpc("agenda_jornada" as never, args as never)]);
  if (crm.error) throw crm.error;
  if (jor.error) throw jor.error;
  const itens: ItemAgenda[] = [
    ...(((crm.data as Linha[] | null) ?? []).map((x) => ({ ...(x as object), fonte: "crm" }) as ItemAgenda)),
    ...(((jor.data as Linha[] | null) ?? []).map((x) => ({ ...(x as object), fonte: "jornada" }) as ItemAgenda)),
  ];
  return itens.sort((a, b) => a.inicio.localeCompare(b.inicio));
}

export async function carregarEquipe(): Promise<{ pessoas: Pessoa[]; eu: string | null }> {
  const [eq, eu] = await Promise.all([supabase.rpc("equipe_jornada" as never), supabase.rpc("meu_atendente" as never)]);
  return { pessoas: ((eq.data as Pessoa[] | null) ?? []), eu: (eu.data as string | null) ?? null };
}

export const linkLeadCrm = (leadId: string) => `${CRM_URL}/leads/${leadId}`;

export const CORES = ["#e17c4c", "#5b8def", "#4f9d69", "#a855f7", "#c28a10", "#df5f74", "#14b8a6", "#8b5cf6"];
export const corDe = (pessoas: Pessoa[], id: string | null) => {
  const i = pessoas.findIndex((p) => p.id === id);
  return i < 0 ? "#6b7a70" : CORES[i % CORES.length];
};

export function horaCurta(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

/** Junta data (yyyy-mm-dd) e hora (hh:mm) no fuso local */
export function dataHora(dia: string, hhmm: string) {
  const [a, m, d] = dia.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  return new Date(a, m - 1, d, h, mi);
}
