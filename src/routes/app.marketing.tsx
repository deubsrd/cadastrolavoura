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
          <HistoricoTab />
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
  pillar: string;
  tarja: string | null;
  impacto: string | null;
  subtitulo: string | null;
  cta: string | null;
  caption: string | null;
  status: string;
  created_at: string;
  image_url: string | null;
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Pronto",
  error: "Erro",
};

function HistoricoTab() {
  const [posts, setPosts] = useState<HistoricoPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<{ posts: HistoricoPost[] }>("historico-posts", {})
      .then((r) => setPosts(r.posts))
      .catch((err) => setError(err instanceof Error ? err.message : "Erro ao carregar histórico."))
      .finally(() => setLoading(false));
  }, []);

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
      <p className="text-sm text-muted-foreground">
        Nenhum post por aqui ainda.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <Card key={post.id}>
          <CardContent className="flex gap-4 p-4">
            {post.image_url ? (
              <img
                src={post.image_url}
                alt={post.impacto ?? "Post"}
                className="h-20 w-20 shrink-0 rounded-md border border-border object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border border-dashed border-border text-muted-foreground">
                <ImageIcon className="h-5 w-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <Badge variant={post.pillar === "comprar" ? "default" : "secondary"}>
                  {PILLAR_LABEL[post.pillar] ?? post.pillar}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {STATUS_LABEL[post.status] ?? post.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(post.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              {post.impacto && (
                <p className="text-sm font-medium">
                  {post.tarja && <span className="text-muted-foreground">{post.tarja} — </span>}
                  {post.impacto}
                </p>
              )}
              {post.caption && (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{post.caption}</p>
              )}
              {post.image_url && (
                <a
                  href={post.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  <Download className="h-3 w-3" /> Baixar PNG
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
