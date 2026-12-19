import { expect, test } from 'vitest';
import { importadorCamexTec } from '../../src/fontes/camex-tec.ts';
import { conferirFixture } from './fixture.ts';

test('camex-tec: seções e TEC a partir do recorte real', async () => {
  const r = await conferirFixture(importadorCamexTec);
  // códigos sem pontuação e só folhas de 8 dígitos
  expect(r.tabelas.tec!.every((c) => /^\d{8}$/.test(c.dados.ncm))).toBe(true);
});
