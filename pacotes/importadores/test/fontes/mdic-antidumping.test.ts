import { expect, test } from 'vitest';
import { importadorMdicAntidumping } from '../../src/fontes/mdic-antidumping.ts';
import { conferirFixture } from './fixture.ts';

test('mdic-antidumping: uma medida por linha, id = endereço oficial da medida', async () => {
  const r = await conferirFixture(importadorMdicAntidumping);
  const ultima = r.tabelas.antidumping!.find((c) => c.dados.id === 'vidros-planos-flotados-incolores')!;
  expect(ultima.dados.prazo).toMatch(/^19\/02\/2026\* \(Cobrança suspensa/);
});
