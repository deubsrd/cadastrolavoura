// Endereços públicos gerados a partir do código da unidade (ex.: caimbe-006).
// O link da unidade é servido pelo próprio sistema em /l/<codigo>. Quando o
// subdomínio links.lavanderialavoura.com.br estiver apontado para o sistema,
// basta definir VITE_LINK_BASE="https://links.lavanderialavoura.com.br/".
export const DELIVERY_BASE = "https://delivery.lavanderialavoura.com.br";
export const CRM_URL = (import.meta.env.VITE_CRM_URL as string | undefined) || "https://crm-lavoura.pages.dev";

export function linkDaUnidade(codigo: string) {
  const base = (import.meta.env.VITE_LINK_BASE as string | undefined) || (typeof window !== "undefined" ? `${window.location.origin}/l/` : "/l/");
  return `${base}${codigo}`;
}

export function deliveryDaUnidade(slug: string) {
  return `${DELIVERY_BASE}/${slug}/pedido`;
}

export function whatsappUrl(numero: string, texto?: string) {
  let d = numero.replace(/\D/g, "");
  if (d.length <= 11) d = `55${d}`;
  return `https://wa.me/${d}${texto ? `?text=${encodeURIComponent(texto)}` : ""}`;
}

export function instagramUrl(handle: string) {
  if (/^https?:\/\//i.test(handle)) return handle;
  return `https://instagram.com/${handle.replace(/^@/, "").trim()}`;
}

export function mapsUrl(endereco: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(endereco)}`;
}
