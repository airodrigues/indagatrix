import { test } from 'vitest';
import { importadorAtributosDuimp } from '../../src/fontes/siscomex-atributos-duimp.ts';
import { conferirFixture } from './fixture.ts';

test('siscomex-atributos-duimp: zip → atributos e vínculos NCM × atributo com vigência', async () => {
  await conferirFixture(importadorAtributosDuimp);
});
