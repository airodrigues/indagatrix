import { test } from 'vitest';
import { importadorGecexRegimeTarifario } from '../../src/fontes/gecex-regime-tarifario.ts';
import { conferirFixture } from './fixture.ts';

test('gecex-regime-tarifario: anexos III a XI com períodos e atos por linha', async () => {
  await conferirFixture(importadorGecexRegimeTarifario);
});
