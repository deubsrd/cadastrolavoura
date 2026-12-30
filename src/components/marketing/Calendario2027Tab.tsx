/**
 * Calendário de Marketing 2027 (aba Marketing do franqueado).
 *
 * 4 postagens por dia (Reels, carrossel e 2 estáticos), cada uma em versão A e B,
 * já preenchidas com os dados da unidade. Visões: Dia, Mês e Ano, com exportação
 * do mês ou do ano inteiro em planilha. Mobile first, na identidade do site da
 * franquia (estilos .c27-* em src/styles.css).
 */
import {
  Fragment,
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { toast } from "sonner";
import {
  CalendarClock,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Copy,
  Download,
  FileSpreadsheet,
  ImageIcon,
  Images,
  Instagram,
  Send,
  LayoutGrid,
  Smartphone,
  Loader2,
  Save,
  Trash2,
  Store,
  Type,
  Video,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { exportarPng } from "@/components/marketing/AnuncioTemplate";
import {
  conectarInstagram,
  contaDaUnidade,
  desconectarInstagram,
  publicarNoInstagram,
  type ContaInstagram,
} from "@/lib/instagram";
import logoEscura from "@/assets/lavoura-logo-escura.svg";
import logoBranca from "@/assets/lavoura-logo-branca.svg";
import {
  COLUNAS,
  DIAS_SEMANA,
  MESES,
  TESTES,
  calendarioCsv,
  ctaDaPeca,
  gerarAno,
  legendaBase,
  linhaDoDia,
  preencher,
  roteiroTexto,
  variacao,
  type DadosUnidade,
  type Dia,
  type Estatico,
} from "@/lib/calendario2027/gerar";

const VERDE = "#2a4235";
const CLARO = "#fdfdfd";
const LARANJA = "#e17c4c";

const EXEMPLO: DadosUnidade = {
  unidade: "Lavoura",
  bairro: "",
  cidade: "Boa Vista",
  uf: "RR",
  endereco: "",
  whatsapp: "",
  instagram: "",
  preco: "R$ 16,90",
  preco_terca: "R$ 13,90",
  delivery: false,
};

// ---------------------------------------------------------------------------
// Arte 1080x1350 no padrão Lavoura (tarja verde + palavra laranja)
// ---------------------------------------------------------------------------
type ArteProps = {
  tarja: string;
  imp: string;
  sub: string;
  cta: string;
  fundo: "verde" | "branco";
  chip?: string;
  selo?: string;
  foto?: string | null;
  rodape: string;
  /** Título longo em várias linhas (carrossel). Quando vem, substitui a palavra de impacto. */
  titulo?: string;
  /** Story: 1080x1920, com margem livre em cima e embaixo para a barra do Instagram. */
  formato?: "story";
};
const alturaDe = (a: { formato?: "story" }) => (a.formato === "story" ? 1920 : 1350);

const ArteCheia = forwardRef<HTMLDivElement, ArteProps>(
  ({ tarja, imp, sub, cta, fundo, chip, selo, foto, rodape, titulo, formato }, ref) => {
    const story = formato === "story";
    const escuro = fundo === "verde" || !!foto;
    const fsImp = Math.round(Math.min(story ? 280 : 220, 900 / (0.66 * Math.max(imp.length, 1))));
    const fsTarja = Math.round(Math.min(story ? 70 : 58, 820 / (0.62 * Math.max(tarja.length, 1))));
    const nTit = titulo?.length ?? 0;
    const fsTit = nTit <= 18 ? 132 : nTit <= 32 ? 112 : nTit <= 48 ? 96 : nTit <= 70 ? 82 : 68;
    const pilula: CSSProperties = {
      position: "absolute",
      top: story ? 250 : 60,
      color: "#fff",
      fontWeight: 900,
      borderRadius: 999,
      zIndex: 2,
    };
    return (
      <div
        ref={ref}
        style={{
          width: 1080,
          height: story ? 1920 : 1350,
          position: "relative",
          overflow: "hidden",
          background: fundo === "verde" ? VERDE : CLARO,
          color: escuro ? CLARO : VERDE,
          fontFamily: "'Nunito', 'Trebuchet MS', sans-serif",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        {foto && (
          <>
            <img
              src={foto}
              alt=""
              crossOrigin="anonymous"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to bottom, rgba(42,66,53,.55), rgba(42,66,53,.25) 30%, rgba(26,36,32,.9) 78%)",
              }}
            />
          </>
        )}
        {selo && (
          <div
            style={{
              ...pilula,
              left: 56,
              background: "rgba(0,0,0,.35)",
              fontSize: 26,
              padding: "10px 30px",
            }}
          >
            {selo}
          </div>
        )}
        {chip && (
          <div
            style={{
              ...pilula,
              right: 56,
              background: LARANJA,
              fontSize: 34,
              padding: "10px 30px",
            }}
          >
            {chip}
          </div>
        )}
        <div
          style={{
            marginTop: story ? 300 : 72,
            fontSize: 28,
            fontWeight: 800,
            letterSpacing: 5,
            textTransform: "uppercase",
            zIndex: 1,
          }}
        >
          Autosserviço Lavoura
        </div>
        <div
          style={{
            marginTop: story ? 250 : titulo ? 170 : 230,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textTransform: "uppercase",
            fontWeight: 900,
            zIndex: 1,
          }}
        >
          <div
            style={{
              background: VERDE,
              color: CLARO,
              border: `6px solid ${CLARO}`,
              borderRadius: 34,
              padding: "18px 56px",
              fontSize: fsTarja,
              lineHeight: 1,
              transform: "rotate(-2deg)",
              whiteSpace: "nowrap",
            }}
          >
            {tarja}
          </div>
          {titulo ? (
            <div
              style={{
                marginTop: 18,
                position: "relative",
                zIndex: 2,
                maxWidth: 960,
                textAlign: "center",
                fontSize: fsTit,
                lineHeight: 1.02,
                letterSpacing: -1,
                color: LARANJA,
                WebkitTextStroke: `${Math.round(fsTit * 0.08)}px ${CLARO}`,
                paintOrder: "stroke fill",
                transform: "rotate(-2deg)",
                filter: "drop-shadow(0px 10px 18px rgba(26,36,32,0.28))",
                textWrap: "balance",
              }}
            >
              {titulo}
            </div>
          ) : (
            <div
              style={{
                marginTop: -14,
                position: "relative",
                zIndex: 2,
                fontSize: fsImp,
                lineHeight: 1.05,
                letterSpacing: -2,
                color: LARANJA,
                WebkitTextStroke: `${Math.round(fsImp * 0.085)}px ${CLARO}`,
                paintOrder: "stroke fill",
                transform: "rotate(-3deg)",
                filter: "drop-shadow(0px 10px 18px rgba(26,36,32,0.28))",
                whiteSpace: "nowrap",
              }}
            >
              {imp}
            </div>
          )}
        </div>
        {sub && (
          <div
            style={{
              marginTop: story ? 70 : 48,
              fontSize: story ? 60 : 50,
              fontWeight: 800,
              textAlign: "center",
              maxWidth: 860,
              lineHeight: 1.3,
              zIndex: 1,
            }}
          >
            {sub}
          </div>
        )}
        <div
          style={{
            marginTop: "auto",
            marginBottom: story ? 300 : 54,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
            zIndex: 1,
          }}
        >
          <img
            src={escuro ? logoBranca : logoEscura}
            alt="Lavoura – Lavanderia de Autosserviço"
            style={{ width: story ? 440 : 380, height: "auto" }}
          />
          <div
            style={{
              fontSize: story ? 46 : 38,
              fontWeight: 800,
              color: "#fff",
              background: LARANJA,
              padding: story ? "20px 52px" : "16px 40px",
              borderRadius: 999,
              textAlign: "center",
              maxWidth: 900,
            }}
          >
            {cta}
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              opacity: 0.9,
              textAlign: "center",
              maxWidth: 940,
            }}
          >
            {rodape}
          </div>
        </div>
      </div>
    );
  },
);
ArteCheia.displayName = "ArteCheia";

