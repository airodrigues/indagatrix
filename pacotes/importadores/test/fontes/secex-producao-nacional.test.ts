import { expect, test } from 'vitest';
import { importadorSecexProducaoNacional } from '../../src/fontes/secex-producao-nacional.ts';
import { conferirFixture } from './fixture.ts';

test('secex-producao-nacional: ODS lido sem perder colunas vazias; sem dado pessoal', async () => {
  const r = await conferirFixture(importadorSecexProducaoNacional);
  const l = r.tabelas.producao_nacional!.map((c) => c.dados);
  expect(l).toContainEqual(expect.objectContaining({ ncm: '27101992', fabricante: 'TE CONNECTIVITY', marca: 'TE CONNECTIVITY', modelo: '342A012-25', fabricante_nacional: '', consulta_publica: '27/20' }));
  expect(l).toContainEqual(expect.objectContaining({ ncm: '28182090', fabricante: 'novoMOF AG', marca: 'Metal Organic Framework', modelo: 'Al-Fum', consulta_publica: '33/24' }));
  // a coluna "Fabricante Nacional" traz contato de pessoa (e-mail, telefone): só o indicativo "sim" é guardado
  expect(l).toContainEqual(expect.objectContaining({ ncm: '28042990', modelo: 'CGA-973', fabricante_nacional: 'sim', consulta_publica: '16/26' }));
  expect(new Set(l.map((d) => d.fabricante_nacional))).toEqual(new Set(['', 'sim']));
  expect(JSON.stringify(l)).not.toMatch(/[\w.-]+@[\w-]+\.[\w.]+|Telefone:/);
});
