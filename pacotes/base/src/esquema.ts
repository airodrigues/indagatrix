import { CAMPOS_CONTROLE, type DefinicaoTabela } from '@indagatrix/nucleo';

/** Identificador SQL entre aspas duplas. */
export const id = (nome: string) => `"${nome.replaceAll('"', '""')}"`;
/** Literal de texto SQL. */
export const lit = (v: string) => `'${v.replaceAll("'", "''")}'`;

export function colunasVersionadas(def: DefinicaoTabela<any>): string[] {
  return [...CAMPOS_CONTROLE, ...def.campos, 'efetivo_inicio', 'efetivo_fim'];
}

export function ddlVersionada(def: DefinicaoTabela<any>, hoje: string): string[] {
  const t = def.nome;
  const cols = colunasVersionadas(def).map((c) => `${id(c)} TEXT NOT NULL DEFAULT ''`).join(', ');
  return [
    `CREATE TABLE ${id(t)} (${cols})`,
    `CREATE INDEX ${id(`${t}_chave`)} ON ${id(t)} (chave)`,
    `CREATE VIEW ${id(`${t}_vigente`)} AS SELECT * FROM ${id(t)} WHERE efetivo_inicio <= ${lit(hoje)} AND (efetivo_fim = '' OR efetivo_fim >= ${lit(hoje)})`,
    `CREATE VIEW ${id(`${t}_futuro`)} AS SELECT * FROM ${id(t)} WHERE efetivo_inicio > ${lit(hoje)}`,
  ];
}

export function ddlEstatistica(def: DefinicaoTabela<any>): string[] {
  const cols = def.campos.map((c) => `${id(c)} TEXT NOT NULL DEFAULT ''`).join(', ');
  return [`CREATE TABLE ${id(def.nome)} (${cols})`];
}

export const DDL_GERAL = [
  `CREATE TABLE meta (chave TEXT PRIMARY KEY, valor TEXT NOT NULL)`,
  `CREATE TABLE atualizacoes (data TEXT NOT NULL, tabela TEXT NOT NULL, incluidos INTEGER NOT NULL, alterados INTEGER NOT NULL, excluidos INTEGER NOT NULL, json TEXT NOT NULL)`,
  `CREATE TABLE fontes (id TEXT PRIMARY KEY, nome TEXT, orgao TEXT, url TEXT, formato TEXT, ultimo_hash TEXT, ultima_coleta TEXT, ultima_mudanca TEXT, situacao TEXT, mensagem TEXT, registros INTEGER)`,
];
