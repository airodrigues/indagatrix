import type { ZodType } from 'zod';

export const CAMPOS_CONTROLE = ['chave', 'vigencia_inicio', 'vigencia_fim', 'ato', 'visto_em', 'visto_ate', 'fonte'] as const;
export type Controle = Record<(typeof CAMPOS_CONTROLE)[number], string>;

export interface DefinicaoTabela<T extends Record<string, string>> {
  nome: string;
  /** Caminho relativo a dados/, ex.: () => 'ncm.csv'. */
  arquivo: (r: T) => string;
  /** Colunas de dado, na ordem do CSV. */
  campos: (keyof T & string)[];
  esquema: ZodType<T>;
  chave: (r: T) => string;
  /** Padrão 0.05. */
  limiteEncolhimento?: number;
  /** true → fora do git (spec 5.2). */
  estatistica?: boolean;
}

export const LIMITE_ENCOLHIMENTO_PADRAO = 0.05;
