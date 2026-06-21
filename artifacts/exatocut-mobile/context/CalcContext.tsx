import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CalcRow, GOLD_MODEL_NAMES, MODEL_NAMES, calcular } from "@/data/profileData";

const HIST_KEY = "ec360_mobile_hist_v1";

export type Linha = "suprema" | "gold";

export interface HistItem {
  id: string;
  quando: number;
  linha: Linha;
  modelo: string;
  L: number;
  A: number;
  qtd: number;
  rows: CalcRow[];
}

interface CalcState {
  linha: Linha;
  setLinha: (l: Linha) => void;
  modelo: string;
  setModelo: (m: string) => void;
  L: number;
  setL: (v: number) => void;
  A: number;
  setA: (v: number) => void;
  qtd: number;
  setQtd: (v: number) => void;
  rows: CalcRow[];
  calcHasResult: boolean;
  doCalc: () => void;
  history: HistItem[];
  loadFromHistory: (item: HistItem) => void;
  clearHistory: () => void;
}

const CalcContext = createContext<CalcState | null>(null);

export function CalcProvider({ children }: { children: React.ReactNode }) {
  const [linha, setLinha] = useState<Linha>("suprema");
  const [modelo, setModelo] = useState(MODEL_NAMES[0]);
  const [L, setL] = useState(1200);
  const [A, setA] = useState(1000);
  const [qtd, setQtd] = useState(1);
  const [rows, setRows] = useState<CalcRow[]>([]);
  const [calcHasResult, setCalcHasResult] = useState(false);
  const [history, setHistory] = useState<HistItem[]>([]);

  useEffect(() => {
    const validModels = linha === "gold" ? GOLD_MODEL_NAMES : MODEL_NAMES;
    if (!validModels.includes(modelo)) {
      setModelo(validModels[0] ?? "");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linha]);

  useEffect(() => {
    AsyncStorage.getItem(HIST_KEY).then((raw) => {
      if (raw) {
        try { setHistory(JSON.parse(raw) as HistItem[]); } catch { /* ignore */ }
      }
    });
  }, []);

  const saveHistory = useCallback((items: HistItem[]) => {
    setHistory(items);
    AsyncStorage.setItem(HIST_KEY, JSON.stringify(items));
  }, []);

  const doCalc = useCallback(() => {
    const result = calcular(modelo, L, A, qtd);
    setRows(result);
    setCalcHasResult(true);

    const item: HistItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
      quando: Date.now(),
      linha,
      modelo,
      L,
      A,
      qtd,
      rows: result,
    };
    const newHist = [item, ...history].slice(0, 10);
    saveHistory(newHist);
  }, [modelo, L, A, qtd, linha, history, saveHistory]);

  const loadFromHistory = useCallback((item: HistItem) => {
    setLinha(item.linha);
    setModelo(item.modelo);
    setL(item.L);
    setA(item.A);
    setQtd(item.qtd);
    setRows(item.rows);
    setCalcHasResult(true);
  }, []);

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  return (
    <CalcContext.Provider
      value={{
        linha, setLinha, modelo, setModelo,
        L, setL, A, setA, qtd, setQtd,
        rows, calcHasResult, doCalc,
        history, loadFromHistory, clearHistory,
      }}
    >
      {children}
    </CalcContext.Provider>
  );
}

export function useCalc() {
  const ctx = useContext(CalcContext);
  if (!ctx) throw new Error("useCalc must be used within CalcProvider");
  return ctx;
}
