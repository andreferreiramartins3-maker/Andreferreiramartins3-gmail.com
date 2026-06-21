export interface ModelRow {
  nome: string;
  codigo: string;
  base: "L" | "A";
  offset: number;
  divisor: number;
  qtd: number;
}

export interface ProfileEntry {
  nome: string;
  kgm: number;
}

export const DEFAULT_PROFILES: Record<string, ProfileEntry> = {
  "SU-001": { nome: "Trilho inferior 2F",                kgm: 0.762 },
  "SU-002": { nome: "Trilho superior 2F (dreno)",        kgm: 0.707 },
  "SU-003": { nome: "Montante lateral 2F",               kgm: 0.523 },
  "SU-007": { nome: "Coluna / montante lateral 4F",      kgm: 0.382 },
  "SU-010": { nome: "Trilho inferior 3F/6F",             kgm: 1.022 },
  "SU-011": { nome: "Trilho superior 3F/6F (dreno)",     kgm: 0.981 },
  "SU-012": { nome: "Montante lateral 3F/6F",            kgm: 0.539 },
  "SU-028": { nome: "Marco Maxim-Ar / Fixo superior",    kgm: 0.501 },
  "SU-029": { nome: "Marco Maxim-Ar / Fixo inferior",    kgm: 0.646 },
  "SU-030": { nome: "Marco Maxim-Ar / Fixo lateral",     kgm: 0.542 },
  "SU-039": { nome: "Montante folha vidro",              kgm: 0.520 },
  "SU-040": { nome: "Montante mão amiga / interna",      kgm: 0.480 },
  "SU-041": { nome: "Montante mão amiga / externa",      kgm: 0.507 },
  "SU-042": { nome: "Reforço (4ª travessa/montante)",    kgm: 0.564 },
  "SU-053": { nome: "Travessa / montante folha vidro",   kgm: 0.507 },
  "SU-068": { nome: "Montante folha veneziana 6F",       kgm: 0.534 },
  "SU-069": { nome: "Mão amiga veneziana 6F",            kgm: 0.575 },
  "SU-102": { nome: "Baguete vidro horizontal/vertical", kgm: 0.111 },
  "SU-187": { nome: "Travessa veneziana SU-187",         kgm: 0.395 },
  "SU-291": { nome: "Reforço central 4F",                kgm: 0.382 },
  "NYL-332": { nome: "Guarnição nylon (baguete vidro)",  kgm: 0.050 },
  "VZ-006":  { nome: "Palheta veneziana VZ-006",         kgm: 0.326 },
  // ── Linha Gold (LG-) ─────────────────────────────────────────────────────
  "LG-001": { nome: "Trilho inferior 2F",               kgm: 0.762 },
  "LG-002": { nome: "Trilho superior 2F (dreno)",       kgm: 0.707 },
  "LG-003": { nome: "Montante lateral 2F",              kgm: 0.523 },
  "LG-007": { nome: "Coluna / montante lateral 4F",     kgm: 0.382 },
  "LG-010": { nome: "Trilho inferior 3F/6F",            kgm: 1.022 },
  "LG-011": { nome: "Trilho superior 3F/6F (dreno)",    kgm: 0.981 },
  "LG-012": { nome: "Montante lateral 3F/6F",           kgm: 0.539 },
  "LG-028": { nome: "Marco Maxim-Ar / Fixo superior",   kgm: 0.501 },
  "LG-029": { nome: "Marco Maxim-Ar / Fixo inferior",   kgm: 0.646 },
  "LG-030": { nome: "Marco Maxim-Ar / Fixo lateral",    kgm: 0.542 },
  "LG-039": { nome: "Montante folha vidro",             kgm: 0.520 },
  "LG-040": { nome: "Montante mão amiga / interna",     kgm: 0.480 },
  "LG-041": { nome: "Montante mão amiga / externa",     kgm: 0.507 },
  "LG-042": { nome: "Reforço",                          kgm: 0.564 },
  "LG-044": { nome: "Montante mão de amigo 4F",         kgm: 0.970 },
  "LG-053": { nome: "Travessa / montante folha vidro",  kgm: 0.507 },
  "LG-068": { nome: "Montante folha veneziana 6F",      kgm: 0.534 },
  "LG-069": { nome: "Mão amiga veneziana 6F",           kgm: 0.575 },
  "LG-102": { nome: "Baguete vidro horizontal/vertical",kgm: 0.111 },
  "LG-187": { nome: "Travessa veneziana 6F",            kgm: 0.395 },
  "LG-291": { nome: "Reforço central 4F",               kgm: 0.382 },
  "LG-VZ":  { nome: "Palheta veneziana Gold",           kgm: 0.326 },
  "LG-NYL": { nome: "Guarnição nylon (baguete vidro)",  kgm: 0.050 },
};

