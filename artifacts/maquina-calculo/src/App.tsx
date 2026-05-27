import { useState, useEffect, useCallback, useRef } from "react";
import { Printer, RotateCcw, ChevronUp, ChevronDown, AlertTriangle } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Linha = "suprema" | "gold";

type TipoEsquadria =
  | "Janela de Correr 2 Folhas"
  | "Janela de Correr 3 Folhas"
  | "Janela de Correr 4 Folhas Mão Amiga"
  | "Janela de Correr 6 Folhas Triplo"
  | "Maxim-Ar"
  | "Fixo";

type TabResult = "corte" | "lev" | "exp";

interface Perfil {
  nome: string;
  codigo: string;
  medida: number;
  qtd: number;
  kgm: number;
}

interface CorteRow extends Perfil {
  totalComprimento: number;
  barras: number;
  sobraTotal: number;
  sobraPorBarra: number;
}

interface HistItem {
  quando: number;
  linha: Linha;
  tipo: TipoEsquadria;
  L: number;
  A: number;
  qtd: number;
  cliente: string;
  obra: string;
}

// ─── Profile weights database (kg/m) — from Dados_Perfis sheet ───────────────
const PESOS: Record<string, number> = {
  "SU-001": 0.762, "SU-002": 0.707, "SU-003": 0.523,
  "SU-007": 0.382, "SU-009": 0.908, "SU-010": 1.022,
  "SU-011": 0.981, "SU-012": 0.539, "SU-013": 0.772,
  "SU-014": 0.677, "SU-018": 0.659, "SU-019": 1.770,
  "SU-024": 1.024, "SU-025": 0.973, "SU-026": 0.878,
  "SU-028": 0.501, "SU-029": 0.646, "SU-030": 0.542,
  "SU-036": 0.455, "SU-039": 0.520, "SU-040": 0.480,
  "SU-041": 0.507, "SU-042": 0.564, "SU-044": 0.970,
  "SU-047": 1.041, "SU-049": 1.052, "SU-050": 0.921,
  "SU-053": 0.507, "SU-055": 0.545, "SU-056": 0.539,
  "SU-057": 0.631, "SU-058": 0.463, "SU-060": 0.978,
  "SU-061": 1.062, "SU-068": 0.534, "SU-069": 0.575,
  "SU-070": 0.520, "SU-071": 0.276, "SU-072": 0.439,
  "SU-073": 0.447, "SU-074": 0.501, "SU-079": 0.341,
  "SU-080": 0.360, "SU-081": 0.412, "SU-082": 0.444,
  "SU-084": 0.125, "SU-085": 0.501, "SU-086": 0.596,
  "SU-088": 0.312, "SU-090": 0.453, "SU-091": 0.401,
  "SU-093": 0.282, "SU-094": 0.371, "SU-096": 0.314,
  "SU-097": 0.401, "SU-098": 0.401, "SU-099": 0.230,
  "SU-100": 0.157, "SU-101": 0.360, "SU-102": 0.111,
  "SU-103": 0.140, "SU-108": 0.146, "SU-110": 0.534,
  "SU-120": 0.482, "SU-121": 1.586, "SU-122": 1.512,
  "SU-123": 0.919, "SU-186": 0.507, "SU-187": 0.512,
  "SU-188": 0.586, "SU-200": 0.444, "SU-203": 0.133,
  "SU-225": 0.989, "SU-226": 1.014, "SU-227": 0.550,
  "SU-228": 0.688, "SU-230": 0.954, "SU-238": 0.714,
  "SU-239": 0.783, "SU-241": 0.734, "SU-242": 0.743,
  "SU-243": 0.712, "SU-245": 1.006, "SU-250": 0.736,
  "SU-251": 1.002, "SU-260": 0.631, "SU-271": 0.348,
  "SU-272": 0.468, "SU-276": 0.168, "SU-279": 0.565,
  "SU-280": 1.006, "SU-289": 1.217, "SU-290": 1.247,
  "SU-291": 0.382, "SU-292": 0.206,
  "MP-347": 0.202, "ME-013": 0.267, "ME-092": 0.160,
  "MN-014": 0.214, "VZ-006": 0.326, "VZ-051": 0.268,
  "US-285": 0.326, "US-294": 0.268, "NYL-332": 0.050,
  "CM-004": 0.304,
};

