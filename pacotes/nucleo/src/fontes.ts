import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Data } from './datas.ts';

export type Situacao = 'ok' | 'sem-mudanca' | 'falhou' | 'suspeita' | 'extracao-falhou' | 'sem-fonte';

export interface EstadoFonte {
  id: string;
  nome: string;
  orgao: string;
  url: string;
  formato: string;
  ultimo_hash: string;
  /** Último download bem-sucedido. */
  ultima_coleta: Data;
  /** Última rodada que alterou dados. */
  ultima_mudanca: Data;
  situacao: Situacao;
  mensagem?: string;
  /** Versões abertas (ou linhas, se estatística) depois da última gravação. */
  registros: number;
}

export const SITUACOES_PROBLEMA: readonly Situacao[] = ['falhou', 'suspeita', 'extracao-falhou'];

const ARQUIVO = '_fontes.json';

export function lerFontes(dir: string): Record<string, EstadoFonte> {
  const caminho = join(dir, ARQUIVO);
  if (!existsSync(caminho)) return {};
  return JSON.parse(readFileSync(caminho, { encoding: 'utf8' })) as Record<string, EstadoFonte>;
}

function ordenarChaves(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(ordenarChaves);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.keys(v)
        .sort()
        .map((k) => [k, ordenarChaves((v as Record<string, unknown>)[k])]),
    );
  }
  return v;
}

/** JSON estável: chaves ordenadas, 2 espaços, LF final. */
export function jsonEstavel(v: unknown): string {
  return `${JSON.stringify(ordenarChaves(v), null, 2)}\n`;
}

export function gravarFontes(dir: string, f: Record<string, EstadoFonte>): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, ARQUIVO), jsonEstavel(f), { encoding: 'utf8' });
}
