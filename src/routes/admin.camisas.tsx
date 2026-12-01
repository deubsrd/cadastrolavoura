import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileDown, CheckCircle2, Clock } from "lucide-react";
import jsPDF from "jspdf";
import camisaLavoura from "@/assets/camisa-lavoura.png";

export const Route = createFileRoute("/admin/camisas")({
  head: () => ({ meta: [{ title: "Pedidos de camisa — Admin" }] }),
  component: AdminCamisas,
});

const TAMANHOS = ["PP", "P", "M", "G", "GG", "XG"] as const;
const GENEROS = [
  { value: "masculino", label: "Masculino" },
  { value: "feminino", label: "Feminino" },
] as const;

function chave(genero: string, tamanho: string) {
  return `${genero}:${tamanho}`;
}

type Rodada = {
  id: string;
  numero: number;
  preco_unitario: number;
  tamanhos_indisponiveis: string[];
  status: "aberta" | "encerrada";
};

const brl = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`;

type PedidoPublico = {
  id: string;
  rodada_id: string;
  unidade_id: string;
  nome: string;
  genero: string;
  tamanho: string;
  pago: boolean;
  created_at: string;
  unidades: { numero: string; nome: string | null } | null;
};

type Item = { tamanho: string; quantidade: number; genero: string };
type Pedido = {
  id: string;
  status: "pendente" | "atendido";
  pago: boolean;
  rodada_id: string;
  created_at: string;
  socios: { nome_completo: string } | null;
  unidades: { numero: string; nome: string | null } | null;
  camisa_pedido_itens: Item[];
};

function imageToDataUrl(src: string): Promise<string | null> {
  return fetch(src)
    .then((res) => res.blob())
    .then(
      (blob) =>
        new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        }),
    )
    .catch(() => null);
}

function AdminCamisas() {
  const [todosPedidos, setTodosPedidos] = useState<Pedido[]>([]);
  const [todosPublicos, setTodosPublicos] = useState<PedidoPublico[]>([]);
  const [rodadas, setRodadas] = useState<Rodada[]>([]);
  const [rodadaId, setRodadaId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const rodada = rodadas.find((r) => r.id === rodadaId) ?? null;
  const PRECO_UNITARIO = rodada?.preco_unitario ?? 0;
  const pedidos = useMemo(
    () => todosPedidos.filter((p) => p.rodada_id === rodadaId),
    [todosPedidos, rodadaId],
  );

  const publicos = useMemo(
    () => todosPublicos.filter((p) => p.rodada_id === rodadaId),
    [todosPublicos, rodadaId],
  );
  const publicosPorUnidade = useMemo(() => {
    const m = new Map<string, { label: string; itens: PedidoPublico[] }>();
    for (const p of publicos) {
      const label = p.unidades
        ? `${p.unidades.numero}${p.unidades.nome ? " — " + p.unidades.nome : ""}`
        : "—";
      const g = m.get(p.unidade_id) ?? { label, itens: [] };
      g.itens.push(p);
      m.set(p.unidade_id, g);
    }
    return [...m.entries()].map(([unidadeId, g]) => ({ unidadeId, ...g }));
  }, [publicos]);

  const load = async () => {
    setLoading(true);
    const { data: pubs } = await supabase
      .from("camisa_pedidos_publicos")
      .select(
        "id, rodada_id, unidade_id, nome, genero, tamanho, pago, created_at, unidades(numero, nome)",
      )
      .order("created_at", { ascending: true });
    setTodosPublicos((pubs as unknown as PedidoPublico[]) ?? []);
    const { data: rods } = await supabase
      .from("camisa_rodadas")
      .select("id, numero, preco_unitario, tamanhos_indisponiveis, status")
      .order("numero", { ascending: false });
    const lista = ((rods as unknown as Rodada[]) ?? []).map((r) => ({
      ...r,
      preco_unitario: Number(r.preco_unitario),
    }));
    setRodadas(lista);
    setRodadaId((cur) => cur ?? (lista.find((r) => r.status === "aberta") ?? lista[0])?.id ?? null);
    const { data, error } = await supabase
      .from("camisa_pedidos")
      .select(
        "id, status, pago, rodada_id, created_at, socios(nome_completo), unidades(numero, nome), camisa_pedido_itens(tamanho, quantidade, genero)",
      )
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    setTodosPedidos((data as unknown as Pedido[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const totaisPorGeneroTamanho = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const g of GENEROS) for (const t of TAMANHOS) totals[chave(g.value, t)] = 0;
    for (const p of pedidos) {
      for (const i of p.camisa_pedido_itens) {
        const k = chave(i.genero, i.tamanho);
        totals[k] = (totals[k] ?? 0) + i.quantidade;
      }
    }
    for (const i of publicos) {
      const k = chave(i.genero, i.tamanho);
      totals[k] = (totals[k] ?? 0) + 1;
    }
    return totals;
  }, [pedidos, publicos]);

  const totalGeral = Object.values(totaisPorGeneroTamanho).reduce((a, b) => a + b, 0);

  async function handleMarcarAtendido(id: string) {
    const { error } = await supabase
      .from("camisa_pedidos")
      .update({ status: "atendido" })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setTodosPedidos((prev) => prev.map((p) => (p.id === id ? { ...p, status: "atendido" } : p)));
  }

  async function handleTogglePago(p: Pedido) {
    const pago = !p.pago;
    const { error } = await supabase
      .from("camisa_pedidos")
      .update({ pago, pago_em: pago ? new Date().toISOString() : null })
      .eq("id", p.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setTodosPedidos((prev) => prev.map((x) => (x.id === p.id ? { ...x, pago } : x)));
  }

  async function handleToggleRodada() {
    if (!rodada) return;
    const status = rodada.status === "aberta" ? "encerrada" : "aberta";
    const { error } = await supabase.from("camisa_rodadas").update({ status }).eq("id", rodada.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setRodadas((prev) => prev.map((r) => (r.id === rodada.id ? { ...r, status } : r)));
    toast.success(status === "aberta" ? "Pedidos reabertos." : "Pedidos encerrados.");
  }

  async function handleTogglePagoUnidade(unidadeId: string, pago: boolean) {
    if (!rodadaId) return;
    const { error } = await supabase
      .from("camisa_pedidos_publicos")
      .update({ pago, pago_em: pago ? new Date().toISOString() : null })
      .eq("rodada_id", rodadaId)
      .eq("unidade_id", unidadeId);
    if (error) {
      toast.error(error.message);
      return;
    }
    setTodosPublicos((prev) =>
      prev.map((x) =>
        x.rodada_id === rodadaId && x.unidade_id === unidadeId ? { ...x, pago } : x,
      ),
    );
  }

  const totalPago =
    pedidos
      .filter((p) => p.pago)
      .reduce(
        (s, p) => s + p.camisa_pedido_itens.reduce((a, i) => a + i.quantidade, 0) * PRECO_UNITARIO,
        0,
      ) +
    publicos.filter((p) => p.pago).length * PRECO_UNITARIO;
  const totalAReceber = totalGeral * PRECO_UNITARIO - totalPago;

  async function handleExportarPDF() {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 40;
    let y = 50;

    const ensureSpace = (need: number) => {
      if (y + need > pageH - 40) {
        doc.addPage();
        y = 50;
      }
    };

    const imgData = await imageToDataUrl(camisaLavoura);
    if (imgData) {
      try {
        doc.addImage(imgData, "PNG", pageW - marginX - 70, 40, 70, 70);
      } catch {
        // se a imagem falhar por algum motivo, segue o PDF sem ela
      }
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Pedido de Camisas — Lavoura", marginX, y);
    y += 8;
    doc.setDrawColor(57, 79, 62);
    doc.setLineWidth(1);
    doc.line(marginX, y, pageW - marginX - 80, y);
    y += 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Gerado em ${new Date().toLocaleString("pt-BR")}`, marginX, y);
    y += 8;
    doc.text(
      `Pedido nº ${rodada?.numero ?? "—"} — Valor unitário: ${brl(PRECO_UNITARIO)}`,
      marginX,
      y,
    );
    y += 24;
    doc.setTextColor(0);

    // Totais por gênero + tamanho
    for (const g of GENEROS) {
      ensureSpace(30);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(57, 79, 62);
      doc.text(`Total consolidado — ${g.label}`, marginX, y);
      y += 6;
      doc.setDrawColor(220);
      doc.line(marginX, y, pageW - marginX, y);
      y += 16;
      doc.setTextColor(0);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      let subtotalGenero = 0;
      for (const t of TAMANHOS) {
        ensureSpace(18);
        const qtd = totaisPorGeneroTamanho[chave(g.value, t)] ?? 0;
        subtotalGenero += qtd;
        doc.text(t, marginX, y);
        doc.text(String(qtd), marginX + 60, y);
        doc.text(`R$ ${(qtd * PRECO_UNITARIO).toFixed(2).replace(".", ",")}`, marginX + 120, y);
        y += 16;
      }
      ensureSpace(20);
      doc.setFont("helvetica", "bold");
      doc.text(`Subtotal ${g.label}`, marginX, y);
      doc.text(String(subtotalGenero), marginX + 60, y);
      doc.text(
        `R$ ${(subtotalGenero * PRECO_UNITARIO).toFixed(2).replace(".", ",")}`,
        marginX + 120,
        y,
      );
      y += 26;
    }

    ensureSpace(20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Total geral", marginX, y);
    doc.text(String(totalGeral), marginX + 60, y);
    doc.text(`R$ ${(totalGeral * PRECO_UNITARIO).toFixed(2).replace(".", ",")}`, marginX + 120, y);
    y += 30;

    // Detalhe por pedido/unidade
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(57, 79, 62);
    ensureSpace(30);
    doc.text("Detalhamento por unidade", marginX, y);
    y += 6;
    doc.setDrawColor(220);
    doc.line(marginX, y, pageW - marginX, y);
    y += 16;
    doc.setTextColor(0);

    for (const p of pedidos) {
      ensureSpace(40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      const unidadeLabel = p.unidades
        ? `Unidade ${p.unidades.numero}${p.unidades.nome ? " — " + p.unidades.nome : ""}`
        : "Unidade —";
      doc.text(`${unidadeLabel} (${p.socios?.nome_completo ?? "—"})`, marginX, y);
      y += 14;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const resumo = p.camisa_pedido_itens
        .map((i) => `${i.quantidade}× ${i.tamanho} (${i.genero === "feminino" ? "Fem" : "Masc"})`)
        .join(", ");
      const dataStr = new Date(p.created_at).toLocaleDateString("pt-BR");
      const lines = doc.splitTextToSize(
        `${resumo} — ${dataStr} — ${p.status === "atendido" ? "Atendido" : "Pendente"} — ${p.pago ? "PAGO" : "NÃO PAGO"}`,
        pageW - marginX * 2,
      );
      doc.text(lines, marginX, y);
      y += lines.length * 13 + 10;
    }

    for (const g of publicosPorUnidade) {
      ensureSpace(40);
      const pagas = g.itens.filter((i) => i.pago).length;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(
        `Unidade ${g.label} (link) — ${g.itens.length} camisa(s) — ${pagas === g.itens.length ? "PAGO" : "NÃO PAGO"}`,
        marginX,
        y,
      );
      y += 14;
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(
        g.itens
          .map((i) => `${i.nome} (${i.tamanho}, ${i.genero === "feminino" ? "Fem" : "Masc"})`)
          .join("; "),
        pageW - marginX * 2,
      );
      doc.text(lines, marginX, y);
      y += lines.length * 13 + 10;
    }

    doc.save(
      `pedido-camisas-lavoura-${rodada ? "pedido" + rodada.numero + "-" : ""}${new Date().toISOString().slice(0, 10)}.pdf`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-foreground">Pedidos de Camisa</h1>
        <Button
          onClick={handleExportarPDF}
          disabled={pedidos.length === 0 && publicos.length === 0}
        >
          <FileDown className="mr-2 h-4 w-4" /> Exportar PDF
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {rodadas.map((r) => (
          <Button
            key={r.id}
            size="sm"
            variant={r.id === rodadaId ? "default" : "outline"}
            onClick={() => setRodadaId(r.id)}
          >
            Pedido nº {r.numero} · {r.status === "aberta" ? "Aberto" : "Encerrado"}
          </Button>
        ))}
        {rodada && (
          <Button size="sm" variant="ghost" onClick={handleToggleRodada}>
            {rodada.status === "aberta" ? "Encerrar pedidos" : "Reabrir pedidos"}
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <img
            src={camisaLavoura}
            alt="Camisa da Lavoura"
            className="h-32 w-32 shrink-0 rounded-lg border border-border object-cover"
          />
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Camisa polo oficial Lavoura</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">
              {brl(PRECO_UNITARIO)}
              <span className="text-sm font-normal text-muted-foreground"> / unidade</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {totalGeral} {totalGeral === 1 ? "camisa pedida" : "camisas pedidas"} no total — R${" "}
              {(totalGeral * PRECO_UNITARIO).toFixed(2).replace(".", ",")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Recebido: {brl(totalPago)} · A receber: {brl(totalAReceber)}
            </p>
            {rodada && rodada.tamanhos_indisponiveis.length > 0 && (
              <p className="mt-1 text-sm text-muted-foreground">
                Tamanho {rodada.tamanhos_indisponiveis.join(", ")} indisponível neste pedido.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Total consolidado por gênero e tamanho</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {GENEROS.map((g) => (
            <div key={g.value}>
              <p className="mb-2 text-sm font-medium text-foreground">{g.label}</p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                {TAMANHOS.filter((t) => !rodada?.tamanhos_indisponiveis.includes(t)).map((t) => (
                  <div
                    key={chave(g.value, t)}
                    className="rounded-md border border-border p-3 text-center"
                  >
                    <p className="text-xs font-medium text-muted-foreground">{t}</p>
                    <p className="text-xl font-semibold text-foreground">
                      {totaisPorGeneroTamanho[chave(g.value, t)] ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pedidos pelo link (sem login)</CardTitle>
          <p className="text-xs text-muted-foreground">
            Link para o grupo: {typeof window !== "undefined" ? window.location.origin : ""}/camisas
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {publicosPorUnidade.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum pedido pelo link neste pedido ainda.
            </p>
          ) : (
            publicosPorUnidade.map((g) => {
              const pago = g.itens.every((i) => i.pago);
              return (
                <div
                  key={g.unidadeId}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      Unidade {g.label} · {g.itens.length}{" "}
                      {g.itens.length === 1 ? "camisa" : "camisas"} ·{" "}
                      {brl(g.itens.length * PRECO_UNITARIO)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {g.itens
                        .map(
                          (i) =>
                            `${i.nome} — ${i.tamanho} (${i.genero === "feminino" ? "Fem" : "Masc"})`,
                        )
                        .join("; ")}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={pago ? "default" : "destructive"}
                    onClick={() => handleTogglePagoUnidade(g.unidadeId, !pago)}
                  >
                    {pago ? "Pago ✓" : "Não pago"}
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pedidos por unidade</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : pedidos.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum pedido de camisa ainda.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Sócio</TableHead>
                  <TableHead>Itens</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pagamento</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {pedidos.map((p) => {
                  const qtd = p.camisa_pedido_itens.reduce((s, i) => s + i.quantidade, 0);
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        {p.unidades
                          ? `${p.unidades.numero}${p.unidades.nome ? " — " + p.unidades.nome : ""}`
                          : "—"}
                      </TableCell>
                      <TableCell>{p.socios?.nome_completo ?? "—"}</TableCell>
                      <TableCell>
                        {p.camisa_pedido_itens
                          .map(
                            (i) =>
                              `${i.quantidade}× ${i.tamanho} (${i.genero === "feminino" ? "Fem" : "Masc"})`,
                          )
                          .join(", ")}
                      </TableCell>
                      <TableCell>{new Date(p.created_at).toLocaleDateString("pt-BR")}</TableCell>
                      <TableCell>
                        R$ {(qtd * PRECO_UNITARIO).toFixed(2).replace(".", ",")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={p.status === "atendido" ? "outline" : "secondary"}>
                          {p.status === "atendido" ? (
                            <>
                              <CheckCircle2 className="mr-1 h-3 w-3" /> Atendido
                            </>
                          ) : (
                            <>
                              <Clock className="mr-1 h-3 w-3" /> Pendente
                            </>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant={p.pago ? "default" : "destructive"}
                          onClick={() => handleTogglePago(p)}
                        >
                          {p.pago ? "Pago ✓" : "Não pago"}
                        </Button>
                      </TableCell>
                      <TableCell>
                        {p.status !== "atendido" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleMarcarAtendido(p.id)}
                          >
                            Marcar atendido
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
