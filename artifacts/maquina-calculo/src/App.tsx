import { useState, useEffect, useCallback, useRef } from "react";
import {
  Printer, RotateCcw, ChevronUp, ChevronDown, AlertTriangle, X, Plus, Trash2,
  Save, RefreshCw, Settings, Search, Users, FolderOpen, Upload, Check, Package,
  ChevronRight, Edit2,
} from "lucide-react";

// ─── TYPES ────────────────────────────────────────────────────────────────────

type Linha = "suprema" | "gold";
type TabResult = "corte" | "lev" | "exp" | "sobras";
type AdminTab = "perfis" | "modelos" | "config";

interface ModelRow {
  nome: string; codigo: string; base: "L" | "A";
  offset: number; divisor: number; qtd: number;
}
interface ProfileEntry { nome: string; kgm: number; }
interface AppConfig { barraMm: number; perdaVidroDefault: boolean; roldanasPorFolha: number; }
interface AdminData {
  profiles: Record<string, ProfileEntry>;
  models: Record<string, ModelRow[]>;
  config: AppConfig;
}
interface HistItem {
  quando: number; linha: Linha; tipo: string;
  L: number; A: number; qtd: number; cliente: string; obra: string;
}
interface CalcRow {
  nome: string; codigo: string; medida: number; qtd: number; kgm: number;
  totalComp: number; barras: number; sobra: number;
}

// DB types from API
interface ClienteDB {
  id: number; nome: string; telefone?: string;
  email?: string; endereco?: string; obs?: string; criadoEm: string;
}
interface ProjetoDB {
  id: number; clienteId?: number; titulo: string;
  observacoes?: string; status: string; criadoEm: string;
  itens?: ProjetoItemDB[];
}
interface ProjetoItemDB {
  id: number; projetoId: number; linha: string; tipo: string;
  largura: number; altura: number; qtd: number; obs?: string;
}
interface SobraDB {
  id: number; codigoPerfil: string; nomePerfil?: string;
  comprimentoMm: number; origemDescricao?: string; status: string; criadoEm: string;
}

// ─── DEFAULT PROFILE DATABASE ─────────────────────────────────────────────────

