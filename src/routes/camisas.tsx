import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Trash2, Send, Loader2, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import lavouraLogo from "@/assets/lavoura-logo.png";
import camisaLavoura from "@/assets/camisa-lavoura.png";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/camisas")({
  head: () => ({ meta: [{ title: "Pedido de camisas — Lavoura" }] }),
  component: CamisasPublicas,
});

const TAMANHOS = ["PP", "P", "M", "G", "GG", "XG"] as const;

type Rodada = {
  id: string;
  numero: number;
  preco_unitario: number;
  tamanhos_indisponiveis: string[];
};
type Unidade = { id: string; numero: string; nome: string | null };
type Linha = { key: number; nome: string; genero: "masculino" | "feminino"; tamanho: string };

const brl = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`;
let seq = 1;
const novaLinha = (genero: Linha["genero"] = "masculino"): Linha => ({
  key: seq++,
  nome: "",
  genero,
  tamanho: "",
});

function CamisasPublicas() {
  const [loading, setLoading] = useState(true);
  const [rodada, setRodada] = useState<Rodada | null>(null);
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [unidadeId, setUnidadeId] = useState("");
  const [linhas, setLinhas] = useState<Linha[]>([novaLinha()]);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const [r, u] = await Promise.all([
        supabase
          .from("camisa_rodadas")
          .select("id, numero, preco_unitario, tamanhos_indisponiveis")
          .eq("status", "aberta")
          .order("numero", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase.from("unidades").select("id, numero, nome").eq("ativo", true).order("numero"),
      ]);
      if (r.data) setRodada({ ...r.data, preco_unitario: Number(r.data.preco_unitario) });
      setUnidades(u.data ?? []);
      setLoading(false);
    })();
  }, []);

  const tamanhos = TAMANHOS.filter((t) => !rodada?.tamanhos_indisponiveis.includes(t));
  const total = linhas.length * (rodada?.preco_unitario ?? 0);

  const setLinha = (key: number, patch: Partial<Linha>) =>
    setLinhas((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  async function enviar() {
    if (!unidadeId) return toast.error("Escolha a unidade.");
    for (const [i, l] of linhas.entries()) {
      if (l.nome.trim().length < 2) return toast.error(`Informe o nome da camisa ${i + 1}.`);
      if (!l.tamanho)
        return toast.error(`Escolha o tamanho da camisa ${i + 1} (${l.nome.trim()}).`);
    }
    setEnviando(true);
    const { error } = await supabase.rpc("criar_pedido_camisa_publico", {
      p_unidade_id: unidadeId,
      p_itens: linhas.map((l) => ({ nome: l.nome.trim(), genero: l.genero, tamanho: l.tamanho })),
    });
    setEnviando(false);
    if (error) return toast.error(error.message);
    setEnviado(linhas.length);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-2xl items-center px-4 py-4">
          <img
            src={lavouraLogo}
            alt="Lavoura — Lavanderia de autosserviço"
            className="h-12 w-auto"
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-primary">Camisas da Lavoura</h1>
          <p className="mt-2 text-muted-foreground">
            Escolha a unidade, informe o nome de quem vai usar cada camisa e o tamanho.
          </p>
        </div>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : !rodada ? (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground">
              Os pedidos de camisa estão encerrados no momento. Fale com a franqueadora.
            </CardContent>
          </Card>
        ) : enviado ? (
          <Card>
            <CardContent className="space-y-4 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
              <p className="text-lg font-semibold">Pedido enviado!</p>
              <p className="text-sm text-muted-foreground">
                {enviado} {enviado === 1 ? "camisa" : "camisas"} ·{" "}
                {brl(enviado * rodada.preco_unitario)}. A franqueadora entrará em contato para o
                pagamento.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setEnviado(null);
                  setLinhas([novaLinha()]);
                }}
              >
                Fazer outro pedido
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardContent className="flex gap-4 p-5">
                <img
                  src={camisaLavoura}
                  alt="Camisa da Lavoura"
                  className="h-28 w-28 shrink-0 rounded-lg border border-border object-cover"
                />
                <div>
                  <p className="text-sm text-muted-foreground">Camisa polo oficial Lavoura</p>
                  <p className="mt-1 text-2xl font-semibold">
                    {brl(rodada.preco_unitario)}
                    <span className="text-sm font-normal text-muted-foreground"> / unidade</span>
                  </p>
                  {rodada.tamanhos_indisponiveis.length > 0 && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Tamanho {rodada.tamanhos_indisponiveis.join(", ")} indisponível neste pedido.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-5 p-5">
                <div className="space-y-1.5">
                  <Label>Unidade</Label>
                  <Select value={unidadeId} onValueChange={setUnidadeId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a unidade" />
                    </SelectTrigger>
                    <SelectContent>
                      {unidades.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.numero}
                          {u.nome ? ` — ${u.nome}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label>Camisas</Label>
                  {linhas.map((l, i) => (
                    <div key={l.key} className="space-y-2 rounded-md border border-border p-3">
                      <div className="flex items-center gap-2">
                        <Input
                          placeholder={`Nome de quem vai usar (camisa ${i + 1})`}
                          value={l.nome}
                          maxLength={80}
                          onChange={(e) => setLinha(l.key, { nome: e.target.value })}
                        />
                        {linhas.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => setLinhas((p) => p.filter((x) => x.key !== l.key))}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {(["masculino", "feminino"] as const).map((g) => (
                          <Button
                            key={g}
                            type="button"
                            size="sm"
                            className="flex-1"
                            variant={l.genero === g ? "default" : "outline"}
                            onClick={() => setLinha(l.key, { genero: g })}
                          >
                            {g === "masculino" ? "Masculino" : "Feminino"}
                          </Button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {tamanhos.map((t) => (
                          <Button
                            key={t}
                            type="button"
                            size="sm"
                            className="min-w-12"
                            variant={l.tamanho === t ? "default" : "outline"}
                            onClick={() => setLinha(l.key, { tamanho: t })}
                          >
                            {t}
                          </Button>
                        ))}
                      </div>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => setLinhas((p) => [...p, novaLinha(p[p.length - 1]?.genero)])}
                    disabled={linhas.length >= 60}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Adicionar outra camisa
                  </Button>
                </div>

                <div className="flex items-center justify-between rounded-md bg-muted px-4 py-3 text-sm">
                  <span className="text-muted-foreground">
                    {linhas.length} {linhas.length === 1 ? "camisa" : "camisas"}
                  </span>
                  <span className="font-semibold">Total: {brl(total)}</span>
                </div>

                <Button className="w-full" onClick={enviar} disabled={enviando}>
                  {enviando ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Enviar pedido
                </Button>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
