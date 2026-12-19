import { test } from 'vitest';
import { importadorGecexLessin } from '../../src/fontes/gecex-lessin.ts';
import { conferirFixture } from './fixture.ts';

test('gecex-lessin: lista vigente com vigência e resoluções por linha', async () => {
  await conferirFixture(importadorGecexLessin);
});
