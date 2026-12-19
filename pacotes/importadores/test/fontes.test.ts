import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { gravarFontes, lerFontes, type EstadoFonte } from '@indagatrix/nucleo';

test('_fontes.json: chaves ordenadas, 2 espaços, LF final, ida e volta', () => {
  const dir = mkdtempSync(join(tmpdir(), 'indagatrix-fontes-'));
  expect(lerFontes(dir)).toEqual({});
  const f: EstadoFonte = {
    id: 'b', nome: 'B', orgao: 'O', url: 'u', formato: 'json', ultimo_hash: 'h',
    ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao: 'ok', registros: 1,
  };
  gravarFontes(dir, { b: f, a: { ...f, id: 'a' } });
  const texto = readFileSync(join(dir, '_fontes.json'), 'utf8');
  expect(texto.indexOf('"a"')).toBeLessThan(texto.indexOf('"b"'));
  expect(texto.endsWith('}\n')).toBe(true);
  expect(texto).toContain('\n  "a": {');
  expect(lerFontes(dir).b).toEqual(f);
});
