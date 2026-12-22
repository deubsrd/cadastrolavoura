// Calendário de Marketing 2027: gera os 365 dias (4 postagens por dia, versões A e B)
// a partir dos bancos de temas e dos dados da unidade.
import { BANKS } from "./banks";

export type DadosUnidade = {
  unidade: string;
  bairro: string;
  cidade: string;
  uf: string;
  endereco: string;
  whatsapp: string;
  instagram: string;
  preco: string;
  preco_terca: string;
  delivery: boolean;
};

type Tema = {
  tema: string;
  reel: [string, string];
  car: [string, string];
  tarja: string;
  imp: [string, string];
  sub: string;
};
type Fixo = { tarja: string; imp: [string, string]; sub: string };
export type TesteAB = { nome: string; a: string; b: string; textual: boolean };
export type Estatico = { tarja: string; imp: [string, string]; sub: string };
export type Dia = {
  iso: string;
  dia: number;
  mes: number;
  dow: number;
  pilar: string;
  funil: string;
  sazonal: string;
  janelas: string[];
  ab: TesteAB;
  tema: string;
  reel: [string, string];
  car: [string, string];
  e1: Estatico;
  e2: Estatico;
};

const linhas = (s: string) =>
  s
    .trim()
    .split("\n")
    .map((l) => l.split("|").map((c) => c.trim()));
const T = (r: string[]): Tema => ({
  tema: r[0],
  reel: [r[1], r[2]],
  car: [r[3], r[4]],
  tarja: r[5],
  imp: [r[6], r[7]],
  sub: r[8],
});

const CHAVES = ["seg", "ter", "qua", "qui", "sex", "sexalt", "sab", "dom"] as const;
type Chave = (typeof CHAVES)[number];
const banco = Object.fromEntries(CHAVES.map((k) => [k, linhas(BANKS[k]).map(T)])) as Record<
  Chave,
  Tema[]
>;
const FIXO: Fixo[] = linhas(BANKS.fixo).map((r) => ({ tarja: r[0], imp: [r[1], r[2]], sub: r[3] }));
const SAZ: Record<string, Tema & { nome: string; escopo: string }> = {};
for (const r of linhas(BANKS.sazonal))
  SAZ[r[0]] = { nome: r[1], escopo: r[2], ...T([r[1], ...r.slice(3)]) };
const JANELAS = linhas(BANKS.janelas).map((r) => ({ ini: r[0], fim: r[1], nome: r[2] }));
export const TESTES: TesteAB[] = linhas(BANKS.ab).map((r) => ({
  nome: r[0],
  a: r[1],
  b: r[2],
  textual: r[3] === "1",
}));

const PILAR: Record<Chave, [string, string]> = {
  seg: ["Rotina e praticidade", "Topo"],
  ter: ["Terça da Promo", "Fundo"],
  qua: ["Dica de cuidado com a roupa", "Meio"],
  qui: ["Diferenciais da unidade", "Meio"],
  sex: ["Delivery", "Fundo"],
  sexalt: ["Fim de semana na unidade", "Fundo"],
  sab: ["Humor e bastidores", "Topo"],
  dom: ["Prova social e comunidade", "Meio"],
};
const DOW: Chave[] = ["dom", "seg", "ter", "qua", "qui", "sex", "sab"];
export const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];
const pad = (n: number) => String(n).padStart(2, "0");
const UF_NOME: Record<string, string> = { RR: "Roraima" };

/** Troca {unidade}, {endereco}, {whatsapp} etc. pelos dados da unidade. */
export function preencher(s: string, u: DadosUnidade): string {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => {
    const v = (u as unknown as Record<string, unknown>)[k];
    return typeof v === "string" && v !== "" ? v : m;
  });
}