function peso(codigo: string): number {
  return PESOS[codigo] ?? 0.5;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const HIST_KEY = "mc_hist_v1";
const TIPOS: TipoEsquadria[] = [
  "Janela de Correr 2 Folhas",
  "Janela de Correr 3 Folhas",
  "Janela de Correr 4 Folhas Mão Amiga",
  "Janela de Correr 6 Folhas Triplo",
  "Maxim-Ar",
  "Fixo",
];

const fmt  = (n: number) => Math.round(n).toLocaleString("pt-BR");
const fmt1 = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt2 = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtMed = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function folhasPorTipo(tipo: TipoEsquadria): number {
  if (tipo.includes("6 Folhas")) return 6;
  if (tipo.includes("4 Folhas")) return 4;
  if (tipo.includes("3 Folhas")) return 3;
  if (tipo.includes("2 Folhas")) return 2;
  if (tipo === "Maxim-Ar") return 1;
  return 0;
}

// ─── Profile lists — based on Planilha_Suprema_Corrigida_V2 ──────────────────
// Formulas (L = largura, A = altura):
//   2F: trilhos L-25, montante lateral H-0.3, montante folha H-50, travessa (L-135)/2
//   3F: trilhos L-25, montante lateral H-0.3, travessa (L-135)/2
//   4F Mão Amiga: trilhos L-25, montante lateral H-0.3, travessa (L-220)/4
//   6F Triplo: trilhos JCR300, montante lateral H-0.3, travessa (L-300)/6
//   Maxim-Ar: marco L e H, folha (L-70) e (H-70)
//   Fixo: marco L e H

function getPerfis(linha: Linha, tipo: TipoEsquadria, L: number, A: number): Perfil[] {
  const pfx = linha === "suprema" ? "SU" : "GLD";
  const P: Perfil[] = [];

  if (tipo === "Janela de Correr 2 Folhas") {
    // Based on V2 corrected data
    P.push({ nome: "Trilho inferior",            codigo: "SU-001", medida: Math.max(0, L - 25),       qtd: 1, kgm: peso("SU-001") });
    P.push({ nome: "Trilho superior",             codigo: "SU-002", medida: Math.max(0, L - 25),       qtd: 1, kgm: peso("SU-002") });
    P.push({ nome: "Montante lateral",            codigo: "SU-003", medida: Math.max(0, A - 0.3),      qtd: 2, kgm: peso("SU-003") });
    P.push({ nome: "Montante central",            codigo: "SU-039", medida: Math.max(0, A - 50),       qtd: 2, kgm: peso("SU-039") });
    P.push({ nome: "Montante intermediário",      codigo: "SU-040", medida: Math.max(0, A - 50),       qtd: 1, kgm: peso("SU-040") });
    P.push({ nome: "Montante folha",              codigo: "SU-041", medida: Math.max(0, A - 50),       qtd: 1, kgm: peso("SU-041") });
    P.push({ nome: "Travessa folha",              codigo: "SU-053", medida: Math.max(0, (L - 135) / 2), qtd: 4, kgm: peso("SU-053") });
    P.push({ nome: "Baguete horizontal",          codigo: "SU-102", medida: Math.max(0, (L - 136) / 2), qtd: 4, kgm: peso("SU-102") });
    P.push({ nome: "Baguete vertical",            codigo: "SU-102", medida: Math.max(0, A - 50 - 82),  qtd: 4, kgm: peso("SU-102") });

  } else if (tipo === "Janela de Correr 3 Folhas") {
    P.push({ nome: "Trilho inferior",            codigo: "SU-001", medida: Math.max(0, L - 25),         qtd: 1, kgm: peso("SU-001") });
    P.push({ nome: "Trilho superior",             codigo: "SU-002", medida: Math.max(0, L - 25),         qtd: 1, kgm: peso("SU-002") });
    P.push({ nome: "Montante lateral",            codigo: "SU-003", medida: Math.max(0, A - 0.3),        qtd: 2, kgm: peso("SU-003") });
    P.push({ nome: "Montante central",            codigo: "SU-039", medida: Math.max(0, A - 50),         qtd: 3, kgm: peso("SU-039") });
    P.push({ nome: "Montante veneziana",          codigo: "SU-040", medida: Math.max(0, A - 50),         qtd: 1, kgm: peso("SU-040") });
    P.push({ nome: "Montante folha",              codigo: "SU-041", medida: Math.max(0, A - 50),         qtd: 1, kgm: peso("SU-041") });
    P.push({ nome: "Reforço",                    codigo: "SU-042", medida: Math.max(0, A - 50),         qtd: 1, kgm: peso("SU-042") });
    P.push({ nome: "Travessa folha",              codigo: "SU-053", medida: Math.max(0, (L - 135) / 2),  qtd: 6, kgm: peso("SU-053") });
    P.push({ nome: "Baguete horizontal",          codigo: "SU-102", medida: Math.max(0, (L - 136) / 2),  qtd: 6, kgm: peso("SU-102") });
    P.push({ nome: "Baguete vertical",            codigo: "SU-102", medida: Math.max(0, A - 50 - 82),    qtd: 6, kgm: peso("SU-102") });

  } else if (tipo === "Janela de Correr 4 Folhas Mão Amiga") {
    P.push({ nome: "Trilho inferior",            codigo: "SU-001", medida: Math.max(0, L - 25),          qtd: 1, kgm: peso("SU-001") });
    P.push({ nome: "Trilho superior",             codigo: "SU-002", medida: Math.max(0, L - 25),          qtd: 1, kgm: peso("SU-002") });
    P.push({ nome: "Montante lateral (coluna)",   codigo: "SU-007", medida: Math.max(0, A - 0.3),         qtd: 2, kgm: peso("SU-007") });
    P.push({ nome: "Montante central",            codigo: "SU-039", medida: Math.max(0, A - 50),          qtd: 2, kgm: peso("SU-039") });
    P.push({ nome: "Montante intermediário 1",    codigo: "SU-040", medida: Math.max(0, A - 50),          qtd: 3, kgm: peso("SU-040") });
    P.push({ nome: "Montante intermediário 2",    codigo: "SU-041", medida: Math.max(0, A - 50),          qtd: 3, kgm: peso("SU-041") });
    P.push({ nome: "Reforço central",             codigo: "SU-291", medida: Math.max(0, A - 50),          qtd: 3, kgm: peso("SU-291") });
    P.push({ nome: "Travessa folha",              codigo: "SU-053", medida: Math.max(0, (L - 220) / 4),   qtd: 8, kgm: peso("SU-053") });
    P.push({ nome: "Baguete horizontal",          codigo: "SU-102", medida: Math.max(0, (L - 136) / 4),   qtd: 8, kgm: peso("SU-102") });
    P.push({ nome: "Baguete vertical",            codigo: "SU-102", medida: Math.max(0, A - 50 - 82),     qtd: 8, kgm: peso("SU-102") });

  } else if (tipo === "Janela de Correr 6 Folhas Triplo") {
    // Based on FINAL spreadsheet sheet5 — JCR Triplo 3+3
    P.push({ nome: "Marco sup. triplo",           codigo: "SU-010", medida: Math.max(0, L - 25),          qtd: 1, kgm: peso("SU-010") });
    P.push({ nome: "Marco inf. triplo",           codigo: "SU-011", medida: Math.max(0, L - 25),          qtd: 1, kgm: peso("SU-011") });
    P.push({ nome: "Marco lateral",               codigo: "SU-012", medida: Math.max(0, A - 0.3),         qtd: 2, kgm: peso("SU-012") });
    P.push({ nome: "Montante vidro int.",         codigo: "SU-039", medida: Math.max(0, A - 50),          qtd: 4, kgm: peso("SU-039") });
    P.push({ nome: "Travessa vidro int.",         codigo: "SU-053", medida: Math.max(0, (L - 300) / 6),   qtd: 4, kgm: peso("SU-053") });
    P.push({ nome: "Montante veneziana",          codigo: "SU-068", medida: Math.max(0, A - 50),          qtd: 8, kgm: peso("SU-068") });
    P.push({ nome: "Travessa veneziana",          codigo: "SU-187", medida: Math.max(0, (L - 300) / 6),   qtd: 8, kgm: peso("SU-187") });
    P.push({ nome: "Mão amiga vidro",             codigo: "SU-040", medida: Math.max(0, A - 50),          qtd: 2, kgm: peso("SU-040") });
    P.push({ nome: "Mão amiga veneziana",         codigo: "SU-069", medida: Math.max(0, A - 50),          qtd: 2, kgm: peso("SU-069") });
    P.push({ nome: "Baguete vidro",               codigo: "NYL-332",medida: Math.max(0, (L - 300) / 6),   qtd: 4, kgm: peso("NYL-332") });
    P.push({ nome: "Palheta veneziana",           codigo: "VZ-006", medida: Math.max(0, (L - 300) / 6),   qtd: 24, kgm: peso("VZ-006") });

  } else if (tipo === "Maxim-Ar") {
    P.push({ nome: "Marco superior",  codigo: pfx === "SU" ? "SU-028" : "GLD-401", medida: L,                    qtd: 1, kgm: peso("SU-028") });
    P.push({ nome: "Marco inferior",  codigo: pfx === "SU" ? "SU-029" : "GLD-402", medida: L,                    qtd: 1, kgm: peso("SU-029") });
    P.push({ nome: "Marco lateral",   codigo: pfx === "SU" ? "SU-030" : "GLD-403", medida: A,                    qtd: 2, kgm: peso("SU-030") });
    P.push({ nome: "Folha travessa",  codigo: pfx === "SU" ? "SU-053" : "GLD-404", medida: Math.max(0, L - 70),  qtd: 2, kgm: peso("SU-053") });
    P.push({ nome: "Folha montante",  codigo: pfx === "SU" ? "SU-039" : "GLD-405", medida: Math.max(0, A - 70),  qtd: 2, kgm: peso("SU-039") });

  } else if (tipo === "Fixo") {
    P.push({ nome: "Perfil superior", codigo: pfx === "SU" ? "SU-028" : "GLD-501", medida: L, qtd: 1, kgm: peso("SU-028") });
    P.push({ nome: "Perfil inferior", codigo: pfx === "SU" ? "SU-029" : "GLD-502", medida: L, qtd: 1, kgm: peso("SU-029") });
    P.push({ nome: "Perfil lateral",  codigo: pfx === "SU" ? "SU-030" : "GLD-503", medida: A, qtd: 2, kgm: peso("SU-030") });
  }

  return P;
}

// ─── SVG Preview ──────────────────────────────────────────────────────────────

function SvgPreview({ tipo, L, A, accentColor }: {
  tipo: TipoEsquadria; L: number; A: number; accentColor: string;
}) {
  const W = 300, H = 200, pad = 28;
  const scale = Math.min((W - pad * 2) / L, (H - pad * 2 - 20) / A);
  const rw = L * scale, rh = A * scale;
  const x = (W - rw) / 2, y = 20 + (H - 20 - rh) / 2;
  const folhas = folhasPorTipo(tipo);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      <rect x={x - 5} y={y - 5} width={rw + 10} height={rh + 10} rx={5} fill="#0b0e12" stroke="#2a313b" strokeWidth={1.5} />
      <rect x={x} y={y} width={rw} height={rh} rx={3} fill="none" stroke={accentColor} strokeOpacity={0.7} strokeWidth={2.5} />

      {tipo.includes("Correr") && (() => {
        const gap = 2;
        const fw = (rw - gap * (folhas - 1)) / folhas;
        return Array.from({ length: folhas }, (_, i) => {
          const fx = x + i * (fw + gap);
          const px = i % 2 === 0 ? fx + fw - 10 : fx + 8;
          return (
            <g key={i}>
              <rect x={fx + 2} y={y + 2} width={fw - 4} height={rh - 4} rx={2} fill="none" stroke={accentColor} strokeOpacity={0.35} strokeWidth={1.5} />
              <rect x={px - 2} y={y + rh / 2 - 14} width={4} height={28} rx={2} fill={accentColor} fillOpacity={0.5} />
            </g>
          );
        });
      })()}

      {tipo === "Maxim-Ar" && (
        <g>
          <rect x={x + rw * 0.08} y={y + rh * 0.1} width={rw * 0.84} height={rh * 0.8} rx={2} fill="none" stroke={accentColor} strokeOpacity={0.35} strokeWidth={1.5} />
          <line x1={x + rw * 0.08} y1={y + rh * 0.9} x2={x + rw * 0.92} y2={y + rh * 0.1} stroke={accentColor} strokeOpacity={0.25} strokeWidth={1} strokeDasharray="4 3" />
        </g>
      )}

      {tipo === "Fixo" && (
        <g>
          <line x1={x + 8} y1={y + 8} x2={x + rw - 8} y2={y + rh - 8} stroke={accentColor} strokeOpacity={0.22} strokeWidth={1.5} />
          <line x1={x + rw - 8} y1={y + 8} x2={x + 8} y2={y + rh - 8} stroke={accentColor} strokeOpacity={0.22} strokeWidth={1.5} />
        </g>
      )}

      <text x={x + rw / 2} y={y + rh + 16} textAnchor="middle" fill="#9aa6b2" fontSize={9}>{fmt(L)} mm</text>
      <text x={x - 10} y={y + rh / 2} textAnchor="middle" fill="#9aa6b2" fontSize={9}
        transform={`rotate(-90 ${x - 10} ${y + rh / 2})`}>{fmt(A)} mm</text>
    </svg>
  );
}

