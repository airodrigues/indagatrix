import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { escreverCsv, lerCsv } from '../src/csv.ts';

describe('csv', () => {
  const dir = mkdtempSync(join(tmpdir(), 'indagatrix-csv-'));
  const linhas = [
    { codigo: '22030000', descricao: 'Cervejas de malte, com vírgula, "aspas"' },
    { codigo: '01', descricao: 'linha 1\nlinha 2 — ação' },
  ];

  test('ida e volta preserva vírgula, aspas, quebra de linha e acento', () => {
    const arq = join(dir, 'sub', 'pasta', 'x.csv');
    escreverCsv(arq, ['codigo', 'descricao'], linhas);
    expect(lerCsv(arq)).toEqual(linhas);
  });

  test('arquivo gravado sem BOM e sem CRLF', () => {
    const arq = join(dir, 'y.csv');
    escreverCsv(arq, ['codigo', 'descricao'], linhas);
    const bytes = readFileSync(arq);
    expect([...bytes.subarray(0, 3)]).not.toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.toString('utf8')).not.toContain('\r\n');
  });

  test('arquivo ausente devolve lista vazia', () => {
    expect(lerCsv(join(dir, 'nao-existe.csv'))).toEqual([]);
  });

  test('colunas seguem a ordem pedida, valor ausente vira vazio', () => {
    const arq = join(dir, 'z.csv');
    escreverCsv(arq, ['b', 'a'], [{ a: '1' }]);
    expect(readFileSync(arq, 'utf8')).toBe('b,a\n,1\n');
  });
});
