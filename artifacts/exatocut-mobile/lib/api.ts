const getBase = () => {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return "";
};

export const apiFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const url = `${getBase()}/api${path}`;
  const r = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!r.ok) throw new Error(`API ${r.status}: ${path}`);
  return r.json() as Promise<T>;
};

export interface ClienteDB {
  id: number;
  nome: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  obs?: string;
  criadoEm: string;
}

export interface ProjetoDB {
  id: number;
  clienteId?: number;
  titulo: string;
  observacoes?: string;
  status: string;
  criadoEm: string;
}
