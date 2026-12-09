import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Copy, ExternalLink, Loader2, MapPin, Plus, Trash2, Eye } from "lucide-react";
import { linkDaUnidade } from "@/lib/links";
import { LinkHubView, type LinkPublico } from "@/components/unidade/LinkHubView";

type Botao = { label: string; url: string };
type Form = {
  titulo: string;
  descricao: string;
  whatsapp: string;
  instagram: string;
  endereco: string;
  maps_url: string;
  horario: string;
  avaliacao_url: string;
  botoes: Botao[];
  publicado: boolean;
};

const VAZIO: Form = {
  titulo: "",
  descricao: "",
  whatsapp: "",
  instagram: "",
  endereco: "",
  maps_url: "",
  horario: "Aberto todos os dias, 24 horas",
  avaliacao_url: "",
  botoes: [],
  publicado: false,
};

/** Dados do link da unidade (link hub), preenchidos na aba Marketing. */
export function LinkEditor({ unidadeId }: { unidadeId: string }) {
  const [form, setForm] = useState<Form>(VAZIO);
  const [unidade, setUnidade] = useState<{ codigo: string | null; bairro: string | null; nome: string | null; cidade: string | null; endereco: string | null; delivery_ativo: boolean } | null>(null);
  const [acessos, setAcessos] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([
      supabase.from("unidade_link").select("*").eq("unidade_id", unidadeId).maybeSingle(),
      supabase.from("unidades").select("codigo, bairro, nome, cidade, endereco, delivery_ativo").eq("id", unidadeId).maybeSingle(),
    ]).then(([l, u]) => {
      const d = l.data as (Partial<Form> & { acessos?: number; botoes?: unknown }) | null;
      setUnidade(u.data as typeof unidade);
      setForm({
        ...VAZIO,
        ...Object.fromEntries(Object.entries(d ?? {}).filter(([, v]) => v !== null)),
        endereco: d?.endereco ?? (u.data as { endereco: string | null } | null)?.endereco ?? "",
        botoes: Array.isArray(d?.botoes) ? (d!.botoes as Botao[]) : [],
      } as Form);
      setAcessos(d?.acessos ?? 0);
      setCarregando(false);
    });
  }, [unidadeId]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const salvar = async (publicar?: boolean) => {
    const publicado = publicar ?? form.publicado;
    if (publicado && (!form.whatsapp.trim() || !form.endereco.trim())) {
      return toast.error("Para publicar, preencha pelo menos o WhatsApp e o endereço.");
    }
    setSalvando(true);
    const payload = {
      unidade_id: unidadeId,
      titulo: form.titulo.trim() || null,
      descricao: form.descricao.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
      instagram: form.instagram.trim() || null,
      endereco: form.endereco.trim() || null,
      maps_url: form.maps_url.trim() || null,
      horario: form.horario.trim() || null,
      avaliacao_url: form.avaliacao_url.trim() || null,
      botoes: form.botoes.filter((b) => b.label.trim() && b.url.trim()),
      publicado,
    };
    const { error } = await supabase.from("unidade_link").upsert(payload, { onConflict: "unidade_id" });
    setSalvando(false);
    if (error) return toast.error(error.message);
    setForm((f) => ({ ...f, publicado }));
    toast.success(publicado ? "Link publicado" : "Link salvo");
  };

  const url = unidade?.codigo ? linkDaUnidade(unidade.codigo) : null;

  const preview: LinkPublico = useMemo(
    () => ({
      codigo: unidade?.codigo ?? "",
      bairro: unidade?.bairro ?? null,
      nome: unidade?.nome ?? null,
      cidade: unidade?.cidade ?? null,
      titulo: form.titulo || `Lavoura ${unidade?.bairro ?? ""}`,
      descricao: form.descricao,
      whatsapp: form.whatsapp,
      instagram: form.instagram,
      endereco: form.endereco,
      maps_url: form.maps_url,
      horario: form.horario,
      avaliacao_url: form.avaliacao_url,
      botoes: form.botoes,
      delivery_slug: unidade?.delivery_ativo ? "previa" : null,
    }),
    [form, unidade],
  );

  if (carregando) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando o link da unidade...
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <div className="lv-linkbar rounded-2xl border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Link da unidade</p>
              <p className="truncate text-sm font-black">{url ?? "Unidade sem código"}</p>
              <p className="text-xs text-muted-foreground">
                {form.publicado ? `No ar · ${acessos} ${acessos === 1 ? "acesso" : "acessos"}` : "Rascunho: ainda não está público"}
              </p>
            </div>
            <div className="flex gap-2">
              {url && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(url);
                    toast.success("Link copiado. Cole na bio do Instagram.");
                  }}
                >
                  <Copy className="mr-1 h-3.5 w-3.5" /> Copiar
                </Button>
              )}
              {url && form.publicado && (
                <Button variant="outline" size="sm" asChild>
                  <a href={url} target="_blank" rel="noreferrer">
                    <ExternalLink className="mr-1 h-3.5 w-3.5" /> Abrir
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Título">
            <Input value={form.titulo} onChange={(e) => set("titulo", e.target.value)} placeholder="Lavoura Caimbé" />
          </Campo>
          <Campo rotulo="WhatsApp da unidade" obrigatorio>
            <Input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="(95) 99999-9999" inputMode="tel" />
          </Campo>
          <Campo rotulo="Frase de apresentação" className="sm:col-span-2">
            <Textarea
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
              rows={2}
              placeholder="Lavanderia de autosserviço com café, espaço kids e o maior cesto da cidade."
            />
          </Campo>
          <Campo rotulo="Endereço" obrigatorio className="sm:col-span-2">
            <Input value={form.endereco} onChange={(e) => set("endereco", e.target.value)} placeholder="Av. Gen. Ataíde Teive, 4412 - Caimbé, Boa Vista" />
          </Campo>
          <Campo rotulo="Link do Google Maps" dica="Se ficar vazio, o botão Como chegar usa o endereço.">
            <Input value={form.maps_url} onChange={(e) => set("maps_url", e.target.value)} placeholder="https://maps.app.goo.gl/..." />
          </Campo>
          <Campo rotulo="Instagram">
            <Input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@lavouracaimbebv" />
          </Campo>
          <Campo rotulo="Horário">
            <Input value={form.horario} onChange={(e) => set("horario", e.target.value)} />
          </Campo>
          <Campo rotulo="Link de avaliação no Google">
            <Input value={form.avaliacao_url} onChange={(e) => set("avaliacao_url", e.target.value)} placeholder="https://g.page/r/.../review" />
          </Campo>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Botões extras</Label>
          {form.botoes.map((b, i) => (
            <div key={i} className="flex gap-2">
              <Input
                value={b.label}
                onChange={(e) => set("botoes", form.botoes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                placeholder="Promoção da semana"
                className="max-w-[40%]"
              />
              <Input
                value={b.url}
                onChange={(e) => set("botoes", form.botoes.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                placeholder="https://..."
              />
              <Button variant="ghost" size="icon" onClick={() => set("botoes", form.botoes.filter((_, j) => j !== i))} aria-label="Remover botão">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          {form.botoes.length < 6 && (
            <Button variant="outline" size="sm" onClick={() => set("botoes", [...form.botoes, { label: "", url: "" }])}>
              <Plus className="mr-1 h-3.5 w-3.5" /> Adicionar botão
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t pt-4">
          <label className="flex items-center gap-2 text-sm font-bold">
            <Switch checked={form.publicado} onCheckedChange={(v) => salvar(v)} disabled={salvando} /> Publicado
          </label>
          <Button onClick={() => salvar()} disabled={salvando} className="lv-btn">
            {salvando && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            {form.publicado ? "Salvar alterações" : "Salvar rascunho"}
          </Button>
          {!form.publicado && (
            <Button variant="outline" onClick={() => salvar(true)} disabled={salvando}>
              Publicar agora
            </Button>
          )}
          {!form.maps_url && form.endereco && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" /> Como chegar usará o endereço
            </span>
          )}
        </div>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          <Eye className="h-3.5 w-3.5" /> Prévia
        </p>
        <div className="lv-phone">
          <LinkHubView dados={preview} previa />
        </div>
      </div>
    </div>
  );
}

function Campo({ rotulo, obrigatorio, dica, className, children }: { rotulo: string; obrigatorio?: boolean; dica?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block text-xs font-bold">
        {rotulo}
        {obrigatorio && <span className="text-accent"> *</span>}
      </Label>
      {children}
      {dica && <p className="mt-1 text-[11px] text-muted-foreground">{dica}</p>}
    </div>
  );
}
