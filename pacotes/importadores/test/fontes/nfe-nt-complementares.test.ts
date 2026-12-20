import { expect, test } from 'vitest';
import { nfeMensagem, nfeRegra } from '@indagatrix/tabelas';
import { importadorNfeNtComplementares, referenciasNt } from '../../src/fontes/nfe-nt-complementares.ts';

const contexto = { hoje: '2026-12-20', dadosDir: '' };
const bruto = (documentos: unknown) => ({ bytes: Buffer.from(JSON.stringify({ documentos })), url: 'fixture:nfe-nt-complementares', extensao: 'json' });

test('preserva as redações primárias anteriores e completa as quatro mensagens ausentes', async () => {
  const r = await importadorNfeNtComplementares.extrair(bruto(referenciasNt), contexto);
  const regras = r.tabelas.nfe_regra!.map(l => nfeRegra.esquema.parse(l.dados));
  const msgs = r.tabelas.nfe_mensagem!.map(l => nfeMensagem.esquema.parse(l.dados));
  expect(regras).toHaveLength(10);
  expect(msgs).toHaveLength(10);
  expect(new Set(msgs.map(l => l.cstat))).toEqual(new Set(['998', '1100', '1101', '1104']));
  expect(regras.find(l => l.edicao_fonte === 'NT 2025.002 v1.34' && l.cstat === '1104')).toMatchObject({ linhas_fonte: '32-33', regra: expect.stringContaining('Implementação Futura'), tipo_edicao: 'edicao-anterior' });
  expect(regras.filter(l => l.cstat === '1101').map(l => l.mensagem)).toEqual(expect.arrayContaining([expect.stringContaining('consumido'), expect.stringContaining('imobilizado')]));
  expect(regras.find(l => l.cstat === '998')).toMatchObject({ codigo_regra: 'I01a', linhas_fonte: '10', tipo_edicao: 'documento-primario' });
  expect(regras.every(l => nfeRegra.arquivo(l) === 'nfe_regra-nt.csv')).toBe(true);
  expect(msgs.every(l => nfeMensagem.arquivo(l) === 'nfe_mensagem-nt.csv')).toBe(true);
  const cronogramas = r.tabelas.nfe_cronograma!.map(l => l.dados);
  expect(cronogramas).toHaveLength(220);
  expect(cronogramas).toContainEqual(expect.objectContaining({ codigo: 'I07-10', homologacao: '22/02/2027', producao: '22/03/2027' }));
  expect(cronogramas).toContainEqual(expect.objectContaining({ codigo: 'UB122-12', producao: 'Imediato' }));
  expect(cronogramas).toContainEqual(expect.objectContaining({ codigo: '211130', tipo: 'evento', producao: '05/04/2027' }));
  expect(r.tabelas.nfe_cronograma!.every(l => !l.vigencia_inicio && !l.vigencia_fim)).toBe(true);
});

test('rejeita pacote documental incompleto ou cujo bruto tenha mudado', async () => {
  await expect(importadorNfeNtComplementares.extrair(bruto(referenciasNt.slice(1)), contexto)).rejects.toThrow(/documentos/i);
  const alterado = structuredClone(referenciasNt);
  alterado[0]!.hash = '0'.repeat(64);
  await expect(importadorNfeNtComplementares.extrair(bruto(alterado), contexto)).rejects.toThrow(/hash/i);
  await expect(importadorNfeNtComplementares.baixar({ hoje: contexto.hoje, fetch: async () => new Response('%PDF-alterado') })).rejects.toThrow(/hash/i);
});