/** Gera o ano inteiro. Delivery e cidade/estado da unidade mudam o que aparece. */
export function gerarAno(u: DadosUnidade): Dia[] {
  const cont: Partial<Record<Chave, number>> = {};
  const dias: Dia[] = [];
  const estado = UF_NOME[u.uf.toUpperCase()] ?? u.uf;
  let i = 0;
  for (let d = new Date(2027, 0, 1); d.getFullYear() === 2027; d.setDate(d.getDate() + 1), i++) {
    const m = d.getMonth();
    const md = `${pad(m + 1)}-${pad(d.getDate())}`;
    let k = DOW[d.getDay()];
    if (k === "sex" && !u.delivery) k = "sexalt";
    const ab = TESTES[m];
    let saz: (typeof SAZ)[string] | null = SAZ[md] ?? null;
    if (
      saz &&
      !(saz.escopo === "Brasil" || saz.escopo === u.cidade.trim() || saz.escopo === estado)
    )
      saz = null;
    let t: Tema;
    let uso = 0;
    if (saz) t = saz;
    else {
      const n = cont[k] ?? 0;
      cont[k] = n + 1;
      t = banco[k][n % banco[k].length];
      uso = Math.floor(n / banco[k].length);
    }
    // Em terça que cai numa data comemorativa, o segundo estático lembra a Terça da Promo.
    const f = saz && d.getDay() === 2 ? FIXO[18] : FIXO[i % FIXO.length];
    const fuso = Math.floor(i / FIXO.length);
    // Nos meses em que o teste não é de texto, A e B usam o mesmo texto (alternando a cada repetição do tema).
    const par = (arr: [string, string], n: number): [string, string] =>
      ab.textual ? arr : [arr[n % 2], arr[n % 2]];
    dias.push({
      iso: `2027-${md}`,
      dia: d.getDate(),
      mes: m,
      dow: d.getDay(),
      pilar: saz ? "Data comemorativa" : PILAR[k][0],
      funil: saz ? "Topo" : PILAR[k][1],
      sazonal: saz ? saz.nome : "",
      janelas: JANELAS.filter((j) => md >= j.ini && md <= j.fim)
        .map((j) => j.nome)
        .filter((n) => !/Roraima/.test(n) || estado === "Roraima"),
      ab,
      tema: t.tema,
      reel: par(t.reel, uso),
      car: par(t.car, uso),
      e1: { tarja: t.tarja, imp: par(t.imp, uso), sub: t.sub },
      e2: { tarja: f.tarja, imp: par(f.imp, fuso), sub: f.sub },
    });
  }
  return dias;
}

export type Variacao = {
  fundo: "verde" | "branco" | null;
  cta: string;
  chip: string;
  nota: string;
};

/** O que muda entre A (v=0) e B (v=1) quando a variável do mês não é o texto. */
export function variacao(d: Dia, v: 0 | 1, u: DadosUnidade): Variacao {
  const o: Variacao = { fundo: null, cta: `Venha à ${u.unidade}`, chip: "", nota: "" };
  const a = v === 0;
  switch (d.ab.nome) {
    case "Chamada para ação":
      o.cta = a ? "Comente AQUI que a gente responde" : `Chame no WhatsApp ${u.whatsapp}`;
      break;
    case "Fundo da arte":
      o.fundo = a ? "verde" : "branco";
      break;
    case "Foto":
      o.nota = a ? "Use uma foto com pessoas." : "Use uma foto só do ambiente.";
      break;
    case "Preço na arte":
      o.chip = a ? u.preco : "";
      break;
    case "Legenda":
      o.nota = a ? "Legenda curta, até 3 linhas." : "Legenda longa, contando a história.";
      break;
    case "Destino":
      o.cta = a ? `Venha à ${u.unidade}` : `Chame no WhatsApp ${u.whatsapp}`;
      break;
  }
  return o;
}

export function legendaBase(titulo: string, sub: string, u: DadosUnidade): string {
  return [
    preencher(titulo, u),
    "",
    preencher(sub, u),
    "",
    `📍 ${u.unidade}: ${u.endereco}`,
    `📲 ${u.whatsapp}`,
    u.instagram,
  ]
    .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
    .join("\n");
}

export const COLUNAS = [
  "Data",
  "Dia",
  "Pilar",
  "Funil",
  "Data comemorativa",
  "Tema",
  "Teste A/B do mês",
  "Reels A",
  "Reels B",
  "Carrossel A",
  "Carrossel B",
  "Estático 1 A",
  "Estático 1 B",
  "Estático 2 A",
  "Estático 2 B",
];

export function linhaDoDia(d: Dia, u: DadosUnidade): string[] {
  const e = (x: Estatico, v: 0 | 1) => preencher(`${x.tarja} ${x.imp[v]}`, u);
  return [
    `${pad(d.dia)}/${pad(d.mes + 1)}/2027`,
    DIAS_SEMANA[d.dow],
    d.pilar,
    d.funil,
    d.sazonal,
    d.tema,
    `${d.ab.nome}: ${d.ab.a} × ${d.ab.b}`,
    preencher(d.reel[0], u),
    preencher(d.reel[1], u),
    preencher(d.car[0], u),
    preencher(d.car[1], u),
    e(d.e1, 0),
    e(d.e1, 1),
    e(d.e2, 0),
    e(d.e2, 1),
  ];
}

/** Planilha em CSV (separador ";" e BOM, para abrir direto no Excel em português). */
export function calendarioCsv(dias: Dia[], u: DadosUnidade): string {
  const cel = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const corpo = [COLUNAS, ...dias.map((d) => linhaDoDia(d, u))]
    .map((l) => l.map(cel).join(";"))
    .join("\r\n");
  return "\uFEFF" + corpo;
}
