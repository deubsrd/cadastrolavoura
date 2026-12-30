/**
 * Postar e programar posts no Instagram da unidade.
 *
 * Usa a fila do Lavoura Turbo: as imagens vão para o bucket turbo-midias
 * (pasta midias/franquia/<unidade>/...), o banco põe o post na fila e o robô do
 * Turbo publica na hora marcada. A Meta baixa as imagens pelo link público do worker.
 */
import { supabase } from "@/integrations/supabase/client";

export const TURBO = "https://lavanderialavoura.com.br/gravador";

export type ContaInstagram = {
  conta_id: string;
  username: string | null;
  foto_url: string | null;
  conectado_em: string | null;
};

export type PostInstagram = {
  id: string;
  tipo: string;
  titulo: string | null;
  legenda: string | null;
  agendado_para: string | null;
  status: string;
  permalink: string | null;
  erro: string | null;
  publicado_em: string | null;
  capa: string | null;
  imagens: number;
};

export async function contaDaUnidade(unidadeId: string): Promise<ContaInstagram | null> {
  const { data } = await supabase.rpc("instagram_da_unidade", { p_unidade: unidadeId });
  return ((data ?? []) as ContaInstagram[])[0] ?? null;
}

/** Abre o login do Instagram (pela Meta) e volta para o Marketing com a conta ligada à unidade. */
export async function conectarInstagram(unidadeId: string): Promise<void> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Entre de novo no sistema para conectar o Instagram.");
  const r = await fetch(`${TURBO}/api/franquia/instagram`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ unidade: unidadeId }),
  });
  const j = (await r.json().catch(() => ({}))) as { url?: string; erro?: string };
  if (!r.ok || !j.url) throw new Error(j.erro || "Não foi possível abrir a conexão com o Instagram.");
  window.location.href = j.url;
}

export async function desconectarInstagram(unidadeId: string): Promise<void> {
  const { error } = await supabase.rpc("desconectar_instagram_unidade", { p_unidade: unidadeId });
  if (error) throw error;
}

/** O Instagram só aceita JPEG: converte o PNG da arte para JPEG (1080x1350 no feed, 1080x1920 no story). */
async function pngParaJpeg(png: string): Promise<Blob> {
  const img = new Image();
  img.src = png;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = Math.round((1080 * img.naturalHeight) / img.naturalWidth);
  const g = c.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, falha) =>
    c.toBlob((b) => (b ? ok(b) : falha(new Error("Falha ao converter a imagem."))), "image/jpeg", 0.92),
  );
}

/** Coloca o post na fila. quando = null posta agora (sai em até 1 minuto). */
export async function publicarNoInstagram(opts: {
  unidadeId: string;
  data: string;
  pngs: { png: string; nome: string }[];
  legenda: string;
  titulo: string;
  quando: Date | null;
  /** Vai para os stories (uma imagem). */
  story?: boolean;
}): Promise<string> {
  const { unidadeId, data, pngs, legenda, titulo, quando, story } = opts;
  const carimbo = Date.now();
  const urls: string[] = [];
  for (const { png, nome } of pngs) {
    const path = `midias/franquia/${unidadeId}/${data}/${nome}-${carimbo}.jpg`;
    const { error } = await supabase.storage
      .from("turbo-midias")
      .upload(path, await pngParaJpeg(png), { contentType: "image/jpeg", upsert: false });
    if (error) throw error;
    urls.push(`${TURBO}/m/${path}`);
  }
  const { data: id, error } = await supabase.rpc("programar_post_unidade", {
    p_unidade: unidadeId,
    p_tipo: story ? "story" : urls.length > 1 ? "carrossel" : "imagem",
    p_legenda: legenda,
    p_quando: quando ? quando.toISOString() : null,
    p_urls: urls,
    p_titulo: titulo,
  });
  if (error) throw error;
  return id as string;
}

export async function postsDaUnidade(unidadeId: string): Promise<PostInstagram[]> {
  const { data, error } = await supabase.rpc("posts_instagram_unidade", { p_unidade: unidadeId });
  if (error) throw error;
  return (data ?? []) as PostInstagram[];
}

export async function cancelarPost(id: string): Promise<void> {
  const { error } = await supabase.rpc("cancelar_post_unidade", { p_post: id });
  if (error) throw error;
}
