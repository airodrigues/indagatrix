import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';

/** Lê um CSV UTF-8 com cabeçalho na primeira linha. Arquivo ausente → []. */
export function lerCsv(caminho: string): Record<string, string>[] {
  if (!existsSync(caminho)) return [];
  const texto = readFileSync(caminho, { encoding: 'utf8' });
  return lerCsvTexto(texto);
}

/** A mesma leitura RFC 4180 para arquivos oficiais recebidos em memória. */
export function lerCsvTexto(texto: string, delimiter = ','): Record<string, string>[] {
  return parse(texto, { columns: true, bom: true, skip_empty_lines: true, delimiter }) as Record<string, string>[];
}

/** Grava CSV RFC 4180 em UTF-8 sem BOM, fim de linha LF; cria as pastas. */
export function escreverCsv(caminho: string, colunas: string[], linhas: Record<string, string>[]): void {
  mkdirSync(dirname(caminho), { recursive: true });
  const dados = linhas.map((l) => colunas.map((c) => l[c] ?? ''));
  const texto = stringify([colunas, ...dados], { record_delimiter: '\n' });
  writeFileSync(caminho, texto, { encoding: 'utf8' });
}
