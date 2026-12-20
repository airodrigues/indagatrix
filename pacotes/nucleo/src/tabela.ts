import type { ZodType } from 'zod';

export const CAMPOS_CONTROLE = ['chave', 'vigencia_inicio', 'vigencia_fim', 'ato', 'visto_em', 'visto_ate', 'fonte'] as const;
export type Controle = Record<(typeof CAMPOS_CONTROLE)[number], string>;

export interface DefinicaoTabela<T extends Record<string, string>> {
  nome: string;
  /** Caminho relativo a dados/, ex.: () => 'ncm.csv'. */
  arquivo: (r: T) => string;
  /** Lista de partições conhecidas que a base deve ler; ausência = arquivo único. */
  arquivos?: readonly string[];
  /** Colunas de dado, na ordem do CSV. */
  campos: (keyof T & string)[];
  esquema: ZodType<T>;
  chave: (r: T) => string;
  /** Padrão 0.05. */
  limiteEncolhimento?: number;
  /** Fontes com histórico próprio conservam as datas declaradas mesmo quando uma observação é substituída. */
  preservarVigenciaDeclarada?: boolean;
}

export const LIMITE_ENCOLHIMENTO_PADRAO = 0.05;