const DEFAULT_PROFILES: Record<string, ProfileEntry> = {
  "SU-001": { nome: "Trilho inferior 2F",              kgm: 0.762 },
  "SU-002": { nome: "Trilho superior 2F (dreno)",      kgm: 0.707 },
  "SU-003": { nome: "Montante lateral 2F",             kgm: 0.523 },
  "SU-007": { nome: "Coluna / montante lateral 4F",    kgm: 0.382 },
  "SU-009": { nome: "Perfil SU-009",                   kgm: 0.908 },
  "SU-010": { nome: "Trilho inferior 3F/6F",           kgm: 1.022 },
  "SU-011": { nome: "Trilho superior 3F/6F (dreno)",   kgm: 0.981 },
  "SU-012": { nome: "Montante lateral 3F/6F",          kgm: 0.539 },
  "SU-013": { nome: "Travessa bandeira / marco 3F",    kgm: 0.772 },
  "SU-014": { nome: "Perfil SU-014",                   kgm: 0.677 },
  "SU-018": { nome: "Perfil SU-018",                   kgm: 0.659 },
  "SU-019": { nome: "Perfil SU-019",                   kgm: 1.770 },
  "SU-024": { nome: "Perfil SU-024",                   kgm: 1.024 },
  "SU-025": { nome: "Marco inferior correr/veneziana", kgm: 0.973 },
  "SU-026": { nome: "Perfil SU-026",                   kgm: 0.878 },
  "SU-028": { nome: "Marco Maxim-Ar / Fixo superior",  kgm: 0.501 },
  "SU-029": { nome: "Marco Maxim-Ar / Fixo inferior",  kgm: 0.646 },
  "SU-030": { nome: "Marco Maxim-Ar / Fixo lateral",   kgm: 0.542 },
  "SU-036": { nome: "Travessa superior bandeira 3F",   kgm: 0.455 },
  "SU-039": { nome: "Montante folha vidro",            kgm: 0.520 },
  "SU-040": { nome: "Montante mão amiga / interna",    kgm: 0.480 },
  "SU-041": { nome: "Montante mão amiga / externa",    kgm: 0.507 },
  "SU-042": { nome: "Reforço (4ª travessa/montante)",  kgm: 0.564 },
  "SU-044": { nome: "Montante mão de amigo 4F",        kgm: 0.970 },
  "SU-047": { nome: "Perfil SU-047",                   kgm: 1.041 },
  "SU-049": { nome: "Perfil SU-049",                   kgm: 1.052 },
  "SU-050": { nome: "Perfil SU-050",                   kgm: 0.921 },
  "SU-053": { nome: "Travessa / montante folha vidro", kgm: 0.507 },
  "SU-055": { nome: "Perfil SU-055",                   kgm: 0.545 },
  "SU-056": { nome: "Montante SU-056",                 kgm: 0.539 },
  "SU-057": { nome: "Perfil SU-057",                   kgm: 0.631 },
  "SU-058": { nome: "Perfil SU-058",                   kgm: 0.463 },
  "SU-060": { nome: "Montante mão de amigo SU-060",    kgm: 0.978 },
  "SU-061": { nome: "Perfil SU-061",                   kgm: 1.062 },
  "SU-068": { nome: "Montante folha veneziana 6F",     kgm: 0.534 },
  "SU-069": { nome: "Mão amiga veneziana 6F",          kgm: 0.575 },
  "SU-070": { nome: "Perfil SU-070",                   kgm: 0.520 },
  "SU-071": { nome: "Montante folha veneziana",        kgm: 0.276 },
  "SU-072": { nome: "Perfil SU-072",                   kgm: 0.439 },
  "SU-073": { nome: "Perfil SU-073",                   kgm: 0.447 },
  "SU-074": { nome: "Perfil SU-074",                   kgm: 0.501 },
  "SU-079": { nome: "Perfil SU-079",                   kgm: 0.341 },
  "SU-080": { nome: "Perfil SU-080",                   kgm: 0.360 },
  "SU-081": { nome: "Perfil SU-081",                   kgm: 0.412 },
  "SU-082": { nome: "Perfil SU-082",                   kgm: 0.444 },
  "SU-084": { nome: "Perfil SU-084",                   kgm: 0.125 },
  "SU-085": { nome: "Perfil SU-085",                   kgm: 0.501 },
  "SU-086": { nome: "Perfil SU-086",                   kgm: 0.596 },
  "SU-088": { nome: "Perfil SU-088",                   kgm: 0.312 },
  "SU-090": { nome: "Inversor para baguete",           kgm: 0.453 },
  "SU-091": { nome: "Perfil SU-091",                   kgm: 0.401 },
  "SU-093": { nome: "Travessa folha SU-093",           kgm: 0.282 },
  "SU-094": { nome: "Perfil SU-094",                   kgm: 0.371 },
  "SU-096": { nome: "Perfil SU-096",                   kgm: 0.314 },
  "SU-097": { nome: "Perfil SU-097",                   kgm: 0.401 },
  "SU-098": { nome: "Perfil SU-098",                   kgm: 0.401 },
  "SU-099": { nome: "Baguete SU-099",                  kgm: 0.230 },
  "SU-100": { nome: "Perfil SU-100",                   kgm: 0.157 },
  "SU-101": { nome: "Perfil SU-101",                   kgm: 0.360 },
  "SU-102": { nome: "Baguete vidro horizontal/vertical", kgm: 0.111 },
  "SU-103": { nome: "Baguete SU-103",                  kgm: 0.140 },
  "SU-108": { nome: "Baguete SU-108",                  kgm: 0.146 },
  "SU-110": { nome: "Perfil SU-110",                   kgm: 0.534 },
  "SU-120": { nome: "Perfil SU-120",                   kgm: 0.482 },
  "SU-121": { nome: "Marco lateral correr 4F",         kgm: 1.586 },
  "SU-122": { nome: "Perfil SU-122",                   kgm: 1.512 },
  "SU-123": { nome: "Perfil SU-123",                   kgm: 0.919 },
  "SU-186": { nome: "Perfil SU-186",                   kgm: 0.507 },
  "SU-187": { nome: "Travessa folha veneziana 6F",     kgm: 0.512 },
  "SU-188": { nome: "Perfil SU-188",                   kgm: 0.586 },
  "SU-200": { nome: "Pingadeira / folha",              kgm: 0.444 },
  "SU-203": { nome: "Baguete SU-203",                  kgm: 0.133 },
  "SU-225": { nome: "Perfil SU-225",                   kgm: 0.989 },
  "SU-226": { nome: "Montante mão de amigo SU-226",    kgm: 1.014 },
  "SU-227": { nome: "Perfil SU-227",                   kgm: 0.550 },
  "SU-228": { nome: "Marco inferior correr 3F",        kgm: 0.688 },
  "SU-230": { nome: "Perfil SU-230",                   kgm: 0.954 },
  "SU-238": { nome: "Perfil SU-238",                   kgm: 0.714 },
  "SU-239": { nome: "Travessa da folha SU-239",        kgm: 0.783 },
  "SU-241": { nome: "Complemento folha",               kgm: 0.734 },
  "SU-242": { nome: "Perfil SU-242",                   kgm: 0.743 },
  "SU-243": { nome: "Montante lateral da folha",       kgm: 0.712 },
  "SU-245": { nome: "Montante mão de amigo SU-245",    kgm: 1.006 },
  "SU-250": { nome: "Montante mão de amigo SU-250",    kgm: 0.736 },
  "SU-251": { nome: "Marco superior correr",           kgm: 1.002 },
  "SU-260": { nome: "Perfil SU-260",                   kgm: 0.631 },
  "SU-271": { nome: "Perfil SU-271",                   kgm: 0.348 },
  "SU-272": { nome: "Perfil SU-272",                   kgm: 0.468 },
  "SU-276": { nome: "Baguete SU-276",                  kgm: 0.168 },
  "SU-279": { nome: "Travessa folha SU-279",           kgm: 0.565 },
  "SU-280": { nome: "Montante mão de amigo SU-280",    kgm: 1.006 },
  "SU-289": { nome: "Perfil SU-289",                   kgm: 1.217 },
  "SU-290": { nome: "Montante mão de amigo SU-290",    kgm: 1.247 },
  "SU-291": { nome: "Reforço central 4F",              kgm: 0.382 },
  "SU-292": { nome: "Baguete SU-292",                  kgm: 0.206 },
  "MP-347": { nome: "Remate / face interna",           kgm: 0.202 },
  "ME-013": { nome: "Remate piso",                     kgm: 0.267 },
  "ME-092": { nome: "Perfil ME-092",                   kgm: 0.160 },
  "MN-014": { nome: "Remate externo MN-014",           kgm: 0.214 },
  "NYL-332": { nome: "Guarnição nylon (baguete vidro)", kgm: 0.050 },
  "VZ-006": { nome: "Palheta veneziana VZ-006",        kgm: 0.326 },
  "VZ-051": { nome: "Palheta veneziana VZ-051",        kgm: 0.268 },
  "US-285": { nome: "Veneziana ventilada US-285",      kgm: 0.326 },
  "US-294": { nome: "Perfil US-294",                   kgm: 0.268 },
  "CM-004": { nome: "Componente CM-004",               kgm: 0.304 },
  // ── Linha Gold (LG-) — pesos reais Catálogo Alcoa Gold ────────────────────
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

const DEFAULT_MODELS: Record<string, ModelRow[]> = {
  "Janela Correr 2 Folhas (JCR200)": [
    { nome: "Trilho inferior",          codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "SU-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",         codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Montante intermediário",   codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Montante folha",           codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",           codigo: "SU-053", base: "L", offset: 135, divisor: 2, qtd: 4 },
    { nome: "Baguete horizontal",       codigo: "SU-102", base: "L", offset: 136, divisor: 2, qtd: 4 },
    { nome: "Baguete vertical",         codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 4 },
  ],
  "Janela Correr 3 Folhas (JCR300)": [
    { nome: "Trilho inferior",          codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "SU-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",         codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Montante veneziana",       codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Montante folha",           codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Reforço",                  codigo: "SU-042", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",           codigo: "SU-053", base: "L", offset: 135, divisor: 2, qtd: 6 },
    { nome: "Baguete horizontal",       codigo: "SU-102", base: "L", offset: 136, divisor: 2, qtd: 6 },
    { nome: "Baguete vertical",         codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 6 },
  ],
  "Janela Correr 4 Folhas Mão Amiga (JCR400)": [
    { nome: "Trilho inferior",          codigo: "SU-001", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "SU-002", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral (coluna)",codigo: "SU-007", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante central",         codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Montante intermediário 1", codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Montante intermediário 2", codigo: "SU-041", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Reforço central",          codigo: "SU-291", base: "A", offset: 50,  divisor: 1, qtd: 3 },
    { nome: "Travessa folha",           codigo: "SU-053", base: "L", offset: 220, divisor: 4, qtd: 8 },
    { nome: "Baguete horizontal",       codigo: "SU-102", base: "L", offset: 136, divisor: 4, qtd: 8 },
    { nome: "Baguete vertical",         codigo: "SU-102", base: "A", offset: 132, divisor: 1, qtd: 8 },
  ],
  "Janela Correr 6 Folhas Triplo (JCR600)": [
    { nome: "Trilho inferior triplo",   codigo: "SU-010", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior triplo",   codigo: "SU-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Marco lateral",            codigo: "SU-012", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante vidro interno",   codigo: "SU-039", base: "A", offset: 50,  divisor: 1, qtd: 4 },
    { nome: "Travessa vidro interno",   codigo: "SU-053", base: "L", offset: 300, divisor: 6, qtd: 4 },
    { nome: "Montante veneziana",       codigo: "SU-068", base: "A", offset: 50,  divisor: 1, qtd: 8 },
    { nome: "Travessa veneziana",       codigo: "SU-187", base: "L", offset: 300, divisor: 6, qtd: 8 },
    { nome: "Mão amiga vidro",          codigo: "SU-040", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga veneziana",      codigo: "SU-069", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Baguete vidro (nylon)",    codigo: "NYL-332",base: "L", offset: 300, divisor: 6, qtd: 4 },
    { nome: "Palheta veneziana",        codigo: "VZ-006", base: "L", offset: 300, divisor: 6, qtd: 24 },
  ],
  "Maxim-Ar": [
    { nome: "Marco superior",           codigo: "SU-028", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Marco inferior",           codigo: "SU-029", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Marco lateral",            codigo: "SU-030", base: "A", offset: 0,  divisor: 1, qtd: 2 },
    { nome: "Folha travessa sup.",      codigo: "SU-053", base: "L", offset: 70, divisor: 1, qtd: 1 },
    { nome: "Folha travessa inf.",      codigo: "SU-053", base: "L", offset: 70, divisor: 1, qtd: 1 },
    { nome: "Folha montante",           codigo: "SU-039", base: "A", offset: 70, divisor: 1, qtd: 2 },
  ],
  "Fixo": [
    { nome: "Perfil superior",          codigo: "SU-028", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Perfil inferior",          codigo: "SU-029", base: "L", offset: 0,  divisor: 1, qtd: 1 },
    { nome: "Perfil lateral",           codigo: "SU-030", base: "A", offset: 0,  divisor: 1, qtd: 2 },
  ],
  // ── Linha Gold — Modelos com perfis LG- (Catálogo Alcoa Gold) ───────────
  "Gold — Janela Correr 2 Folhas (JC2F)": [
    { nome: "Trilho inferior",          codigo: "LG-044", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "LG-044", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",   codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interna",        codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Mão amiga externa",        codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",           codigo: "LG-045", base: "L", offset: 135, divisor: 2, qtd: 4 },
    { nome: "Baguete horiz. vidro",     codigo: "BG-057", base: "L", offset: 136, divisor: 2, qtd: 4 },
    { nome: "Baguete vert. vidro",      codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 4 },
  ],
  "Gold — Janela Correr 3 Folhas (JC3F)": [
    { nome: "Trilho inferior",          codigo: "LG-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "LG-011", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",   codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interna",        codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externa",        codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Reforço folha",            codigo: "LG-063", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",           codigo: "LG-045", base: "L", offset: 135, divisor: 2, qtd: 6 },
    { nome: "Baguete horiz. vidro",     codigo: "BG-057", base: "L", offset: 136, divisor: 2, qtd: 6 },
    { nome: "Baguete vert. vidro",      codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 6 },
  ],
  "Gold — Janela Correr 4 Folhas Mão Amiga (JC4F)": [
    { nome: "Trilho inferior",          codigo: "LG-062", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "LG-062", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",   codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externo",        codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interno",        codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga central (4F)",   codigo: "LG-051", base: "A", offset: 50,  divisor: 1, qtd: 1 },
    { nome: "Travessa folha",           codigo: "LG-045", base: "L", offset: 220, divisor: 4, qtd: 8 },
    { nome: "Baguete horiz. vidro",     codigo: "BG-057", base: "L", offset: 136, divisor: 4, qtd: 8 },
    { nome: "Baguete vert. vidro",      codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 8 },
  ],
  "Gold — Janela Correr 6 Folhas Triplo (JC6F)": [
    { nome: "Trilho inferior",          codigo: "LG-064", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Trilho superior",          codigo: "LG-066", base: "L", offset: 25,  divisor: 1, qtd: 1 },
    { nome: "Montante lateral",         codigo: "LG-003", base: "A", offset: 0.3, divisor: 1, qtd: 2 },
    { nome: "Montante folha externo",   codigo: "LG-050", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga externo",        codigo: "LG-048", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Mão amiga interno",        codigo: "LG-049", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Coluna central 6F (A)",    codigo: "LG-053", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Coluna central 6F (B)",    codigo: "LG-054", base: "A", offset: 50,  divisor: 1, qtd: 2 },
    { nome: "Travessa folha",           codigo: "LG-045", base: "L", offset: 300, divisor: 6, qtd: 12 },
    { nome: "Baguete horiz. vidro",     codigo: "BG-057", base: "L", offset: 300, divisor: 6, qtd: 12 },
    { nome: "Baguete vert. vidro",      codigo: "BG-057", base: "A", offset: 132, divisor: 1, qtd: 12 },
  ],
  "Gold — Maxim-Ar": [
    { nome: "Marco superior",           codigo: "LG-009", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco inferior",           codigo: "LG-008", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco lateral",            codigo: "LG-003", base: "A", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Folha travessa sup.",      codigo: "LG-023", base: "L", offset: 70,  divisor: 1, qtd: 1 },
    { nome: "Folha travessa inf.",      codigo: "LG-023", base: "L", offset: 70,  divisor: 1, qtd: 1 },
    { nome: "Folha montante",           codigo: "LG-028", base: "A", offset: 70,  divisor: 1, qtd: 2 },
  ],
  "Gold — Fixo": [
    { nome: "Marco superior",           codigo: "LG-056", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco inferior",           codigo: "LG-056", base: "L", offset: 0,   divisor: 1, qtd: 1 },
    { nome: "Marco lateral",            codigo: "LG-003", base: "A", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Baguete horiz. vidro",     codigo: "BG-057", base: "L", offset: 0,   divisor: 1, qtd: 2 },
    { nome: "Baguete vert. vidro",      codigo: "BG-057", base: "A", offset: 0,   divisor: 1, qtd: 2 },
  ],
};

const DEFAULT_CONFIG: AppConfig = {
  barraMm: 6000, perdaVidroDefault: false, roldanasPorFolha: 4,
};

// ─── ADMIN DATA ────────────────────────────────────────────────────────────────

const ADMIN_KEY = "ec360_admin_v1";
const HIST_KEY  = "ec360_hist_v1";

function loadAdminData(): AdminData {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<AdminData>;
      return {
        profiles: { ...DEFAULT_PROFILES, ...(saved.profiles || {}) },
        models: { ...DEFAULT_MODELS, ...(saved.models || {}) },
        config: { ...DEFAULT_CONFIG, ...(saved.config || {}) },
      };
    }
  } catch { /* ignore */ }
  return { profiles: { ...DEFAULT_PROFILES }, models: { ...DEFAULT_MODELS }, config: { ...DEFAULT_CONFIG } };
}
function saveAdminData(data: AdminData) { localStorage.setItem(ADMIN_KEY, JSON.stringify(data)); }

// ─── API HELPERS ──────────────────────────────────────────────────────────────

const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const r = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!r.ok) throw new Error(`API ${path} → ${r.status}`);
  return r.json() as Promise<T>;
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const fmt  = (n: number) => Math.round(n).toLocaleString("pt-BR");
const fmt1 = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt2 = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt3 = (n: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: 3, maximumFractionDigits: 3 });

function computeMedida(row: ModelRow, L: number, A: number): number {
  return Math.max(0, (row.base === "L" ? L : A) - row.offset) / row.divisor;
}
function folhasDoModelo(nome: string): number {
  if (nome.includes("6 Folhas")) return 6;
  if (nome.includes("4 Folhas")) return 4;
  if (nome.includes("3 Folhas")) return 3;
  if (nome.includes("2 Folhas")) return 2;
  if (nome === "Maxim-Ar")       return 1;
  return 0;
}

// Extract dimension patterns from file text
function extractDimensions(text: string): Array<{ L: number; A: number; raw: string }> {
  const results: Array<{ L: number; A: number; raw: string }> = [];
  const patterns = [
    /(\d{3,4})\s*[xX×]\s*(\d{3,4})/g,
    /[Ll](?:argura)?[:\s=]+(\d{3,4})[^\d]*[Aa](?:ltura)?[:\s=]+(\d{3,4})/g,
    /(\d{3,4})\s*mm\s*[xX×]\s*(\d{3,4})\s*mm/g,
  ];
  for (const pat of patterns) {
    let m: RegExpExecArray | null;
    while ((m = pat.exec(text)) !== null) {
      const L = parseInt(m[1]), A = parseInt(m[2]);
      if (L >= 300 && L <= 6000 && A >= 300 && A <= 3000) {
        if (!results.some(r => r.L === L && r.A === A)) {
          results.push({ L, A, raw: m[0] });
        }
      }
    }
  }
  return results.slice(0, 10);
}

// ─── STEPPER (fixed — allows clearing & retyping) ─────────────────────────────

function Stepper({ value, onChange, min = 1, max = 99999, step = 10 }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText(String(value)); }, [value]);

  const commit = (raw: string) => {
    const n = parseInt(raw.replace(/\D/g, ""), 10);
    const clamped = isNaN(n) ? min : Math.min(max, Math.max(min, n));
    onChange(clamped);
    setText(String(clamped));
  };

  return (
    <div className="stepper">
      <button className="stepper-btn" onClick={() => { const v = Math.max(min, value - step); onChange(v); setText(String(v)); }}>
        <ChevronDown size={13} />
      </button>
      <input
        className="stepper-inp"
        type="text"
        inputMode="numeric"
        value={text}
        onClick={e => (e.target as HTMLInputElement).select()}
        onChange={e => setText(e.target.value)}
        onBlur={e => commit(e.target.value)}
        onKeyDown={e => e.key === "Enter" && commit((e.target as HTMLInputElement).value)}
      />
      <button className="stepper-btn" onClick={() => { const v = Math.min(max, value + step); onChange(v); setText(String(v)); }}>
        <ChevronUp size={13} />
      </button>
    </div>
  );
}

// ─── SVG PREVIEW ──────────────────────────────────────────────────────────────

function SvgPreview({ modelNome, L, A, accent }: { modelNome: string; L: number; A: number; accent: string }) {
  const W = 300, H = 200, pad = 28;
  const scale = Math.min((W - pad * 2) / Math.max(1, L), (H - pad * 2 - 20) / Math.max(1, A));
  const rw = L * scale, rh = A * scale;
  const x = (W - rw) / 2, y = 20 + (H - 20 - rh) / 2;
  const folhas = folhasDoModelo(modelNome);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" className="preview-svg">
      <rect x={x-4} y={y-4} width={rw+8} height={rh+8} rx={5} fill="#0b0e12" stroke="#22282f" strokeWidth={1.5} />
      <rect x={x} y={y} width={rw} height={rh} rx={2} fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth={2.5} />
      {folhas > 0 && Array.from({ length: folhas }, (_, i) => {
        const fw = (rw - (folhas - 1)) / folhas;
        const fx = x + i * (fw + 1);
        const hx = i % 2 === 0 ? fx + fw - 9 : fx + 7;
        return (
          <g key={i}>
            <rect x={fx+2} y={y+2} width={fw-4} height={rh-4} rx={1} fill="none" stroke={accent} strokeOpacity={0.3} strokeWidth={1.2} />
            <rect x={hx-2} y={y+rh/2-12} width={4} height={24} rx={2} fill={accent} fillOpacity={0.55} />
          </g>
        );
      })}
      {modelNome === "Maxim-Ar" && (
        <line x1={x+rw*0.08} y1={y+rh*0.88} x2={x+rw*0.92} y2={y+rh*0.12} stroke={accent} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="4 3" />
      )}
      {modelNome === "Fixo" && (
        <>
          <line x1={x+8} y1={y+8} x2={x+rw-8} y2={y+rh-8} stroke={accent} strokeOpacity={0.2} strokeWidth={1.5} />
          <line x1={x+rw-8} y1={y+8} x2={x+8} y2={y+rh-8} stroke={accent} strokeOpacity={0.2} strokeWidth={1.5} />
        </>
      )}
      <text x={x+rw/2} y={y+rh+15} textAnchor="middle" fill="#6b7887" fontSize={9}>{fmt(L)} mm</text>
      <text x={x-11} y={y+rh/2} textAnchor="middle" fill="#6b7887" fontSize={9} transform={`rotate(-90 ${x-11} ${y+rh/2})`}>{fmt(A)} mm</text>
    </svg>
  );
}

// ─── CLIENTE MODAL ─────────────────────────────────────────────────────────────

function ClienteModal({ onClose, onLoad }: {
  onClose: () => void;
  onLoad: (item: ProjetoItemDB) => void;
}) {
  const [clientes, setClientes] = useState<ClienteDB[]>([]);
  const [projetos, setProjetos] = useState<ProjetoDB[]>([]);
  const [projetoItens, setProjetoItens] = useState<Record<number, ProjetoItemDB[]>>({});
  const [selCliente, setSelCliente] = useState<ClienteDB | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"list" | "new" | "edit">("list");
  const [form, setForm] = useState({ nome: "", telefone: "", email: "", endereco: "", obs: "" });
  const [msg, setMsg] = useState("");

  const loadData = () => {
    setLoading(true);
    apiFetch<ClienteDB[]>("/clientes").then(setClientes).catch(() => setMsg("Erro ao carregar clientes.")).finally(() => setLoading(false));
    apiFetch<ProjetoDB[]>("/projetos").then(setProjetos).catch(() => {});
  };

  useEffect(() => { loadData(); }, []);

  // Quando um cliente é selecionado, busca os itens completos de cada projeto dele
  useEffect(() => {
    if (!selCliente) { setProjetoItens({}); return; }
    const myProjs = projetos.filter(p => p.clienteId === selCliente.id);
    myProjs.forEach(async (p) => {
      try {
        const full = await apiFetch<ProjetoDB & { itens: ProjetoItemDB[] }>(`/projetos/${p.id}`);
        setProjetoItens(prev => ({ ...prev, [p.id]: full.itens || [] }));
      } catch {}
    });
  }, [selCliente, projetos]);

  const filtered = clientes.filter(c =>
    !search || c.nome.toLowerCase().includes(search.toLowerCase()) || (c.telefone || "").includes(search)
  );

  async function saveCliente() {
    if (!form.nome.trim()) { setMsg("Nome é obrigatório."); return; }
    setLoading(true);
    try {
      if (view === "new") {
        const novo = await apiFetch<ClienteDB>("/clientes", { method: "POST", body: JSON.stringify(form) });
        setClientes(p => [...p, novo]);
      } else if (view === "edit" && selCliente) {
        const atualizado = await apiFetch<ClienteDB>(`/clientes/${selCliente.id}`, { method: "PUT", body: JSON.stringify(form) });
        setClientes(p => p.map(c => c.id === atualizado.id ? atualizado : c));
      }
      setView("list"); setMsg("Salvo com sucesso!");
    } catch { setMsg("Erro ao salvar."); }
    finally { setLoading(false); }
  }

  async function deleteCliente(id: number) {
    if (!confirm("Remover este cliente e todos os seus projetos?")) return;
    await apiFetch(`/clientes/${id}`, { method: "DELETE" });
    setClientes(p => p.filter(c => c.id !== id));
    if (selCliente?.id === id) { setSelCliente(null); }
  }

  const clienteProjetos = selCliente ? projetos.filter(p => p.clienteId === selCliente.id) : [];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 780 }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Users size={17} color="#1a7fd4" />
            <span style={{ fontWeight: 700, fontSize: 15 }}>Clientes e Projetos</span>
          </div>
          <button className="admin-btn" onClick={onClose}><X size={13} /></button>
        </div>

        <div className="modal-body" style={{ maxHeight: "75vh", display: "grid", gridTemplateColumns: selCliente ? "1fr 1fr" : "1fr", gap: 16 }}>

          {/* Left: client list */}
          <div>
            {view === "list" && (
              <>
                <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, background: "#0b0e12", border: "1px solid #232b36", borderRadius: 8, padding: "6px 10px" }}>
                    <Search size={13} color="#6a7a8a" />
                    <input style={{ border: "none", background: "transparent", color: "#e7ecf2", fontSize: 12, outline: "none", flex: 1 }}
                      placeholder="Buscar cliente..." value={search} onChange={e => setSearch(e.target.value)} />
                  </div>
                  <button className="admin-btn primary" onClick={() => { setForm({ nome: "", telefone: "", email: "", endereco: "", obs: "" }); setView("new"); }}>
                    <Plus size={13} /> Novo
                  </button>
                </div>
                {msg && <p style={{ color: "#5fd47a", fontSize: 11, marginBottom: 8 }}>{msg}</p>}
                {loading && <p style={{ color: "#6a7a8a", fontSize: 12 }}>Carregando...</p>}
                <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 380, overflowY: "auto" }}>
                  {filtered.map(c => (
                    <div key={c.id}
                      className={`hist-item ${selCliente?.id === c.id ? "selected" : ""}`}
                      style={{ cursor: "pointer", background: selCliente?.id === c.id ? "#1a3050" : "#0b0e12" }}
                      onClick={() => setSelCliente(p => p?.id === c.id ? null : c)}
                    >
                      <div className="hist-dot" style={{ background: "#1a7fd4" }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 12 }}>{c.nome}</div>
                        <div className="hist-meta">{c.telefone || ""} {c.email ? `· ${c.email}` : ""}</div>
                      </div>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="admin-btn icon-btn" onClick={e => { e.stopPropagation(); setForm({ nome: c.nome, telefone: c.telefone || "", email: c.email || "", endereco: c.endereco || "", obs: c.obs || "" }); setSelCliente(c); setView("edit"); }}>
                          <Edit2 size={11} />
                        </button>
                        <button className="admin-btn icon-btn danger" onClick={e => { e.stopPropagation(); deleteCliente(c.id); }}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && !loading && <p style={{ color: "#6a7a8a", fontSize: 12, textAlign: "center", padding: 20 }}>Nenhum cliente encontrado.</p>}
                </div>
              </>
            )}

            {(view === "new" || view === "edit") && (
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>{view === "new" ? "Novo Cliente" : "Editar Cliente"}</h3>
                {[
                  ["Nome *", "nome", "text"],
                  ["Telefone", "telefone", "tel"],
                  ["E-mail", "email", "email"],
                  ["Endereço / Cidade", "endereco", "text"],
                  ["Observações", "obs", "text"],
                ].map(([label, key, type]) => (
                  <div key={key} style={{ marginBottom: 8 }}>
                    <label className="admin-label">{label}</label>
                    <input className="admin-inp" style={{ width: "100%" }} type={type}
                      value={(form as Record<string, string>)[key]}
                      onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    />
                  </div>
                ))}
                {msg && <p style={{ color: "#ff8888", fontSize: 11, marginBottom: 8 }}>{msg}</p>}
                <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                  <button className="admin-btn primary" onClick={saveCliente}><Save size={12} /> Salvar</button>
                  <button className="admin-btn" onClick={() => { setView("list"); setMsg(""); }}>Cancelar</button>
                </div>
              </div>
            )}
          </div>

          {/* Right: client's projects */}
          {selCliente && view === "list" && (
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                Projetos — {selCliente.nome}
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 420, overflowY: "auto" }}>
                {clienteProjetos.length === 0 && (
                  <p style={{ color: "#6a7a8a", fontSize: 12, textAlign: "center", padding: "20px 0" }}>
                    Nenhum projeto salvo para este cliente.
                  </p>
                )}
                {clienteProjetos.map(p => {
                  const itens = projetoItens[p.id];
                  const carregando = itens === undefined;
                  return (
                    <div key={p.id} style={{ background: "#0b0e12", border: "1px solid #232b36", borderRadius: 10, overflow: "hidden" }}>
                      {/* Cabeçalho do projeto */}
                      <div style={{ padding: "10px 12px", borderBottom: itens && itens.length > 0 ? "1px solid #1a2230" : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 3 }}>{p.titulo}</div>
                            <div style={{ fontSize: 11, color: "#6a7a8a" }}>
                              {new Date(p.criadoEm).toLocaleDateString("pt-BR")} · <span style={{ color: p.status === "concluido" ? "#5fd47a" : "#1a7fd4" }}>{p.status}</span>
                            </div>
                          </div>
                          {carregando && <span style={{ fontSize: 10, color: "#6a7a8a" }}>carregando…</span>}
                          {!carregando && itens.length === 0 && <span style={{ fontSize: 10, color: "#6a7a8a" }}>sem itens</span>}
                        </div>
                      </div>

                      {/* Itens do projeto — cada um abrível na calculadora */}
                      {itens && itens.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column" }}>
                          {itens.map((it, i) => (
                            <div key={it.id ?? i} style={{
                              display: "flex", alignItems: "center", justifyContent: "space-between",
                              padding: "8px 12px", gap: 8,
                              borderBottom: i < itens.length - 1 ? "1px solid #141a22" : "none",
                              background: i % 2 === 0 ? "transparent" : "#060810",
                            }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: "#c8d4e0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                  {it.tipo}
                                </div>
                                <div style={{ fontSize: 11, color: "#6a7a8a", marginTop: 2 }}>
                                  <span style={{ color: "#1a7fd4", fontFamily: "monospace", fontSize: 10 }}>{it.linha}</span>
                                  {" · "}L {fmt(it.largura)} × A {fmt(it.altura)} mm
                                  {" · "}Qtd: <strong style={{ color: "#9aa6b2" }}>{it.qtd}</strong>
                                </div>
                                {it.obs && <div style={{ fontSize: 10, color: "#556070", marginTop: 2 }}>{it.obs}</div>}
                              </div>
                              <button
                                className="btn"
                                style={{ padding: "5px 10px", fontSize: 11, whiteSpace: "nowrap", flexShrink: 0 }}
                                onClick={() => onLoad(it)}
                              >
                                <FolderOpen size={11} /> Abrir
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SALVAR PROJETO MODAL ─────────────────────────────────────────────────────

function SalvarProjetoModal({ linha, tipo, largura, altura, qtd, rows, barraMm, onClose, onSaved }: {
  linha: string; tipo: string; largura: number; altura: number; qtd: number;
  rows: CalcRow[]; barraMm: number;
  onClose: () => void; onSaved: (projetoId: number) => void;
}) {
  const [clientes, setClientes] = useState<ClienteDB[]>([]);
  const [clienteId, setClienteId] = useState<number | "">("");
  const [titulo, setTitulo] = useState(`${tipo} — ${fmt(largura)}×${fmt(altura)} mm`);
  const [obs, setObs] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    apiFetch<ClienteDB[]>("/clientes").then(setClientes).catch(() => {});
  }, []);

  async function salvar() {
    if (!titulo.trim()) { setMsg("Informe um título."); return; }
    setSaving(true);
    try {
      const projeto = await apiFetch<ProjetoDB>("/projetos", {
        method: "POST",
        body: JSON.stringify({ clienteId: clienteId || undefined, titulo: titulo.trim(), observacoes: obs }),
      });

      const itens = [{ linha, tipo, largura, altura, qtd, obs: "" }];

      // Compute sobras (leftovers ≥ 200 mm)
      const sobrasGeradas = rows
        .filter(r => r.barras > 0 && (r.sobra / r.barras) >= 200)
        .map(r => ({
          codigoPerfil: r.codigo,
          nomePerfil: r.nome,
          comprimentoMm: Math.round(r.sobra / r.barras),
          origemDescricao: `${titulo} — ${tipo} ${fmt(largura)}×${fmt(altura)}`,
        }));

      await apiFetch(`/projetos/${projeto.id}/salvar-corte`, {
        method: "POST",
        body: JSON.stringify({ itens, sobrasGeradas }),
      });

      onSaved(projeto.id);
    } catch { setMsg("Erro ao salvar. Verifique a conexão."); }
    finally { setSaving(false); }
  }

  const sobrasPreview = rows.filter(r => r.barras > 0 && (r.sobra / r.barras) >= 200);

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Save size={16} color="#1a7fd4" />
            <span style={{ fontWeight: 700, fontSize: 15 }}>Salvar Projeto</span>
          </div>
          <button className="admin-btn" onClick={onClose}><X size={13} /></button>
        </div>
        <div className="modal-body" style={{ maxHeight: "70vh" }}>
          <div style={{ marginBottom: 10 }}>
            <label className="admin-label">Título do projeto</label>
            <input className="admin-inp" style={{ width: "100%" }} value={titulo} onChange={e => setTitulo(e.target.value)} />
          </div>
          <div style={{ marginBottom: 10 }}>
            <label className="admin-label">Cliente (opcional)</label>
            <select className="admin-inp" style={{ width: "100%" }} value={clienteId} onChange={e => setClienteId(e.target.value ? parseInt(e.target.value) : "")}>
              <option value="">— Sem cliente —</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label className="admin-label">Observações</label>
            <input className="admin-inp" style={{ width: "100%" }} value={obs} onChange={e => setObs(e.target.value)} placeholder="Referência da obra, ambiente, etc." />
          </div>

          <div style={{ background: "#0b0e12", border: "1px solid #232b36", borderRadius: 10, padding: 12, marginBottom: 12, fontSize: 12 }}>
            <p style={{ color: "#8090a0", marginBottom: 6, fontWeight: 600 }}>O QUE SERÁ SALVO</p>
            <p>• {tipo} — {fmt(largura)} × {fmt(altura)} mm · {qtd} unidade(s)</p>
            <p>• {rows.length} linhas de corte</p>
            {sobrasPreview.length > 0 && (
              <p style={{ color: "#5fd47a", marginTop: 4 }}>• {sobrasPreview.length} sobra(s) registrada(s) no estoque (≥ 200 mm)</p>
            )}
          </div>

          {msg && <p style={{ color: "#ff8888", fontSize: 11, marginBottom: 8 }}>{msg}</p>}

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn primary" onClick={salvar} disabled={saving}>
              <Save size={13} /> {saving ? "Salvando..." : "Salvar Projeto"}
            </button>
            <button className="btn" onClick={onClose}>Cancelar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN MODAL ──────────────────────────────────────────────────────────────

function AdminModal({ data, onSave, onClose }: {
  data: AdminData; onSave: (d: AdminData) => void; onClose: () => void;
}) {
  const [tab, setTab]         = useState<AdminTab>("modelos");
  const [draft, setDraft]     = useState<AdminData>(JSON.parse(JSON.stringify(data)));
  const [selModel, setSelModel] = useState(Object.keys(draft.models)[0] || "");
  const [search, setSearch]   = useState("");
  const [newModel, setNewModel] = useState("");
  const [newCode, setNewCode]  = useState("");
  const [newNome, setNewNome]  = useState("");
  const [newKgm, setNewKgm]   = useState("");
  const [saved, setSaved]     = useState(false);

  const modelNames = Object.keys(draft.models);
  const profileList = Object.entries(draft.profiles)
    .filter(([code, p]) =>
      !search || code.toLowerCase().includes(search.toLowerCase()) || p.nome.toLowerCase().includes(search.toLowerCase())
    )
    .sort(([a], [b]) => a.localeCompare(b));

  function updateRow(idx: number, field: keyof ModelRow, val: string | number) {
    setDraft(prev => {
      const d = JSON.parse(JSON.stringify(prev)) as AdminData;
      const rows = d.models[selModel];
      if (!rows) return prev;
      (rows[idx] as Record<string, unknown>)[field] = val;
      return d;
    });
  }
  function addRow() {
    setDraft(prev => {
      const d = JSON.parse(JSON.stringify(prev)) as AdminData;
      d.models[selModel] = [...(d.models[selModel] || []), { nome: "Novo perfil", codigo: "SU-001", base: "L", offset: 0, divisor: 1, qtd: 1 }];
      return d;
    });
  }
  function removeRow(idx: number) {
    setDraft(prev => {
      const d = JSON.parse(JSON.stringify(prev)) as AdminData;
      d.models[selModel].splice(idx, 1);
      return d;
    });
  }
  function addModel() {
    if (!newModel.trim()) return;
    setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)) as AdminData; d.models[newModel.trim()] = []; return d; });
    setSelModel(newModel.trim()); setNewModel("");
  }
  function removeModel() {
    if (!selCliente || Object.keys(draft.models).length <= 1) return;
    if (!confirm(`Remover modelo "${selModel}"?`)) return;
    setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)) as AdminData; delete d.models[selModel]; return d; });
    setSelModel(Object.keys(draft.models).filter(k => k !== selModel)[0] || "");
  }
  function addProfile() {
    if (!newCode.trim()) return;
    setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)) as AdminData; d.profiles[newCode.trim()] = { nome: newNome || newCode.trim(), kgm: parseFloat(newKgm) || 0.5 }; return d; });
    setNewCode(""); setNewNome(""); setNewKgm("");
  }
  function removeProfile(code: string) {
    setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)) as AdminData; delete d.profiles[code]; return d; });
  }
  function handleSave() { onSave(draft); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  function handleReset() {
    if (!confirm("Restaurar todos os dados padrão? Isso apagará suas edições.")) return;
    const fresh: AdminData = { profiles: { ...DEFAULT_PROFILES }, models: { ...DEFAULT_MODELS }, config: { ...DEFAULT_CONFIG } };
    setDraft(fresh); onSave(fresh);
  }

  const selCliente = true; // reuse variable to suppress lint

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Settings size={18} color="#D4AF37" />
            <span style={{ fontWeight: 700, fontSize: 15 }}>Painel de Administração</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="admin-btn danger" onClick={handleReset}><RefreshCw size={13} /> Restaurar Padrão</button>
            <button className="admin-btn primary" onClick={handleSave}><Save size={13} /> {saved ? "Salvo!" : "Salvar"}</button>
            <button className="admin-btn" onClick={onClose}><X size={13} /></button>
          </div>
        </div>
        <div className="modal-tabs">
          {(["modelos", "perfis", "config"] as AdminTab[]).map(t => (
            <button key={t} className={`modal-tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t === "modelos" ? "Modelos e Cortes" : t === "perfis" ? "Perfis e Pesos" : "Configurações"}
            </button>
          ))}
        </div>
        <div className="modal-body">
          {tab === "modelos" && (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <label className="admin-label">Modelo ativo</label>
                  <select className="admin-inp" value={selModel} onChange={e => setSelModel(e.target.value)}>
                    {modelNames.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <button className="admin-btn danger" onClick={removeModel} title="Remover modelo"><Trash2 size={13} /></button>
              </div>
              <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
                <input className="admin-inp" placeholder="Nome do novo modelo..." value={newModel} onChange={e => setNewModel(e.target.value)} onKeyDown={e => e.key === "Enter" && addModel()} style={{ flex: 1 }} />
                <button className="admin-btn primary" onClick={addModel}><Plus size={13} /> Adicionar</button>
              </div>
              <p className="admin-hint"><strong>Fórmula:</strong> medida = (Base − Desconto) ÷ Divisor &nbsp;|&nbsp; Base L = Largura &nbsp;|&nbsp; Base A = Altura</p>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Nome do Perfil</th><th>Código</th><th>Base</th><th>Desconto (mm)</th><th>Divisor</th><th>Qtd</th><th></th></tr></thead>
                  <tbody>
                    {(draft.models[selModel] || []).map((row, i) => (
                      <tr key={i}>
                        <td><input className="admin-cell-inp" value={row.nome} onChange={e => updateRow(i, "nome", e.target.value)} /></td>
                        <td><input className="admin-cell-inp code" value={row.codigo} onChange={e => updateRow(i, "codigo", e.target.value)} /></td>
                        <td><select className="admin-cell-sel" value={row.base} onChange={e => updateRow(i, "base", e.target.value)}><option value="L">L</option><option value="A">A</option></select></td>
                        <td><input className="admin-cell-inp num" type="number" value={row.offset} onChange={e => updateRow(i, "offset", parseFloat(e.target.value) || 0)} /></td>
                        <td><input className="admin-cell-inp num" type="number" min={1} value={row.divisor} onChange={e => updateRow(i, "divisor", parseFloat(e.target.value) || 1)} /></td>
                        <td><input className="admin-cell-inp num" type="number" min={1} value={row.qtd} onChange={e => updateRow(i, "qtd", parseInt(e.target.value) || 1)} /></td>
                        <td><button className="admin-btn icon-btn" onClick={() => removeRow(i)}><Trash2 size={12} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="admin-btn" style={{ marginTop: 8 }} onClick={addRow}><Plus size={13} /> Adicionar Linha</button>
            </div>
          )}
          {tab === "perfis" && (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10, alignItems: "center" }}>
                <Search size={14} color="#9aa6b2" />
                <input className="admin-inp" placeholder="Buscar por código ou nome..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1 }} />
              </div>
              <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                <input className="admin-inp" placeholder="Código (ex: SU-999)" value={newCode} onChange={e => setNewCode(e.target.value)} style={{ width: 130 }} />
                <input className="admin-inp" placeholder="Descrição" value={newNome} onChange={e => setNewNome(e.target.value)} style={{ flex: 1, minWidth: 140 }} />
                <input className="admin-inp" placeholder="kg/m" type="number" step="0.001" value={newKgm} onChange={e => setNewKgm(e.target.value)} style={{ width: 80 }} />
                <button className="admin-btn primary" onClick={addProfile}><Plus size={13} /> Adicionar</button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Código</th><th>Nome / Descrição</th><th>Peso (kg/m)</th><th></th></tr></thead>
                  <tbody>
                    {profileList.map(([code, p]) => (
                      <tr key={code}>
                        <td><span className="code-tag">{code}</span></td>
                        <td><input className="admin-cell-inp" value={p.nome} onChange={e => setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)); d.profiles[code].nome = e.target.value; return d; })} /></td>
                        <td><input className="admin-cell-inp num" type="number" step="0.001" value={p.kgm} onChange={e => setDraft(prev => { const d = JSON.parse(JSON.stringify(prev)); d.profiles[code].kgm = parseFloat(e.target.value) || 0; return d; })} /></td>
                        <td><button className="admin-btn icon-btn" onClick={() => removeProfile(code)}><Trash2 size={12} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {tab === "config" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <label className="admin-label">Comprimento padrão da barra (mm)</label>
                <input className="admin-inp" type="number" value={draft.config.barraMm}
                  onChange={e => setDraft(p => { const d = JSON.parse(JSON.stringify(p)); d.config.barraMm = parseInt(e.target.value) || 6000; return d; })} style={{ width: 160 }} />
              </div>
              <div>
                <label className="admin-label">Roldanas por folha</label>
                <input className="admin-inp" type="number" min={1} max={8} value={draft.config.roldanasPorFolha}
                  onChange={e => setDraft(p => { const d = JSON.parse(JSON.stringify(p)); d.config.roldanasPorFolha = parseInt(e.target.value) || 4; return d; })} style={{ width: 100 }} />
              </div>
              <label className="admin-label" style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer" }}>
                <input type="checkbox" checked={draft.config.perdaVidroDefault}
                  onChange={e => setDraft(p => { const d = JSON.parse(JSON.stringify(p)); d.config.perdaVidroDefault = e.target.checked; return d; })} />
                Incluir 10% de perda de vidro por padrão
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [adminData, setAdminData] = useState<AdminData>(() => loadAdminData());
  const [showAdmin, setShowAdmin] = useState(false);
  const [showClientes, setShowClientes] = useState(false);
  const [showSalvar, setShowSalvar] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const logoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [linha,   setLinha]   = useState<Linha>("suprema");

  const TIPOS = Object.keys(adminData.models).filter(k =>
    linha === "gold" ? k.startsWith("Gold — ") : !k.startsWith("Gold — ")
  );
  const displayTipo = (k: string) => k.replace(/^Gold — /, "");

  const [tipo,    setTipo]    = useState(
    Object.keys(adminData.models).find(k => !k.startsWith("Gold — ")) || ""
  );

  useEffect(() => {
    const valid = Object.keys(adminData.models).filter(k =>
      linha === "gold" ? k.startsWith("Gold — ") : !k.startsWith("Gold — ")
    );
    if (!valid.includes(tipo)) setTipo(valid[0] || "");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linha]);

  const [largura, setLargura] = useState(1200);
  const [altura,  setAltura]  = useState(1000);
  const [qtd,     setQtd]     = useState(1);
  const [data,    setData]    = useState(() => new Date().toISOString().split("T")[0]);
  const [cliente, setCliente] = useState("");
  const [obra,    setObra]    = useState("");
  const [chkBarra, setChkBarra] = useState(true);
  const [chkPerda, setChkPerda] = useState(adminData.config.perdaVidroDefault);
  const [tab,     setTab]     = useState<TabResult>("corte");
  const [hist,    setHist]    = useState<HistItem[]>([]);
  const [projetoSalvoId, setProjetoSalvoId] = useState<number | null>(null);

  // Calc state
  const [rows,    setRows]    = useState<CalcRow[]>([]);
  const [kpis,    setKpis]    = useState({ pecas: 0, metros: 0, barras: 0, sobraMedia: 0 });
  const [pesoTotal, setPeso]  = useState(0);
  const [alerta,  setAlerta]  = useState(false);
  const [expData, setExp]     = useState({ roldanas: 0, fechos: 0, escova: 0, borracha: 0, parafusos: 0, vidroM2: 0, vL: 0, vA: 0 });

  // Sobras from DB
  const [sobrasEstoque, setSobrasEstoque] = useState<SobraDB[]>([]);
  const [loadingSobras, setLoadingSobras] = useState(false);

  // PDF import
  const [importMsg, setImportMsg] = useState("");
  const [importDims, setImportDims] = useState<Array<{ L: number; A: number; raw: string }>>([]);

  const accent   = linha === "suprema" ? "#1a7fd4" : "#D4AF37";
  const accentBg = linha === "suprema" ? "#0A4A7A" : "#b8941e";
  const accentTx = linha === "suprema" ? "#ffffff" : "#0d1016";

  useEffect(() => {
    try { setHist(JSON.parse(localStorage.getItem(HIST_KEY) || "[]")); } catch { setHist([]); }
  }, []);

  function loadSobras() {
    setLoadingSobras(true);
    apiFetch<SobraDB[]>("/sobras")
      .then(setSobrasEstoque)
      .catch(() => setSobrasEstoque([]))
      .finally(() => setLoadingSobras(false));
  }

  useEffect(() => { loadSobras(); }, []);

  function handleLogoClick() {
    setLogoClicks(c => {
      const next = c + 1;
      if (logoTimer.current) clearTimeout(logoTimer.current);
      if (next >= 5) { setShowAdmin(true); return 0; }
      logoTimer.current = setTimeout(() => setLogoClicks(0), 3000);
      return next;
    });
  }

  function handleAdminSave(d: AdminData) { saveAdminData(d); setAdminData(d); }

  const calcular = useCallback((targetTab: TabResult = "corte") => {
    const modelRows = adminData.models[tipo] || [];
    const profiles  = adminData.profiles;
    const barraMm   = adminData.config.barraMm;
    let totPecas = 0, totMetros = 0, totBarras = 0, totSobra = 0, totPeso = 0, alertFlag = false;

    const computed = modelRows.map(row => {
      const medida    = computeMedida(row, largura, altura);
      const kgm       = profiles[row.codigo]?.kgm ?? 0.5;
      const totalComp = medida * row.qtd * qtd;
      const barras    = chkBarra ? Math.ceil(totalComp / barraMm) : 0;
      const sobra     = barras ? barras * barraMm - totalComp : 0;
      totPecas  += row.qtd * qtd;
      totMetros += totalComp / 1000;
      totBarras += barras;
      totSobra  += sobra;
      totPeso   += (totalComp / 1000) * kgm;
      if (barras > 0 && sobra / barras < 150) alertFlag = true;
      return { nome: row.nome, codigo: row.codigo, medida, qtd: row.qtd, kgm, totalComp, barras, sobra };
    });

    setRows(computed);
    setKpis({ pecas: totPecas, metros: totMetros, barras: totBarras, sobraMedia: totBarras ? totSobra / totBarras : 0 });
    setPeso(totPeso);
    setAlerta(alertFlag);

    const folhas = folhasDoModelo(tipo);
    const fw = folhas > 0 ? largura / folhas : largura;
    const perim = folhas > 0 ? 2 * (fw + altura) * folhas : 2 * (largura + altura);
    const escova = (perim * qtd * 2) / 1000;
    const vL = Math.max(0, fw - 30), vA = Math.max(0, altura - 60);
    let vidroM2 = (vL * vA / 1e6) * Math.max(1, folhas > 0 ? Math.ceil(folhas / 2) : 1) * qtd;
    if (chkPerda) vidroM2 *= 1.1;
    setExp({ roldanas: folhas > 0 ? folhas * adminData.config.roldanasPorFolha * qtd : 0, fechos: tipo.includes("2 Folhas") ? qtd : 0, escova, borracha: escova, parafusos: 12 * qtd, vidroM2, vL, vA });

    const item: HistItem = { quando: Date.now(), linha, tipo, L: largura, A: altura, qtd, cliente, obra };
    setHist(prev => { const next = [item, ...prev].slice(0, 6); localStorage.setItem(HIST_KEY, JSON.stringify(next)); return next; });
    setProjetoSalvoId(null);
    setTab(targetTab);
  }, [adminData, linha, tipo, largura, altura, qtd, chkBarra, chkPerda, cliente, obra]);

  const didInit = useRef(false);
  useEffect(() => { if (!didInit.current) { didInit.current = true; calcular(); } }, []); // eslint-disable-line

  function restoreHist(it: HistItem) { setLinha(it.linha); setTipo(it.tipo); setLargura(it.L); setAltura(it.A); setQtd(it.qtd); setCliente(it.cliente); setObra(it.obra); }

  function loadProjetoItem(it: ProjetoItemDB) {
    const li = it.linha as Linha;
    const tp = it.tipo;
    const L  = it.largura;
    const A  = it.altura;
    const q  = it.qtd;

    // Atualiza os campos do formulário
    setLinha(li); setTipo(tp); setLargura(L); setAltura(A); setQtd(q);
    setShowClientes(false);

    // Calcula imediatamente com os valores do item (sem esperar re-render)
    const modelRows = adminData.models[tp] || [];
    const profiles  = adminData.profiles;
    const barraMm   = adminData.config.barraMm;
    let totPecas = 0, totMetros = 0, totBarras = 0, totSobra = 0, totPeso = 0, alertFlag = false;

    const computed = modelRows.map(row => {
      const medida     = computeMedida(row, L, A);
      const kgm        = profiles[row.codigo]?.kgm ?? 0.5;
      const totalComp  = medida * row.qtd * q;
      const barras     = Math.ceil(totalComp / barraMm);
      const sobra      = barras * barraMm - totalComp;
      totPecas  += row.qtd * q;
      totMetros += totalComp / 1000;
      totBarras += barras;
      totSobra  += sobra;
      totPeso   += (totalComp / 1000) * kgm;
      if (barras > 0 && sobra / barras < 150) alertFlag = true;
      return { nome: row.nome, codigo: row.codigo, medida, qtd: row.qtd, kgm, totalComp, barras, sobra };
    });

    setRows(computed);
    setKpis({ pecas: totPecas, metros: totMetros, barras: totBarras, sobraMedia: totBarras ? totSobra / totBarras : 0 });
    setPeso(totPeso);
    setAlerta(alertFlag);

    // Acessórios
    const folhas = folhasDoModelo(tp);
    const fw = folhas > 0 ? L / folhas : L;
    const perim = folhas > 0 ? 2 * (fw + A) * folhas : 2 * (L + A);
    const escova = (perim * q * 2) / 1000;
    const vL = Math.max(0, fw - 30), vA = Math.max(0, A - 60);
    let vidroM2 = (vL * vA / 1e6) * Math.max(1, folhas > 0 ? Math.ceil(folhas / 2) : 1) * q;
    if (chkPerda) vidroM2 *= 1.1;
    setExp({
      roldanas: folhas > 0 ? folhas * adminData.config.roldanasPorFolha * q : 0,
      fechos: tp.includes("2 Folhas") ? q : 0,
      escova, borracha: escova, parafusos: 12 * q, vidroM2, vL, vA,
    });

    // Adiciona ao histórico
    const item: HistItem = { quando: Date.now(), linha: li, tipo: tp, L, A, qtd: q, cliente: it.obs ?? "", obra: "" };
    setHist(prev => { const next = [item, ...prev].slice(0, 6); localStorage.setItem(HIST_KEY, JSON.stringify(next)); return next; });
    setProjetoSalvoId(null);
    setTab("corte");
  }

  async function usarSobra(id: number) {
    await apiFetch(`/sobras/${id}/usar`, { method: "PUT" });
    loadSobras();
  }
  async function deleteSobra(id: number) {
    await apiFetch(`/sobras/${id}`, { method: "DELETE" });
    loadSobras();
  }

  function handleFileImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportMsg(`Lendo: ${file.name}...`);
    setImportDims([]);
    const reader = new FileReader();
    reader.onload = ev => {
      const text = ev.target?.result as string || "";
      const dims = extractDimensions(text);
      if (dims.length > 0) {
        setImportDims(dims);
        setImportMsg(`${dims.length} medida(s) encontrada(s) em "${file.name}". Clique para aplicar:`);
      } else {
        setImportMsg(`Nenhuma medida padrão encontrada em "${file.name}". Insira manualmente.`);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function applyImportDim(dim: { L: number; A: number }) {
    setLargura(dim.L); setAltura(dim.A);
    setImportMsg(""); setImportDims([]);
  }

  // Sobras that match current calc profile codes
  const sobrasMatchAny = sobrasEstoque.filter(s =>
    rows.some(r => r.codigo === s.codigoPerfil && s.comprimentoMm >= r.medida)
  );

  // ─── CSS ──────────────────────────────────────────────────────────────────
  const css = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { height: 100%; }
    body { background: #0d1016; color: #e7ecf2; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-font-smoothing: antialiased; }
    .app { min-height: 100vh; padding: 14px 16px; }
    .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; max-width: 1440px; margin-left: auto; margin-right: auto; flex-wrap: wrap; gap: 8px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo-wrap { width: 54px; height: 54px; border-radius: 12px; overflow: hidden; flex-shrink: 0; box-shadow: 0 6px 28px rgba(212,175,55,.45); cursor: pointer; transition: transform .15s; user-select: none; }
    .logo-wrap:active { transform: scale(.93); }
    .logo-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; }
    .brand-title { font-size: 22px; font-weight: 800; letter-spacing: .15px; background: linear-gradient(90deg,#D4AF37,#f5d97a 50%,#D4AF37); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
    .brand-sub { color: #8090a0; font-size: 11.5px; margin-top: 2px; }
    .header-actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .grid { display: grid; grid-template-columns: 360px 1fr; gap: 16px; max-width: 1440px; margin: 0 auto; }
    @media (max-width: 960px) { .grid { grid-template-columns: 1fr; } }
    .card { background: #141820; border: 1px solid #232b36; border-radius: 14px; padding: 16px; box-shadow: 0 8px 28px #00000050, inset 0 1px 0 #ffffff07; }
    .sec { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px dashed #232b36; }
    .sec:last-child { border: none; margin: 0; padding: 0; }
    .sec-title { font-size: 10px; text-transform: uppercase; letter-spacing: .13em; color: #8090a0; margin-bottom: 9px; font-weight: 700; }
    .toggle { display: flex; background: #0b0e12; border: 1px solid #232b36; border-radius: 999px; padding: 3px; gap: 3px; }
    .tog-btn { flex: 1; padding: 7px 12px; border-radius: 999px; border: none; background: transparent; color: #8090a0; font-weight: 600; font-size: 13px; cursor: pointer; transition: .18s; }
    .tog-btn.on { background: ${accentBg}; color: ${accentTx}; box-shadow: 0 4px 14px ${accent}44; }
    .lbl { display: block; font-size: 11px; color: #8090a0; margin-bottom: 5px; }
    .inp { width: 100%; background: #0b0e12; color: #e7ecf2; border: 1px solid #232b36; border-radius: 10px; padding: 8px 11px; font-size: 13px; outline: none; transition: .15s; }
    .inp:focus { border-color: ${accent}; box-shadow: 0 0 0 3px ${accent}22; }
    select.inp { cursor: pointer; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .stepper { display: flex; align-items: center; background: #0b0e12; border: 1px solid #232b36; border-radius: 10px; overflow: hidden; }
    .stepper-btn { width: 34px; height: 36px; border: none; background: transparent; color: #c0ccd8; cursor: pointer; display: grid; place-items: center; flex-shrink: 0; transition: background .1s; }
    .stepper-btn:hover { background: #ffffff0c; }
    .stepper-inp { border: none; text-align: center; background: transparent; color: #e7ecf2; height: 36px; font-size: 14px; flex: 1; width: 60px; min-width: 0; }
    .btn-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .btn { display: flex; align-items: center; justify-content: center; gap: 6px; border: 1px solid #232b36; background: #0b0e12; color: #c0ccd8; padding: 9px 12px; border-radius: 10px; font-weight: 600; font-size: 12px; cursor: pointer; transition: .15s; }
    .btn:hover { border-color: ${accent}; transform: translateY(-1px); }
    .btn:disabled { opacity: .5; cursor: default; }
    .btn.primary { background: ${accentBg}; color: ${accentTx}; border-color: transparent; box-shadow: 0 4px 16px ${accent}44; }
    .btn.ghost { background: transparent; }
    .btn.success { background: #0a3a1a; color: #5fd47a; border-color: #5fd47a55; }
    .checks { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
    .chk { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #8090a0; cursor: pointer; }
    .chk input { accent-color: ${accent}; }
    .preview-grid { display: grid; grid-template-columns: 260px 1fr; gap: 14px; align-items: center; }
    @media (max-width: 700px) { .preview-grid { grid-template-columns: 1fr; } }
    .preview-box { background: #0b0e12; border: 1px solid #232b36; border-radius: 12px; padding: 8px; }
    .preview-svg { width: 100%; height: auto; }
    .chips { display: flex; flex-wrap: wrap; gap: 7px; }
    .chip { background: #0b0e12; border: 1px solid #232b36; padding: 5px 11px; border-radius: 999px; font-size: 12px; color: #8090a0; }
    .chip strong { color: #e7ecf2; }
    .note-sm { font-size: 11px; color: #6a7a8a; margin-top: 8px; }
    .tabs { display: flex; gap: 4px; background: #0b0e12; border: 1px solid #232b36; padding: 4px; border-radius: 12px; width: fit-content; margin-bottom: 14px; flex-wrap: wrap; }
    .tab-btn { border: none; background: transparent; color: #8090a0; padding: 7px 14px; border-radius: 8px; font-weight: 600; font-size: 12px; cursor: pointer; transition: .15s; white-space: nowrap; }
    .tab-btn.on { background: ${accentBg}; color: ${accentTx}; }
    .tbl-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { padding: 8px 9px; border-bottom: 1px solid #1e2630; text-align: left; white-space: nowrap; }
    th { color: #8090a0; font-weight: 700; text-transform: uppercase; font-size: 10px; letter-spacing: .06em; }
    tbody tr:hover { background: #ffffff04; }
    tfoot td { font-weight: 700; }
    .muted { color: #6a7a8a; }
    .code-tag { font-family: monospace; font-size: 11px; color: ${accent}; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 8px; margin-top: 12px; }
    @media (max-width: 700px) { .kpi-grid { grid-template-columns: 1fr 1fr; } }
    .kpi { background: #0b0e12; border: 1px solid #232b36; border-radius: 11px; padding: 10px 12px; }
    .kpi-lbl { font-size: 10px; color: #8090a0; text-transform: uppercase; letter-spacing: .07em; }
    .kpi-val { font-size: 20px; font-weight: 800; margin-top: 3px; }
    .bars { display: flex; flex-direction: column; gap: 6px; margin-top: 13px; }
    .bar-row { display: grid; grid-template-columns: 155px 1fr 90px; gap: 8px; align-items: center; }
    @media (max-width: 700px) { .bar-row { grid-template-columns: 100px 1fr 70px; } }
    .bar-lbl { font-size: 11px; color: #8090a0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bar-code-s { font-size: 10px; color: #4a5a6a; }
    .bar-track { height: 15px; background: #0b0e12; border: 1px solid #1e2630; border-radius: 6px; position: relative; overflow: hidden; }
    .bar-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 4px 0 0 4px; }
    .bar-waste { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(45deg,#ffffff10 0 4px,transparent 4px 9px); }
    .bar-qty { font-size: 11px; color: #8090a0; text-align: right; font-variant-numeric: tabular-nums; }
    .alert { margin-top: 11px; padding: 9px 12px; border-radius: 10px; background: rgba(255,191,0,.1); border: 1px solid #ffbf00aa; color: #ffd87a; font-size: 12px; display: flex; align-items: center; gap: 8px; }
    .exp-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(145px,1fr)); gap: 8px; margin-bottom: 14px; }
    .exp-card { background: #0b0e12; border: 1px solid #232b36; border-radius: 11px; padding: 11px 13px; }
    .exp-card.hi { border-color: ${accent}; }
    .exp-lbl { font-size: 10px; color: #8090a0; text-transform: uppercase; letter-spacing: .06em; }
    .exp-val { font-size: 22px; font-weight: 800; margin-top: 3px; }
    .exp-note { font-size: 11px; color: #8090a0; margin-top: 3px; }
    .hist { display: flex; flex-direction: column; gap: 6px; max-height: 185px; overflow-y: auto; }
    .hist-item { display: grid; grid-template-columns: 8px 1fr auto; gap: 8px; align-items: center; padding: 8px 9px; border: 1px solid #232b36; border-radius: 10px; background: #0b0e12; font-size: 12px; }
    .hist-item.selected { background: #1a3050; }
    .hist-dot { width: 8px; height: 8px; border-radius: 50%; background: ${accent}; flex-shrink: 0; }
    .hist-meta { color: #6a7a8a; font-size: 11px; margin-top: 2px; }
    .hist-empty { font-size: 12px; color: #6a7a8a; }
    .right-col { display: flex; flex-direction: column; gap: 14px; }
    /* Sobras tab */
    .sobra-card { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 1px solid #232b36; border-radius: 10px; background: #0b0e12; margin-bottom: 6px; }
    .sobra-card.match { border-color: #5fd47a55; background: #0a1f10; }
    .sobra-match-badge { background: #0a3a1a; color: #5fd47a; border: 1px solid #5fd47a44; border-radius: 99px; font-size: 10px; font-weight: 700; padding: 2px 8px; white-space: nowrap; }
    .sobra-info { flex: 1; }
    .sobra-code { font-family: monospace; font-size: 12px; font-weight: 700; color: ${accent}; }
    .sobra-len { font-size: 14px; font-weight: 800; }
    .sobra-meta { font-size: 11px; color: #6a7a8a; }
    /* Import */
    .import-dims { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .import-dim-btn { background: #0b1c30; border: 1px solid #1a7fd4; color: #1a7fd4; border-radius: 8px; padding: 5px 10px; font-size: 12px; cursor: pointer; font-weight: 600; transition: .15s; }
    .import-dim-btn:hover { background: #0A4A7A; color: #fff; }
    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: #00000088; z-index: 1000; display: flex; align-items: flex-start; justify-content: center; padding: 24px 16px; overflow-y: auto; }
    .modal { background: #141820; border: 1px solid #2a3340; border-radius: 16px; width: 100%; max-width: 900px; box-shadow: 0 24px 80px #000000b0; flex-shrink: 0; }
    .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid #232b36; flex-wrap: wrap; gap: 8px; }
    .modal-tabs { display: flex; gap: 2px; padding: 10px 20px 0; border-bottom: 1px solid #232b36; }
    .modal-tab-btn { border: none; background: transparent; color: #8090a0; padding: 8px 16px; font-weight: 600; font-size: 12.5px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -1px; transition: .15s; }
    .modal-tab-btn.active { color: #D4AF37; border-bottom-color: #D4AF37; }
    .modal-body { padding: 18px 20px; max-height: 70vh; overflow-y: auto; }
    .admin-btn { display: inline-flex; align-items: center; gap: 5px; border: 1px solid #2a3340; background: #0b0e12; color: #c0ccd8; padding: 7px 11px; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; transition: .15s; white-space: nowrap; }
    .admin-btn:hover { border-color: #D4AF37; }
    .admin-btn.primary { background: #b8941e; color: #0d1016; border-color: transparent; }
    .admin-btn.danger { border-color: #cc3333; color: #ff7777; }
    .admin-btn.danger:hover { background: #cc333322; }
    .admin-btn.icon-btn { padding: 5px 7px; }
    .admin-inp { background: #0b0e12; color: #e7ecf2; border: 1px solid #232b36; border-radius: 8px; padding: 7px 10px; font-size: 12.5px; outline: none; }
    .admin-inp:focus { border-color: #D4AF37; }
    .admin-label { display: block; font-size: 11px; color: #8090a0; margin-bottom: 5px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; }
    .admin-hint { font-size: 11px; color: #6a7a8a; margin-top: 6px; margin-bottom: 2px; line-height: 1.5; }
    .admin-table-wrap { overflow-x: auto; max-height: 420px; overflow-y: auto; border: 1px solid #232b36; border-radius: 10px; }
    .admin-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .admin-table th { padding: 8px 8px; border-bottom: 1px solid #232b36; text-align: left; font-size: 10px; color: #8090a0; text-transform: uppercase; letter-spacing: .06em; background: #0d1016; position: sticky; top: 0; }
    .admin-table td { padding: 5px 6px; border-bottom: 1px solid #1a2128; }
    .admin-cell-inp { width: 100%; min-width: 80px; background: #0b0e12; color: #e7ecf2; border: 1px solid #1e2630; border-radius: 6px; padding: 5px 7px; font-size: 12px; outline: none; }
    .admin-cell-inp.code { min-width: 80px; font-family: monospace; color: #D4AF37; }
    .admin-cell-inp.num { min-width: 60px; max-width: 80px; }
    .admin-cell-sel { background: #0b0e12; color: #e7ecf2; border: 1px solid #1e2630; border-radius: 6px; padding: 5px 6px; font-size: 12px; outline: none; cursor: pointer; }
    .admin-cell-inp:focus, .admin-cell-sel:focus { border-color: #D4AF37; }
    @media print {
      .no-print { display: none !important; }
      body { background: white; color: black; }
      .card { border: 1px solid #ccc; box-shadow: none; break-inside: avoid; }
    }
  `;

  return (
    <div className="app">
      <style>{css}</style>

      {showAdmin && <AdminModal data={adminData} onSave={handleAdminSave} onClose={() => setShowAdmin(false)} />}
      {showClientes && <ClienteModal onClose={() => setShowClientes(false)} onLoad={loadProjetoItem} />}
      {showSalvar && rows.length > 0 && (
        <SalvarProjetoModal linha={linha} tipo={tipo} largura={largura} altura={altura} qtd={qtd}
          rows={rows} barraMm={adminData.config.barraMm}
          onClose={() => setShowSalvar(false)}
          onSaved={id => { setProjetoSalvoId(id); setShowSalvar(false); loadSobras(); }} />
      )}

      <input ref={fileInputRef} type="file" accept=".pdf,.txt,.csv" style={{ display: "none" }} onChange={handleFileImport} />

      {/* ── HEADER ─────────────────────────────────────────────────── */}
      <header className="header no-print">
        <div className="brand">
          <div className="logo-wrap" onClick={handleLogoClick} title={logoClicks > 0 ? `${5 - logoClicks}× para admin` : ""}>
            <img src="/logo-exatocut.jpg" alt="ExatoCut 360" />
          </div>
          <div>
            <h1 className="brand-title">ExatoCut 360</h1>
            <div className="brand-sub">
              {linha === "suprema" ? "Linha Suprema Alcoa" : "Linha Gold Alcoa"} — cálculo de corte de perfis
            </div>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn" onClick={() => setShowClientes(true)}><Users size={13} /> Clientes</button>
          <button className="btn ghost" onClick={() => window.print()}><Printer size={13} /> Imprimir</button>
        </div>
      </header>

      <div className="grid">
        {/* ── LEFT ──────────────────────────────────────────────────── */}
        <div>
          <div className="card">

            <div className="sec">
              <p className="sec-title">Linha</p>
              <div className="toggle">
                <button className={`tog-btn ${linha === "suprema" ? "on" : ""}`} onClick={() => setLinha("suprema")}>Suprema</button>
                <button className={`tog-btn ${linha === "gold" ? "on" : ""}`} onClick={() => setLinha("gold")}>Gold</button>
              </div>
            </div>

            <div className="sec">
              <p className="sec-title">Modelo de Esquadria</p>
              <label className="lbl">Selecione</label>
              <select className="inp" value={tipo} onChange={e => setTipo(e.target.value)}>
                {TIPOS.map(t => <option key={t} value={t}>{displayTipo(t)}</option>)}
              </select>
            </div>

            <div className="sec">
              <p className="sec-title">Dimensões</p>
              <div className="row2">
                <div>
                  <label className="lbl">Largura — L (mm)</label>
                  <Stepper value={largura} onChange={setLargura} min={300} max={6000} step={10} />
                </div>
                <div>
                  <label className="lbl">Altura — A (mm)</label>
                  <Stepper value={altura} onChange={setAltura} min={300} max={3000} step={10} />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label className="lbl">Quantidade</label>
                <div style={{ maxWidth: 140 }}>
                  <Stepper value={qtd} onChange={setQtd} min={1} max={9999} step={1} />
                </div>
              </div>

              {/* Import from file */}
              <div className="no-print" style={{ marginTop: 10 }}>
                <button className="btn" style={{ fontSize: 11, padding: "6px 10px", width: "100%" }}
                  onClick={() => fileInputRef.current?.click()}>
                  <Upload size={12} /> Importar medidas de arquivo (PDF/TXT)
                </button>
                {importMsg && <p style={{ fontSize: 11, color: "#9aa6b2", marginTop: 6 }}>{importMsg}</p>}
                {importDims.length > 0 && (
                  <div className="import-dims">
                    {importDims.map((d, i) => (
                      <button key={i} className="import-dim-btn" onClick={() => applyImportDim(d)}>
                        {fmt(d.L)} × {fmt(d.A)} mm
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="sec">
              <p className="sec-title">Identificação</p>
              <div className="row2">
                <div>
                  <label className="lbl">Data</label>
                  <input className="inp" type="date" value={data} onChange={e => setData(e.target.value)} />
                </div>
                <div>
                  <label className="lbl">Cliente</label>
                  <input className="inp" type="text" placeholder="Nome do cliente" value={cliente} onChange={e => setCliente(e.target.value)} />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <label className="lbl">Obra / Referência</label>
                <input className="inp" type="text" placeholder="Referência da obra" value={obra} onChange={e => setObra(e.target.value)} />
              </div>
            </div>

            <div className="sec no-print">
              <p className="sec-title">Ações</p>
              <div className="btn-grid">
                <button className="btn primary" onClick={() => calcular("corte")}>Calcular Corte</button>
                <button className="btn" onClick={() => calcular("lev")}>Levantamento</button>
                <button className="btn" onClick={() => calcular("exp")}>Explosão</button>
                <button className="btn" onClick={() => { calcular("corte"); setTimeout(() => window.print(), 150); }}>
                  <Printer size={12} /> Relatório PDF
                </button>
              </div>
              <div style={{ marginTop: 8 }}>
                {projetoSalvoId
                  ? <button className="btn success" style={{ width: "100%" }} disabled><Check size={12} /> Projeto Salvo #{projetoSalvoId}</button>
                  : <button className="btn" style={{ width: "100%" }} onClick={() => { if (rows.length === 0) calcular(); setShowSalvar(true); }}>
                      <FolderOpen size={12} /> Salvar Projeto no Banco
                    </button>
                }
              </div>
              <div className="checks">
                <label className="chk">
                  <input type="checkbox" checked={chkBarra} onChange={e => setChkBarra(e.target.checked)} />
                  Considerar barra de {adminData.config.barraMm} mm
                </label>
                <label className="chk">
                  <input type="checkbox" checked={chkPerda} onChange={e => setChkPerda(e.target.checked)} />
                  Incluir 10% perda de vidro
                </label>
              </div>
            </div>

            <div className="no-print">
              <p className="sec-title">Histórico (últimos 6)</p>
              <div className="hist">
                {hist.length === 0
                  ? <p className="hist-empty">Nenhum cálculo ainda.</p>
                  : hist.map((it, i) => (
                    <div className="hist-item" key={i}>
                      <div className="hist-dot" />
                      <div>
                        <div><strong>{it.tipo}</strong> — {fmt(it.L)}×{fmt(it.A)} · {it.qtd} un</div>
                        <div className="hist-meta">{it.linha === "suprema" ? "Suprema" : "Gold"} · {new Date(it.quando).toLocaleDateString("pt-BR")}{it.cliente ? ` · ${it.cliente}` : ""}</div>
                      </div>
                      <button className="btn" style={{ padding: "5px 8px" }} onClick={() => restoreHist(it)}><RotateCcw size={11} /></button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT ─────────────────────────────────────────────────── */}
        <div className="right-col">

          {/* Preview */}
          <div className="card">
            <div className="preview-grid">
              <div className="preview-box">
                <SvgPreview modelNome={tipo} L={largura} A={altura} accent={accent} />
              </div>
              <div>
                <div className="chips">
                  <div className="chip">Largura <strong>{fmt(largura)} mm</strong></div>
                  <div className="chip">Altura <strong>{fmt(altura)} mm</strong></div>
                  <div className="chip">Qtd <strong>{qtd}</strong></div>
                  <div className="chip">Linha <strong>{linha === "suprema" ? "Suprema" : "Gold"}</strong></div>
                  {folhasDoModelo(tipo) > 0 && <div className="chip">Folhas <strong>{folhasDoModelo(tipo)}</strong></div>}
                  {sobrasMatchAny.length > 0 && (
                    <div className="chip" style={{ background: "#0a1f10", borderColor: "#5fd47a55", color: "#5fd47a" }}>
                      <Package size={11} /> {sobrasMatchAny.length} sobra(s) aproveitável(is)
                    </div>
                  )}
                </div>
                <p className="note-sm" style={{ marginTop: 8 }}>Preview ilustrativo. Clique na logo 5× para painel admin.</p>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="card">
            <div className="tabs no-print">
              {(["corte", "lev", "exp", "sobras"] as TabResult[]).map(t => (
                <button key={t} className={`tab-btn ${tab === t ? "on" : ""}`} onClick={() => { setTab(t); if (t === "sobras") loadSobras(); }}>
                  {t === "corte" ? "Corte de Perfis" : t === "lev" ? "Levantamento" : t === "exp" ? "Explosão" : `Sobras (${sobrasEstoque.length})`}
                </button>
              ))}
            </div>

            {/* ── CORTE ─────────────────────────────────────────────── */}
            {tab === "corte" && (
              <>
                <div className="tbl-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Perfil</th><th>Código</th><th>Medida (mm)</th>
                        <th>Qtd/pç</th><th>Qtd Total</th>
                        {chkBarra && <><th>Barras {adminData.config.barraMm / 1000}m</th><th>Sobra/barra</th></>}
                        {chkBarra && <th>Estoque</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => {
                        const matching = sobrasEstoque.filter(s => s.codigoPerfil === r.codigo && s.comprimentoMm >= r.medida);
                        return (
                          <tr key={i}>
                            <td>{r.nome}</td>
                            <td><span className="code-tag">{r.codigo}</span></td>
                            <td>{r.medida.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</td>
                            <td>{r.qtd}</td>
                            <td>{r.qtd * qtd}</td>
                            {chkBarra && <td>{r.barras || <span className="muted">—</span>}</td>}
                            {chkBarra && <td>{r.barras ? `${fmt(Math.round(r.sobra / r.barras))} mm` : <span className="muted">—</span>}</td>}
                            {chkBarra && (
                              <td>
                                {matching.length > 0
                                  ? <span style={{ color: "#5fd47a", fontSize: 11, fontWeight: 700 }}>{matching.length} sobra(s)</span>
                                  : <span className="muted" style={{ fontSize: 10 }}>—</span>}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={chkBarra ? 8 : 5} className="muted" style={{ fontSize: 10 }}>
                          Fonte: Planilha Suprema Corrigida V2 — medida = (Base − Desconto) ÷ Divisor
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="kpi-grid">
                  <div className="kpi"><div className="kpi-lbl">Peças</div><div className="kpi-val">{fmt(kpis.pecas)}</div></div>
                  <div className="kpi"><div className="kpi-lbl">Metros</div><div className="kpi-val">{fmt1(kpis.metros)}</div></div>
                  {chkBarra && <>
                    <div className="kpi"><div className="kpi-lbl">Barras {adminData.config.barraMm / 1000}m</div><div className="kpi-val">{fmt(kpis.barras)}</div></div>
                    <div className="kpi"><div className="kpi-lbl">Sobra média</div><div className="kpi-val" style={{ fontSize: 16 }}>{fmt(Math.round(kpis.sobraMedia))} mm</div></div>
                  </>}
                </div>

                {chkBarra && rows.filter(r => r.barras > 0 && r.medida > 0).length > 0 && (
                  <div className="bars">
                    {rows.filter(r => r.barras > 0 && r.medida > 0).map((r, i) => {
                      const pct = Math.min(100, (r.medida / adminData.config.barraMm) * 100);
                      return (
                        <div className="bar-row" key={i}>
                          <div className="bar-lbl">{r.nome} <span className="bar-code-s">({r.codigo})</span></div>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg,${accent},${accent}bb)` }} />
                            <div className="bar-waste" style={{ left: `${pct}%`, width: `${100 - pct}%` }} />
                          </div>
                          <div className="bar-qty">{r.qtd * qtd}× {r.medida.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {alerta && (
                  <div className="alert"><AlertTriangle size={14} /> Sobra menor que 150 mm em algum perfil — verifique aproveitamento.</div>
                )}
              </>
            )}

            {/* ── LEVANTAMENTO ───────────────────────────────────────── */}
            {tab === "lev" && (
              <div>
                {/* Cabeçalho do projeto carregado */}
                {(cliente || obra) && (
                  <div style={{ display: "flex", gap: 16, marginBottom: 14, padding: "10px 14px", background: "#0b0e12", borderRadius: 8, border: "1px solid #1a2230" }}>
                    {cliente && <span style={{ fontSize: 12 }}><span style={{ color: "#6a7a8a" }}>Cliente:</span> <strong>{cliente}</strong></span>}
                    {obra && <span style={{ fontSize: 12 }}><span style={{ color: "#6a7a8a" }}>Obra:</span> <strong>{obra}</strong></span>}
                    <span style={{ fontSize: 12 }}><span style={{ color: "#6a7a8a" }}>Modelo:</span> <strong>{tipo}</strong></span>
                    <span style={{ fontSize: 12 }}><span style={{ color: "#6a7a8a" }}>L×A:</span> <strong>{fmt(largura)}×{fmt(altura)} mm</strong></span>
                    <span style={{ fontSize: 12 }}><span style={{ color: "#6a7a8a" }}>Qtd:</span> <strong>{qtd}</strong></span>
                  </div>
                )}

                {/* Seção 1: Perfis de Alumínio */}
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: ".07em", color: accent, marginBottom: 8 }}>
                  Perfis de Alumínio
                </div>
                <div className="tbl-wrap" style={{ marginBottom: 20 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Perfil</th>
                        <th>Código</th>
                        <th>Medida (mm)</th>
                        <th>Qtd/pç</th>
                        <th>Qtd total</th>
                        <th>Comprimento (m)</th>
                        {chkBarra && <th>Barras {adminData.config.barraMm / 1000}m</th>}
                        <th>kg/m</th>
                        <th>Peso (kg)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => {
                        const metros = r.totalComp / 1000;
                        return (
                          <tr key={i}>
                            <td>{r.nome}</td>
                            <td><span className="code-tag">{r.codigo}</span></td>
                            <td>{r.medida.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}</td>
                            <td>{r.qtd}</td>
                            <td style={{ fontWeight: 700 }}>{r.qtd * qtd}</td>
                            <td>{fmt2(metros)}</td>
                            {chkBarra && <td>{r.barras || <span className="muted">—</span>}</td>}
                            <td>{fmt3(r.kgm)}</td>
                            <td style={{ fontWeight: 700, color: accent }}>{fmt2(metros * r.kgm)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={chkBarra ? 8 : 7} style={{ textAlign: "right", paddingRight: 8, color: "#8090a0" }}>
                          Peso total alumínio
                        </td>
                        <td style={{ fontWeight: 800, fontSize: 14, color: accent }}>{fmt2(pesoTotal)} kg</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {/* Seção 2: Acessórios e Insumos */}
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: ".07em", color: accent, marginBottom: 8 }}>
                  Acessórios e Insumos
                </div>
                <div className="tbl-wrap" style={{ marginBottom: 16 }}>
                  <table>
                    <thead>
                      <tr><th>Material</th><th>Especificação</th><th style={{ textAlign: "right" }}>Qtd</th><th>Un.</th></tr>
                    </thead>
                    <tbody>
                      {([
                        expData.roldanas > 0
                          ? ["Roldana dupla c/ rolamento", `${adminData.config.roldanasPorFolha} por folha · ${folhasDoModelo(tipo)} folha(s)`, fmt(expData.roldanas), "un"]
                          : null,
                        expData.fechos > 0
                          ? ["Fecho concha", "Modelo 2010 ou similar", fmt(expData.fechos), "un"]
                          : null,
                        ["Escova de vedação",     "Vedação perimetral ×2 lados",    fmt1(expData.escova),   "m"],
                        ["Guarnição / borracha",  "Guarnição perimetral ×2 lados",  fmt1(expData.borracha), "m"],
                        ["Parafuso auto-atarraxante", "4,2×13 mm ou similar",        fmt(expData.parafusos), "un"],
                        expData.vidroM2 > 0
                          ? ["Vidro",
                              `Recorte ~${fmt(Math.round(expData.vL))}×${fmt(Math.round(expData.vA))} mm por folha${chkPerda ? " · +10% perda" : ""}`,
                              fmt2(expData.vidroM2), "m²"]
                          : null,
                      ] as (string[] | null)[])
                        .filter((r): r is string[] => r !== null)
                        .map((r, i) => (
                          <tr key={i}>
                            <td style={{ fontWeight: 600 }}>{r[0]}</td>
                            <td className="muted" style={{ fontSize: 11 }}>{r[1]}</td>
                            <td style={{ textAlign: "right", fontWeight: 700, color: accent }}>{r[2]}</td>
                            <td style={{ color: "#8090a0" }}>{r[3]}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Resumo final */}
                <div className="kpi-grid" style={{ marginTop: 4 }}>
                  <div className="kpi"><div className="kpi-lbl">Total peças</div><div className="kpi-val">{fmt(kpis.pecas)}</div></div>
                  <div className="kpi"><div className="kpi-lbl">Total alumínio</div><div className="kpi-val">{fmt1(kpis.metros)} m</div></div>
                  {chkBarra && <div className="kpi"><div className="kpi-lbl">Barras {adminData.config.barraMm / 1000}m</div><div className="kpi-val">{fmt(kpis.barras)}</div></div>}
                  <div className="kpi"><div className="kpi-lbl">Peso alumínio</div><div className="kpi-val" style={{ color: accent }}>{fmt2(pesoTotal)} kg</div></div>
                </div>
              </div>
            )}

            {/* ── EXPLOSÃO ───────────────────────────────────────────── */}
            {tab === "exp" && (
              <>
                <div className="exp-grid">
                  {[
                    { lbl: "Roldanas",      val: fmt(expData.roldanas),  note: `${adminData.config.roldanasPorFolha} por folha` },
                    { lbl: "Fechos concha", val: fmt(expData.fechos),    note: "janela 2 folhas" },
                    { lbl: "Escova (m)",    val: fmt1(expData.escova),   note: "vedação perimetral" },
                    { lbl: "Borracha (m)",  val: fmt1(expData.borracha), note: "guarnição perimetral" },
                    { lbl: "Parafusos",     val: fmt(expData.parafusos), note: "auto-atarraxantes" },
                    { lbl: "Vidro (m²)",    val: fmt2(expData.vidroM2),  note: chkPerda ? "+10% perda" : `${fmt(Math.round(expData.vL))}×${fmt(Math.round(expData.vA))} mm`, hi: true },
                  ].map((c, i) => (
                    <div className={`exp-card ${(c as { hi?: boolean }).hi ? "hi" : ""}`} key={i}>
                      <div className="exp-lbl">{c.lbl}</div>
                      <div className="exp-val">{c.val}</div>
                      <div className="exp-note">{c.note}</div>
                    </div>
                  ))}
                </div>
                <div className="tbl-wrap">
                  <table>
                    <thead><tr><th>Insumo</th><th>Especificação</th><th>Qtd</th><th>Un.</th></tr></thead>
                    <tbody>
                      {[
                        ["Roldana dupla c/ rolamento", `${adminData.config.roldanasPorFolha} por folha`, fmt(expData.roldanas), "un"],
                        ["Fecho concha",              "2010 ou similar",   fmt(expData.fechos),    "un"],
                        ["Escova de vedação",          "Perimetral ×2",    fmt1(expData.escova),   "m"],
                        ["Guarnição / borracha",       "Perimetral ×2",    fmt1(expData.borracha), "m"],
                        ["Parafuso auto-atarraxante",  "4,2×13 ou similar", fmt(expData.parafusos), "un"],
                        ["Vidro", `Recorte ~${fmt(Math.round(expData.vL))}×${fmt(Math.round(expData.vA))} mm${chkPerda ? " (+10%)" : ""}`, fmt2(expData.vidroM2), "m²"],
                      ].map((r, i) => <tr key={i}><td>{r[0]}</td><td className="muted">{r[1]}</td><td>{r[2]}</td><td>{r[3]}</td></tr>)}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ── SOBRAS ─────────────────────────────────────────────── */}
            {tab === "sobras" && (
              <div>
                {sobrasMatchAny.length > 0 && (
                  <div style={{ marginBottom: 16 }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: "#5fd47a", marginBottom: 8, textTransform: "uppercase", letterSpacing: ".07em" }}>
                      Aproveitamento para este projeto ({sobrasMatchAny.length} sobra(s) compatível(is))
                    </p>
                    {sobrasMatchAny.map(s => {
                      const matching = rows.filter(r => r.codigo === s.codigoPerfil && s.comprimentoMm >= r.medida);
                      return (
                        <div key={s.id} className="sobra-card match">
                          <div className="sobra-info">
                            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 3 }}>
                              <span className="sobra-code">{s.codigoPerfil}</span>
                              <span className="sobra-match-badge">✓ Aproveitável</span>
                            </div>
                            <div className="sobra-len">{fmt(s.comprimentoMm)} mm</div>
                            <div className="sobra-meta">Serve para: {matching.map(r => r.nome).join(", ")}</div>
                            {s.origemDescricao && <div className="sobra-meta">Origem: {s.origemDescricao}</div>}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <button className="btn success" style={{ fontSize: 11, padding: "5px 9px" }} onClick={() => usarSobra(s.id)}>
                              <Check size={11} /> Usar
                            </button>
                            <button className="admin-btn danger icon-btn" onClick={() => deleteSobra(s.id)}><Trash2 size={11} /></button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "#8090a0", textTransform: "uppercase", letterSpacing: ".07em" }}>
                    Estoque de Sobras — {sobrasEstoque.length} disponível(is)
                  </p>
                  <button className="btn" style={{ fontSize: 11, padding: "5px 9px" }} onClick={loadSobras}>
                    <RefreshCw size={11} /> {loadingSobras ? "Atualizando..." : "Atualizar"}
                  </button>
                </div>

                {sobrasEstoque.length === 0 && !loadingSobras && (
                  <p style={{ color: "#6a7a8a", fontSize: 12, textAlign: "center", padding: 24 }}>
                    Nenhuma sobra no estoque. <br />
                    Salve um projeto após o cálculo para registrar as sobras automaticamente.
                  </p>
                )}

                {sobrasEstoque.filter(s => !sobrasMatchAny.find(m => m.id === s.id)).map(s => (
                  <div key={s.id} className="sobra-card">
                    <div className="sobra-info">
                      <span className="sobra-code">{s.codigoPerfil}</span>
                      {s.nomePerfil && <span style={{ fontSize: 11, color: "#8090a0", marginLeft: 8 }}>{s.nomePerfil}</span>}
                      <div className="sobra-len">{fmt(s.comprimentoMm)} mm</div>
                      {s.origemDescricao && <div className="sobra-meta">Origem: {s.origemDescricao}</div>}
                    </div>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="btn" style={{ fontSize: 11, padding: "5px 9px" }} onClick={() => usarSobra(s.id)}>Usar</button>
                      <button className="admin-btn danger icon-btn" onClick={() => deleteSobra(s.id)}><Trash2 size={11} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
