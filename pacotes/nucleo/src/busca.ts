export interface Resultado { c: string; t: string; d: string; u: string; codigosAlternativos?: string[] }
export const LOTE = 2000;
export const LIMITE = 50;
export const PARTE = 100;

export function normalizar(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/(?<=\d)[.\/-](?=\d)/g, '');
}

/** Formatos oficiais numéricos (NCM, LC 116, CNAE, CBO, natureza jurídica). */
export const codigoBusca = (s: string): string => s.replace(/[.\/-]/g, '').toLowerCase();
export const formatoCodigoBusca = (s:string):boolean => /^(?:\d+(?:[.\/-]\d+)*|[a-z]{1,3}-?\d+)$/i.test(s);
export const codigosDoResultado = (r: Resultado): string[] => [...new Set([codigoBusca(r.c), ...(r.codigosAlternativos ?? [])])];

export function radical(t: string): string {
  if (t.endsWith('oes')) return t.slice(0, -3) + 'ao';
  if (t.endsWith('ais')) return t.slice(0, -3) + 'al';
  if (/[rlzs]es$/.test(t)) return t.slice(0, -2);
  return t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t;
}

export function termos(s: string): string[] {
  return [...new Set((normalizar(s).match(/[a-z0-9]+(?:_[a-z0-9]+)*/g) ?? []).map(radical))];
}
