import { test } from 'vitest';
import { importadorGecexCorrelacao } from '../../src/fontes/gecex-correlacao.ts';
import { conferirFixture } from './fixture.ts';

test('gecex-correlacao: pares 2022 × 2017, "ex" = parcial, texto da fonte guardado', async () => {
  await conferirFixture(importadorGecexCorrelacao);
});
