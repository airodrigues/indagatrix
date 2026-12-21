import { DatabaseSync, type StatementSync } from 'node:sqlite';
import type { Controle, EstadoFonte } from '@indagatrix/nucleo';

type Linha = Record<string, string>;
export type Versao<T> = T & Controle & { efetivo_inicio: string; efetivo_fim: string };

/** Abre a base gerada por `pnpm base` (somente leitura). */
export function abrirBase(caminho = process.env.INDAGATRIX_DB ?? '../saida/indagatrix.sqlite'): DatabaseSync {
  return new DatabaseSync(caminho, { readOnly: true });
}

let db: DatabaseSync | undefined;
const cache = new Map<string, StatementSync>();
/** Troca a base em uso (testes). */
export function usarBase(nova: DatabaseSync): void {
  db = nova;
  cache.clear();
}
export function base(): DatabaseSync {
  return (db ??= abrirBase());
}
function sql(texto: string): StatementSync {
  let st = cache.get(texto);
  if (!st) cache.set(texto, (st = base().prepare(texto)));
  return st;
}
const nome = (t: string) => {
  if (!/^[a-z_]+$/.test(t)) throw new Error(`tabela inválida: ${t}`);
  return t;
};

export function consultar<T = Linha>(texto: string, ...p: (string | number)[]): T[] {
  return sql(texto).all(...p) as T[];
}

export function hoje(): string {
  return (sql('SELECT valor FROM meta WHERE chave = ?').get('hoje') as { valor: string } | undefined)?.valor ?? '';
}

export function vigente<T = Linha>(tabela: string, chave: string): Versao<T> | undefined {
  return sql(`SELECT * FROM ${nome(tabela)}_vigente WHERE chave = ? ORDER BY efetivo_inicio DESC LIMIT 1`).get(chave) as Versao<T> | undefined;
}

export function futuro<T = Linha>(tabela: string, chave: string): Versao<T> | undefined {
  return sql(`SELECT * FROM ${nome(tabela)}_futuro WHERE chave = ? ORDER BY efetivo_inicio LIMIT 1`).get(chave) as Versao<T> | undefined;
}

/** Todas as versões de uma chave, em ordem cronológica. */
export function historico(tabela: string, chave: string): Versao<Linha>[] {
  return sql(`SELECT * FROM ${nome(tabela)} WHERE chave = ? ORDER BY efetivo_inicio, visto_em`).all(chave) as Versao<Linha>[];
}

/** A ficha NCM existe para um código de oito dígitos com registro no histórico. */
export function temFichaNcm(codigo: string): boolean {
  return /^\d{8}$/.test(codigo) && !!sql('SELECT 1 FROM ncm WHERE chave = ? LIMIT 1').get(codigo);
}

export function fonte(id: string): EstadoFonte {
  const f = sql('SELECT * FROM fontes WHERE id = ?').get(id) as EstadoFonte | undefined;
  if (!f) throw new Error(`fonte desconhecida: ${id}`);
  return f;
}

/** Prefixos de um código (2 a 8 dígitos), do mais curto ao próprio código. */
export const prefixosDe = (ncm: string) => Array.from({ length: ncm.length - 1 }, (_, i) => ncm.slice(0, i + 2));

/** CESTs vigentes que citam a NCM ou um prefixo dela (Convênio 142/18), sem duplicar. */
export function cestsDoNcm(ncm: string): { codigo: string; descricao: string }[] {
  const ps = prefixosDe(ncm);
  return consultar<{ codigo: string; descricao: string }>(
    `SELECT DISTINCT c.codigo, c.descricao FROM cest_ncm_vigente r JOIN cest_vigente c ON c.codigo = r.cest
     WHERE r.ncm_prefixo IN (${ps.map(() => '?').join(',')}) ORDER BY c.codigo`,
    ...ps,
  );
}

/** Filhos imediatos na árvore da NCM vigente (níveis podem ser pulados, ex.: 22 → 22030000). */
export function filhos(codigo: string): { codigo: string; descricao: string }[] {
  const desc = consultar<{ codigo: string; descricao: string }>(
    "SELECT codigo, descricao FROM ncm_vigente WHERE codigo LIKE ? || '%' AND length(codigo) > ? ORDER BY codigo",
    codigo,
    codigo.length,
  );
  const todos = new Set(desc.map((d) => d.codigo));
  return desc.filter((d) => !prefixosDe(d.codigo).some((p) => p.length > codigo.length && p !== d.codigo && todos.has(p)));
}

/** Derivação mecânica (spec 5.2): outras NCMs do mesmo capítulo com a mesma alíquota do II (TEC) vigente. */
export function irmaosMesmaAliquota(ncm: string, limite: number): string[] {
  const a = vigente<{ aliquota_ii: string }>('tec', ncm)?.aliquota_ii;
  if (a === undefined || a === '') return [];
  return consultar<{ ncm: string }>(
    'SELECT ncm FROM tec_vigente WHERE aliquota_ii = ? AND substr(ncm, 1, 2) = ? AND ncm <> ? ORDER BY ncm LIMIT ?',
    a,
    ncm.slice(0, 2),
    ncm,
    limite,
  ).map((r) => r.ncm);
}
