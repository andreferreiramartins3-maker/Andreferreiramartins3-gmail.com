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
  // ── Linha Gold (LG-) — pesos reais Catálogo Alcoa Gold ──────────────────
  "BG-057": { nome: "Baguete de vidro Gold",            kgm: 0.170 },
  "LG-002": { nome: "Trilho marco inferior 2F",         kgm: 0.639 },
  "LG-003": { nome: "Montante lateral marco Gold",      kgm: 0.757 },
  "LG-004": { nome: "Marco bandeira (grande)",          kgm: 2.035 },
  "LG-005": { nome: "Marco peitoril (grande)",          kgm: 2.104 },
  "LG-006": { nome: "Canal / trilho folha horizontal",  kgm: 0.677 },
  "LG-007": { nome: "Coluna central / reforço",         kgm: 1.229 },
  "LG-008": { nome: "Marco inferior maxim-ar Gold",     kgm: 1.450 },
  "LG-009": { nome: "Marco superior maxim-ar Gold",     kgm: 0.981 },
  "LG-010": { nome: "Canal folha 3F/6F Gold",           kgm: 0.863 },
  "LG-011": { nome: "Trilho marco 3F (largo)",          kgm: 2.110 },
  "LG-014": { nome: "Travessa marco veneziana",         kgm: 1.275 },
  "LG-017": { nome: "Montante folha 4F (externo)",      kgm: 1.010 },
  "LG-018": { nome: "Montante folha 4F (interno)",      kgm: 1.572 },
  "LG-019": { nome: "Mão de amigo 4F (central)",        kgm: 1.080 },
  "LG-020": { nome: "Montante folha (médio)",           kgm: 1.016 },
  "LG-021": { nome: "Montante mão amiga (grande)",      kgm: 1.733 },
  "LG-022": { nome: "Coluna veneziana Gold",            kgm: 1.064 },
  "LG-023": { nome: "Guia folha / travessa maxim-ar",   kgm: 0.551 },
  "LG-024": { nome: "Montante lateral folha Gold",      kgm: 1.264 },
  "LG-025": { nome: "Marco lateral (grande)",           kgm: 1.533 },
  "LG-027": { nome: "Vedador / guia folha",             kgm: 0.149 },
  "LG-028": { nome: "Marco caixilho / fixo Gold",       kgm: 0.455 },
  "LG-042": { nome: "Reforço marco (100 mm)",           kgm: 1.169 },
  "LG-043": { nome: "Reforço lateral (70 mm)",          kgm: 0.930 },
  "LG-044": { nome: "Marco trilho inf/sup 2F Gold",     kgm: 1.247 },
  "LG-045": { nome: "Travessa folha 2F Gold",           kgm: 0.957 },
  "LG-046": { nome: "Baguete / vedador folha Gold",     kgm: 0.206 },
  "LG-047": { nome: "Marco reforçado Gold",             kgm: 1.133 },
  "LG-048": { nome: "Mão de amigo externo Gold",        kgm: 0.967 },
  "LG-049": { nome: "Mão de amigo interno Gold",        kgm: 0.905 },
  "LG-050": { nome: "Montante folha externo Gold",      kgm: 0.816 },
  "LG-051": { nome: "Montante folha interno 4F Gold",   kgm: 0.916 },
  "LG-052": { nome: "Montante folha 6F (grande)",       kgm: 1.669 },
  "LG-053": { nome: "Coluna central 6F (lado A)",       kgm: 1.650 },
  "LG-054": { nome: "Coluna central 6F (lado B)",       kgm: 1.575 },
  "LG-055": { nome: "Folha veneziana Gold",             kgm: 0.759 },
  "LG-056": { nome: "Marco caixilho fixo (pequeno)",    kgm: 0.664 },
  "LG-058": { nome: "Baguete vidro duplo Gold",         kgm: 0.759 },
  "LG-059": { nome: "Vedador baguete (fino)",           kgm: 0.169 },
  "LG-061": { nome: "Guia folha Gold",                  kgm: 0.320 },
  "LG-062": { nome: "Marco trilho 4F / coluna Gold",    kgm: 1.728 },
  "LG-063": { nome: "Reforço folha Gold",               kgm: 0.545 },
  "LG-064": { nome: "Marco trilho 6F Gold",             kgm: 1.358 },
  "LG-066": { nome: "Marco trilho 6F superior Gold",    kgm: 1.539 },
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
  // ── Linha Gold — Modelos com perfis LG- (Catálogo Alcoa Gold) ────────────
  "Gold — Janela Correr 2 Folhas (JC2F)": [
    { nome: "Trilho inferior",         codigo: "LG-044", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",         codigo: "LG-044", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",        codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",  codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interna",       codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Mão amiga externa",       codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",          codigo: "LG-045", base: "L", offset: 135, divisor: 2, qtd: 4 },
    { nome: "Baguete horiz. vidro",    codigo: "BG-057", base: "L", offset: 136, divisor: 2, qtd: 4 },
    { nome: "Baguete vert. vidro",     codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 4 },
  ],
  "Gold — Janela Correr 3 Folhas (JC3F)": [
    { nome: "Trilho inferior",         codigo: "LG-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",         codigo: "LG-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",        codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",  codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interna",       codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externa",       codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Reforço folha",           codigo: "LG-063", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",          codigo: "LG-045", base: "L", offset: 135, divisor: 2, qtd: 6 },
    { nome: "Baguete horiz. vidro",    codigo: "BG-057", base: "L", offset: 136, divisor: 2, qtd: 6 },
    { nome: "Baguete vert. vidro",     codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 6 },
  ],
  "Gold — Janela Correr 4 Folhas Mão Amiga (JC4F)": [
    { nome: "Trilho inferior",         codigo: "LG-062", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",         codigo: "LG-062", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",        codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",  codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externo",       codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interno",       codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga central (4F)",  codigo: "LG-051", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",          codigo: "LG-045", base: "L", offset: 220, divisor: 4, qtd: 8 },
    { nome: "Baguete horiz. vidro",    codigo: "BG-057", base: "L", offset: 136, divisor: 4, qtd: 8 },
    { nome: "Baguete vert. vidro",     codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 8 },
  ],
  "Gold — Janela Correr 6 Folhas Triplo (JC6F)": [
    { nome: "Trilho inferior",         codigo: "LG-064", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",         codigo: "LG-066", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",        codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",  codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externo",       codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interno",       codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Coluna central 6F (A)",   codigo: "LG-053", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Coluna central 6F (B)",   codigo: "LG-054", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Travessa folha",          codigo: "LG-045", base: "L", offset: 300, divisor: 6, qtd: 12 },
    { nome: "Baguete horiz. vidro",    codigo: "BG-057", base: "L", offset: 300, divisor: 6, qtd: 12 },
    { nome: "Baguete vert. vidro",     codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 12 },
  ],
  "Gold — Maxim-Ar": [
    { nome: "Marco superior",          codigo: "LG-009", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco inferior",          codigo: "LG-008", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco lateral",           codigo: "LG-003", base: "A", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Folha travessa sup.",     codigo: "LG-023", base: "L", offset: 70,  divisor: 1, qtd: 1 },
    { nome: "Folha travessa inf.",     codigo: "LG-023", base: "L", offset: 70,  divisor: 1, qtd: 1 },
    { nome: "Folha montante",          codigo: "LG-028", base: "A", offset: 70,  divisor: 1, qtd: 2 },
  ],
  "Gold — Fixo": [
    { nome: "Marco superior",          codigo: "LG-056", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco inferior",          codigo: "LG-056", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco lateral",           codigo: "LG-003", base: "A", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Baguete horiz. vidro",    codigo: "BG-057", base: "L", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Baguete vert. vidro",     codigo: "BG-057", base: "A", offset: 0,   divisor: 1, qtd: 2 },
  ],
};

export const MODEL_NAMES = Object.keys(DEFAULT_MODELS).filter(k => !k.startsWith("Gold — "));
export const GOLD_MODEL_NAMES = Object.keys(DEFAULT_MODELS).filter(k => k.startsWith("Gold — "));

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
