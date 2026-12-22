// Calendário de Marketing 2027: gera os 365 dias (4 postagens por dia, versões A e B)
// a partir dos bancos de temas e dos dados da unidade.
import { BANKS } from "./banks";
import { CTAS, ROTEIROS } from "./roteiros";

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
/** Uma cena do Reels: o que filmar e o que falar. */
export type Cena = { mostra: string; fala: string };
export type Cta = { objetivo: string; fala: string; curto: string };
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
  /** Miolo do Reels (3 cenas) das versões A e B. */
  roteiro: [Cena[], Cena[]];
  /** CTAs do dia: Reels, carrossel, estático 1 e estático 2. */
  ctas: Cta[];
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
type Miolos = [Cena[], Cena[]];
const miolos = (txt: string): Miolos[] =>
  linhas(txt).map((r) => {
    const cenas = r.slice(1).map((c) => {
      const [mostra, fala] = c.split("::").map((x) => x.trim());
      return { mostra, fala };
    });
    return [cenas.slice(0, 3), cenas.slice(3, 6)];
  });
const roteiros = Object.fromEntries(CHAVES.map((k) => [k, miolos(ROTEIROS[k])])) as Record<
  Chave,
  Miolos[]
>;
const roteirosSaz: Record<string, Miolos> = {};
linhas(ROTEIROS.sazonal).forEach((r, i) => (roteirosSaz[r[0]] = miolos(ROTEIROS.sazonal)[i]));
const ctas = Object.fromEntries(
  Object.entries(CTAS).map(([k, v]) => [
    k,
    linhas(v).map((r): Cta => ({ objetivo: r[0], fala: r[1], curto: r[2] })),
  ]),
) as Record<keyof typeof CTAS, Cta[]>;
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
    let rot: Miolos;
    let lista: Cta[];
    let giro = i;
    if (saz) {
      t = saz;
      rot = roteirosSaz[saz.nome];
      lista = /Rosa|Azul/.test(saz.nome) ? ctas.saude : ctas.sazonal;
    } else {
      const n = cont[k] ?? 0;
      cont[k] = n + 1;
      t = banco[k][n % banco[k].length];
      uso = Math.floor(n / banco[k].length);
      rot = roteiros[k][n % banco[k].length];
      lista = ctas[k];
      giro = n;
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
      roteiro: ab.textual ? rot : [rot[uso % 2], rot[uso % 2]],
      ctas: [0, 1, 2, 3].map((x) => lista[(giro + x) % lista.length]),
      car: par(t.car, uso),
      e1: { tarja: t.tarja, imp: par(t.imp, uso), sub: t.sub },
      e2: { tarja: f.tarja, imp: par(f.imp, fuso), sub: f.sub },
    });
  }
  return dias;
}

export type Variacao = {
  fundo: "verde" | "branco" | null;
  /** CTA que substitui a do dia quando ela é a variável do teste. */
  cta: Cta | null;
  chip: string;
  nota: string;
};

const CTA_COMENTE: Cta = {
  objetivo: "Engajar",
  fala: "Comenta EU QUERO aqui embaixo que eu te explico tudo.",
  curto: "Comenta EU QUERO!",
};
const CTA_WHATS: Cta = {
  objetivo: "Vender",
  fala: "Chama no WhatsApp agora e resolve essa roupa ainda hoje.",
  curto: "Chama no WhatsApp!",
};
const CTA_VISITA: Cta = {
  objetivo: "Usar",
  fala: "Pega o cesto e vem pra {unidade}. A gente está aberto 24 horas.",
  curto: "Traz o cesto e vem!",
};

/** O que muda entre A (v=0) e B (v=1) quando a variável do mês não é o texto. */
export function variacao(d: Dia, v: 0 | 1, u: DadosUnidade): Variacao {
  const o: Variacao = { fundo: null, cta: null, chip: "", nota: "" };
  const a = v === 0;
  switch (d.ab.nome) {
    case "Chamada para ação":
      o.cta = a ? CTA_COMENTE : CTA_WHATS;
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
      o.cta = a ? CTA_VISITA : CTA_WHATS;
      break;
  }
  return o;
}

/** CTA de uma peça do dia (0 Reels, 1 carrossel, 2 e 3 estáticos), já com os dados da unidade. */
export function ctaDaPeca(d: Dia, peca: number, v: 0 | 1, u: DadosUnidade): Cta {
  const c = variacao(d, v, u).cta ?? d.ctas[peca];
  const curto = /WhatsApp/.test(c.curto) && u.whatsapp ? `WhatsApp ${u.whatsapp}` : c.curto;
  return { objetivo: c.objetivo, fala: preencher(c.fala, u), curto };
}

/** Roteiro completo do Reels em texto, para copiar e gravar. */
export function roteiroTexto(d: Dia, v: 0 | 1, u: DadosUnidade): string {
  const cta = ctaDaPeca(d, 0, v, u);
  return [
    `GANCHO (0 a 3 s)\n${preencher(d.reel[v], u)}`,
    ...d.roteiro[v].map(
      (c, i) => `CENA ${i + 1}\n[Mostre: ${preencher(c.mostra, u)}]\n${preencher(c.fala, u)}`,
    ),
    `CTA (${cta.objetivo.toLowerCase()})\n${cta.fala}\n[Texto na tela: ${cta.curto}]`,
  ].join("\n\n");
}

export function legendaBase(titulo: string, sub: string, cta: string, u: DadosUnidade): string {
  return [
    preencher(titulo, u),
    "",
    preencher(sub, u),
    "",
    `👉 ${cta}`,
    "",
    u.endereco ? `📍 ${u.unidade}: ${u.endereco}` : "",
    u.whatsapp ? `📲 ${u.whatsapp}` : "",
    u.instagram,
  ]
    .filter((l, i, arr) => l !== "" || arr[i - 1] !== "")
    .join("\n")
    .trim();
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
  const linhasCsv = [
    [...COLUNAS, "Roteiro Reels A", "Roteiro Reels B"],
    ...dias.map((d) => [...linhaDoDia(d, u), roteiroTexto(d, 0, u), roteiroTexto(d, 1, u)]),
  ];
  const corpo = linhasCsv.map((l) => l.map(cel).join(";")).join("\r\n");
  return "\uFEFF" + corpo;
}
