/**
 * Calendário de Marketing 2027 (aba Marketing do franqueado).
 *
 * 4 postagens por dia (Reels, carrossel e 2 estáticos), cada uma em versão A e B,
 * já preenchidas com os dados da unidade. Visões: Hoje, Mês e Ano, com exportação
 * do mês ou do ano inteiro em planilha.
 */
import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileSpreadsheet,
  ImageIcon,
  Loader2,
  Save,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { exportarPng } from "@/components/marketing/AnuncioTemplate";
import logoEscura from "@/assets/lavoura-logo-escura.svg";
import logoBranca from "@/assets/lavoura-logo-branca.svg";
import {
  COLUNAS,
  DIAS_SEMANA,
  MESES,
  TESTES,
  calendarioCsv,
  gerarAno,
  legendaBase,
  linhaDoDia,
  preencher,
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
};

const ArteCheia = forwardRef<HTMLDivElement, ArteProps>(
  ({ tarja, imp, sub, cta, fundo, chip, selo, foto, rodape }, ref) => {
    const escuro = fundo === "verde" || !!foto;
    const fsImp = Math.round(Math.min(220, 900 / (0.66 * Math.max(imp.length, 1))));
    const fsTarja = Math.round(Math.min(58, 820 / (0.62 * Math.max(tarja.length, 1))));
    const pilula: CSSProperties = {
      position: "absolute",
      top: 60,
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
          height: 1350,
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
            marginTop: 72,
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
            marginTop: 230,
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
        </div>
        <div
          style={{
            marginTop: 48,
            fontSize: 50,
            fontWeight: 800,
            textAlign: "center",
            maxWidth: 860,
            lineHeight: 1.3,
            zIndex: 1,
          }}
        >
          {sub}
        </div>
        <div
          style={{
            marginTop: "auto",
            marginBottom: 54,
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
            style={{ width: 380, height: "auto" }}
          />
          <div
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: "#fff",
              background: LARANJA,
              padding: "16px 40px",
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

/** Mostra a arte reduzida para caber no cartão, com botão de baixar em PNG. */
function Arte(props: ArteProps & { arquivo: string }) {
  const { arquivo, ...arte } = props;
  const caixa = useRef<HTMLDivElement>(null);
  const [escala, setEscala] = useState(0.25);
  const [baixando, setBaixando] = useState(false);

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medir = () => setEscala(el.clientWidth / 1080);
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  async function baixar() {
    setBaixando(true);
    const container = document.createElement("div");
    container.style.cssText = "position:fixed;left:-9999px;top:0;pointer-events:none";
    document.body.appendChild(container);
    const root = createRoot(container);
    const alvo: { el: HTMLDivElement | null } = { el: null };
    try {
      await new Promise<void>((ok) => {
        root.render(<ArteCheia ref={(el) => void (alvo.el = el)} {...arte} />);
        requestAnimationFrame(() => requestAnimationFrame(() => ok()));
      });
      if (document.fonts?.ready) await document.fonts.ready;
      await Promise.all(
        Array.from(alvo.el?.querySelectorAll("img") ?? []).map((img) =>
          img.complete
            ? null
            : new Promise(
                (ok) => (
                  img.addEventListener("load", ok, { once: true }),
                  img.addEventListener("error", ok, { once: true })
                ),
              ),
        ),
      );
      const url = await exportarPng(alvo.el!);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${arquivo}.png`;
      a.click();
    } catch {
      toast.error("Não foi possível gerar a imagem. Tente trocar a foto.");
    } finally {
      root.unmount();
      document.body.removeChild(container);
      setBaixando(false);
    }
  }

  return (
    <div>
      <div
        ref={caixa}
        className="overflow-hidden rounded-xl border"
        style={{ aspectRatio: "4 / 5" }}
      >
        <div
          style={{
            width: 1080,
            height: 1350,
            transform: `scale(${escala})`,
            transformOrigin: "0 0",
          }}
        >
          <ArteCheia {...arte} />
        </div>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="mt-2 w-full"
        onClick={baixar}
        disabled={baixando}
      >
        {baixando ? (
          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="mr-1 h-3.5 w-3.5" />
        )}{" "}
        Baixar PNG
      </Button>
    </div>
  );
}

function Legenda({ texto }: { texto: string }) {
  return (
    <details className="mt-2 text-sm">
      <summary className="cursor-pointer font-bold text-muted-foreground">Legenda base</summary>
      <pre className="mt-1 whitespace-pre-wrap rounded-lg bg-muted p-3 font-sans text-sm">
        {texto}
      </pre>
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          navigator.clipboard.writeText(texto).then(
            () => toast.success("Legenda copiada"),
            () => toast.error("Não foi possível copiar"),
          )
        }
      >
        <Copy className="mr-1 h-3.5 w-3.5" /> Copiar legenda
      </Button>
    </details>
  );
}

function Peca({
  titulo,
  tipo,
  a,
  b,
}: {
  titulo: string;
  tipo: string;
  a: React.ReactNode;
  b: React.ReactNode;
}) {
  return (
    <article className="min-w-0 rounded-2xl border bg-card p-4">
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-black">{titulo}</h3>
        <Badge variant="outline">{tipo}</Badge>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-black uppercase tracking-widest text-[#2a4235] dark:text-emerald-300">
            Versão A
          </p>
          {a}
        </div>
        <div className="min-w-0">
          <p className="mb-1.5 text-xs font-black uppercase tracking-widest text-[#e17c4c]">
            Versão B
          </p>
          {b}
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Aba
// ---------------------------------------------------------------------------
type Visao = "hoje" | "mes" | "ano";

function hojeEm2027(): string {
  const h = new Date();
  if (h.getFullYear() !== 2027) return "2027-01-01";
  return `2027-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
}

function baixarCsv(nome: string, conteudo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function Calendario2027Tab({ unidadeId }: { unidadeId: string | null }) {
  const [u, setU] = useState<DadosUnidade>(EXEMPLO);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [alterado, setAlterado] = useState(false);
  const [visao, setVisao] = useState<Visao>("hoje");
  const [data, setData] = useState(hojeEm2027);
  const [mes, setMes] = useState(() => Number(hojeEm2027().slice(5, 7)) - 1);
  const [mesAno, setMesAno] = useState(-1);
  const [foto, setFoto] = useState<string | null>(null);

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
  const dia = ano.find((d) => d.iso === data) ?? ano[0];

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
    toast.success("Dados da unidade salvos. Eles já valem para todas as postagens.");
  }

  function exportar(m: number) {
    const dias = m < 0 ? ano : ano.filter((d) => d.mes === m);
    const nome =
      m < 0
        ? "calendario-lavoura-2027.csv"
        : `calendario-lavoura-2027-${String(m + 1).padStart(2, "0")}-${MESES[m].toLowerCase()}.csv`;
    baixarCsv(nome, calendarioCsv(dias, u));
    toast.success(
      m < 0 ? "Calendário do ano exportado" : `Calendário de ${MESES[m].toLowerCase()} exportado`,
    );
  }

  function passo(n: number) {
    const i = ano.findIndex((d) => d.iso === data) + n;
    setData(ano[(i + ano.length) % ano.length].iso);
  }

  if (carregando) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Carregando o calendário...
      </div>
    );
  }

  const campo = (k: keyof DadosUnidade, rotulo: string, placeholder: string) => (
    <div>
      <Label className="mb-1.5 block text-xs font-bold">{rotulo}</Label>
      <Input
        value={u[k] as string}
        onChange={(e) => set(k, e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Dados da unidade */}
      <details className="rounded-2xl border bg-card p-4" open={!u.endereco || !u.whatsapp}>
        <summary className="cursor-pointer text-sm font-black">
          Dados da unidade (preencha uma vez, vale para todas as postagens)
        </summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {campo("unidade", "Nome da unidade", "Lavoura Caimbé")}
          {campo("endereco", "Endereço", "Av. Gen. Ataíde Teive, 4412, Caimbé")}
          {campo("whatsapp", "WhatsApp", "(95) 99999-9999")}
          {campo("instagram", "Instagram", "@lavouracaimbebv")}
          {campo("preco", "Preço do ciclo", "R$ 16,90")}
          {campo("preco_terca", "Preço na terça", "R$ 13,90")}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button size="sm" onClick={salvar} disabled={!unidadeId || salvando || !alterado}>
            {salvando ? (
              <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="mr-1 h-3.5 w-3.5" />
            )}{" "}
            Salvar dados
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-bold">
            <ImageIcon className="h-3.5 w-3.5" />{" "}
            {foto ? "Trocar foto das artes" : "Usar uma foto nas artes"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFoto(URL.createObjectURL(f));
                e.target.value = "";
              }}
            />
          </label>
          {foto && (
            <Button variant="ghost" size="sm" onClick={() => setFoto(null)}>
              <X className="mr-1 h-3.5 w-3.5" /> Sem foto
            </Button>
          )}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {u.bairro ? `${u.bairro}, ` : ""}
          {u.cidade} ·{" "}
          {u.delivery ? "com delivery" : "sem delivery (a sexta mostra o fim de semana na unidade)"}
          . Bairro, cidade e delivery vêm do cadastro da unidade. A foto escolhida aqui vale
          enquanto esta tela estiver aberta.
        </p>
      </details>

      {/* Visões e exportação */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(["hoje", "mes", "ano"] as Visao[]).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={visao === v ? "default" : "outline"}
              onClick={() => {
                if (v === "mes") setMes(dia.mes);
                setVisao(v);
              }}
            >
              {v === "hoje" ? "Hoje" : v === "mes" ? "Mês" : "Ano inteiro"}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              exportar(
                visao === "hoje" ? dia.mes : visao === "mes" ? mes : mesAno < 0 ? dia.mes : mesAno,
              )
            }
          >
            <FileSpreadsheet className="mr-1 h-3.5 w-3.5" /> Exportar mês
          </Button>
          <Button size="sm" variant="outline" onClick={() => exportar(-1)}>
            <FileSpreadsheet className="mr-1 h-3.5 w-3.5" /> Exportar ano
          </Button>
        </div>
      </div>

      {visao === "hoje" && <VistaDia dia={dia} u={u} foto={foto} onPasso={passo} />}

      {visao === "mes" && (
        <div>
          <div className="mb-3 flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label="Mês anterior"
              onClick={() => setMes((m) => (m + 11) % 12)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="flex-1">
              <h2 className="text-xl font-black">{MESES[mes]} de 2027</h2>
              <p className="text-sm text-muted-foreground">
                Teste A/B do mês: {TESTES[mes].nome.toLowerCase()} ({TESTES[mes].a.toLowerCase()} ×{" "}
                {TESTES[mes].b.toLowerCase()}). Toque num dia para abrir as 4 postagens.
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              aria-label="Próximo mês"
              onClick={() => setMes((m) => (m + 1) % 12)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {DIAS_SEMANA.map((n) => (
              <div
                key={n}
                className="text-center text-xs font-black uppercase text-muted-foreground"
              >
                {n.slice(0, 3)}
              </div>
            ))}
            {Array.from({ length: ano.filter((d) => d.mes === mes)[0].dow }).map((_, i) => (
              <div key={`v${i}`} />
            ))}
            {ano
              .filter((d) => d.mes === mes)
              .map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => {
                    setData(d.iso);
                    setVisao("hoje");
                  }}
                  className={`flex min-h-[72px] flex-col gap-0.5 overflow-hidden rounded-xl border p-1.5 text-left sm:min-h-[92px] sm:p-2 ${
                    d.sazonal ? "border-[#e17c4c] bg-[#e17c4c]/10" : "bg-card"
                  }`}
                >
                  <b className="text-sm">{d.dia}</b>
                  <span className="text-[10px] font-bold leading-tight sm:text-xs">
                    {d.sazonal || d.tema}
                  </span>
                  <i className="mt-auto hidden text-[11px] not-italic text-muted-foreground sm:block">
                    {d.pilar}
                  </i>
                </button>
              ))}
          </div>
        </div>
      )}

      {visao === "ano" && (
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
            <Label htmlFor="c27-mes" className="font-bold">
              Mostrar
            </Label>
            <select
              id="c27-mes"
              className="rounded-md border bg-background px-3 py-1.5"
              value={mesAno}
              onChange={(e) => setMesAno(Number(e.target.value))}
            >
              <option value={-1}>O ano inteiro</option>
              {MESES.map((n, i) => (
                <option key={n} value={i}>
                  {n}
                </option>
              ))}
            </select>
            <span className="text-muted-foreground">
              {(mesAno < 0 ? ano : ano.filter((d) => d.mes === mesAno)).length} dias ·{" "}
              {(mesAno < 0 ? ano : ano.filter((d) => d.mes === mesAno)).length * 8} peças (4
              postagens × versões A e B)
            </span>
          </div>
          <div className="max-h-[75vh] overflow-auto rounded-2xl border bg-card">
            <table className="min-w-[2200px] border-collapse text-[13px]">
              <thead>
                <tr>
                  {COLUNAS.map((c) => (
                    <th
                      key={c}
                      className="sticky top-0 whitespace-nowrap bg-[#2a4235] px-2.5 py-2 text-left text-[#fdfdfd]"
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(mesAno < 0 ? ano : ano.filter((d) => d.mes === mesAno)).map((d) => (
                  <tr
                    key={d.iso}
                    className={`cursor-pointer ${d.sazonal ? "bg-[#e17c4c]/10" : ""}`}
                    onClick={() => {
                      setData(d.iso);
                      setVisao("hoje");
                    }}
                  >
                    {linhaDoDia(d, u).map((c, i) => (
                      <td
                        key={i}
                        className={`border-b px-2.5 py-2 align-top ${i < 2 ? "whitespace-nowrap font-bold" : ""}`}
                      >
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function VistaDia({
  dia: d,
  u,
  foto,
  onPasso,
}: {
  dia: Dia;
  u: DadosUnidade;
  foto: string | null;
  onPasso: (n: number) => void;
}) {
  const V = [variacao(d, 0, u), variacao(d, 1, u)] as const;
  const rodape = `${u.unidade}${u.endereco ? ` · ${u.endereco}` : ""}`;
  const slug = d.iso;

  const reel = (v: 0 | 1) => (
    <>
      <p className="mb-2 text-base font-extrabold">“{preencher(d.reel[v], u)}”</p>
      <ol className="list-decimal space-y-0.5 pl-5 text-sm text-muted-foreground">
        <li>
          <b>Gancho (0 a 3 s):</b> a frase acima, falada olhando pra câmera.
        </li>
        <li>
          <b>Miolo:</b> {d.tema} mostrado em 3 cenas da {u.unidade}.
        </li>
        <li>
          <b>CTA:</b> {V[v].cta}.
        </li>
      </ol>
      {V[v].nota && <p className="mt-2 text-xs italic text-muted-foreground">{V[v].nota}</p>}
      <Legenda texto={legendaBase(d.reel[v], d.e1.sub, u)} />
    </>
  );

  const carrossel = (v: 0 | 1) => (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Arte
          arquivo={`${slug}-carrossel-${v ? "B" : "A"}-capa`}
          tarja="Carrossel"
          imp="1 de 5"
          sub={preencher(d.car[v], u)}
          cta="Arraste pro lado"
          fundo={V[v].fundo ?? "verde"}
          selo="Capa"
          foto={foto}
          rodape={rodape}
        />
        <Arte
          arquivo={`${slug}-carrossel-${v ? "B" : "A"}-fechamento`}
          tarja="Vem pra"
          imp={u.unidade}
          sub={u.endereco}
          cta={V[v].cta}
          fundo="branco"
          selo="Fechamento"
          rodape={u.instagram}
        />
      </div>
      <p className="mt-2 text-sm">
        <b>Título da capa:</b> {preencher(d.car[v], u)}
      </p>
      <p className="text-xs text-muted-foreground">
        Slides 2 a 4: um ponto do tema por slide. O texto pronto entra na produção de cada mês.
      </p>
      <Legenda texto={legendaBase(d.car[v], d.e1.sub, u)} />
    </>
  );

  const estatico = (e: Estatico, base: "verde" | "branco", n: number) => (v: 0 | 1) => (
    <>
      <Arte
        arquivo={`${slug}-estatico${n}-${v ? "B" : "A"}`}
        tarja={preencher(e.tarja, u)}
        imp={preencher(e.imp[v], u)}
        sub={preencher(e.sub, u)}
        cta={V[v].cta}
        fundo={V[v].fundo ?? base}
        chip={V[v].chip}
        foto={foto}
        rodape={rodape}
      />
      {V[v].nota && <p className="mt-2 text-xs italic text-muted-foreground">{V[v].nota}</p>}
      <Legenda texto={legendaBase(`${e.tarja} ${e.imp[v]}`, e.sub, u)} />
    </>
  );
  const e1 = estatico(d.e1, "branco", 1);
  const e2 = estatico(d.e2, "verde", 2);

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <Button variant="outline" size="icon" aria-label="Dia anterior" onClick={() => onPasso(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-xl font-black">
            {DIAS_SEMANA[d.dow]}, {d.dia} de {MESES[d.mes].toLowerCase()} de 2027
          </h2>
          <p className="text-sm text-muted-foreground">
            {d.pilar} · funil: {d.funil.toLowerCase()} · tema: {d.tema}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {d.sazonal && (
              <Badge className="bg-[#e17c4c] text-white hover:bg-[#e17c4c]">{d.sazonal}</Badge>
            )}
            {d.janelas.map((j) => (
              <Badge key={j} variant="outline">
                {j}
              </Badge>
            ))}
          </div>
        </div>
        <Button variant="outline" size="icon" aria-label="Próximo dia" onClick={() => onPasso(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <p className="mb-4 rounded-xl bg-[#e17c4c]/10 px-4 py-2.5 text-sm">
        <b>Teste A/B de {MESES[d.mes].toLowerCase()}:</b> {d.ab.nome.toLowerCase()}. A ={" "}
        {d.ab.a.toLowerCase()}; B = {d.ab.b.toLowerCase()}. Só essa variável muda entre as versões.
      </p>
      <div className="grid gap-4 xl:grid-cols-2">
        <Peca titulo="Reels" tipo="Roteiro" a={reel(0)} b={reel(1)} />
        <Peca titulo="Carrossel" tipo="Capa e fechamento" a={carrossel(0)} b={carrossel(1)} />
        <Peca titulo="Post estático 1" tipo="Arte pronta" a={e1(0)} b={e1(1)} />
        <Peca titulo="Post estático 2" tipo="Arte pronta" a={e2(0)} b={e2(1)} />
      </div>
    </div>
  );
}