export const DEFAULT_MODELS: Record<string, ModelRow[]> = {
  "Janela Correr 2 Folhas (JCR200)": [
    { nome: "Trilho inferior",        codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",        codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",       codigo: "SU-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",       codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Montante intermediário", codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Montante folha",         codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",         codigo: "SU-053", base: "L", offset: 135, divisor: 2, qtd: 4 },
    { nome: "Baguete horizontal",     codigo: "SU-102", base: "L", offset: 136, divisor: 2, qtd: 4 },
    { nome: "Baguete vertical",       codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 4 },
  ],
  "Janela Correr 3 Folhas (JCR300)": [
    { nome: "Trilho inferior",        codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",        codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",       codigo: "SU-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",       codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Montante veneziana",     codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Montante folha",         codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Reforço",                codigo: "SU-042", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",         codigo: "SU-053", base: "L", offset: 135, divisor: 2, qtd: 6 },
    { nome: "Baguete horizontal",     codigo: "SU-102", base: "L", offset: 136, divisor: 2, qtd: 6 },
    { nome: "Baguete vertical",       codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 6 },
  ],
  "Janela Correr 4 Folhas (JCR400)": [
    { nome: "Trilho inferior",          codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "SU-007", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",         codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Montante intermediário 1", codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Montante intermediário 2", codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Reforço central",          codigo: "SU-291", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Travessa folha",           codigo: "SU-053", base: "L", offset: 220, divisor: 4, qtd: 8 },
    { nome: "Baguete horizontal",       codigo: "SU-102", base: "L", offset: 136, divisor: 4, qtd: 8 },
    { nome: "Baguete vertical",         codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 8 },
  ],
  "Janela Correr 6 Folhas (JCR600)": [
    { nome: "Trilho inferior triplo",  codigo: "SU-010", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior triplo",  codigo: "SU-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Marco lateral",           codigo: "SU-012", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante vidro interno",  codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 4 },
    { nome: "Travessa vidro interno",  codigo: "SU-053", base: "L", offset: 300, divisor: 6, qtd: 4 },
    { nome: "Montante veneziana",      codigo: "SU-068", base: "A", offset: 50,  divisor: 1, qtd: 8 },
    { nome: "Travessa veneziana",      codigo: "SU-187", base: "L", offset: 300, divisor: 6, qtd: 8 },
    { nome: "Mão amiga vidro",         codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga veneziana",     codigo: "SU-069", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Baguete vidro (nylon)",   codigo: "NYL-332",base: "L", offset: 300, divisor: 6, qtd: 4 },
    { nome: "Palheta veneziana",       codigo: "VZ-006", base: "L", offset: 300, divisor: 6, qtd: 24 },
  ],
  "Maxim-Ar": [
    { nome: "Marco superior",          codigo: "SU-028", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Marco inferior",          codigo: "SU-029", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Marco lateral",           codigo: "SU-030", base: "A", offset: 0,  divisor: 1, qtd: 2 },
    { nome: "Folha travessa sup.",     codigo: "SU-053", base: "L", offset: 70, divisor: 1, qtd: 1 },
    { nome: "Folha travessa inf.",     codigo: "SU-053", base: "L", offset: 70, divisor: 1, qtd: 1 },
    { nome: "Folha montante",          codigo: "SU-039", base: "A", offset: 70, divisor: 1, qtd: 2 },
  ],
  "Fixo": [
    { nome: "Perfil superior",         codigo: "SU-028", base: "L", offset: 0, divisor: 1, qtd: 1 },
    { nome: "Perfil inferior",         codigo: "SU-029", base: "L", offset: 0, divisor: 1, qtd: 1 },
    { nome: "Perfil lateral",          codigo: "SU-030", base: "A", offset: 0, divisor: 1, qtd: 2 },
  ],
};

export const MODEL_NAMES = Object.keys(DEFAULT_MODELS);

export const BARRA_MM = 6000;

export interface CalcRow {
  nome: string;
  codigo: string;
  medida: number;
  qtdPeca: number;
  qtdTotal: number;
  barras: number;
  sobra: number;
  kg: number;
}

export function calcular(modelName: string, L: number, A: number, qty: number): CalcRow[] {
  const rows = DEFAULT_MODELS[modelName] ?? [];
  return rows.map((row) => {
    const medida = Math.max(0, (row.base === "L" ? L : A) - row.offset) / row.divisor;
    const qtdTotal = row.qtd * qty;
    const totalMm = medida * qtdTotal;
    const barras = Math.ceil(totalMm / BARRA_MM);
    const sobra = barras * BARRA_MM - totalMm;
    const profile = DEFAULT_PROFILES[row.codigo];
    const kg = (medida / 1000) * (profile?.kgm ?? 0) * qtdTotal;
    return { nome: row.nome, codigo: row.codigo, medida, qtdPeca: row.qtd, qtdTotal, barras, sobra, kg };
  });
}
