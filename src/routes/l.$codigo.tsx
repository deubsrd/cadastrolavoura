import { createFileRoute, notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { LinkHubView, type LinkPublico } from "@/components/unidade/LinkHubView";

// Página pública do link da unidade (link hub): /l/caimbe-006
export const Route = createFileRoute("/l/$codigo")({
  loader: async ({ params }) => {
    const { data, error } = await supabase.rpc("link_publico", { _codigo: params.codigo.toLowerCase() });
    if (error || !data) throw notFound();
    return { dados: data as unknown as LinkPublico };
  },
  head: ({ loaderData }) => {
    const t = loaderData?.dados.titulo || "Lavoura Lavanderia";
    const d = loaderData?.dados.descricao || "Lavanderia de autosserviço Lavoura. WhatsApp, delivery, endereço e mais.";
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { name: "theme-color", content: "#1a2420" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="lvh">
      <div className="lvh-wrap" style={{ justifyContent: "center", minHeight: "100svh" }}>
        <h1 className="lvh-ttl">
          <span className="lvh-tarja">Link</span>
          <br />
          <span className="lvh-imp">indisponível</span>
        </h1>
        <p className="lvh-desc">Este link ainda não foi publicado.</p>
        <a className="lvh-btn lvh-btn-on" href="https://www.lavanderialavoura.com.br" style={{ marginTop: 24 }}>
          <span className="lvh-txt">
            <b>Conhecer a Lavoura</b>
          </span>
        </a>
      </div>
    </div>
  ),
  component: () => {
    const { dados } = Route.useLoaderData();
    return <LinkHubView dados={dados} />;
  },
});
