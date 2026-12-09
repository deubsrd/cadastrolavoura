import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { deliveryDaUnidade } from "@/lib/links";

/** Liga/desliga o delivery da unidade. Usado pelo franqueado e pela franqueadora. */
export function DeliveryToggle({ unidadeId, compacto }: { unidadeId: string; compacto?: boolean }) {
  const [ativo, setAtivo] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let vivo = true;
    Promise.all([
      supabase.from("unidades").select("delivery_ativo").eq("id", unidadeId).maybeSingle(),
      supabase.from("delivery_unidades").select("slug, ativo").eq("unidade_id", unidadeId).maybeSingle(),
    ]).then(([u, d]) => {
      if (!vivo) return;
      setAtivo(Boolean(u.data?.delivery_ativo));
      setSlug((d.data as { slug: string } | null)?.slug ?? null);
      setCarregando(false);
    });
    return () => {
      vivo = false;
    };
  }, [unidadeId]);

  const alternar = async (ligar: boolean) => {
    setSalvando(true);
    const { data, error } = await supabase.rpc("delivery_alternar", { _unidade: unidadeId, _ligar: ligar });
    setSalvando(false);
    if (error) return toast.error(error.message);
    setAtivo(ligar);
    if (data) setSlug(data as string);
    toast.success(ligar ? "Delivery ligado. A página de pedidos já está no ar." : "Delivery pausado. Novos pedidos ficam bloqueados.");
  };

  const url = slug ? deliveryDaUnidade(slug) : null;

  return (
    <div className={cn("lv-delivery rounded-2xl border p-4", ativo && "lv-delivery-on", compacto && "p-3")}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="lv-icone">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-black">Lavoura Delivery</p>
            <p className="text-xs text-muted-foreground">
              {carregando ? "Carregando..." : ativo ? "Ligado: recebendo pedidos de coleta e entrega" : "Desligado nesta unidade"}
            </p>
          </div>
        </div>
        <Switch checked={ativo} disabled={carregando || salvando} onCheckedChange={alternar} aria-label="Ligar delivery" />
      </div>
      {ativo && url && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 truncate rounded-lg bg-muted px-2.5 py-1.5 text-xs">{url}</code>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(url);
              toast.success("Link do delivery copiado");
            }}
          >
            <Copy className="mr-1 h-3.5 w-3.5" /> Copiar
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-1 h-3.5 w-3.5" /> Abrir
            </a>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <a href={`https://delivery.lavanderialavoura.com.br/painel`} target="_blank" rel="noreferrer">
              Painel do delivery
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