// ---------------------------------------------------------------------------
// Slide do carrossel: tela dividida (foto + texto), em 3 modelos que se alternam
//   A: foto em cima, faixa de texto embaixo
//   B: foto à esquerda, número grande e texto à direita
//   C: foto emoldurada e cartão branco embaixo
// ---------------------------------------------------------------------------
type SlideProps = {
  modelo: "A" | "B" | "C";
  /** Tarja verde (tema, "Vem pra"...). */
  tarja?: string;
  /** Número grande do modelo B (01, 02...). */
  numero?: string;
  texto: string;
  /** Linha menor abaixo do texto (endereço no fechamento). */
  linha?: string;
  cta: string;
  pagina: string;
  foto?: string | null;
  /** Faixa/coluna de texto escura (verde) ou clara. */
  escuro?: boolean;
  /** Texto em laranja (capa e nome da unidade). */
  destaque?: boolean;
};

const SlideCarrossel = forwardRef<HTMLDivElement, SlideProps>(
  ({ modelo, tarja, numero, texto, linha, cta, pagina, foto, escuro, destaque }, ref) => {
    const n = texto.length;
    const fs =
      modelo === "B" ? (n <= 40 ? 60 : n <= 70 ? 52 : 46) : n <= 40 ? 66 : n <= 70 ? 56 : 50;
    const corFundo = escuro ? VERDE : CLARO;
    const corTexto = escuro ? CLARO : VERDE;
    const logo = escuro ? logoBranca : logoEscura;

    const areaFoto = (estilo: CSSProperties) => (
      <div
        style={{
          position: "absolute",
          overflow: "hidden",
          background: VERDE,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          ...estilo,
        }}
      >
        {foto ? (
          <img
            src={foto}
            alt=""
            crossOrigin="anonymous"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <img src={logoBranca} alt="" style={{ width: "46%", opacity: 0.35 }} />
        )}
      </div>
    );
    const tarjaEl = tarja && (
      <span
        style={{
          display: "inline-block",
          alignSelf: "flex-start",
          background: destaque ? LARANJA : VERDE,
          color: CLARO,
          border: `5px solid ${CLARO}`,
          borderRadius: 22,
          padding: "8px 30px",
          fontWeight: 900,
          fontSize: 36,
          lineHeight: 1.1,
          textTransform: "uppercase",
          transform: "rotate(-2deg)",
          whiteSpace: "nowrap",
        }}
      >
        {tarja}
      </span>
    );
    const titulo = (
      <div
        style={{
          fontSize: destaque ? fs + 8 : fs,
          lineHeight: 1.16,
          fontWeight: 900,
          color: destaque && modelo !== "C" ? LARANJA : undefined,
          marginTop: 26,
          textWrap: "pretty",
        }}
      >
        {texto}
      </div>
    );
    const linhaEl = linha && (
      <div style={{ fontSize: 32, fontWeight: 700, marginTop: 14, opacity: 0.85 }}>{linha}</div>
    );
    const rodape = (vertical: boolean) => (
      <div
        style={{
          marginTop: "auto",
          display: "flex",
          flexDirection: vertical ? "column" : "row",
          alignItems: vertical ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: vertical ? 22 : 16,
        }}
      >
        <img
          src={modelo === "C" ? logoEscura : logo}
          alt="Lavoura"
          style={{ height: 60, width: "auto" }}
        />
        <span
          style={{
            background: LARANJA,
            color: "#fff",
            fontWeight: 800,
            fontSize: 30,
            padding: "14px 32px",
            borderRadius: 999,
            whiteSpace: "nowrap",
          }}
        >
          {cta}
        </span>
      </div>
    );

    return (
      <div
        ref={ref}
        style={{
          width: 1080,
          height: 1350,
          position: "relative",
          overflow: "hidden",
          boxSizing: "border-box",
          fontFamily: "'Nunito', 'Trebuchet MS', sans-serif",
          background: modelo === "C" ? VERDE : corFundo,
          color: corTexto,
        }}
      >
        {modelo === "A" && (
          <>
            {areaFoto({ inset: "0 0 44% 0" })}
            <div
              style={{
                position: "absolute",
                inset: "56% 0 0 0",
                background: corFundo,
                padding: "62px 80px 52px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ position: "absolute", top: -34, left: 80 }}>{tarjaEl}</div>
              {titulo}
              {linhaEl}
              {rodape(false)}
            </div>
          </>
        )}
        {modelo === "B" && (
          <>
            {areaFoto({ top: 0, bottom: 0, left: 0, width: "50%", borderRadius: "0 60px 60px 0" })}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                right: 0,
                width: "50%",
                padding: "150px 58px 64px 56px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {numero ? (
                <div
                  style={{
                    fontSize: 150,
                    fontWeight: 900,
                    lineHeight: 0.9,
                    color: LARANJA,
                    WebkitTextStroke: `6px ${escuro ? CLARO : VERDE}`,
                    paintOrder: "stroke fill",
                  }}
                >
                  {numero}
                </div>
              ) : (
                tarjaEl
              )}
              {titulo}
              {linhaEl}
              {rodape(true)}
            </div>
          </>
        )}
        {modelo === "C" && (
          <>
            {areaFoto({ left: 50, right: 50, top: 50, height: 760, borderRadius: 44 })}
            <div
              style={{
                position: "absolute",
                left: 50,
                right: 50,
                bottom: 50,
                top: 770,
                background: CLARO,
                color: VERDE,
                borderRadius: 44,
                padding: "72px 64px 46px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ position: "absolute", top: -36, left: 64 }}>{tarjaEl}</div>
              <div style={{ marginTop: -26 }}>{titulo}</div>
              {linhaEl}
              {rodape(false)}
            </div>
          </>
        )}
        <span
          style={{
            position: "absolute",
            top: 44,
            right: 44,
            zIndex: 3,
            background: LARANJA,
            color: "#fff",
            fontWeight: 900,
            fontSize: 30,
            padding: "8px 22px",
            borderRadius: 999,
          }}
        >
          {pagina}
        </span>
      </div>
    );
  },
);
SlideCarrossel.displayName = "SlideCarrossel";

/** Renderiza a arte em tamanho real, fora da tela, e devolve o PNG. */
async function gerarPng(arte: ArteProps, slide?: SlideProps): Promise<string> {
  const container = document.createElement("div");
  container.style.cssText = "position:fixed;left:-9999px;top:0;pointer-events:none";
  document.body.appendChild(container);
  const root = createRoot(container);
  const alvo: { el: HTMLDivElement | null } = { el: null };
  try {
    await new Promise<void>((ok) => {
      const pegar = (el: HTMLDivElement | null) => void (alvo.el = el);
      root.render(
        slide ? <SlideCarrossel ref={pegar} {...slide} /> : <ArteCheia ref={pegar} {...arte} />,
      );
      requestAnimationFrame(() => requestAnimationFrame(() => ok()));
    });
    if (document.fonts?.ready) await document.fonts.ready;
    await Promise.all(
      Array.from(alvo.el?.querySelectorAll("img") ?? []).map((img) =>
        img.complete
          ? null
          : new Promise((ok) => {
              img.addEventListener("load", ok, { once: true });
              img.addEventListener("error", ok, { once: true });
            }),
      ),
    );
    return await exportarPng(alvo.el!);
  } finally {
    root.unmount();
    document.body.removeChild(container);
  }
}

/** No celular abre o compartilhamento (Instagram, galeria); se não der, baixa o arquivo. */
async function entregarPng(dataUrl: string, nome: string) {
  const [cab, b64] = dataUrl.split(",");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const tipo = cab.match(/data:(.*?);/)?.[1] ?? "image/png";
  const arquivo = new File([bytes], nome, { type: tipo });
  const toque = window.matchMedia("(pointer: coarse)").matches;
  if (toque && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  baixarArquivo(nome, arquivo);
}

function dataUrlParaArquivo(dataUrl: string, nome: string) {
  const [cab, b64] = dataUrl.split(",");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new File([bytes], nome, { type: cab.match(/data:(.*?);/)?.[1] ?? "image/png" });
}

/** Vários PNGs de uma vez (slides do carrossel): no celular, um compartilhamento só. */
async function entregarVarios(arquivos: File[]) {
  const toque = window.matchMedia("(pointer: coarse)").matches;
  if (toque && navigator.canShare?.({ files: arquivos })) {
    try {
      await navigator.share({ files: arquivos });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  for (const a of arquivos) {
    baixarArquivo(a.name, a);
    await new Promise((ok) => setTimeout(ok, 350));
  }
}

function baixarArquivo(nome: string, conteudo: Blob) {
  const url = URL.createObjectURL(conteudo);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ---------------------------------------------------------------------------
// Histórico: cada arte salva também fica guardada na aba Histórico.
// ---------------------------------------------------------------------------
export type Registro = {
  data: string;
  peca: "carrossel" | "post1" | "post2" | "story";
  versao: "A" | "B";
  slide?: number;
  titulo: string;
  legenda: string;
};
type Registrar = (r: Registro, png: string, arquivo: string) => Promise<void>;
const RegistroCtx = createContext<Registrar | null>(null);

/** Sobe o PNG para a pasta da unidade e grava (ou atualiza) a linha do histórico. */
async function guardarNoHistorico(unidadeId: string, r: Registro, png: string, arquivo: string) {
  const path = `unidade/${unidadeId}/${r.data}/${arquivo}.png`;
  const blob = await (await fetch(png)).blob();
  const up = await supabase.storage
    .from("marketing-posts")
    .upload(path, blob, { upsert: true, contentType: "image/png" });
  if (up.error) throw up.error;
  const { error } = await supabase.from("calendario_posts").upsert(
    {
      unidade_id: unidadeId,
      data_post: r.data,
      peca: r.peca,
      versao: r.versao,
      slide: r.slide ?? 0,
      titulo: r.titulo,
      legenda: r.legenda,
      image_path: path,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "unidade_id,data_post,peca,versao,slide" },
  );
  if (error) throw error;
}

/**
 * Lê a foto escolhida como data URL, já reduzida (lado maior até 1600 px).
 * Data URL e não blob: a exportação em PNG (html-to-image com cacheBust) não
 * consegue baixar endereços blob: e a foto sumia da arte salva.
 */
async function lerFoto(arquivo: File): Promise<string> {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Botões para escolher, trocar ou tirar a foto de uma arte. */
function FotoBotoes({ tem, onFoto }: { tem: boolean; onFoto: (url: string | null) => void }) {
  return (
    <div className="c27-fotob">
      <label>
        <ImageIcon />
        {tem ? "Trocar foto" : "Colocar foto"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) lerFoto(f).then(onFoto, () => toast.error("Não foi possível abrir essa foto."));
            e.target.value = "";
          }}
        />
      </label>
      {tem && (
        <button type="button" aria-label="Tirar a foto" onClick={() => onFoto(null)}>
          <Trash2 />
        </button>
      )}
    </div>
  );
}

/** Mostra a arte reduzida para caber no cartão, com botão de salvar em PNG. */
function Arte({
  arquivo,
  rotulo,
  etiqueta,
  onFoto,
  slide,
  registro,
  ...arte
}: ArteProps & {
  arquivo: string;
  rotulo: string;
  /** Nome curto acima da arte (ex.: "1 · Capa"). */
  etiqueta?: string;
  /** Se vier, mostra os botões de foto desta arte. */
  onFoto?: (url: string | null) => void;
  /** Slide do carrossel (tela dividida) no lugar da arte cheia. */
  slide?: SlideProps;
  /** Dados para guardar a arte salva no Histórico. */
  registro?: Registro;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.3);
  const [salvando, setSalvando] = useState(false);

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => el.clientWidth && setEscala(el.clientWidth / 1080);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const registrar = useContext(RegistroCtx);
  async function salvar() {
    setSalvando(true);
    try {
      const png = await gerarPng(arte, slide);
      await entregarPng(png, `${arquivo}.png`);
      if (registro && registrar) void registrar(registro, png, arquivo);
    } catch {
      toast.error("Não foi possível gerar a imagem. Tente trocar a foto.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="c27-arte">
      {etiqueta && <p className="c27-arte-t">{etiqueta}</p>}
      <div
        ref={caixa}
        className="c27-arte-cx"
        style={!slide && arte.formato === "story" ? { aspectRatio: "9 / 16" } : undefined}
      >
        <div
          style={{
            width: 1080,
            height: slide ? 1350 : alturaDe(arte),
            transform: `scale(${escala})`,
            transformOrigin: "0 0",
          }}
        >
          {slide ? <SlideCarrossel {...slide} /> : <ArteCheia {...arte} />}
        </div>
      </div>
      {onFoto && <FotoBotoes tem={!!(slide ? slide.foto : arte.foto)} onFoto={onFoto} />}
      <button type="button" className="c27-btn c27-btn-2" onClick={salvar} disabled={salvando}>
        {salvando ? <Loader2 className="animate-spin" /> : <Download />}
        {salvando ? "Gerando..." : rotulo}
      </button>
    </div>
  );
}

function BotaoCopiar({
  texto,
  rotulo,
  aviso,
  destaque,
}: {
  texto: string;
  rotulo: string;
  aviso: string;
  destaque?: boolean;
}) {
  return (
    <button
      type="button"
      className={destaque ? "c27-btn" : "c27-btn c27-btn-2"}
      onClick={() =>
        navigator.clipboard.writeText(texto).then(
          () => toast.success(aviso),
          () => toast.error("Não foi possível copiar"),
        )
      }
    >
      <Copy /> {rotulo}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Instagram da unidade: programar post ou postar agora (fila do Lavoura Turbo)
// ---------------------------------------------------------------------------
type InstaEstado = {
  unidadeId: string | null;
  conta: ContaInstagram | null;
  carregado: boolean;
};
const InstaCtx = createContext<InstaEstado>({ unidadeId: null, conta: null, carregado: false });

/** Próximo horário cheio daqui a pelo menos 30 minutos, no fuso do aparelho. */
function proximaHora(): Date {
  const d = new Date(Date.now() + 30 * 60_000);
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + 1);
  return d;
}
const paraInput = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

function PublicarBotoes({
  data,
  titulo,
  legenda,
  gerar,
  rotulo,
  story,
}: {
  /** Story (vai para os stories, não para o feed). */
  story?: boolean;
  /** Dia da postagem no calendário (AAAA-MM-DD): sugere o horário. */
  data: string;
  titulo: string;
  legenda: string;
  /** Gera as imagens na hora de publicar. */
  gerar: () => Promise<{ png: string; nome: string }[]>;
  /** "carrossel" ou "post", só para os textos. */
  rotulo: string;
}) {
  const { unidadeId, conta, carregado } = useContext(InstaCtx);
  const [aberto, setAberto] = useState<"programar" | "agora" | "conectar" | null>(null);
  const [quando, setQuando] = useState("");
  const [enviando, setEnviando] = useState(false);

  function abrir(modo: "programar" | "agora") {
    if (!unidadeId) return void toast.error("Abra pelo acesso da sua unidade para postar.");
    if (!conta) return setAberto("conectar");
    if (modo === "programar") {
      const sugestao = new Date(`${data}T12:00:00`);
      setQuando(paraInput(sugestao.getTime() > Date.now() + 15 * 60_000 ? sugestao : proximaHora()));
    }
    setAberto(modo);
  }

  async function enviar() {
    if (!unidadeId) return;
    const alvo = aberto === "programar" ? new Date(quando) : null;
    if (alvo && (Number.isNaN(alvo.getTime()) || alvo.getTime() < Date.now() + 60_000))
      return void toast.error("Escolha um horário daqui para frente.");
    setEnviando(true);
    try {
      const pngs = await gerar();
      await publicarNoInstagram({ unidadeId, data, pngs, legenda, titulo, quando: alvo, story });
      setAberto(null);
      toast.success(
        alvo
          ? `Programado para ${alvo.toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}. Acompanhe na aba Histórico.`
          : "Enviado! Em até 1 minuto ele aparece no Instagram.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível enviar para o Instagram.");
    } finally {
      setEnviando(false);
    }
  }

  async function conectar() {
    if (!unidadeId) return;
    setEnviando(true);
    try {
      await conectarInstagram(unidadeId);
    } catch (e) {
      setEnviando(false);
      toast.error(e instanceof Error ? e.message : "Não foi possível conectar.");
    }
  }

  return (
    <>
      <div className="c27-pub">
        <button type="button" className="c27-btn c27-btn-2" onClick={() => abrir("programar")} disabled={!carregado}>
          <CalendarClock /> Programar {story ? "story" : "post"}
        </button>
        <button type="button" className="c27-btn c27-btn-ig" onClick={() => abrir("agora")} disabled={!carregado}>
          <Send /> Postar agora
        </button>
      </div>
      <Drawer open={aberto !== null} onOpenChange={(o) => !o && !enviando && setAberto(null)}>
        <DrawerContent className="c27-gaveta">
          <div className="c27-gaveta-in">
            {aberto === "conectar" ? (
              <>
                <DrawerTitle className="c27-gaveta-t">Conecte o Instagram da unidade</DrawerTitle>
                <DrawerDescription className="c27-gaveta-d">
                  É uma vez só. Você entra com o Instagram da sua lavanderia e, daqui para frente, pode
                  programar os posts ou postar na hora, direto por aqui.
                </DrawerDescription>
                <button type="button" className="c27-btn c27-btn-ig" onClick={conectar} disabled={enviando}>
                  {enviando ? <Loader2 className="animate-spin" /> : <Instagram />}
                  {enviando ? "Abrindo o Instagram..." : "Conectar Instagram"}
                </button>
              </>
            ) : (
              <>
                <DrawerTitle className="c27-gaveta-t">
                  {aberto === "programar" ? `Programar ${rotulo}` : `Postar ${rotulo} agora`}
                </DrawerTitle>
                <DrawerDescription className="c27-gaveta-d">
                  Vai para {story ? "os stories do" : "o"} Instagram <b>@{conta?.username ?? "da unidade"}</b>
                  {story ? "" : ", com a legenda pronta"}
                  {aberto === "programar" ? ", no dia e horário que você escolher." : ". Sai em até 1 minuto."}
                </DrawerDescription>
                {aberto === "programar" && (
                  <label className="c27-campo">
                    <span>Dia e horário</span>
                    <input
                      type="datetime-local"
                      value={quando}
                      min={paraInput(new Date())}
                      onChange={(e) => setQuando(e.target.value)}
                    />
                  </label>
                )}
                <button type="button" className="c27-btn" onClick={enviar} disabled={enviando}>
                  {enviando ? <Loader2 className="animate-spin" /> : aberto === "programar" ? <CalendarClock /> : <Send />}
                  {enviando ? "Enviando..." : aberto === "programar" ? "Programar" : "Postar agora"}
                </button>
              </>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

function Legenda({ texto }: { texto: string }) {
  return (
    <div className="c27-leg">
      <details>
        <summary>
          Ver legenda <ChevronDown />
        </summary>
        <pre>{texto}</pre>
      </details>
      <BotaoCopiar texto={texto} rotulo="Copiar legenda" aviso="Legenda copiada" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Aba
// ---------------------------------------------------------------------------
type Visao = "dia" | "mes" | "ano";
const VISOES: [Visao, string][] = [
  ["dia", "Dia"],
  ["mes", "Mês"],
  ["ano", "Ano"],
];

function hojeEm2027(): string {
  const h = new Date();
  if (h.getFullYear() !== 2027) return "2027-01-01";
  return `2027-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
}

/** Título no padrão da marca: tarja verde + palavra laranja com contorno. */
function Titulo({ tarja, imp }: { tarja: string; imp: string }) {
  return (
    <h2 className="c27-ttl">
      <span className="c27-tarja">{tarja}</span>
      <br />
      <span className="c27-imp">{imp}</span>
    </h2>
  );
}

function Bolhas() {
  return (
    <div className="lvh-bolhas" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            width: 14 + ((i * 13) % 30),
            height: 14 + ((i * 13) % 30),
            animationDuration: `${12 + ((i * 7) % 9)}s`,
            animationDelay: `${-((i * 3.1) % 12)}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Calendario2027Tab({ unidadeId }: { unidadeId: string | null }) {
  const [u, setU] = useState<DadosUnidade>(EXEMPLO);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [visao, setVisao] = useState<Visao>("dia");
  const [data, setData] = useState(hojeEm2027);
  const [mes, setMes] = useState(() => Number(hojeEm2027().slice(5, 7)) - 1);
  const [foto, setFoto] = useState<string | null>(null);
  /** Foto escolhida para cada arte (chave = dia, versão e peça). null = sem foto. */
  const [fotos, setFotos] = useState<Record<string, string | null>>({});
  const [gaveta, setGaveta] = useState<"unidade" | "exportar" | null>(null);
  const topo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!unidadeId) {
      setCarregando(false);
      return;
    }
    Promise.all([
      supabase.from("unidade_link").select("*").eq("unidade_id", unidadeId).maybeSingle(),
      supabase
        .from("unidades")
        .select("nome, bairro, cidade, uf, endereco, delivery_ativo")
        .eq("id", unidadeId)
        .maybeSingle(),
    ]).then(([l, un]) => {
      const link = l.data;
      const unidade = un.data;
      setU({
        unidade:
          link?.titulo ||
          (unidade?.bairro ? `Lavoura ${unidade.bairro}` : unidade?.nome || "Lavoura"),
        bairro: unidade?.bairro ?? "",
        cidade: unidade?.cidade ?? "Boa Vista",
        uf: unidade?.uf ?? "RR",
        endereco: link?.endereco ?? unidade?.endereco ?? "",
        whatsapp: link?.whatsapp ?? "",
        instagram: link?.instagram ?? "",
        preco: link?.preco_ciclo || EXEMPLO.preco,
        preco_terca: link?.preco_terca || EXEMPLO.preco_terca,
        delivery: unidade?.delivery_ativo ?? false,
      });
      if (link?.foto_url) setFoto(link.foto_url);
      setCarregando(false);
    });
  }, [unidadeId]);

  const ano = useMemo(() => gerarAno(u), [u]);

  const [insta, setInsta] = useState<InstaEstado>({ unidadeId, conta: null, carregado: false });
  useEffect(() => {
    if (!unidadeId) return setInsta({ unidadeId: null, conta: null, carregado: true });
    contaDaUnidade(unidadeId).then((conta) => setInsta({ unidadeId, conta, carregado: true }));
  }, [unidadeId]);

  /** Guarda no Histórico cada arte salva (só com a unidade carregada). */
  const registrar: Registrar | null = unidadeId
    ? async (r, png, arquivo) => {
        try {
          await guardarNoHistorico(unidadeId, r, png, arquivo);
        } catch (e) {
          console.error("Histórico:", e);
        }
      }
    : null;
  const dia = ano.find((d) => d.iso === data) ?? ano[0];
  const faltaDado = !u.endereco || !u.whatsapp || !u.instagram;

  const set = (k: keyof DadosUnidade, v: string) => {
    setU((x) => ({ ...x, [k]: v }));
    setAlterado(true);
  };

  async function salvar() {
    if (!unidadeId) return;
    setSalvando(true);
    const { error } = await supabase.from("unidade_link").upsert(
      {
        unidade_id: unidadeId,
        titulo: u.unidade.trim() || null,
        endereco: u.endereco.trim() || null,
        whatsapp: u.whatsapp.trim() || null,
        instagram: u.instagram.trim() || null,
        preco_ciclo: u.preco.trim() || null,
        preco_terca: u.preco_terca.trim() || null,
      },
      { onConflict: "unidade_id" },
    );
    setSalvando(false);
    if (error) return toast.error(error.message);
    setAlterado(false);
    setGaveta(null);
    toast.success("Dados salvos. Eles já valem para todas as postagens.");
  }

  function exportar(m: number) {
    const dias = m < 0 ? ano : ano.filter((d) => d.mes === m);
    const nome =
      m < 0
        ? "calendario-lavoura-2027.csv"
        : `calendario-lavoura-2027-${String(m + 1).padStart(2, "0")}-${MESES[m].toLowerCase()}.csv`;
    baixarArquivo(nome, new Blob([calendarioCsv(dias, u)], { type: "text/csv;charset=utf-8" }));
    setGaveta(null);
    toast.success(
      m < 0 ? "Calendário do ano exportado" : `Calendário de ${MESES[m].toLowerCase()} exportado`,
    );
  }

  function irPara(iso: string) {
    setData(iso);
    setMes(Number(iso.slice(5, 7)) - 1);
  }

  function abrirDia(iso: string) {
    irPara(iso);
    setVisao("dia");
    topo.current?.scrollIntoView({ block: "start" });
  }

  function passo(n: number) {
    const i = ano.findIndex((d) => d.iso === data) + n;
    irPara(ano[(i + ano.length) % ano.length].iso);
  }

  if (carregando) {
    return (
      <div className="c27 c27-carrega">
        <span className="lv-loader" aria-label="Carregando o calendário" />
      </div>
    );
  }

  const campo = (
    k: keyof DadosUnidade,
    rotulo: string,
    placeholder: string,
    inputMode?: "tel" | "text",
  ) => (
    <label className="c27-campo">
      <span>{rotulo}</span>
      <input
        value={u[k] as string}
        onChange={(e) => set(k, e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
      />
    </label>
  );

  return (
    <InstaCtx.Provider value={insta}>
    <RegistroCtx.Provider value={registrar}>
      <div className="c27" ref={topo}>
        <Bolhas />
        <div className="c27-in">
          <div className="c27-acoes">
            <button type="button" onClick={() => setGaveta("unidade")}>
              <Store />
              <span>
                <b>{u.unidade}</b>
                <small>{faltaDado ? "Complete os dados" : "Dados da unidade"}</small>
              </span>
              {faltaDado && <i className="c27-alerta" aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => setGaveta("exportar")}>
              <FileSpreadsheet />
              <span>
                <b>Exportar</b>
                <small>Mês ou ano</small>
              </span>
            </button>
          </div>

          <div className="c27-seg" role="group" aria-label="Visão do calendário">
            {VISOES.map(([v, nome]) => (
              <button key={v} type="button" aria-pressed={visao === v} onClick={() => setVisao(v)}>
                {nome}
              </button>
            ))}
          </div>

          {visao === "dia" && (
            <VistaDia
              dia={dia}
              ano={ano}
              u={u}
              foto={foto}
              fotos={fotos}
              onFoto={(k, url) => setFotos((f) => ({ ...f, [k]: url }))}
              onPasso={passo}
              onDia={irPara}
            />
          )}
          {visao === "mes" && (
            <VistaMes mes={mes} ano={ano} data={data} onMes={setMes} onDia={abrirDia} />
          )}
          {visao === "ano" && <VistaAno ano={ano} u={u} mesInicial={mes} onDia={abrirDia} />}
        </div>

        <Drawer open={gaveta !== null} onOpenChange={(o) => !o && setGaveta(null)}>
          <DrawerContent className="c27-gaveta">
            <div className="c27-gaveta-in">
              {gaveta === "exportar" ? (
                <>
                  <DrawerTitle className="c27-gaveta-t">Exportar calendário</DrawerTitle>
                  <DrawerDescription className="c27-gaveta-d">
                    Planilha com as postagens e os roteiros dos Reels, já com os dados da sua
                    unidade. Abre no Excel e no Google Planilhas.
                  </DrawerDescription>
                  <button
                    type="button"
                    className="lvh-btn lvh-btn-on"
                    onClick={() => exportar(mes)}
                  >
                    <span className="lvh-ico">
                      <CalendarDays className="h-5 w-5" />
                    </span>
                    <span className="lvh-txt">
                      <b>{MESES[mes]} de 2027</b>
                      <small>{ano.filter((d) => d.mes === mes).length} dias</small>
                    </span>
                    <Download className="h-5 w-5" />
                  </button>
                  <button type="button" className="lvh-btn" onClick={() => exportar(-1)}>
                    <span className="lvh-ico">
                      <FileSpreadsheet className="h-5 w-5" />
                    </span>
                    <span className="lvh-txt">
                      <b>Ano inteiro</b>
                      <small>365 dias</small>
                    </span>
                    <Download className="h-5 w-5" />
                  </button>
                </>
              ) : (
                <>
                  <DrawerTitle className="c27-gaveta-t">Dados da unidade</DrawerTitle>
                  <DrawerDescription className="c27-gaveta-d">
                    Preencha uma vez: vale para todas as artes e legendas do ano.
                  </DrawerDescription>
                  <div className="c27-campos">
                    {campo("unidade", "Nome da unidade", "Lavoura Caimbé")}
                    {campo("endereco", "Endereço", "Av. Gen. Ataíde Teive, 4412, Caimbé")}
                    {campo("whatsapp", "WhatsApp", "(95) 99999-9999", "tel")}
                    {campo("instagram", "Instagram", "@lavouracaimbebv")}
                    {campo("preco", "Preço do ciclo", "R$ 16,90")}
                    {campo("preco_terca", "Preço na terça", "R$ 13,90")}
                  </div>
                  {unidadeId && (
                    <div className="c27-ig">
                      <Instagram />
                      <div>
                        <b>{insta.conta ? `@${insta.conta.username ?? "conectado"}` : "Instagram da unidade"}</b>
                        <small>
                          {insta.conta
                            ? "Conectado: dá para programar e postar direto daqui."
                            : "Conecte para programar e postar direto daqui."}
                        </small>
                      </div>
                      {insta.conta ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confirm("Desconectar o Instagram da unidade? Os posts programados deixam de sair.")) return;
                            try {
                              await desconectarInstagram(unidadeId);
                              setInsta({ unidadeId, conta: null, carregado: true });
                              toast.success("Instagram desconectado.");
                            } catch (e) {
                              toast.error(e instanceof Error ? e.message : "Não foi possível desconectar.");
                            }
                          }}
                        >
                          Desconectar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            conectarInstagram(unidadeId).catch((e) =>
                              toast.error(e instanceof Error ? e.message : "Não foi possível conectar."),
                            )
                          }
                        >
                          Conectar
                        </button>
                      )}
                    </div>
                  )}
                  <div className="c27-foto">
                    {foto ? <img src={foto} alt="Foto usada nas artes" /> : <ImageIcon />}
                    <div>
                      <b>Foto padrão</b>
                      <small>
                        Entra na capa e nos posts que ainda não têm foto própria. Cada slide e cada
                        post também aceita a sua foto.
                      </small>
                      <div className="c27-foto-b">
                        <label>
                          {foto ? "Trocar" : "Escolher foto"}
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="sr-only"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f)
                                lerFoto(f).then(setFoto, () =>
                                  toast.error("Não foi possível abrir essa foto."),
                                );
                              e.target.value = "";
                            }}
                          />
                        </label>
                        {foto && (
                          <button type="button" onClick={() => setFoto(null)}>
                            Remover
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="c27-gaveta-d">
                    {[u.bairro, u.cidade].filter(Boolean).join(", ")} ·{" "}
                    {u.delivery ? "com delivery" : "sem delivery"}. Esses dados vêm do cadastro da
                    unidade.
                  </p>
                  <button
                    type="button"
                    className="c27-btn"
                    onClick={salvar}
                    disabled={!unidadeId || salvando || !alterado}
                  >
                    {salvando ? <Loader2 className="animate-spin" /> : <Save />}
                    {alterado || !unidadeId ? "Salvar dados" : "Dados salvos"}
                  </button>
                </>
              )}
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </RegistroCtx.Provider>
    </InstaCtx.Provider>
  );
}

// ---------------------------------------------------------------------------
// Visão do dia
// ---------------------------------------------------------------------------
type PecaId = "reels" | "carrossel" | "post1" | "post2" | "story";
const PECAS: { id: PecaId; nome: string; tipo: string; Icone: typeof Video }[] = [
  { id: "reels", nome: "Reels", tipo: "Roteiro", Icone: Clapperboard },
  { id: "carrossel", nome: "Carrossel", tipo: "5 slides", Icone: Images },
  { id: "post1", nome: "Post 1", tipo: "Arte", Icone: LayoutGrid },
  { id: "post2", nome: "Post 2", tipo: "Arte", Icone: LayoutGrid },
  { id: "story", nome: "Story", tipo: "Arte 9:16", Icone: Smartphone },
];

function VistaDia({
  dia: d,
  ano,
  u,
  foto,
  fotos,
  onFoto,
  onPasso,
  onDia,
}: {
  dia: Dia;
  ano: Dia[];
  u: DadosUnidade;
  foto: string | null;
  fotos: Record<string, string | null>;
  onFoto: (chave: string, url: string | null) => void;
  onPasso: (n: number) => void;
  onDia: (iso: string) => void;
}) {
  const [versao, setVersao] = useState<0 | 1>(0);
  const [peca, setPeca] = useState<PecaId>("reels");
  const [salvandoTodos, setSalvandoTodos] = useState(false);
  const faixa = useRef<HTMLDivElement>(null);

  // Mantém o dia escolhido no centro da faixa, sem mexer na rolagem da página.
  useLayoutEffect(() => {
    const el = faixa.current;
    const on = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && on) el.scrollLeft = on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2;
  }, [d.iso]);

  const v = versao;
  const V = variacao(d, v, u);
  const rodape = `${u.unidade}${u.endereco ? ` · ${u.endereco}` : ""}`;
  const letra: "A" | "B" = v ? "B" : "A";
  const nota = V.nota && <p className="c27-nota">{V.nota}</p>;
  const chave = (p: string) => `${d.iso}|${letra}|${p}`;
  /** Foto da arte: a escolhida para ela, senão a padrão (só onde a padrão entra). */
  const fotoDe = (p: string, usaPadrao: boolean) => {
    const k = chave(p);
    return k in fotos ? fotos[k] : usaPadrao ? foto : null;
  };

  // ----- Reels
  const reel = () => {
    const cta = ctaDaPeca(d, 0, v, u);
    return (
      <div className="c27-duas">
        <ol className="c27-rot">
          <li>
            <small>Gancho · 0 a 3 s</small>
            <p className="c27-gancho">“{preencher(d.reel[v], u)}”</p>
          </li>
          {d.roteiro[v].map((c, i) => (
            <li key={i}>
              <small>Cena {i + 1}</small>
              <p className="c27-mostra">
                <Video aria-label="Mostre" /> {preencher(c.mostra, u)}
              </p>
              <p className="c27-fala">{preencher(c.fala, u)}</p>
            </li>
          ))}
          <li className="c27-cta">
            <small>
              CTA <span>{cta.objetivo}</span>
            </small>
            <p className="c27-fala">{cta.fala}</p>
            <p className="c27-mostra">
              <Type aria-label="Texto na tela" /> {cta.curto}
            </p>
          </li>
        </ol>
        <aside className="c27-lado">
          <p className="c27-lado-t">Para postar</p>
          <BotaoCopiar
            texto={roteiroTexto(d, v, u)}
            rotulo="Copiar roteiro"
            aviso="Roteiro copiado"
            destaque
          />
          <Legenda texto={legendaBase(d.reel[v], d.e1.sub, cta.fala, u)} />
          {nota}
        </aside>
      </div>
    );
  };

  // ----- Carrossel: 5 slides, cada um com a sua foto
  const ctaCar = ctaDaPeca(d, 1, v, u);
  const tituloCar = preencher(d.car[v], u);
  const registrar = useContext(RegistroCtx);
  const legCar = legendaBase(d.car[v], d.e1.sub, ctaCar.fala, u);
  const regCar = (n: number): Registro => ({
    data: d.iso,
    peca: "carrossel",
    versao: letra,
    slide: n,
    titulo: tituloCar,
    legenda: legCar,
  });
  // Fechamento: chamada de engajamento (curte, comenta ou compartilha), alternando por dia.
  const ENGAJA = [
    {
      tarja: "Gostou?",
      texto: "Curte esse post pra ver mais conteúdo como esse.",
      cta: "Curte o post",
    },
    {
      tarja: "Conta pra gente",
      texto: "Comenta aqui o que você achou desse post.",
      cta: "Comenta aqui",
    },
    {
      tarja: "Manda pra alguém",
      texto: "Compartilha com quem precisa ver isso.",
      cta: "Compartilha",
    },
  ];
  const engaja = {
    ...ENGAJA[(Number(d.iso.slice(8, 10)) + d.mes + v) % 3],
    linha: u.unidade,
  };

  // Os 3 modelos de tela dividida misturados no mesmo carrossel.
  const falas = d.roteiro[v].slice(0, 3).map((c) => preencher(c.fala, u));
  const slides: { id: string; etiqueta: string; arquivo: string; slide: SlideProps }[] = [
    {
      id: "s1",
      etiqueta: "1 · Capa",
      arquivo: `${d.iso}-carrossel-${letra}-1-capa`,
      slide: {
        modelo: "A",
        tarja: d.tema,
        texto: tituloCar,
        cta: "Arraste pro lado →",
        pagina: "1/5",
        foto: fotoDe("s1", true),
        escuro: true,
        destaque: true,
      },
    },
    ...falas.map((fala, i) => {
      const n = i + 2;
      const modelo = (["B", "C", "A"] as const)[i];
      return {
        id: `s${n}`,
        etiqueta: `${n} · Conteúdo`,
        arquivo: `${d.iso}-carrossel-${letra}-${n}`,
        slide: {
          modelo,
          tarja: `0${i + 1}`,
          numero: modelo === "B" ? `0${i + 1}` : undefined,
          texto: fala,
          cta: n < 4 ? "Arraste pro lado →" : "Falta pouco →",
          pagina: `${n}/5`,
          foto: fotoDe(`s${n}`, false),
          escuro: false,
        } satisfies SlideProps,
      };
    }),
    {
      id: "s5",
      etiqueta: "5 · Fechamento",
      arquivo: `${d.iso}-carrossel-${letra}-5-fechamento`,
      slide: {
        modelo: "B",
        ...engaja,
        pagina: "5/5",
        foto: fotoDe("s5", false),
        escuro: true,
        destaque: true,
      },
    },
  ];
  // Arte cheia vazia (o slide é que desenha); mantém a assinatura de <Arte>.
  const semArte: ArteProps = { tarja: "", imp: "", sub: "", cta: "", fundo: "verde", rodape: "" };

  async function salvarTodos() {
    setSalvandoTodos(true);
    try {
      const arquivos: File[] = [];
      const pngs: string[] = [];
      for (const { arquivo, slide } of slides) {
        const png = await gerarPng(semArte, slide);
        pngs.push(png);
        arquivos.push(dataUrlParaArquivo(png, `${arquivo}.png`));
      }
      await entregarVarios(arquivos);
      if (registrar) slides.forEach((x, i) => void registrar(regCar(i + 1), pngs[i], x.arquivo));
    } catch {
      toast.error("Não foi possível gerar os slides. Tente trocar alguma foto.");
    } finally {
      setSalvandoTodos(false);
    }
  }

  const carrossel = () => (
    <>
      <p className="c27-gancho">{tituloCar}</p>
      <p className="c27-dica">
        Os 5 slides já estão prontos para postar. Se quiser, coloque uma foto em cada um.
      </p>
      <div className="c27-slides" tabIndex={0} aria-label="Slides do carrossel">
        {slides.map(({ id, etiqueta, arquivo, slide }, i) => (
          <Arte
            key={id}
            registro={regCar(i + 1)}
            {...semArte}
            slide={slide}
            etiqueta={etiqueta}
            arquivo={arquivo}
            rotulo="Salvar slide"
            onFoto={(url) => onFoto(chave(id), url)}
          />
        ))}
      </div>
      <div className="c27-car-acoes">
        <button type="button" className="c27-btn" onClick={salvarTodos} disabled={salvandoTodos}>
          {salvandoTodos ? <Loader2 className="animate-spin" /> : <Download />}
          {salvandoTodos ? "Gerando os 5 slides..." : "Salvar os 5 slides"}
        </button>
        <div>
          <PublicarBotoes
            data={d.iso}
            titulo={tituloCar}
            legenda={legCar}
            rotulo="carrossel"
            gerar={async () => {
              const out: { png: string; nome: string }[] = [];
              for (const x of slides) out.push({ png: await gerarPng(semArte, x.slide), nome: x.arquivo });
              return out;
            }}
          />
          <Legenda texto={legCar} />
        </div>
      </div>
    </>
  );

  // ----- Posts estáticos
  const estatico = (e: Estatico, base: "verde" | "branco", n: number) => {
    const id = `p${n}`;
    const cta = ctaDaPeca(d, n + 1, v, u);
    const arte: ArteProps = {
      tarja: preencher(e.tarja, u),
      imp: preencher(e.imp[v], u),
      sub: preencher(e.sub, u),
      cta: cta.curto,
      fundo: V.fundo ?? base,
      chip: V.chip,
      foto: fotoDe(id, true),
      rodape,
    };
    const arquivo = `${d.iso}-post${n}-${letra}`;
    const titulo = `${arte.tarja} ${arte.imp}`;
    const legenda = legendaBase(`${e.tarja} ${e.imp[v]}`, e.sub, cta.fala, u);
    return (
      <div className="c27-duas c27-duas-arte">
        <Arte
          arquivo={arquivo}
          rotulo="Salvar arte"
          {...arte}
          onFoto={(url) => onFoto(chave(id), url)}
          registro={{ data: d.iso, peca: n === 1 ? "post1" : "post2", versao: letra, titulo, legenda }}
        />
        <aside className="c27-lado">
          <p className="c27-lado-t">Para postar</p>
          <PublicarBotoes
            data={d.iso}
            titulo={titulo}
            legenda={legenda}
            rotulo="post"
            gerar={async () => [{ png: await gerarPng(arte), nome: arquivo }]}
          />
          <Legenda texto={legenda} />
          {nota}
        </aside>
      </div>
    );
  };

  // ----- Story (1080x1920): o tema do dia em tela cheia, com a chamada para o direct
  const story = () => {
    const id = "st";
    const cta = ctaDaPeca(d, 3, v, u);
    const arte: ArteProps = {
      formato: "story",
      tarja: preencher(d.e1.tarja, u),
      imp: preencher(d.e1.imp[v], u),
      sub: preencher(d.e1.sub, u),
      cta: cta.curto,
      fundo: V.fundo ?? (v ? "branco" : "verde"),
      chip: V.chip,
      foto: fotoDe(id, true),
      rodape,
    };
    const arquivo = `${d.iso}-story-${letra}`;
    const titulo = `${arte.tarja} ${arte.imp}`;
    return (
      <div className="c27-duas c27-duas-arte c27-duas-story">
        <Arte
          arquivo={arquivo}
          rotulo="Salvar story"
          {...arte}
          onFoto={(url) => onFoto(chave(id), url)}
          registro={{ data: d.iso, peca: "story", versao: letra, titulo, legenda: "" }}
        />
        <aside className="c27-lado">
          <p className="c27-lado-t">Para postar</p>
          <PublicarBotoes
            data={d.iso}
            titulo={titulo}
            legenda=""
            rotulo="story"
            story
            gerar={async () => [{ png: await gerarPng(arte), nome: arquivo }]}
          />
          <p className="c27-dica">
            Story não tem legenda. Se postar pelo app do Instagram, dá para colocar uma enquete ou
            o link do WhatsApp no espaço livre da arte.
          </p>
          {nota}
        </aside>
      </div>
    );
  };

  const atual = PECAS.find((p) => p.id === peca)!;

  return (
    <div>
      <div className="c27-hero">
        <button type="button" aria-label="Dia anterior" onClick={() => onPasso(-1)}>
          <ChevronLeft />
        </button>
        <Titulo tarja={DIAS_SEMANA[d.dow]} imp={`${d.dia} de ${MESES[d.mes].slice(0, 3)}`} />
        <button type="button" aria-label="Próximo dia" onClick={() => onPasso(1)}>
          <ChevronRight />
        </button>
      </div>

      <div className="c27-faixa" ref={faixa}>
        {ano
          .filter((x) => x.mes === d.mes)
          .map((x) => (
            <button
              key={x.iso}
              type="button"
              aria-current={x.iso === d.iso ? "date" : undefined}
              aria-label={`${DIAS_SEMANA[x.dow]}, dia ${x.dia}${x.sazonal ? `, ${x.sazonal}` : ""}`}
              className={x.sazonal ? "saz" : undefined}
              onClick={() => onDia(x.iso)}
            >
              <small>{DIAS_SEMANA[x.dow].slice(0, 3)}</small>
              <b>{x.dia}</b>
            </button>
          ))}
      </div>

      <div className="c27-tema">
        <small className="c27-kicker">
          {d.pilar} · {d.funil} de funil
        </small>
        <h3>{d.tema}</h3>
        {d.janelas.length > 0 && (
          <div className="c27-chips">
            {d.janelas.map((j) => (
              <span key={j}>{j}</span>
            ))}
          </div>
        )}
      </div>

      <div className="c27-ctrl">
        <div className="c27-tabs" role="tablist" aria-label="Postagens do dia">
          {PECAS.map(({ id, nome, tipo, Icone }, i) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={peca === id}
              onClick={() => setPeca(id)}
            >
              <span className="c27-tab-n">{i + 1}</span>
              <Icone />
              <span className="c27-tab-tx">
                <b>{nome}</b>
                <small>{tipo}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="c27-seg c27-ver-seg" role="group" aria-label="Versão do teste A/B">
          {([0, 1] as const).map((x) => (
            <button key={x} type="button" aria-pressed={versao === x} onClick={() => setVersao(x)}>
              Versão {x ? "B" : "A"}
            </button>
          ))}
        </div>
      </div>
      <p className="c27-teste">
        <b>Teste do mês: {d.ab.nome.toLowerCase()}.</b> A é {d.ab.a.toLowerCase()}, B é{" "}
        {d.ab.b.toLowerCase()}.
      </p>

      <article className="c27-painel" role="tabpanel" aria-label={`${atual.nome}, versão ${letra}`}>
        <header>
          <small>
            {atual.tipo} · versão {letra}
          </small>
          <h3>{atual.nome}</h3>
        </header>
        {peca === "reels" && reel()}
        {peca === "carrossel" && carrossel()}
        {peca === "post1" && estatico(d.e1, "branco", 1)}
        {peca === "post2" && estatico(d.e2, "verde", 2)}
        {peca === "story" && story()}
      </article>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Visão do mês
// ---------------------------------------------------------------------------
function VistaMes({
  mes,
  ano,
  data,
  onMes,
  onDia,
}: {
  mes: number;
  ano: Dia[];
  data: string;
  onMes: (m: number) => void;
  onDia: (iso: string) => void;
}) {
  const dias = ano.filter((d) => d.mes === mes);
  const datas = dias.filter((d) => d.sazonal);
  return (
    <div>
      <div className="c27-hero">
        <button type="button" aria-label="Mês anterior" onClick={() => onMes((mes + 11) % 12)}>
          <ChevronLeft />
        </button>
        <Titulo tarja="2027" imp={MESES[mes]} />
        <button type="button" aria-label="Próximo mês" onClick={() => onMes((mes + 1) % 12)}>
          <ChevronRight />
        </button>
      </div>
      <p className="c27-teste">
        <b>Teste do mês: {TESTES[mes].nome.toLowerCase()}.</b> Toque num dia para abrir as 4
        postagens.
      </p>
      <div className="c27-grade">
        {DIAS_SEMANA.map((n) => (
          <span key={n} className="c27-cab">
            {n.slice(0, 3)}
          </span>
        ))}
        {dias.map((d, i) => (
          <button
            key={d.iso}
            type="button"
            style={i === 0 ? { gridColumnStart: d.dow + 1 } : undefined}
            className={d.sazonal ? "saz" : undefined}
            aria-current={d.iso === data ? "date" : undefined}
            aria-label={`Dia ${d.dia}: ${d.tema}`}
            onClick={() => onDia(d.iso)}
          >
            <b>{d.dia}</b>
            <span>{d.tema}</span>
          </button>
        ))}
      </div>
      {datas.length > 0 && (
        <div className="c27-lista">
          <small className="c27-kicker">Datas comemorativas do mês</small>
          {datas.map((d) => (
            <LinhaDia key={d.iso} d={d} onDia={onDia} />
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaDia({ d, onDia }: { d: Dia; onDia: (iso: string) => void }) {
  return (
    <button
      type="button"
      className={`c27-linha${d.sazonal ? " saz" : ""}`}
      onClick={() => onDia(d.iso)}
    >
      <span className="c27-data">
        <small>{DIAS_SEMANA[d.dow].slice(0, 3)}</small>
        <b>{d.dia}</b>
      </span>
      <span className="lvh-txt">
        <b>{d.tema}</b>
        <small>{d.pilar}</small>
      </span>
      <ChevronRight className="h-5 w-5 flex-none opacity-60" />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Visão do ano: lista por mês no celular, planilha em telas largas
// ---------------------------------------------------------------------------
function useTelaLarga() {
  const [larga, setLarga] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const ver = () => setLarga(mq.matches);
    ver();
    mq.addEventListener("change", ver);
    return () => mq.removeEventListener("change", ver);
  }, []);
  return larga;
}

function VistaAno({
  ano,
  u,
  mesInicial,
  onDia,
}: {
  ano: Dia[];
  u: DadosUnidade;
  mesInicial: number;
  onDia: (iso: string) => void;
}) {
  const [filtro, setFiltro] = useState(mesInicial);
  const larga = useTelaLarga();
  const faixa = useRef<HTMLDivElement>(null);
  const dias = filtro < 0 ? ano : ano.filter((d) => d.mes === filtro);

  useLayoutEffect(() => {
    const el = faixa.current;
    const on = el?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (el && on) el.scrollLeft = on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2;
  }, [filtro]);

  return (
    <div>
      <div className="c27-hero c27-hero-1">
        <Titulo tarja="365 dias" imp="de post" />
      </div>
      <div
        className="c27-faixa c27-faixa-mes"
        ref={faixa}
        role="group"
        aria-label="Filtrar por mês"
      >
        {["Tudo", ...MESES].map((n, i) => (
          <button
            key={n}
            type="button"
            aria-pressed={filtro === i - 1}
            onClick={() => setFiltro(i - 1)}
          >
            {n}
          </button>
        ))}
      </div>
      {larga ? (
        <div className="c27-tab">
          <table>
            <thead>
              <tr>
                {COLUNAS.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dias.map((d) => (
                <tr
                  key={d.iso}
                  className={d.sazonal ? "saz" : undefined}
                  onClick={() => onDia(d.iso)}
                >
                  {linhaDoDia(d, u).map((c, i) => (
                    <td key={i}>
                      {i === 0 ? (
                        <button type="button" onClick={() => onDia(d.iso)}>
                          {c}
                        </button>
                      ) : (
                        c
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="c27-lista">
          {dias.map((d) => (
            <Fragment key={d.iso}>
              {filtro < 0 && d.dia === 1 && <h3 className="c27-mes-t">{MESES[d.mes]}</h3>}
              <LinhaDia d={d} onDia={onDia} />
            </Fragment>
          ))}
        </div>
      )}
    </div>
  );
}
