import { useState, useEffect, useCallback, useRef } from "react";
import { Printer, RotateCcw, ChevronUp, ChevronDown } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type Linha = "suprema" | "gold";

type TipoEsquadria =
  | "Janela de Correr 2 Folhas"
  | "Janela de Correr 4 Folhas"
  | "Porta de Correr 2 Folhas"
  | "Porta de Giro 1 Folha"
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

// ─── Helpers ─────────────────────────────────────────────────────────────────

const HIST_KEY = "mc_hist_v1";
const TIPOS: TipoEsquadria[] = [
  "Janela de Correr 2 Folhas",
  "Janela de Correr 4 Folhas",
  "Porta de Correr 2 Folhas",
  "Porta de Giro 1 Folha",
  "Maxim-Ar",
  "Fixo",
];

const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
const fmt1 = (n: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt2 = (n: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function descontos(linha: Linha) {
  return linha === "suprema"
    ? { trav: 50, mont: 70, vidro: 100 }
    : { trav: 60, mont: 80, vidro: 120 };
}

function folhasPorTipo(tipo: TipoEsquadria): number {
  if (tipo.includes("4 Folhas")) return 4;
  if (tipo.includes("2 Folhas")) return 2;
  if (tipo.includes("1 Folha")) return 1;
  if (tipo === "Maxim-Ar") return 1;
  return 0;
}

function getPerfis(linha: Linha, tipo: TipoEsquadria, L: number, A: number): Perfil[] {
  const d = descontos(linha);
  const pfx = linha === "suprema" ? "SUP" : "GLD";
  const P: Perfil[] = [];

  if (tipo === "Janela de Correr 2 Folhas") {
    P.push({ nome: "Cabeçote", codigo: `${pfx}-101`, medida: L, qtd: 1, kgm: 0.85 });
    P.push({ nome: "Soleira", codigo: `${pfx}-102`, medida: L, qtd: 1, kgm: 0.95 });
    P.push({ nome: "Montante Lateral", codigo: `${pfx}-103`, medida: A, qtd: 2, kgm: 0.9 });
    P.push({ nome: "Travessa Superior", codigo: `${pfx}-104`, medida: Math.max(0, L / 2 - d.trav), qtd: 2, kgm: 0.75 });
    P.push({ nome: "Travessa Inferior", codigo: `${pfx}-105`, medida: Math.max(0, L / 2 - d.trav), qtd: 2, kgm: 0.75 });
    P.push({ nome: "Montante Central", codigo: `${pfx}-106`, medida: Math.max(0, A - d.mont), qtd: 2, kgm: 0.8 });
  } else if (tipo === "Janela de Correr 4 Folhas") {
    P.push({ nome: "Cabeçote", codigo: `${pfx}-101`, medida: L, qtd: 1, kgm: 0.85 });
    P.push({ nome: "Soleira", codigo: `${pfx}-102`, medida: L, qtd: 1, kgm: 0.95 });
    P.push({ nome: "Montante Lateral", codigo: `${pfx}-103`, medida: A, qtd: 2, kgm: 0.9 });
    P.push({ nome: "Travessa Superior", codigo: `${pfx}-104`, medida: Math.max(0, L / 4 - d.trav), qtd: 4, kgm: 0.75 });
    P.push({ nome: "Travessa Inferior", codigo: `${pfx}-105`, medida: Math.max(0, L / 4 - d.trav), qtd: 4, kgm: 0.75 });
    P.push({ nome: "Montante Central", codigo: `${pfx}-106`, medida: Math.max(0, A - d.mont), qtd: 4, kgm: 0.8 });
  } else if (tipo === "Porta de Correr 2 Folhas") {
    P.push({ nome: "Cabeçote", codigo: `${pfx}-201`, medida: L, qtd: 1, kgm: 1.05 });
    P.push({ nome: "Soleira", codigo: `${pfx}-202`, medida: L, qtd: 1, kgm: 1.1 });
    P.push({ nome: "Montante Lateral", codigo: `${pfx}-203`, medida: A, qtd: 2, kgm: 1.0 });
    P.push({ nome: "Travessa Superior", codigo: `${pfx}-204`, medida: Math.max(0, L / 2 - d.trav), qtd: 2, kgm: 0.95 });
    P.push({ nome: "Travessa Inferior", codigo: `${pfx}-205`, medida: Math.max(0, L / 2 - d.trav), qtd: 2, kgm: 0.95 });
    P.push({ nome: "Montante Central", codigo: `${pfx}-206`, medida: Math.max(0, A - d.mont), qtd: 2, kgm: 0.9 });
  } else if (tipo === "Porta de Giro 1 Folha") {
    P.push({ nome: "Batente Superior", codigo: `${pfx}-301`, medida: L, qtd: 1, kgm: 1.0 });
    P.push({ nome: "Batente Lateral", codigo: `${pfx}-302`, medida: A, qtd: 2, kgm: 1.0 });
    P.push({ nome: "Folha - Travessa", codigo: `${pfx}-303`, medida: Math.max(0, L - 90), qtd: 2, kgm: 0.9 });
    P.push({ nome: "Folha - Montante", codigo: `${pfx}-304`, medida: Math.max(0, A - 90), qtd: 2, kgm: 0.9 });
  } else if (tipo === "Maxim-Ar") {
    P.push({ nome: "Marco Superior", codigo: `${pfx}-401`, medida: L, qtd: 1, kgm: 0.85 });
    P.push({ nome: "Marco Inferior", codigo: `${pfx}-402`, medida: L, qtd: 1, kgm: 0.85 });
    P.push({ nome: "Marco Lateral", codigo: `${pfx}-403`, medida: A, qtd: 2, kgm: 0.85 });
    P.push({ nome: "Folha Travessa", codigo: `${pfx}-404`, medida: Math.max(0, L - 70), qtd: 2, kgm: 0.75 });
    P.push({ nome: "Folha Montante", codigo: `${pfx}-405`, medida: Math.max(0, A - 70), qtd: 2, kgm: 0.75 });
  } else if (tipo === "Fixo") {
    P.push({ nome: "Perfil Superior", codigo: `${pfx}-501`, medida: L, qtd: 1, kgm: 0.75 });
    P.push({ nome: "Perfil Inferior", codigo: `${pfx}-502`, medida: L, qtd: 1, kgm: 0.75 });
    P.push({ nome: "Perfil Lateral", codigo: `${pfx}-503`, medida: A, qtd: 2, kgm: 0.75 });
  }
  return P;
}

// ─── SVG Preview ──────────────────────────────────────────────────────────────

function SvgPreview({ tipo, L, A, accentColor }: { tipo: TipoEsquadria; L: number; A: number; accentColor: string }) {
  const W = 300, H = 200, pad = 28;
  const scale = Math.min((W - pad * 2) / L, (H - pad * 2 - 20) / A);
  const rw = L * scale, rh = A * scale;
  const x = (W - rw) / 2, y = 20 + (H - 20 - rh) / 2;
  const folhas = folhasPorTipo(tipo);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
      {/* outer shadow */}
      <rect x={x - 5} y={y - 5} width={rw + 10} height={rh + 10} rx={5} fill="#0b0e12" stroke="#2a313b" strokeWidth={1.5} />
      {/* frame */}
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

      {tipo === "Porta de Giro 1 Folha" && (
        <g>
          <rect x={x + 3} y={y + 3} width={rw - 6} height={rh - 6} rx={2} fill="none" stroke={accentColor} strokeOpacity={0.35} strokeWidth={1.5} />
          {[0.2, 0.5, 0.8].map((pct, i) => (
            <circle key={i} cx={x + 7} cy={y + rh * pct} r={3} fill={accentColor} fillOpacity={0.6} />
          ))}
          <path d={`M ${x + 3} ${y + 3} Q ${x + rw * 0.6} ${y + rh * 0.5} ${x + 3} ${y + rh - 3}`} fill="none" stroke={accentColor} strokeOpacity={0.2} strokeWidth={1} strokeDasharray="4 3" />
        </g>
      )}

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

      {/* labels */}
      <text x={x + rw / 2} y={y + rh + 16} textAnchor="middle" fill="#9aa6b2" fontSize={9}>{fmt(L)} mm</text>
      <text
        x={x - 10} y={y + rh / 2}
        textAnchor="middle" fill="#9aa6b2" fontSize={9}
        transform={`rotate(-90 ${x - 10} ${y + rh / 2})`}
      >{fmt(A)} mm</text>
    </svg>
  );
}

// ─── Stepper Input ────────────────────────────────────────────────────────────

function Stepper({ value, onChange, min, max, step }: {
  value: number; onChange: (v: number) => void;
  min: number; max: number; step: number;
}) {
  return (
    <div className="stepper-wrap" data-testid="stepper">
      <button className="stepper-btn" onClick={() => onChange(Math.max(min, value - step))} data-testid="stepper-dec">
        <ChevronDown size={14} />
      </button>
      <input
        type="number"
        className="stepper-input"
        value={value}
        min={min} max={max} step={step}
        onChange={e => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
        data-testid="stepper-input"
      />
      <button className="stepper-btn" onClick={() => onChange(Math.min(max, value + step))} data-testid="stepper-inc">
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
        <div className="bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}cc)` }} />
        <div className="bar-waste" style={{ left: `${pct}%`, width: `${100 - pct}%` }} />
      </div>
      <span className="bar-qty">{qtdTotal}× {fmt(Math.round(medida))}</span>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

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
  const [expData, setExpData] = useState<{ rold: number; fech: number; escova: number; borracha: number; parafusos: number; vidro: number; vL: number; vA: number; perdaVidro: boolean; linha: Linha }>({
    rold: 0, fech: 0, escova: 0, borracha: 0, parafusos: 0, vidro: 0, vL: 0, vA: 0, perdaVidro: false, linha: "suprema"
  });

  const accentColor = linha === "suprema" ? "#1a6fac" : "#D4AF37";
  const accentBg = linha === "suprema" ? "rgba(10,74,122,0.85)" : "rgba(212,175,55,0.85)";
  const accentText = linha === "suprema" ? "#ffffff" : "#0e1114";

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HIST_KEY) || "[]");
      setHist(saved);
    } catch { setHist([]); }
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
    const d = descontos(linha);
    const folhas = folhasPorTipo(tipo);

    // Corte
    let totPecas = 0, totMetros = 0, totBarras = 0, totSobraTotal = 0;
    let alertFlag = false;
    const cRows: CorteRow[] = perfis.map(p => {
      const totalComprimento = p.medida * p.qtd * qtd;
      const barras = chkBarra ? Math.ceil(totalComprimento / 6000) : 0;
      const sobraTotal = barras * 6000 - totalComprimento;
      const sobraPorBarra = barras ? sobraTotal / barras : 0;
      totPecas += p.qtd * qtd;
      totMetros += totalComprimento / 1000;
      totBarras += barras;
      totSobraTotal += sobraTotal;
      if (barras && sobraPorBarra < 150) alertFlag = true;
      return { ...p, totalComprimento, barras, sobraTotal, sobraPorBarra };
    });
    setCorteRows(cRows);
    setKpis({
      pecas: totPecas,
      metros: totMetros,
      barras: totBarras,
      sobra: totBarras ? totSobraTotal / totBarras : 0,
    });
    setAlerta(alertFlag);

    // Levantamento
    let pTotal = 0;
    const lRows = perfis.map(p => {
      const metros = (p.medida * p.qtd * qtd) / 1000;
      const peso = metros * p.kgm;
      pTotal += peso;
      return { nome: p.nome, codigo: p.codigo, metros, kgm: p.kgm, peso };
    });
    setLevRows(lRows);
    setPesoTotal(pTotal);

    // Explosão
    const roldanaPorFolha = linha === "suprema" ? 2 : 4;
    const qRold = tipo.includes("Correr") ? folhas * roldanaPorFolha * qtd : 0;
    const qFech = tipo.includes("Janela") && tipo.includes("Correr") ? qtd : 0;
    const largFolha = folhas > 0 ? largura / folhas : largura;
    const perimFolha = 2 * (largFolha + altura);
    const escovaM = folhas > 0 ? (perimFolha * folhas * qtd * 2) / 1000 : 0;
    const borrachaM = escovaM;
    const parafusos = 12 * qtd;
    const vL = Math.max(0, largura - d.vidro);
    const vA = Math.max(0, altura - d.vidro);
    let areaVidro = (vL * vA / 1e6) * Math.max(1, folhas) * qtd;
    if (tipo === "Fixo") areaVidro = (vL * vA / 1e6) * qtd;
    if (chkPerda) areaVidro *= 1.1;
    setExpData({ rold: qRold, fech: qFech, escova: escovaM, borracha: borrachaM, parafusos, vidro: areaVidro, vL, vA, perdaVidro: chkPerda, linha });

    saveHistory({ quando: Date.now(), linha, tipo, L: largura, A: altura, qtd, cliente, obra });
    setTab(targetTab);
  }, [linha, tipo, largura, altura, qtd, chkBarra, chkPerda, cliente, obra, saveHistory]);

  // Initial calc on mount
  const initialized = useRef(false);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      calcular("corte");
    }
  }, []); // eslint-disable-line

  const restoreHist = (item: HistItem) => {
    setLinha(item.linha);
    setTipo(item.tipo);
    setLargura(item.L);
    setAltura(item.A);
    setQtd(item.qtd);
    setCliente(item.cliente);
    setObra(item.obra);
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="app-root">
      <style>{`
        :root {
          --accent: ${accentColor};
          --accent-bg: ${accentBg};
          --accent-text: ${accentText};
        }
        * { box-sizing: border-box; }
        html, body, #root { height: 100%; margin: 0; }
        .app-root {
          min-height: 100vh;
          background: #0e1114;
          color: #e7ecf2;
          font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
          padding: 16px;
        }
        /* Header */
        .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; gap: 12px; }
        .brand { display: flex; align-items: center; gap: 12px; }
        .logo-box {
          width: 54px; height: 54px; border-radius: 12px; overflow: hidden;
          flex-shrink: 0; box-shadow: 0 6px 28px rgba(212,175,55,0.4);
        }
        .logo-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .brand-title {
          font-size: 20px; font-weight: 800; margin: 0; letter-spacing: .2px;
          background: linear-gradient(90deg, #D4AF37 0%, #f5d97a 50%, #D4AF37 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .brand-sub { color: #9aa6b2; font-size: 11px; }
        /* Grid */
        .grid { display: grid; grid-template-columns: 360px 1fr; gap: 18px; max-width: 1400px; margin: 0 auto; }
        @media (max-width: 960px) { .grid { grid-template-columns: 1fr; } }
        /* Cards */
        .card {
          background: #171b20; border: 1px solid #2a313b; border-radius: 14px;
          padding: 16px; box-shadow: 0 10px 30px #00000040, inset 0 1px 0 #ffffff08;
        }
        .section { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px dashed #2a313b; }
        .section:last-child { border: none; margin: 0; padding: 0; }
        .section-title { font-size: 11px; text-transform: uppercase; letter-spacing: .12em; color: #9aa6b2; margin: 0 0 10px; font-weight: 600; }
        /* Toggle */
        .toggle-wrap { display: flex; background: #0b0e12; border: 1px solid #2a313b; border-radius: 999px; padding: 3px; gap: 3px; }
        .toggle-btn {
          flex: 1; text-align: center; padding: 7px 10px; border-radius: 999px; cursor: pointer;
          font-weight: 600; font-size: 13px; color: #9aa6b2; border: none; background: transparent; transition: .2s;
        }
        .toggle-btn.active { background: var(--accent-bg); color: var(--accent-text); box-shadow: 0 4px 12px #0005; }
        /* Inputs */
        .label { display: block; font-size: 11px; color: #9aa6b2; margin: 0 0 5px; }
        .inp {
          width: 100%; background: #0b0e12; color: #e7ecf2; border: 1px solid #2a313b;
          border-radius: 10px; padding: 9px 11px; font-size: 13px; outline: none;
        }
        .inp:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(26,111,172,0.18); }
        select.inp { cursor: pointer; }
        .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        /* Stepper */
        .stepper-wrap { display: flex; align-items: center; background: #0b0e12; border: 1px solid #2a313b; border-radius: 10px; overflow: hidden; }
        .stepper-btn { width: 36px; height: 36px; border: none; background: transparent; color: #e7ecf2; cursor: pointer; display: grid; place-items: center; }
        .stepper-btn:hover { background: #ffffff0a; }
        .stepper-input { border: none; text-align: center; background: transparent; color: #e7ecf2; padding: 0; height: 36px; font-size: 14px; flex: 1; width: 60px; -moz-appearance: textfield; }
        .stepper-input::-webkit-outer-spin-button, .stepper-input::-webkit-inner-spin-button { -webkit-appearance: none; }
        /* Buttons */
        .btn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .btn {
          border: 1px solid #2a313b; background: #0b0e12; color: #e7ecf2;
          padding: 9px 10px; border-radius: 10px; font-weight: 600; font-size: 12px;
          cursor: pointer; transition: .15s; display: flex; align-items: center; justify-content: center; gap: 5px;
        }
        .btn:hover { border-color: var(--accent); transform: translateY(-1px); }
        .btn.primary { background: var(--accent-bg); color: var(--accent-text); border-color: transparent; }
        .btn.ghost { background: transparent; }
        /* Checkboxes */
        .checks { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; }
        .check { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #9aa6b2; cursor: pointer; }
        .check input { accent-color: var(--accent); cursor: pointer; }
        /* SVG preview area */
        .preview-grid { display: grid; grid-template-columns: 280px 1fr; gap: 14px; align-items: center; }
        @media (max-width: 700px) { .preview-grid { grid-template-columns: 1fr; } }
        .svg-wrap { background: #0b0e12; border: 1px solid #2a313b; border-radius: 12px; padding: 10px; }
        .chips { display: flex; flex-wrap: wrap; gap: 7px; }
        .chip { background: #0b0e12; border: 1px solid #2a313b; padding: 5px 10px; border-radius: 999px; font-size: 12px; color: #9aa6b2; }
        .chip strong { color: #e7ecf2; margin-left: 4px; }
        .note { font-size: 11px; color: #9aa6b2; margin-top: 8px; }
        /* Tabs */
        .tabs { display: flex; gap: 5px; background: #0b0e12; border: 1px solid #2a313b; padding: 4px; border-radius: 12px; width: fit-content; margin-bottom: 14px; }
        .tab-btn { border: none; background: transparent; color: #9aa6b2; padding: 7px 13px; border-radius: 8px; font-weight: 600; font-size: 12px; cursor: pointer; transition: .15s; }
        .tab-btn.active { background: var(--accent-bg); color: var(--accent-text); }
        /* Table */
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { padding: 8px 9px; border-bottom: 1px solid #2a313b; text-align: left; }
        th { color: #9aa6b2; font-weight: 600; text-transform: uppercase; font-size: 10px; letter-spacing: .05em; }
        tbody tr:hover { background: #ffffff05; }
        tfoot td { font-weight: 700; font-size: 12px; }
        /* KPI */
        .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 9px; margin-top: 12px; }
        @media (max-width: 700px) { .kpi-grid { grid-template-columns: 1fr 1fr; } }
        .kpi { background: #0b0e12; border: 1px solid #2a313b; border-radius: 12px; padding: 10px; }
        .kpi-label { font-size: 10px; color: #9aa6b2; text-transform: uppercase; letter-spacing: .06em; }
        .kpi-value { font-size: 20px; font-weight: 700; margin-top: 3px; }
        /* Bars */
        .bar-row { display: grid; grid-template-columns: 160px 1fr 80px; gap: 8px; align-items: center; margin-top: 7px; }
        @media (max-width: 700px) { .bar-row { grid-template-columns: 120px 1fr 70px; } }
        .bar-label { font-size: 11px; color: #9aa6b2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .bar-code { font-size: 10px; color: #6b7a8a; }
        .bar-track { height: 16px; background: #0b0e12; border: 1px solid #2a313b; border-radius: 6px; position: relative; overflow: hidden; }
        .bar-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px 0 0 4px; }
        .bar-waste { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(45deg, #ffffff14 0 5px, transparent 5px 10px); }
        .bar-qty { font-size: 11px; color: #9aa6b2; text-align: right; }
        /* Alert */
        .alert { margin-top: 10px; padding: 9px 12px; border-radius: 10px; background: #ffbf0030; border: 1px solid #ffbf00; color: #ffe9a6; font-size: 12px; }
        /* Exp cards */
        .exp-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 9px; margin-bottom: 14px; }
        .exp-card { background: #0b0e12; border: 1px solid #2a313b; border-radius: 12px; padding: 11px; }
        .exp-card-title { font-size: 10px; color: #9aa6b2; text-transform: uppercase; }
        .exp-card-value { font-size: 22px; font-weight: 800; margin-top: 3px; }
        .exp-card-note { font-size: 11px; color: #9aa6b2; margin-top: 4px; }
        .mola-card { border-color: var(--accent) !important; margin-top: 12px; }
        /* History */
        .hist-list { display: flex; flex-direction: column; gap: 7px; max-height: 180px; overflow-y: auto; padding-right: 3px; }
        .hist-item { display: grid; grid-template-columns: 8px 1fr auto; gap: 8px; align-items: center; padding: 8px; border: 1px solid #2a313b; border-radius: 10px; background: #0b0e12; font-size: 12px; }
        .hist-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
        .hist-meta { color: #9aa6b2; font-size: 11px; margin-top: 2px; }
        .hist-empty { font-size: 12px; color: #9aa6b2; }
        /* Right column layout */
        .right-col { display: flex; flex-direction: column; gap: 16px; }
        /* Print */
        @media print {
          .no-print { display: none !important; }
          .app-root { background: white; color: black; padding: 0; }
          .card { border: 1px solid #ccc; box-shadow: none; break-inside: avoid; }
          .preview-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* Header */}
      <header className="header no-print">
        <div className="brand">
          <div className="logo-box">
            <img src="/logo-exatocut.jpg" alt="ExatoCut 360" />
          </div>
          <div>
            <h1 className="brand-title">ExatoCut 360</h1>
            <div className="brand-sub">
              {linha === "suprema" ? "Linha Suprema" : "Linha Gold"} — cálculo de corte de perfis
            </div>
          </div>
        </div>
        <button className="btn ghost no-print" onClick={() => window.print()} data-testid="btn-print-header">
          <Printer size={14} /> Imprimir
        </button>
      </header>

      <div className="grid">
        {/* LEFT COL */}
        <div>
          <div className="card">
            {/* Linha */}
            <div className="section">
              <p className="section-title">Linha</p>
              <div className="toggle-wrap">
                <button className={`toggle-btn ${linha === "suprema" ? "active" : ""}`} onClick={() => setLinha("suprema")} data-testid="btn-linha-suprema">Suprema</button>
                <button className={`toggle-btn ${linha === "gold" ? "active" : ""}`} onClick={() => setLinha("gold")} data-testid="btn-linha-gold">Gold</button>
              </div>
            </div>

            {/* Tipo */}
            <div className="section">
              <p className="section-title">Tipo de Esquadria</p>
              <label className="label">Selecione</label>
              <select className="inp" value={tipo} onChange={e => setTipo(e.target.value as TipoEsquadria)} data-testid="select-tipo">
                {TIPOS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            {/* Dimensões */}
            <div className="section">
              <p className="section-title">Dimensões</p>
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
              <p className="section-title">Identificação</p>
              <div className="row2">
                <div>
                  <label className="label">Data</label>
                  <input className="inp" type="date" value={data} onChange={e => setData(e.target.value)} data-testid="input-data" />
                </div>
                <div>
                  <label className="label">Cliente</label>
                  <input className="inp" type="text" placeholder="Nome do cliente" value={cliente} onChange={e => setCliente(e.target.value)} data-testid="input-cliente" />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label className="label">Obra</label>
                <input className="inp" type="text" placeholder="Referência da obra" value={obra} onChange={e => setObra(e.target.value)} data-testid="input-obra" />
              </div>
            </div>

            {/* Ações */}
            <div className="section no-print">
              <p className="section-title">Ações</p>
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
                  <input type="checkbox" checked={chkBarra} onChange={e => setChkBarra(e.target.checked)} data-testid="chk-barra" />
                  Considerar barra 6000mm
                </label>
                <label className="check">
                  <input type="checkbox" checked={chkPerda} onChange={e => setChkPerda(e.target.checked)} data-testid="chk-perda" />
                  Incluir 10% perda vidro
                </label>
              </div>
            </div>

            {/* Histórico */}
            <div className="no-print">
              <p className="section-title">Histórico (últimos 5)</p>
              <div className="hist-list">
                {hist.length === 0
                  ? <p className="hist-empty">Sem cálculos ainda. Clique em "Calcular Corte".</p>
                  : hist.map((it, i) => (
                    <div className="hist-item" key={i} data-testid={`hist-item-${i}`}>
                      <div className="hist-dot" />
                      <div>
                        <div><strong>{it.tipo}</strong> — {fmt(it.L)}×{fmt(it.A)} • {it.qtd} un</div>
                        <div className="hist-meta">
                          {it.linha === "suprema" ? "Suprema" : "Gold"} • {new Date(it.quando).toLocaleDateString("pt-BR")} • {it.cliente || "s/ cliente"}
                        </div>
                      </div>
                      <button className="btn" style={{ padding: "5px 8px" }} onClick={() => restoreHist(it)} data-testid={`hist-restore-${i}`}>
                        <RotateCcw size={12} />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COL */}
        <div className="right-col">
          {/* Preview */}
          <div className="card">
            <div className="preview-grid">
              <div className="svg-wrap">
                <SvgPreview tipo={tipo} L={largura} A={altura} accentColor={accentColor} />
              </div>
              <div>
                <div className="chips">
                  <div className="chip">Medida <strong data-testid="chip-med">{fmt(largura)}×{fmt(altura)}</strong></div>
                  <div className="chip">Qtd <strong data-testid="chip-qtd">{qtd}</strong></div>
                  <div className="chip">Linha <strong data-testid="chip-linha">{linha === "suprema" ? "Suprema" : "Gold"}</strong></div>
                  <div className="chip">Tipo <strong data-testid="chip-tipo">{tipo.replace("Janela de ", "").replace("Porta de ", "")}</strong></div>
                </div>
                <p className="note">Preview ilustrativo, sem escala de perfis. Medidas em milímetros.</p>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="card">
            <div className="tabs no-print">
              {(["corte", "lev", "exp"] as TabResult[]).map(t => (
                <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)} data-testid={`tab-${t}`}>
                  {t === "corte" ? "Corte de Perfis" : t === "lev" ? "Levantamento" : "Explosão"}
                </button>
              ))}
            </div>

            {/* TAB: CORTE */}
            {tab === "corte" && (
              <div data-testid="tab-content-corte">
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Perfil</th><th>Código</th><th>Medida</th>
                        <th>Qtd/peça</th><th>Qtd Total</th><th>Barras 6m</th><th>Sobra/barra</th>
                      </tr>
                    </thead>
                    <tbody>
                      {corteRows.map((r, i) => (
                        <tr key={i} data-testid={`corte-row-${i}`}>
                          <td>{r.nome}</td>
                          <td style={{ color: "#9aa6b2" }}>{r.codigo}</td>
                          <td>{fmt(Math.round(r.medida))}</td>
                          <td>{r.qtd}</td>
                          <td>{r.qtd * qtd}</td>
                          <td>{r.barras || "-"}</td>
                          <td>{r.barras ? `${fmt(Math.round(r.sobraPorBarra))} mm` : "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr><td colSpan={7} style={{ color: "#9aa6b2", fontSize: 11 }}>Cálculo considera barra de 6000mm quando marcado.</td></tr>
                    </tfoot>
                  </table>
                </div>
                <div className="kpi-grid">
                  <div className="kpi"><div className="kpi-label">Peças</div><div className="kpi-value" data-testid="kpi-pecas">{fmt(kpis.pecas)}</div></div>
                  <div className="kpi"><div className="kpi-label">Metros</div><div className="kpi-value" data-testid="kpi-metros">{fmt1(kpis.metros)}</div></div>
                  <div className="kpi"><div className="kpi-label">Barras 6m</div><div className="kpi-value" data-testid="kpi-barras">{fmt(kpis.barras)}</div></div>
                  <div className="kpi"><div className="kpi-label">Sobra média</div><div className="kpi-value" data-testid="kpi-sobra">{kpis.barras ? `${fmt(Math.round(kpis.sobra))} mm` : "-"}</div></div>
                </div>
                <div style={{ marginTop: 14 }}>
                  {corteRows.filter(r => r.barras > 0).map((r, i) => (
                    <BarRow key={i} nome={r.nome} codigo={r.codigo} medida={r.medida} qtdTotal={r.qtd * qtd} accentColor={accentColor} />
                  ))}
                </div>
                {alerta && (
                  <div className="alert" data-testid="alerta-sobra">
                    Atencao: sobra menor que 150mm em algum perfil. Verifique aproveitamento.
                  </div>
                )}
              </div>
            )}

            {/* TAB: LEVANTAMENTO */}
            {tab === "lev" && (
              <div data-testid="tab-content-lev">
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr><th>Perfil</th><th>Código</th><th>Metros</th><th>kg/m</th><th>Peso (kg)</th></tr>
                    </thead>
                    <tbody>
                      {levRows.map((r, i) => (
                        <tr key={i} data-testid={`lev-row-${i}`}>
                          <td>{r.nome}</td>
                          <td style={{ color: "#9aa6b2" }}>{r.codigo}</td>
                          <td>{fmt2(r.metros)}</td>
                          <td>{fmt2(r.kgm)}</td>
                          <td>{fmt2(r.peso)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={4} style={{ textAlign: "right" }}>Peso total</td>
                        <td data-testid="peso-total">{fmt2(pesoTotal)} kg</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: EXPLOSÃO */}
            {tab === "exp" && (
              <div data-testid="tab-content-exp">
                <div className="exp-cards">
                  {[
                    { t: "Roldanas", v: fmt(expData.rold), note: expData.linha === "suprema" ? "2 por folha" : "4 reforçadas" },
                    { t: "Fechadura concha", v: fmt(expData.fech) },
                    { t: "Escova (m)", v: fmt1(expData.escova) },
                    { t: "Borracha (m)", v: fmt1(expData.borracha) },
                    { t: "Parafusos", v: fmt(expData.parafusos) },
                    { t: "Vidro (m²)", v: fmt2(expData.vidro), note: expData.perdaVidro ? "+10% perda" : "" },
                  ].map((c, i) => (
                    <div className="exp-card" key={i} data-testid={`exp-card-${i}`}>
                      <div className="exp-card-title">{c.t}</div>
                      <div className="exp-card-value">{c.v}</div>
                      {c.note && <div className="exp-card-note">{c.note}</div>}
                    </div>
                  ))}
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table>
                    <thead>
                      <tr><th>Insumo</th><th>Especificação</th><th>Qtd</th><th>Un.</th></tr>
                    </thead>
                    <tbody>
                      {[
                        ["Roldana", expData.linha === "suprema" ? "Simples" : "Reforçada", fmt(expData.rold), "un"],
                        ["Fechadura concha", "Janela de correr", fmt(expData.fech), "un"],
                        ["Escova de vedação", "Perímetro folhas ×2", fmt1(expData.escova), "m"],
                        ["Guarnição/Borracha", "Perímetro folhas ×2", fmt1(expData.borracha), "m"],
                        ["Parafuso auto-atarr.", "4,2×13 ou similar", fmt(expData.parafusos), "un"],
                        ["Vidro", `Recorte ${fmt(Math.round(expData.vL))}×${fmt(Math.round(expData.vA))} mm`, fmt2(expData.vidro), "m²"],
                      ].map((r, i) => (
                        <tr key={i} data-testid={`exp-row-${i}`}>
                          <td>{r[0]}</td><td style={{ color: "#9aa6b2" }}>{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {tipo === "Porta de Giro 1 Folha" && (
                  <div className="exp-card mola-card" style={{ marginTop: 12 }} data-testid="card-mola">
                    <div className="exp-card-title">Porta de Giro</div>
                    <div className="exp-card-value">Mola aérea indicada</div>
                    <div className="exp-card-note">Recomendado mola de piso ou aérea conforme peso da folha.</div>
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
