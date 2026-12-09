import { useMemo } from "react";
import { Clock, MapPin, MessageCircle, Star, Truck, Instagram, Link2, ArrowUpRight } from "lucide-react";
import logoBranca from "@/assets/lavoura-logo-branca.svg";
import { deliveryDaUnidade, instagramUrl, mapsUrl, whatsappUrl } from "@/lib/links";

export type LinkPublico = {
  codigo: string;
  bairro: string | null;
  nome: string | null;
  cidade: string | null;
  titulo: string | null;
  descricao: string | null;
  whatsapp: string | null;
  instagram: string | null;
  endereco: string | null;
  maps_url: string | null;
  horario: string | null;
  avaliacao_url: string | null;
  botoes: { label: string; url: string }[] | null;
  delivery_slug: string | null;
};

/** Página do link da unidade, na identidade do site da franquia. */
export function LinkHubView({ dados, previa }: { dados: LinkPublico; previa?: boolean }) {
  const titulo = dados.titulo?.trim() || `Lavoura ${dados.bairro ?? ""}`.trim();
  const [primeira, ...resto] = titulo.split(" ");
  const bolhas = useMemo(
    () =>
      Array.from({ length: previa ? 6 : 12 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        size: 14 + ((i * 13) % 30),
        dur: 9 + ((i * 7) % 9),
        delay: -((i * 3.1) % 12),
        dx: `${((i % 5) - 2) * 18}px`,
      })),
    [previa],
  );

  const itens: { href: string; label: string; sub?: string; icon: React.ReactNode; destaque?: boolean }[] = [];
  if (dados.delivery_slug)
    itens.push({
      href: previa ? "#" : deliveryDaUnidade(dados.delivery_slug),
      label: "Pedir delivery",
      sub: "A gente busca, lava, seca e devolve",
      icon: <Truck className="h-5 w-5" />,
      destaque: true,
    });
  if (dados.whatsapp)
    itens.push({
      href: whatsappUrl(dados.whatsapp, `Olá! Vim pelo link da ${titulo}.`),
      label: "Falar no WhatsApp",
      icon: <MessageCircle className="h-5 w-5" />,
      destaque: !dados.delivery_slug,
    });
  if (dados.endereco || dados.maps_url)
    itens.push({ href: dados.maps_url || mapsUrl(dados.endereco!), label: "Como chegar", sub: dados.endereco ?? undefined, icon: <MapPin className="h-5 w-5" /> });
  if (dados.instagram) itens.push({ href: instagramUrl(dados.instagram), label: "Instagram da unidade", icon: <Instagram className="h-5 w-5" /> });
  if (dados.avaliacao_url) itens.push({ href: dados.avaliacao_url, label: "Avaliar no Google", icon: <Star className="h-5 w-5" /> });
  for (const b of dados.botoes ?? []) if (b.label && b.url) itens.push({ href: b.url, label: b.label, icon: <Link2 className="h-5 w-5" /> });

  return (
    <div className={previa ? "lvh lvh-previa" : "lvh"}>
      <div className="lvh-bolhas" aria-hidden="true">
        {bolhas.map((b, i) => (
          <i
            key={i}
            style={{ left: b.left, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ["--dx" as string]: b.dx }}
          />
        ))}
      </div>
      <div className="lvh-wrap">
        <img src={logoBranca} alt="Lavoura" className="lvh-logo" />
        <h1 className="lvh-ttl">
          <span className="lvh-tarja">{primeira}</span>
          {resto.length > 0 && (
            <>
              <br />
              <span className="lvh-imp">{resto.join(" ")}</span>
            </>
          )}
        </h1>
        {dados.descricao && <p className="lvh-desc">{dados.descricao}</p>}
        {dados.horario && (
          <p className="lvh-horario">
            <i />
            <Clock className="h-3.5 w-3.5" /> {dados.horario}
          </p>
        )}

        <nav className="lvh-lista">
          {itens.map((it, i) => (
            <a
              key={i}
              href={it.href}
              target={previa ? undefined : "_blank"}
              rel="noreferrer"
              onClick={previa ? (e) => e.preventDefault() : undefined}
              className={it.destaque ? "lvh-btn lvh-btn-on" : "lvh-btn"}
              style={{ animationDelay: `${120 + i * 70}ms` }}
            >
              <span className="lvh-ico">{it.icon}</span>
              <span className="lvh-txt">
                <b>{it.label}</b>
                {it.sub && <small>{it.sub}</small>}
              </span>
              <ArrowUpRight className="h-4 w-4 opacity-70" />
            </a>
          ))}
          {itens.length === 0 && <p className="lvh-desc">Preencha os dados ao lado para montar os botões.</p>}
        </nav>

        <a className="lvh-rodape" href="https://www.lavanderialavoura.com.br" target={previa ? undefined : "_blank"} rel="noreferrer">
          Lavoura Lavanderia{dados.cidade ? ` · ${dados.cidade}` : ""} · <b>Seja um franqueado</b>
        </a>
      </div>
    </div>
  );
}