// ─── Stepper ─────────────────────────────────────────────────────────────────

function Stepper({ value, onChange, min, max, step }: {
  value: number; onChange: (v: number) => void;
  min: number; max: number; step: number;
}) {
  return (
    <div className="stepper-wrap">
      <button className="stepper-btn" onClick={() => onChange(Math.max(min, value - step))}>
        <ChevronDown size={14} />
      </button>
      <input type="number" className="stepper-input" value={value} min={min} max={max} step={step}
        onChange={e => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))} />
      <button className="stepper-btn" onClick={() => onChange(Math.min(max, value + step))}>
        <ChevronUp size={14} />
      </button>
    </div>
  );
}

// ─── Bar Chart Row ────────────────────────────────────────────────────────────

function BarRow({ nome, codigo, medida, qtdTotal, accentColor }: {
  nome: string; codigo: string; medida: number; qtdTotal: number; accentColor: string;
}) {
  const pct = Math.min(100, (medida / 6000) * 100);
  return (
    <div className="bar-row">
      <span className="bar-label">{nome} <span className="bar-code">({codigo})</span></span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}bb)` }} />
        <div className="bar-waste" style={{ left: `${pct}%`, width: `${100 - pct}%` }} />
      </div>
      <span className="bar-qty">{qtdTotal}× {fmtMed(medida)}</span>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [linha, setLinha] = useState<Linha>("suprema");
  const [tipo, setTipo] = useState<TipoEsquadria>("Janela de Correr 2 Folhas");
  const [largura, setLargura] = useState(1200);
  const [altura, setAltura] = useState(1000);
  const [qtd, setQtd] = useState(1);
  const [data, setData] = useState(() => new Date().toISOString().split("T")[0]);
  const [cliente, setCliente] = useState("");
  const [obra, setObra] = useState("");
  const [chkBarra, setChkBarra] = useState(true);
  const [chkPerda, setChkPerda] = useState(false);
  const [tab, setTab] = useState<TabResult>("corte");
  const [hist, setHist] = useState<HistItem[]>([]);

  const [corteRows, setCorteRows] = useState<CorteRow[]>([]);
  const [kpis, setKpis] = useState({ pecas: 0, metros: 0, barras: 0, sobra: 0 });
  const [alerta, setAlerta] = useState(false);
  const [levRows, setLevRows] = useState<{ nome: string; codigo: string; metros: number; kgm: number; peso: number }[]>([]);
  const [pesoTotal, setPesoTotal] = useState(0);
  const [expData, setExpData] = useState({
    rold: 0, fech: 0, escova: 0, borracha: 0, parafusos: 0, vidro: 0,
    vL: 0, vA: 0, perdaVidro: false, linha: "suprema" as Linha, tipo: "" as TipoEsquadria
  });

  const accentColor  = linha === "suprema" ? "#1a6fac" : "#D4AF37";
  const accentBg     = linha === "suprema" ? "#0A4A7A" : "#b8941e";
  const accentText   = linha === "suprema" ? "#ffffff" : "#0e1114";
  const accentGlow   = linha === "suprema" ? "rgba(10,74,122,0.3)" : "rgba(212,175,55,0.3)";

  useEffect(() => {
    try { setHist(JSON.parse(localStorage.getItem(HIST_KEY) || "[]")); } catch { setHist([]); }
  }, []);

  const saveHistory = useCallback((item: HistItem) => {
    setHist(prev => {
      const next = [item, ...prev].slice(0, 5);
      localStorage.setItem(HIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const calcular = useCallback((targetTab: TabResult = "corte") => {
    const perfis = getPerfis(linha, tipo, largura, altura);
    const folhas = folhasPorTipo(tipo);

    // ── Corte ──────────────────────────────────────────────────────────────
    let totPecas = 0, totMetros = 0, totBarras = 0, totSobra = 0;
    let alertFlag = false;
    const cRows: CorteRow[] = perfis.map(p => {
      const totalComprimento = p.medida * p.qtd * qtd;
      const barras = chkBarra ? Math.ceil(totalComprimento / 6000) : 0;
      const sobraTotal = barras * 6000 - totalComprimento;
      const sobraPorBarra = barras ? sobraTotal / barras : 0;
      totPecas += p.qtd * qtd;
      totMetros += totalComprimento / 1000;
      totBarras += barras;
      totSobra += sobraTotal;
      if (barras && sobraPorBarra < 150) alertFlag = true;
      return { ...p, totalComprimento, barras, sobraTotal, sobraPorBarra };
    });
    setCorteRows(cRows);
    setKpis({ pecas: totPecas, metros: totMetros, barras: totBarras, sobra: totBarras ? totSobra / totBarras : 0 });
    setAlerta(alertFlag);

    // ── Levantamento ────────────────────────────────────────────────────────
    let pTotal = 0;
    const lRows = perfis.map(p => {
      const metros = (p.medida * p.qtd * qtd) / 1000;
      const p_kg = metros * p.kgm;
      pTotal += p_kg;
      return { nome: p.nome, codigo: p.codigo, metros, kgm: p.kgm, peso: p_kg };
    });
    setLevRows(lRows);
    setPesoTotal(pTotal);

    // ── Explosão ────────────────────────────────────────────────────────────
    // Roldanas: 4 por folha (duplas com rolamento) para correr
    const roldPorFolha = 4;
    const qRold = tipo.includes("Correr") ? folhas * roldPorFolha * qtd : 0;
    const qFech = tipo.includes("Janela") && tipo.includes("2 Folhas") ? qtd : 0;
    const largFolha = folhas > 0 ? largura / folhas : largura;
    const perimFolha = 2 * (largFolha + altura);
    const escovaM = folhas > 0 ? (perimFolha * folhas * qtd * 2) / 1000 : 0;
    const borrachaM = escovaM;
    const parafusos = 12 * qtd;
    // Vidro: desconto 25mm em cada trilho (50mm total) + 50mm em altura
    const vL = Math.max(0, (largura - 25) / (folhas > 0 ? folhas : 1) - 10);
    const vA = Math.max(0, altura - 50 - 10);
    let areaVidro = (vL * vA / 1e6) * Math.max(1, folhas > 0 ? (tipo.includes("6 Folhas") ? 2 : folhas / (tipo.includes("3 Folhas") || tipo.includes("veneziana") ? 2 : 1)) : 1) * qtd;
    if (tipo === "Fixo" || tipo === "Maxim-Ar") areaVidro = (vL * vA / 1e6) * qtd;
    if (chkPerda) areaVidro *= 1.1;

    setExpData({ rold: qRold, fech: qFech, escova: escovaM, borracha: borrachaM, parafusos, vidro: areaVidro, vL, vA, perdaVidro: chkPerda, linha, tipo });

    saveHistory({ quando: Date.now(), linha, tipo, L: largura, A: altura, qtd, cliente, obra });
    setTab(targetTab);
  }, [linha, tipo, largura, altura, qtd, chkBarra, chkPerda, cliente, obra, saveHistory]);

  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; calcular("corte"); }
  }, []); // eslint-disable-line

  const restoreHist = (it: HistItem) => {
    setLinha(it.linha); setTipo(it.tipo);
    setLargura(it.L); setAltura(it.A); setQtd(it.qtd);
    setCliente(it.cliente); setObra(it.obra);
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="app-root">
      <style>{`
        :root { --accent:${accentColor}; --accent-bg:${accentBg}; --accent-text:${accentText}; --accent-glow:${accentGlow}; }
        *{box-sizing:border-box}
        html,body,#root{height:100%;margin:0}
        .app-root{min-height:100vh;background:#0e1114;color:#e7ecf2;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;padding:16px}
        /* Header */
        .header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;gap:12px;max-width:1400px;margin-left:auto;margin-right:auto}
        .brand{display:flex;align-items:center;gap:12px}
        .logo-box{width:42px;height:42px;border-radius:10px;background:linear-gradient(135deg,var(--accent-bg),var(--accent));display:grid;place-items:center;font-weight:800;color:var(--accent-text);font-size:12px;box-shadow:0 6px 20px var(--accent-glow);flex-shrink:0;letter-spacing:-.5px}
        .brand-title{font-size:18px;font-weight:700;margin:0;letter-spacing:.3px}
        .brand-sub{color:#9aa6b2;font-size:11px;margin-top:2px}
        /* Layout */
        .grid{display:grid;grid-template-columns:370px 1fr;gap:18px;max-width:1400px;margin:0 auto}
        @media(max-width:960px){.grid{grid-template-columns:1fr}}
        /* Cards */
        .card{background:#171b20;border:1px solid #2a313b;border-radius:14px;padding:16px;box-shadow:0 10px 30px #00000040,inset 0 1px 0 #ffffff08;margin-bottom:0}
        .section{margin-bottom:16px;padding-bottom:16px;border-bottom:1px dashed #2a313b}
        .section:last-child{border:none;margin:0;padding:0}
        .sec-title{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#9aa6b2;margin:0 0 10px;font-weight:700}
        /* Toggle */
        .toggle-wrap{display:flex;background:#0b0e12;border:1px solid #2a313b;border-radius:999px;padding:3px;gap:3px}
        .toggle-btn{flex:1;text-align:center;padding:7px 10px;border-radius:999px;cursor:pointer;font-weight:600;font-size:13px;color:#9aa6b2;border:none;background:transparent;transition:.2s}
        .toggle-btn.active{background:var(--accent-bg);color:var(--accent-text);box-shadow:0 4px 16px var(--accent-glow)}
        /* Inputs */
        .label{display:block;font-size:11px;color:#9aa6b2;margin:0 0 5px}
        .inp{width:100%;background:#0b0e12;color:#e7ecf2;border:1px solid #2a313b;border-radius:10px;padding:9px 11px;font-size:13px;outline:none;transition:.15s}
        .inp:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-glow)}
        select.inp{cursor:pointer}
        .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
        /* Stepper */
        .stepper-wrap{display:flex;align-items:center;background:#0b0e12;border:1px solid #2a313b;border-radius:10px;overflow:hidden}
        .stepper-btn{width:36px;height:36px;border:none;background:transparent;color:#e7ecf2;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
        .stepper-btn:hover{background:#ffffff0a}
        .stepper-input{border:none;text-align:center;background:transparent;color:#e7ecf2;padding:0;height:36px;font-size:14px;flex:1;width:60px;min-width:0;-moz-appearance:textfield}
        .stepper-input::-webkit-outer-spin-button,.stepper-input::-webkit-inner-spin-button{-webkit-appearance:none}
        /* Buttons */
        .btn-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .btn{border:1px solid #2a313b;background:#0b0e12;color:#e7ecf2;padding:9px 10px;border-radius:10px;font-weight:600;font-size:12px;cursor:pointer;transition:.15s;display:flex;align-items:center;justify-content:center;gap:5px}
        .btn:hover{border-color:var(--accent);transform:translateY(-1px)}
        .btn.primary{background:var(--accent-bg);color:var(--accent-text);border-color:transparent;box-shadow:0 4px 16px var(--accent-glow)}
        .btn.ghost{background:transparent}
        /* Checks */
        .checks{display:flex;flex-direction:column;gap:7px;margin-top:10px}
        .check{display:flex;align-items:center;gap:8px;font-size:12px;color:#9aa6b2;cursor:pointer}
        .check input{accent-color:var(--accent);cursor:pointer}
        /* Preview */
        .preview-grid{display:grid;grid-template-columns:260px 1fr;gap:14px;align-items:center}
        @media(max-width:700px){.preview-grid{grid-template-columns:1fr}}
        .svg-wrap{background:#0b0e12;border:1px solid #2a313b;border-radius:12px;padding:10px}
        .chips{display:flex;flex-wrap:wrap;gap:7px}
        .chip{background:#0b0e12;border:1px solid #2a313b;padding:5px 10px;border-radius:999px;font-size:12px;color:#9aa6b2}
        .chip strong{color:#e7ecf2;margin-left:4px}
        .note-sm{font-size:11px;color:#9aa6b2;margin-top:8px}
        /* Tabs */
        .tabs{display:flex;gap:5px;background:#0b0e12;border:1px solid #2a313b;padding:4px;border-radius:12px;width:fit-content;margin-bottom:14px}
        .tab-btn{border:none;background:transparent;color:#9aa6b2;padding:7px 13px;border-radius:8px;font-weight:600;font-size:12px;cursor:pointer;transition:.15s;white-space:nowrap}
        .tab-btn.active{background:var(--accent-bg);color:var(--accent-text)}
        /* Table */
        .tbl-wrap{overflow-x:auto}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{padding:8px 9px;border-bottom:1px solid #2a313b;text-align:left;white-space:nowrap}
        th{color:#9aa6b2;font-weight:700;text-transform:uppercase;font-size:10px;letter-spacing:.06em}
        tbody tr:hover{background:#ffffff05}
        tfoot td{font-weight:700;font-size:12px}
        .muted{color:#9aa6b2}
        /* KPI */
        .kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin-top:12px}
        @media(max-width:700px){.kpi-grid{grid-template-columns:1fr 1fr}}
        .kpi{background:#0b0e12;border:1px solid #2a313b;border-radius:12px;padding:10px}
        .kpi-label{font-size:10px;color:#9aa6b2;text-transform:uppercase;letter-spacing:.07em}
        .kpi-value{font-size:19px;font-weight:700;margin-top:4px}
        /* Bar chart */
        .bars-wrap{margin-top:14px;display:flex;flex-direction:column;gap:7px}
        .bar-row{display:grid;grid-template-columns:150px 1fr 90px;gap:8px;align-items:center}
        @media(max-width:700px){.bar-row{grid-template-columns:100px 1fr 70px}}
        .bar-label{font-size:11px;color:#9aa6b2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .bar-code{font-size:10px;color:#5a6a7a}
        .bar-track{height:16px;background:#0b0e12;border:1px solid #2a313b;border-radius:6px;position:relative;overflow:hidden}
        .bar-fill{position:absolute;left:0;top:0;bottom:0;border-radius:4px 0 0 4px}
        .bar-waste{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,#ffffff14 0 5px,transparent 5px 10px)}
        .bar-qty{font-size:11px;color:#9aa6b2;text-align:right}
        /* Alert */
        .alert-warn{margin-top:12px;padding:9px 12px;border-radius:10px;background:rgba(255,191,0,.12);border:1px solid #ffbf00;color:#ffe9a6;font-size:12px;display:flex;align-items:center;gap:8px}
        /* Explosion */
        .exp-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px;margin-bottom:14px}
        .exp-card{background:#0b0e12;border:1px solid #2a313b;border-radius:12px;padding:11px}
        .exp-card.accent{border-color:var(--accent)}
        .exp-card-title{font-size:10px;color:#9aa6b2;text-transform:uppercase;letter-spacing:.06em}
        .exp-card-value{font-size:21px;font-weight:800;margin-top:3px}
        .exp-card-note{font-size:11px;color:#9aa6b2;margin-top:4px}
        /* History */
        .hist-list{display:flex;flex-direction:column;gap:7px;max-height:190px;overflow-y:auto;padding-right:2px}
        .hist-item{display:grid;grid-template-columns:8px 1fr auto;gap:8px;align-items:center;padding:8px;border:1px solid #2a313b;border-radius:10px;background:#0b0e12;font-size:12px}
        .hist-dot{width:8px;height:8px;border-radius:50%;background:var(--accent);flex-shrink:0}
        .hist-meta{color:#9aa6b2;font-size:11px;margin-top:2px}
        .hist-empty{font-size:12px;color:#9aa6b2}
        /* Right column */
        .right-col{display:flex;flex-direction:column;gap:16px}
        /* Print */
        @media print{
          .no-print{display:none!important}
          .app-root{background:white;color:black;padding:0}
          .card{border:1px solid #ccc;box-shadow:none;break-inside:avoid}
        }
      `}</style>

      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="header no-print">
        <div className="brand">
          <div className="logo-box">MC</div>
          <div>
            <h1 className="brand-title">Máquina de Cálculo</h1>
            <div className="brand-sub">
              {linha === "suprema" ? "Linha Suprema" : "Linha Gold"} — cálculo rápido de esquadrias
            </div>
          </div>
        </div>
        <button className="btn ghost no-print" onClick={() => window.print()} data-testid="btn-print-header">
          <Printer size={14} /> Imprimir
        </button>
      </header>

      <div className="grid">
        {/* ── LEFT ─────────────────────────────────────────────────── */}
        <div>
          <div className="card">

            {/* Linha */}
            <div className="section">
              <p className="sec-title">Linha</p>
              <div className="toggle-wrap">
                <button className={`toggle-btn ${linha === "suprema" ? "active" : ""}`} onClick={() => setLinha("suprema")} data-testid="btn-suprema">Suprema</button>
                <button className={`toggle-btn ${linha === "gold" ? "active" : ""}`} onClick={() => setLinha("gold")} data-testid="btn-gold">Gold</button>
              </div>
            </div>

            {/* Tipo */}
            <div className="section">
              <p className="sec-title">Tipo de Esquadria</p>
              <select className="inp" value={tipo} onChange={e => setTipo(e.target.value as TipoEsquadria)} data-testid="select-tipo">
                {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Dimensões */}
            <div className="section">
              <p className="sec-title">Dimensões</p>
              <div className="row2">
                <div>
                  <label className="label">Largura (mm)</label>
                  <Stepper value={largura} onChange={setLargura} min={300} max={6000} step={10} />
                </div>
                <div>
                  <label className="label">Altura (mm)</label>
                  <Stepper value={altura} onChange={setAltura} min={300} max={3000} step={10} />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label className="label">Quantidade</label>
                <div style={{ maxWidth: 150 }}>
                  <Stepper value={qtd} onChange={setQtd} min={1} max={999} step={1} />
                </div>
              </div>
            </div>

            {/* Identificação */}
            <div className="section">
              <p className="sec-title">Identificação</p>
              <div className="row2">
                <div>
                  <label className="label">Data</label>
                  <input className="inp" type="date" value={data} onChange={e => setData(e.target.value)} />
                </div>
                <div>
                  <label className="label">Cliente</label>
                  <input className="inp" type="text" placeholder="Nome do cliente" value={cliente} onChange={e => setCliente(e.target.value)} />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label className="label">Obra</label>
                <input className="inp" type="text" placeholder="Referência da obra" value={obra} onChange={e => setObra(e.target.value)} />
              </div>
            </div>

            {/* Ações */}
            <div className="section no-print">
              <p className="sec-title">Ações</p>
              <div className="btn-grid">
                <button className="btn primary" onClick={() => calcular("corte")} data-testid="btn-calcular">Calcular Corte</button>
                <button className="btn" onClick={() => calcular("lev")} data-testid="btn-lev">Levantamento</button>
                <button className="btn" onClick={() => calcular("exp")} data-testid="btn-exp">Explosão</button>
                <button className="btn ghost" onClick={() => { calcular("corte"); setTimeout(() => window.print(), 100); }} data-testid="btn-relatorio">
                  <Printer size={12} /> Relatório
                </button>
              </div>
              <div className="checks">
                <label className="check">
                  <input type="checkbox" checked={chkBarra} onChange={e => setChkBarra(e.target.checked)} /> Considerar barra 6000mm
                </label>
                <label className="check">
                  <input type="checkbox" checked={chkPerda} onChange={e => setChkPerda(e.target.checked)} /> Incluir 10% perda vidro
                </label>
              </div>
            </div>

            {/* Histórico */}
            <div className="no-print">
              <p className="sec-title">Histórico (últimos 5)</p>
              <div className="hist-list">
                {hist.length === 0
                  ? <p className="hist-empty">Sem cálculos. Clique em "Calcular Corte".</p>
                  : hist.map((it, i) => (
                    <div className="hist-item" key={i}>
                      <div className="hist-dot" />
                      <div>
                        <div><strong>{it.tipo.replace("Janela de Correr ", "JCR ").replace("Folhas", "F").replace("Folha", "F").replace(" Mão Amiga", "").replace(" Triplo", "")}</strong> — {fmt(it.L)}×{fmt(it.A)} • {it.qtd}un</div>
                        <div className="hist-meta">{it.linha === "suprema" ? "Suprema" : "Gold"} • {new Date(it.quando).toLocaleDateString("pt-BR")} • {it.cliente || "s/cliente"}</div>
                      </div>
                      <button className="btn" style={{ padding: "5px 7px" }} onClick={() => restoreHist(it)}>
                        <RotateCcw size={11} />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT ────────────────────────────────────────────────── */}
        <div className="right-col">

          {/* Preview card */}
          <div className="card">
            <div className="preview-grid">
              <div className="svg-wrap">
                <SvgPreview tipo={tipo} L={largura} A={altura} accentColor={accentColor} />
              </div>
              <div>
                <div className="chips">
                  <div className="chip">Medida <strong>{fmt(largura)}×{fmt(altura)}</strong></div>
                  <div className="chip">Qtd <strong>{qtd}</strong></div>
                  <div className="chip">Linha <strong>{linha === "suprema" ? "Suprema" : "Gold"}</strong></div>
                  <div className="chip">Tipo <strong>{folhasPorTipo(tipo) > 0 ? `${folhasPorTipo(tipo)}F` : tipo}</strong></div>
                </div>
                <p className="note-sm">Preview ilustrativo — medidas em milímetros, sem escala de perfis.</p>
              </div>
            </div>
          </div>

          {/* Results card */}
          <div className="card">
            <div className="tabs no-print">
              {(["corte", "lev", "exp"] as TabResult[]).map(t => (
                <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)} data-testid={`tab-${t}`}>
                  {t === "corte" ? "Corte de Perfis" : t === "lev" ? "Levantamento" : "Explosão"}
                </button>
              ))}
            </div>

            {/* TAB CORTE */}
            {tab === "corte" && (
              <div>
                <div className="tbl-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Perfil</th><th>Código</th><th>Medida (mm)</th>
                        <th>Qtd/pç</th><th>Qtd Total</th><th>Barras 6m</th><th>Sobra/barra</th>
                      </tr>
                    </thead>
                    <tbody>
                      {corteRows.map((r, i) => (
                        <tr key={i}>
                          <td>{r.nome}</td>
                          <td className="muted">{r.codigo}</td>
                          <td>{fmtMed(r.medida)}</td>
                          <td>{r.qtd}</td>
                          <td>{r.qtd * qtd}</td>
                          <td>{r.barras || <span className="muted">—</span>}</td>
                          <td>{r.barras ? `${fmt(Math.round(r.sobraPorBarra))} mm` : <span className="muted">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr><td colSpan={7} className="muted" style={{ fontSize: 11 }}>
                        Barra padrão 6000 mm. Fórmulas baseadas na planilha Suprema Corrigida V2.
                      </td></tr>
                    </tfoot>
                  </table>
                </div>

                <div className="kpi-grid">
                  <div className="kpi"><div className="kpi-label">Peças</div><div className="kpi-value">{fmt(kpis.pecas)}</div></div>
                  <div className="kpi"><div className="kpi-label">Metros</div><div className="kpi-value">{fmt1(kpis.metros)}</div></div>
                  <div className="kpi"><div className="kpi-label">Barras 6m</div><div className="kpi-value">{fmt(kpis.barras)}</div></div>
                  <div className="kpi"><div className="kpi-label">Sobra média</div><div className="kpi-value" style={{ fontSize: 15 }}>{kpis.barras ? `${fmt(Math.round(kpis.sobra))} mm` : "—"}</div></div>
                </div>

                <div className="bars-wrap">
                  {corteRows.filter(r => r.barras > 0 && r.medida > 0).map((r, i) => (
                    <BarRow key={i} nome={r.nome} codigo={r.codigo} medida={r.medida} qtdTotal={r.qtd * qtd} accentColor={accentColor} />
                  ))}
                </div>

                {alerta && (
                  <div className="alert-warn">
                    <AlertTriangle size={14} />
                    Sobra menor que 150 mm em algum perfil — verifique aproveitamento da barra.
                  </div>
                )}
              </div>
            )}

            {/* TAB LEVANTAMENTO */}
            {tab === "lev" && (
              <div className="tbl-wrap">
                <table>
                  <thead>
                    <tr><th>Perfil</th><th>Código</th><th>Metros</th><th>kg/m</th><th>Peso (kg)</th></tr>
                  </thead>
                  <tbody>
                    {levRows.map((r, i) => (
                      <tr key={i}>
                        <td>{r.nome}</td>
                        <td className="muted">{r.codigo}</td>
                        <td>{fmt2(r.metros)}</td>
                        <td>{fmt2(r.kgm)}</td>
                        <td>{fmt2(r.peso)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={4} style={{ textAlign: "right" }}>Peso total</td>
                      <td>{fmt2(pesoTotal)} kg</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}

            {/* TAB EXPLOSÃO */}
            {tab === "exp" && (
              <div>
                <div className="exp-cards">
                  {[
                    { t: "Roldanas",        v: fmt(expData.rold),       note: "4 duplas por folha" },
                    { t: "Fechadura concha",v: fmt(expData.fech),       note: "janela 2 folhas" },
                    { t: "Escova (m)",      v: fmt1(expData.escova),    note: "" },
                    { t: "Borracha (m)",    v: fmt1(expData.borracha),  note: "" },
                    { t: "Parafusos",       v: fmt(expData.parafusos),  note: "auto-atarraxantes" },
                    { t: "Vidro (m²)",      v: fmt2(expData.vidro),     note: expData.perdaVidro ? "+10% perda incluso" : "" },
                  ].map((c, i) => (
                    <div className={`exp-card ${i === 5 && expData.perdaVidro ? "accent" : ""}`} key={i}>
                      <div className="exp-card-title">{c.t}</div>
                      <div className="exp-card-value">{c.v}</div>
                      {c.note && <div className="exp-card-note">{c.note}</div>}
                    </div>
                  ))}
                </div>

                <div className="tbl-wrap">
                  <table>
                    <thead>
                      <tr><th>Insumo</th><th>Especificação</th><th>Qtd</th><th>Un.</th></tr>
                    </thead>
                    <tbody>
                      {[
                        ["Roldana dupla c/ rolamento", "4 por folha correr", fmt(expData.rold), "un"],
                        ["Fechadura concha",           "Fecho 2010 ou similar", fmt(expData.fech), "un"],
                        ["Escova de vedação",          "Perímetro folhas ×2", fmt1(expData.escova), "m"],
                        ["Guarnição/Borracha",         "Perímetro folhas ×2", fmt1(expData.borracha), "m"],
                        ["Parafuso auto-atarraxante",  "4,2×13 ou similar", fmt(expData.parafusos), "un"],
                        ["Vidro",                     `Recorte aprox. ${fmt(Math.round(expData.vL))}×${fmt(Math.round(expData.vA))} mm`, fmt2(expData.vidro), "m²"],
                      ].map((r, i) => (
                        <tr key={i}>
                          <td>{r[0]}</td>
                          <td className="muted">{r[1]}</td>
                          <td>{r[2]}</td>
                          <td>{r[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {expData.tipo === "Janela de Correr 6 Folhas Triplo" && (
                  <div className="exp-card accent" style={{ marginTop: 12 }}>
                    <div className="exp-card-title">Configuração Triplo 3+3</div>
                    <div className="exp-card-value">2 vidros + 4 venezianas</div>
                    <div className="exp-card-note">3 folhas esquerda + 3 direita, fecha central. Inclui palhetas VZ-006.</div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
