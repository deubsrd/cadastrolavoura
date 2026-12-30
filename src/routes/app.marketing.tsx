import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useFranqueado } from "@/hooks/use-franqueado";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Loader2,
  ImageIcon,
  Download,
  CalendarDays,
  History,
  Plus,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Link2 } from "lucide-react";
import { LinkEditor } from "@/components/unidade/LinkEditor";
import { Calendario2027Tab } from "@/components/marketing/Calendario2027Tab";
import { cancelarPost, postsDaUnidade, type PostInstagram } from "@/lib/instagram";

export const Route = createFileRoute("/app/marketing")({
  head: () => ({ meta: [{ title: "Marketing — Sistema Lavoura" }] }),
  component: MarketingPage,
});

const PILLAR_LABEL: Record<string, string> = {
  conhecer: "Conhecer",
  gostar: "Gostar",
  confiar: "Confiar",
  comprar: "Comprar",
};

async function invoke<T>(fn: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(fn, { body });
  if (error) {
    // supabase-js só devolve uma mensagem genérica em error.message quando a
    // function responde um status != 2xx ("Edge Function returned a non-2xx
    // status code") — a mensagem real que a nossa function mandou fica no
    // corpo da resposta, acessível via error.context (um objeto Response).
    const context = (error as { context?: Response }).context;
    let message = error.message ?? "Falha ao chamar a função.";
    if (context) {
      try {
        const parsed = await context.clone().json();
        // Nossas próprias functions respondem { error: "..." }; um bloqueio
        // do gateway do Supabase (antes de chegar no nosso código, ex: JWT
        // inválido) responde { message: "...", code: ... } — cobrindo os
        // dois formatos em vez de só um.
        message = parsed?.error ?? parsed?.message ?? message;
      } catch {
        // corpo não era JSON — mantém a mensagem genérica
      }
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data as T;
}

function MarketingPage() {
  const { unidadeId } = useFranqueado();
  const [activeTab, setActiveTab] = useState("link");

  // Volta da conexão com o Instagram (feita pelo Turbo): avisa e abre o Calendário.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("instagram") === "ok") {
      toast.success("Instagram conectado! Agora dá para programar e postar direto do Calendário.");
      setActiveTab("calendario2027");
    } else if (q.get("instagram_erro")) {
      toast.error(`Instagram não conectado: ${q.get("instagram_erro")}`);
      setActiveTab("calendario2027");
    } else return;
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  return (
    <div className={
        activeTab === "calendario2027"
          ? "mx-auto max-w-6xl space-y-6"
          : activeTab === "link"
            ? "mx-auto max-w-5xl space-y-6"
            : "mx-auto max-w-2xl space-y-6"
      }>
      <div className="lv-rise">
        <p className="lv-kicker">Marketing da unidade</p>
        <h1 className="lv-title text-3xl md:text-4xl">
          <span className="lv-tarja">Marketing</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          O link da sua unidade, o calendário de posts de 2027 e o que já foi publicado.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => {
          setActiveTab(v);
          // No celular as abas rolam para o lado: centraliza a escolhida.
          requestAnimationFrame(() => {
            const faixa = document.querySelector<HTMLElement>(".mkt-abas");
            const on = faixa?.querySelector<HTMLElement>("[data-state=active]");
            if (faixa && on)
              faixa.scrollLeft += on.getBoundingClientRect().left - faixa.getBoundingClientRect().left - 40;
          });
        }}
      >
        <TabsList className="mkt-abas">
          <TabsTrigger value="link">
            <Link2 className="mr-1.5 h-4 w-4" /> Link da unidade
          </TabsTrigger>
          <TabsTrigger value="calendario2027">
            <CalendarDays className="mr-1.5 h-4 w-4" /> Calendário 2027
          </TabsTrigger>
          <TabsTrigger value="calendario">
            <CalendarDays className="mr-1.5 h-4 w-4" /> Minhas ideias
          </TabsTrigger>
          <TabsTrigger value="historico">
            <History className="mr-1.5 h-4 w-4" /> Histórico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="link" className="mt-4">
          {unidadeId ? (
            <LinkEditor unidadeId={unidadeId} />
          ) : (
            <p className="text-sm text-muted-foreground">Sua unidade ainda não foi vinculada.</p>
          )}
        </TabsContent>

        <TabsContent value="calendario2027" className="mt-4">
          <Calendario2027Tab unidadeId={unidadeId} />
        </TabsContent>

        <TabsContent value="calendario" className="mt-4">
          <CalendarioTab />
        </TabsContent>

        <TabsContent value="historico" className="mt-4">
          <div className="space-y-6">
            {unidadeId && <NoInstagram unidadeId={unidadeId} />}
            <HistoricoTab unidadeId={unidadeId} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Aba: Calendário editorial
// ---------------------------------------------------------------------------
type CalendarioEntry = {
  id: string;
  mes: string;
  pilar: string;
  tema: string;
  status: "planejado" | "publicado";
};

function CalendarioTab() {
  const { socio } = useFranqueado();
  const [entries, setEntries] = useState<CalendarioEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [novoMes, setNovoMes] = useState(() => new Date().toISOString().slice(0, 7)); // AAAA-MM
  const [novoPilar, setNovoPilar] = useState("conhecer");
  const [novoTema, setNovoTema] = useState("");
  const [salvando, setSalvando] = useState(false);

  const load = async () => {
    if (!socio) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("marketing_calendario")
      .select("id, mes, pilar, tema, status")
      .eq("socio_id", socio.id)
      .order("mes", { ascending: true });
    if (error) toast.error(error.message);
    setEntries((data as CalendarioEntry[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socio?.id]);

  async function handleAdicionar() {
    if (!socio || !novoTema.trim()) return;
    setSalvando(true);
    const { error } = await supabase.from("marketing_calendario").insert({
      socio_id: socio.id,
      mes: `${novoMes}-01`,
      pilar: novoPilar,
      tema: novoTema.trim(),
    });
    setSalvando(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setNovoTema("");
    load();
  }

  async function handleExcluir(id: string) {
    const { error } = await supabase.from("marketing_calendario").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  async function handleMarcarPublicado(id: string) {
    const { error } = await supabase
      .from("marketing_calendario")
      .update({ status: "publicado" })
      .eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status: "publicado" } : e)));
  }

  const grouped = entries.reduce<Record<string, CalendarioEntry[]>>((acc, e) => {
    (acc[e.mes] ??= []).push(e);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Planejar novo tema</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="month"
              value={novoMes}
              onChange={(e) => setNovoMes(e.target.value)}
            />
            <Select value={novoPilar} onValueChange={setNovoPilar}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PILLAR_LABEL).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Textarea
            placeholder="Tema ou ideia do post (ex: promoção de aniversário da unidade)"
            value={novoTema}
            onChange={(e) => setNovoTema(e.target.value)}
            rows={2}
          />
          <Button onClick={handleAdicionar} disabled={!novoTema.trim() || salvando} size="sm">
            {salvando ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Plus className="mr-2 h-4 w-4" />
            )}
            Adicionar ao calendário
          </Button>
        </CardContent>
      </Card>

      {loading ? (
        <Skeleton className="h-32 w-full" />
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum tema planejado ainda. Adicione ideias acima pra organizar os próximos posts.
        </p>
      ) : (
        Object.entries(grouped).map(([mes, itens]) => (
          <div key={mes} className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">
              {new Date(`${mes}T00:00:00`).toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
            </h3>
            {itens.map((entry) => (
              <Card key={entry.id}>
                <CardContent className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <div className="mb-1 flex items-center gap-2">
                      <Badge variant={entry.pilar === "comprar" ? "default" : "secondary"}>
                        {PILLAR_LABEL[entry.pilar] ?? entry.pilar}
                      </Badge>
                      {entry.status === "publicado" && (
                        <Badge variant="outline" className="text-success">
                          <CheckCircle2 className="mr-1 h-3 w-3" /> Publicado
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-foreground">{entry.tema}</p>
                  </div>
                  <div className="flex gap-2">
                    {entry.status !== "publicado" && (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleMarcarPublicado(entry.id)}
                        >
                          Marcar publicado
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => handleExcluir(entry.id)}>
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ))
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Aba: Histórico
// ---------------------------------------------------------------------------
type HistoricoPost = {
  id: string;
  data_post: string;
  peca: "carrossel" | "post1" | "post2" | "story";
  versao: string;
  slide: number;
  titulo: string | null;
  legenda: string | null;
  image_path: string;
  updated_at: string;
  url?: string;
};

const PECA_NOME: Record<string, string> = {
  carrossel: "Carrossel",
  post1: "Post 1",
  post2: "Post 2",
  story: "Story",
};

/** Agrupa as artes salvas por dia de postagem e por peça (o carrossel junta os slides). */
function agrupar(posts: HistoricoPost[]) {
  const grupos = new Map<string, HistoricoPost[]>();
  for (const p of posts) {
    const k = `${p.data_post}|${p.peca}|${p.versao}`;
    grupos.set(k, [...(grupos.get(k) ?? []), p]);
  }
  return [...grupos.values()].map((g) => g.sort((a, b) => a.slide - b.slide));
}

const STATUS_IG: Record<string, { rotulo: string; cor: string }> = {
  aprovado: { rotulo: "Programado", cor: "bg-sky-100 text-sky-800" },
  rascunho: { rotulo: "Rascunho", cor: "bg-muted text-muted-foreground" },
  publicando: { rotulo: "Publicando", cor: "bg-amber-100 text-amber-800" },
  processando: { rotulo: "Publicando", cor: "bg-amber-100 text-amber-800" },
  publicado: { rotulo: "Publicado", cor: "bg-emerald-100 text-emerald-800" },
  erro: { rotulo: "Erro", cor: "bg-red-100 text-red-800" },
};

/** Posts mandados para o Instagram pelo Calendário: programados, publicados e com erro. */
function NoInstagram({ unidadeId }: { unidadeId: string }) {
  const [posts, setPosts] = useState<PostInstagram[] | null>(null);
  useEffect(() => {
    postsDaUnidade(unidadeId)
      .then(setPosts)
      .catch(() => setPosts([]));
  }, [unidadeId]);
  if (!posts?.length) return null;
  const quando = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleString("pt-BR", {
          weekday: "short",
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";
  return (
    <div className="space-y-2">
      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-muted-foreground">No Instagram</p>
      {posts.map((p) => {
        const st = STATUS_IG[p.status] ?? { rotulo: p.status, cor: "bg-muted" };
        return (
          <Card key={p.id}>
            <CardContent className="flex gap-3 p-3">
              {p.capa ? (
                <img src={p.capa} alt="" className="h-20 w-16 shrink-0 rounded-md border object-cover" />
              ) : (
                <div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-md border border-dashed">
                  <ImageIcon className="h-4 w-4" />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${st.cor}`}>{st.rotulo}</span>
                  <span className="text-xs text-muted-foreground">
                    {p.tipo === "carrossel" ? `Carrossel · ${p.imagens} slides` : p.tipo === "story" ? "Story" : "Post"} ·{" "}
                    {p.status === "publicado" ? quando(p.publicado_em) : quando(p.agendado_para)}
                  </span>
                </div>
                {p.titulo && <p className="truncate text-sm font-semibold">{p.titulo}</p>}
                {p.erro && p.status === "erro" && <p className="text-xs text-red-700">{p.erro}</p>}
                <div className="flex gap-3 text-xs font-semibold">
                  {p.permalink && (
                    <a href={p.permalink} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Ver no Instagram
                    </a>
                  )}
                  {["aprovado", "rascunho", "erro"].includes(p.status) && (
                    <button
                      type="button"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={async () => {
                        if (!confirm("Cancelar este post? Ele não vai mais sair no Instagram.")) return;
                        try {
                          await cancelarPost(p.id);
                          setPosts((x) => (x ?? []).filter((y) => y.id !== p.id));
                          toast.success("Post cancelado.");
                        } catch (e) {
                          toast.error(e instanceof Error ? e.message : "Não foi possível cancelar.");
                        }
                      }}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function HistoricoTab({ unidadeId }: { unidadeId: string | null }) {
  const [posts, setPosts] = useState<HistoricoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!unidadeId) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("calendario_posts")
        .select("id, data_post, peca, versao, slide, titulo, legenda, image_path, updated_at")
        .eq("unidade_id", unidadeId)
        .order("data_post", { ascending: false })
        .order("peca")
        .limit(300);
      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }
      const lista = (data ?? []) as HistoricoPost[];
      if (lista.length) {
        const { data: urls } = await supabase.storage
          .from("marketing-posts")
          .createSignedUrls(
            lista.map((p) => p.image_path),
            60 * 60,
          );
        const porPath = new Map((urls ?? []).map((u) => [u.path, u.signedUrl]));
        lista.forEach((p) => (p.url = porPath.get(p.image_path) ?? undefined));
      }
      setPosts(lista);
      setLoading(false);
    })();
  }, [unidadeId]);

  async function apagar(grupo: HistoricoPost[]) {
    if (!confirm("Tirar esta arte do histórico?")) return;
    await supabase.storage.from("marketing-posts").remove(grupo.map((p) => p.image_path));
    const { error } = await supabase
      .from("calendario_posts")
      .delete()
      .in(
        "id",
        grupo.map((p) => p.id),
      );
    if (error) return toast.error(error.message);
    setPosts((x) => x.filter((p) => !grupo.some((g) => g.id === p.id)));
  }

  if (loading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error) {
    return <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>;
  }

  if (posts.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          Nenhuma arte guardada ainda. Toda arte que você salvar no <b>Calendário 2027</b> (slides
          do carrossel e posts) aparece aqui, para baixar de novo quando quiser.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {agrupar(posts).map((g) => {
        const p = g[0];
        const data = new Date(`${p.data_post}T12:00:00`).toLocaleDateString("pt-BR", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        });
        return (
          <Card key={`${p.data_post}-${p.peca}-${p.versao}`}>
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{PECA_NOME[p.peca] ?? p.peca}</Badge>
                <Badge variant="outline">Versão {p.versao}</Badge>
                <span className="text-xs text-muted-foreground">Postagem de {data}</span>
                <button
                  type="button"
                  onClick={() => apagar(g)}
                  className="ml-auto text-xs text-muted-foreground hover:text-destructive"
                >
                  Tirar do histórico
                </button>
              </div>
              {p.titulo && <p className="text-sm font-semibold">{p.titulo}</p>}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {g.map((x) =>
                  x.url ? (
                    <a
                      key={x.id}
                      href={x.url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative shrink-0"
                      title="Baixar PNG"
                    >
                      <img
                        src={x.url}
                        alt={`${PECA_NOME[x.peca]}${x.slide ? ` slide ${x.slide}` : ""}`}
                        className="h-36 w-auto rounded-md border border-border"
                        style={{ aspectRatio: x.peca === "story" ? "9 / 16" : "4 / 5" }}
                      />
                      <span className="absolute inset-x-1 bottom-1 inline-flex items-center justify-center gap-1 rounded bg-black/60 py-1 text-[11px] font-semibold text-white opacity-90">
                        <Download className="h-3 w-3" />
                        {x.slide ? `Slide ${x.slide}` : "Baixar"}
                      </span>
                    </a>
                  ) : (
                    <div
                      key={x.id}
                      className="flex h-36 w-28 shrink-0 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground"
                    >
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  ),
                )}
              </div>
              {p.legenda && (
                <div className="flex items-start gap-2">
                  <p className="line-clamp-2 flex-1 whitespace-pre-line text-xs text-muted-foreground">
                    {p.legenda}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(p.legenda ?? "")
                        .then(() => toast.success("Legenda copiada"))
                    }
                  >
                    Copiar legenda
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
