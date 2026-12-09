import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useFranqueado } from "@/hooks/use-franqueado";
import { useSocioAppState } from "@/hooks/use-socio-app-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UpdatesCard } from "@/components/onboarding/UpdatesCard";
import { ResumoUnidade } from "@/components/unidade/ResumoUnidade";
import { getUpdatesNaoVistas } from "@/lib/sistema-updates";
import { FileText, Download, Eye, Building2 } from "lucide-react";

const TIPO_LABEL: Record<string, string> = {
  cof: "COF (Circular de Oferta de Franquia)",
  pre_contrato: "Pré-contrato",
  contrato: "Contrato",
  planta_obra: "Planta / Prancha da obra",
  outros: "Outros",
};

type Documento = {
  id: string;
  tipo: string;
  nome: string;
  storage_path: string;
  arquivado: boolean;
  versao: number;
  created_at: string;
};

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Minha Unidade — Sistema Lavoura" }] }),
  component: MinhaUnidade,
});

function MinhaUnidade() {
  const { loading, socio, unidade, unidadeId } = useFranqueado();
  const [docs, setDocs] = useState<Documento[]>([]);
  const { ultimaAtualizacaoVistaEm, markAtualizacoesVistas } = useSocioAppState(
    socio?.id ?? null,
  );
  const novidades = getUpdatesNaoVistas(ultimaAtualizacaoVistaEm);

  useEffect(() => {
    if (!unidadeId) return;
    supabase
      .from("unidade_documentos")
      .select("id, tipo, nome, storage_path, arquivado, versao, created_at")
      .eq("unidade_id", unidadeId)
      .eq("arquivado", false)
      .order("created_at", { ascending: false })
      .then(({ data }) => setDocs((data as Documento[]) ?? []));
  }, [unidadeId]);

  const open = async (doc: Documento) => {
    const { data, error } = await supabase.storage
      .from("unidade-documentos")
      .createSignedUrl(doc.storage_path, 60 * 5);
    if (!error && data) window.open(data.signedUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!unidade) {
    return (
      <div className="text-sm text-muted-foreground">
        Não encontramos uma unidade vinculada ao seu acesso. Fale com a franqueadora.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="lv-rise">
        <p className="lv-kicker">Unidade {unidade.numero}</p>
        <h1 className="lv-title text-3xl md:text-4xl">
          <span className="lv-tarja">Minha</span> <span className="lv-imp">unidade</span>
        </h1>
      </div>

      <ResumoUnidade unidadeId={unidade.id} />

      <UpdatesCard updates={novidades} onDismiss={markAtualizacoesVistas} />

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <CardTitle>
            Unidade {unidade.numero}
            {unidade.nome ? ` — ${unidade.nome}` : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <p className="text-muted-foreground">Endereço</p>
            <p className="font-medium">{unidade.endereco || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">CNPJ</p>
            <p className="font-medium">{unidade.cnpj || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Status</p>
            <Badge variant={unidade.ativo ? "default" : "secondary"}>
              {unidade.ativo ? "Ativa" : "Em implantação"}
            </Badge>
          </div>
          {socio && (
            <div>
              <p className="text-muted-foreground">Sócio responsável</p>
              <p className="font-medium">{socio.nome_completo}</p>
              <p className="text-xs text-muted-foreground">
                {socio.email} · {socio.telefone}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Documentos da unidade</CardTitle>
        </CardHeader>
        <CardContent>
          {docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum documento disponível ainda. Assim que a franqueadora anexar o contrato, a
              COF ou as plantas da obra, eles aparecem aqui.
            </p>
          ) : (
            <div className="space-y-2">
              {docs.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-md border border-border p-3"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{d.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {TIPO_LABEL[d.tipo] ?? d.tipo} · v{d.versao}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => open(d)}>
                    <Eye className="mr-1.5 h-4 w-4" /> Abrir
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
