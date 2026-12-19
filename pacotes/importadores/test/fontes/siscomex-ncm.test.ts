import { expect, test } from 'vitest';
import { importadorSiscomexNcm } from '../../src/fontes/siscomex-ncm.ts';
import { conferirFixture } from './fixture.ts';

test('siscomex-ncm: código só com dígitos, nível, vigência e ato', async () => {
  const r = await conferirFixture(importadorSiscomexNcm);
  const ncm = r.tabelas.ncm!;
  expect(ncm.every((c) => /^\d+$/.test(c.dados.codigo))).toBe(true);
  expect(ncm.filter((c) => c.dados.nivel === 'subitem')).toHaveLength(79);
  // Data_Fim 31/12/9999 = em vigor: sem vigencia_fim
  expect(ncm.every((c) => c.vigencia_fim === undefined)).toBe(true);
});
