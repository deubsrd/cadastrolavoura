import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { isTransientDbError, withDbRetry } from "@/lib/db-retry";
import { Plus, Trash2, Users, FileText, Pencil, ArrowRightLeft, Building2, X } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UnidadeDocumentos } from "@/components/admin/UnidadeDocumentos";

export const Route = createFileRoute("/admin/unidades")({
  head: () => ({ meta: [{ title: "Unidades — Lavoura" }] }),
  component: AdminUnidades,
});

type Unidade = {
  id: string;
  numero: string;
  nome: string | null;
  ativo: boolean;
  fase: string;
  created_at: string;
  endereco: string | null;
  cnpj: string | null;
  link_projeto_3d: string | null;
  codigo: string | null;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
};
const FASES = [
  { value: "implantacao", label: "Em implantação" },
  { value: "obra", label: "Em obra" },
  { value: "ativa", label: "Ativa" },
];

type SocioBrief = {
  id: string;
  nome_completo: string;
  tipo: string;
  email: string;
  telefone: string;
  cpf: string;
  /** Todas as unidades do sócio (multifranqueado) */
  unidades: string[];
};

function AdminUnidades() {
  const [rows, setRows] = useState<Unidade[]>([]);
  const [numero, setNumero] = useState("");
  const [nome, setNome] = useState("");
  const [cidadeNova, setCidadeNova] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState<Unidade | null>(null);
  const [socios, setSocios] = useState<SocioBrief[]>([]);
  const [loadingSocios, setLoadingSocios] = useState(false);
  const [editing, setEditing] = useState<Unidade | null>(null);
  const [editForm, setEditForm] = useState({ numero: "", nome: "", endereco: "", cnpj: "", link_projeto_3d: "", codigo: "", bairro: "", cidade: "", uf: "" });
  const [savingEdit, setSavingEdit] = useState(false);

  const [transferindo, setTransferindo] = useState<SocioBrief | null>(null);
  const [destinoId, setDestinoId] = useState("");
  const [savingTransfer, setSavingTransfer] = useState(false);

  const [adicionando, setAdicionando] = useState<SocioBrief | null>(null);
  const [novaUnidadeId, setNovaUnidadeId] = useState("");
  const [savingAdd, setSavingAdd] = useState(false);

  const erroMsg = (error: { message: string }) =>
    isTransientDbError(error) ? "Conexão instável. Tente novamente." : error.message;

  const adicionarUnidade = async () => {
    if (!adicionando || !novaUnidadeId || savingAdd) return;
    const nova = rows.find((r) => r.id === novaUnidadeId);
    if (!nova) return;
    setSavingAdd(true);
    const { error } = await withDbRetry(() =>
      supabase.rpc("socio_adicionar_unidade", { p_socio: adicionando.id, p_unidade: nova.id }),
    );
    setSavingAdd(false);
    if (error) return toast.error(erroMsg(error));
    setSocios((prev) =>
      prev.map((x) => (x.id === adicionando.id ? { ...x, unidades: [...x.unidades, nova.id] } : x)),
    );
    toast.success(`${adicionando.nome_completo} agora também é dono da unidade ${nova.numero}.`);
    setAdicionando(null);
    setNovaUnidadeId("");
  };

  const removerUnidade = async (s: SocioBrief, unidadeId: string) => {
    const u = rows.find((r) => r.id === unidadeId);
    if (!confirm(`Tirar a unidade ${u?.numero ?? ""} de ${s.nome_completo}?`)) return;
    const { error } = await withDbRetry(() =>
      supabase.rpc("socio_remover_unidade", { p_socio: s.id, p_unidade: unidadeId }),
    );
    if (error) return toast.error(erroMsg(error));
    if (unidadeId === selected?.id) {
      setSocios((prev) => prev.filter((x) => x.id !== s.id));
    } else {
      setSocios((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, unidades: x.unidades.filter((id) => id !== unidadeId) } : x)),
      );
    }
    toast.success("Unidade removida do sócio.");
  };

  const mudarFase = async (u: Unidade, fase: string) => {
    const { error } = await withDbRetry(() =>
      supabase.from("unidades").update({ fase }).eq("id", u.id),
    );
    if (error)
      return toast.error(
        isTransientDbError(error) ? "Conexão instável. Tente novamente." : error.message,
      );
    setRows((prev) => prev.map((r) => (r.id === u.id ? { ...r, fase } : r)));
    toast.success("Fase atualizada.");
  };

  const transferir = async () => {
    if (!transferindo || !selected || !destinoId || savingTransfer) return;
    const destino = rows.find((r) => r.id === destinoId);
    if (!destino) return;
    setSavingTransfer(true);
    const { error } = await withDbRetry(() =>
      supabase.rpc("socio_transferir_unidade", {
        p_socio: transferindo.id,
        p_de: selected.id,
        p_para: destino.id,
      }),
    );
    setSavingTransfer(false);
    if (error)
      return toast.error(
        isTransientDbError(error) ? "Conexão instável. Tente novamente." : error.message,
      );
    setSocios((prev) => prev.filter((x) => x.id !== transferindo.id));
    toast.success(`${transferindo.nome_completo} transferido para a unidade ${destino.numero}.`);
    setTransferindo(null);
    setDestinoId("");
  };

  const openEdit = (u: Unidade) => {
    setEditing(u);
    setEditForm({
      numero: u.numero,
      nome: u.nome ?? "",
      endereco: u.endereco ?? "",
      cnpj: u.cnpj ?? "",
      link_projeto_3d: u.link_projeto_3d ?? "",
      codigo: u.codigo ?? "",
      bairro: u.bairro ?? "",
      cidade: u.cidade ?? "",
      uf: u.uf ?? "",
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || savingEdit) return;
    if (!editForm.numero.trim()) return toast.error("Informe o número.");
    setSavingEdit(true);
    const payload = {
      numero: editForm.numero.trim(),
      nome: editForm.nome.trim() || null,
      endereco: editForm.endereco.trim() || null,
      cnpj: editForm.cnpj.trim() || null,
      link_projeto_3d: editForm.link_projeto_3d.trim() || null,
      bairro: editForm.bairro.trim() || null,
      cidade: editForm.cidade.trim() || null,
      uf: editForm.uf.trim().toUpperCase() || null,
      ...(editForm.codigo.trim() ? { codigo: editForm.codigo.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") } : {}),
    };
    const { data, error } = await withDbRetry(() =>
      supabase.from("unidades").update(payload).eq("id", editing.id).select("*").single(),
    );
    setSavingEdit(false);
    if (error)
      return toast.error(
        isTransientDbError(error) ? "Conexão instável. Tente novamente." : error.message,
      );
    setRows((prev) =>
      prev
        .map((r) => (r.id === editing.id ? (data as Unidade) : r))
        .sort((a, b) => a.numero.localeCompare(b.numero)),
    );
    setEditing(null);
    toast.success("Unidade atualizada.");
  };

  const openSocios = async (u: Unidade) => {
    setSelected(u);
    setLoadingSocios(true);
    setSocios([]);
    // Sócios vinculados à unidade (inclui multifranqueados) + todas as unidades de cada um
    const { data, error } = await supabase
      .from("socio_unidades")
      .select(
        "socio:socios(id, nome_completo, tipo, email, telefone, cpf, vinculos:socio_unidades(unidade_id))",
      )
      .eq("unidade_id", u.id);
    setLoadingSocios(false);
    if (error) return toast.error(`Falha ao carregar sócios: ${error.message}`);
    type Linha = {
      socio: (Omit<SocioBrief, "unidades"> & { vinculos: { unidade_id: string }[] }) | null;
    };
    const lista = ((data ?? []) as unknown as Linha[])
      .map((l) => l.socio)
      .filter((x): x is NonNullable<Linha["socio"]> => !!x)
      .map(({ vinculos, ...x }) => ({ ...x, unidades: vinculos.map((v) => v.unidade_id) }))
      .sort((a, b) => a.nome_completo.localeCompare(b.nome_completo));
    setSocios(lista);
  };

  const load = async () => {
    setLoading(true);
    const { data, error } = await withDbRetry(() =>
      supabase.from("unidades").select("*").order("numero"),
    );
    setLoading(false);
    if (error) return toast.error(`Falha ao carregar unidades: ${error.message}`);
    setRows((data ?? []) as Unidade[]);
  };
  useEffect(() => {
    load();
  }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!numero.trim()) return toast.error("Informe o número.");
    setSaving(true);
    try {
      const { data, error } = await withDbRetry(
        () =>
          supabase
            .from("unidades")
            .insert({
              numero: numero.trim(),
              bairro: nome.trim() || null,
              nome: nome.trim() ? `Lavoura ${nome.trim()}` : null,
              cidade: cidadeNova.trim() || null,
            })
            .select("*")
            .single(),
        2,
      );
      if (error)
        return toast.error(
          isTransientDbError(error)
            ? "A conexão demorou demais. Tente novamente em alguns segundos."
            : error.message,
        );
      setNumero("");
      setNome("");
      setCidadeNova("");
      toast.success("Unidade criada.");
      setRows((prev) =>
        [...prev, data as Unidade].sort((a, b) => a.numero.localeCompare(b.numero)),
      );
    } catch {
      toast.error("Não foi possível adicionar a unidade. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (u: Unidade) => {
    const { error } = await withDbRetry(() =>
      supabase.from("unidades").update({ ativo: !u.ativo }).eq("id", u.id),
    );
    if (error)
      return toast.error(
        isTransientDbError(error)
          ? "Conexão com o banco instável. Tente novamente em alguns segundos."
          : error.message,
      );
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir esta unidade?")) return;
    const { error } = await withDbRetry(() => supabase.from("unidades").delete().eq("id", id));
    if (error)
      return toast.error(
        isTransientDbError(error)
          ? "Conexão com o banco instável. Tente novamente em alguns segundos."
          : error.message,
      );
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Unidades</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie as unidades disponíveis para cadastro.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Nova unidade</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={add} className="grid gap-3 sm:grid-cols-[120px_1fr_1fr_auto]">
            <div className="space-y-1">
              <Label htmlFor="numero">Número</Label>
              <Input
                id="numero"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="001"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="nome">Bairro</Label>
              <Input
                id="nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Caimbé"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="cidade-nova">Cidade</Label>
              <Input
                id="cidade-nova"
                value={cidadeNova}
                onChange={(e) => setCidadeNova(e.target.value)}
                placeholder="Boa Vista"
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={saving}>
                <Plus className="mr-2 h-4 w-4" />
                {saving ? "Adicionando..." : "Adicionar"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Unidades cadastradas</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">Nenhuma unidade.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Número</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Fase</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      <button
                        type="button"
                        onClick={() => openSocios(u)}
                        className="text-primary underline-offset-2 hover:underline"
                      >
                        {u.numero}
                      </button>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{u.codigo ?? "—"}</TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => openSocios(u)}
                        className="hover:underline"
                      >
                        {u.nome ?? "—"}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Select value={u.fase} onValueChange={(v) => mudarFase(u, v)}>
                          <SelectTrigger className="h-8 w-[150px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FASES.map((f) => (
                              <SelectItem key={f.value} value={f.value}>
                                {f.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {!u.ativo && <Badge variant="secondary">Cadastro fechado</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openSocios(u)}
                        title="Ver sócios"
                      >
                        <Users className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openSocios(u)}
                        title="Documentos"
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => openEdit(u)} title="Editar">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggle(u)}>
                        {u.ativo ? "Fechar cadastro" : "Abrir cadastro"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => remove(u.id)} title="Excluir">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[85vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Unidade {selected?.numero}</DialogTitle>
            <DialogDescription>{selected?.nome ?? "Sem nome cadastrado"}</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="socios" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="socios">Sócios</TabsTrigger>
              <TabsTrigger value="documentos">Documentos</TabsTrigger>
            </TabsList>
            <TabsContent value="socios" className="mt-4">
              {loadingSocios ? (
                <div className="space-y-2 p-4">
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ) : socios.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
                  Nenhum sócio vinculado a esta unidade.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Unidades</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {socios.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.nome_completo}</TableCell>
                        <TableCell>
                          <Badge variant={s.tipo === "administrador" ? "default" : "secondary"}>
                            {s.tipo}
                          </Badge>
                        </TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell>{s.telefone}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {s.unidades.map((id) => {
                              const u = rows.find((r) => r.id === id);
                              return (
                                <Badge
                                  key={id}
                                  variant={id === selected?.id ? "default" : "outline"}
                                  className="gap-1"
                                  title={u?.nome ?? undefined}
                                >
                                  {u?.numero ?? "?"}
                                  {s.unidades.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removerUnidade(s, id)}
                                      aria-label={`Tirar a unidade ${u?.numero ?? ""}`}
                                      className="opacity-60 hover:opacity-100"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  )}
                                </Badge>
                              );
                            })}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setTransferindo(s);
                                setDestinoId("");
                              }}
                            >
                              <ArrowRightLeft className="mr-1 h-3 w-3" /> Transferir
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAdicionando(s);
                                setNovaUnidadeId("");
                              }}
                            >
                              <Building2 className="mr-1 h-3 w-3" /> Adicionar unidade
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </TabsContent>
            <TabsContent value="documentos" className="mt-4">
              {selected && <UnidadeDocumentos unidadeId={selected.id} />}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <Dialog open={!!transferindo} onOpenChange={(o) => !o && setTransferindo(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transferir franqueado</DialogTitle>
            <DialogDescription>
              {transferindo?.nome_completo} sai da unidade {selected?.numero} e passa a pertencer à
              unidade escolhida. O acesso dele ao app muda para a nova unidade.
            </DialogDescription>
          </DialogHeader>
          <Select value={destinoId} onValueChange={setDestinoId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha a unidade de destino" />
            </SelectTrigger>
            <SelectContent>
              {rows
                .filter((r) => !transferindo?.unidades.includes(r.id))
                .map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.numero}
                    {r.nome ? ` — ${r.nome}` : ""}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setTransferindo(null)} disabled={savingTransfer}>
              Cancelar
            </Button>
            <Button onClick={transferir} disabled={!destinoId || savingTransfer}>
              {savingTransfer ? "Transferindo..." : "Transferir"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!adicionando} onOpenChange={(o) => !o && setAdicionando(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Adicionar unidade (multifranqueado)</DialogTitle>
            <DialogDescription>
              {adicionando?.nome_completo} continua nas unidades atuais e passa a ser dono também da
              unidade escolhida. No app, ele troca de unidade por um seletor no menu.
            </DialogDescription>
          </DialogHeader>
          <Select value={novaUnidadeId} onValueChange={setNovaUnidadeId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolha a unidade" />
            </SelectTrigger>
            <SelectContent>
              {rows
                .filter((r) => !adicionando?.unidades.includes(r.id))
                .map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.numero}
                    {r.nome ? ` — ${r.nome}` : ""}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAdicionando(null)} disabled={savingAdd}>
              Cancelar
            </Button>
            <Button onClick={adicionarUnidade} disabled={!novaUnidadeId || savingAdd}>
              {savingAdd ? "Adicionando..." : "Adicionar unidade"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar unidade</DialogTitle>
            <DialogDescription>Atualize as informações da unidade.</DialogDescription>
          </DialogHeader>
          <form onSubmit={saveEdit} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
              <div className="space-y-1">
                <Label htmlFor="edit-numero">Número</Label>
                <Input
                  id="edit-numero"
                  value={editForm.numero}
                  onChange={(e) => setEditForm((f) => ({ ...f, numero: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-nome">Nome</Label>
                <Input
                  id="edit-nome"
                  value={editForm.nome}
                  onChange={(e) => setEditForm((f) => ({ ...f, nome: e.target.value }))}
                  placeholder="Lavoura Centro"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_70px]">
              <div className="space-y-1">
                <Label htmlFor="edit-bairro">Bairro</Label>
                <Input id="edit-bairro" value={editForm.bairro} onChange={(e) => setEditForm((f) => ({ ...f, bairro: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-cidade">Cidade</Label>
                <Input id="edit-cidade" value={editForm.cidade} onChange={(e) => setEditForm((f) => ({ ...f, cidade: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="edit-uf">UF</Label>
                <Input id="edit-uf" maxLength={2} value={editForm.uf} onChange={(e) => setEditForm((f) => ({ ...f, uf: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-codigo">Código (link da unidade)</Label>
              <Input id="edit-codigo" value={editForm.codigo} onChange={(e) => setEditForm((f) => ({ ...f, codigo: e.target.value }))} placeholder="caimbe-006" />
              <p className="text-xs text-muted-foreground">Mudar o código muda o endereço do link da unidade.</p>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-cnpj">CNPJ</Label>
              <Input
                id="edit-cnpj"
                value={editForm.cnpj}
                onChange={(e) => setEditForm((f) => ({ ...f, cnpj: e.target.value }))}
                placeholder="00.000.000/0000-00"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-endereco">Endereço</Label>
              <Textarea
                id="edit-endereco"
                value={editForm.endereco}
                onChange={(e) => setEditForm((f) => ({ ...f, endereco: e.target.value }))}
                placeholder="Rua, número, bairro, cidade - UF"
                rows={3}
              />
              <Label htmlFor="edit-link3d">Link do Projeto 3D</Label>
              <Input
                id="edit-link3d"
                placeholder="https://..."
                value={editForm.link_projeto_3d}
                onChange={(e) => setEditForm((f) => ({ ...f, link_projeto_3d: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? "Salvando..." : "Salvar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
