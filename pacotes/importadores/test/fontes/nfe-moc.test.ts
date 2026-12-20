import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { aplicarColeta } from '@indagatrix/nucleo';
import { nfeRegra, nfeMensagem } from '@indagatrix/tabelas';
import { importadorNfeMoc } from '../../src/fontes/nfe-moc.ts';

const fixture = new URL('../fixtures/nfe-moc/bruto.json', import.meta.url);
const contexto = { hoje: '2026-12-20', dadosDir: '' };
const bruto = { bytes: new Uint8Array(readFileSync(fixture)), url: 'fixture:nfe-moc', extensao: 'json' };

test('preserva mensagens, regras múltiplas, modelos, riscados e referências explícitas', async () => {
  const resultado = await importadorNfeMoc.extrair(bruto, contexto);
  expect(resultado.rejeitados).toEqual([]);
  const regras = resultado.tabelas.nfe_regra!.map(r => nfeRegra.esquema.parse(r.dados));
  const mensagens = resultado.tabelas.nfe_mensagem!.map(r => nfeMensagem.esquema.parse(r.dados));
  const codigo = (id: string) => regras.filter(r => r.codigo_regra === id);
  expect(codigo('B03-10')).toEqual([expect.objectContaining({ cstat: '897', modelo_fonte: '55/65', modelos: '55', modelos_tachados: '65', situacao_documental: 'parcialmente-tachada' })]);
  expect(codigo('GAP03a-2')).toEqual([expect.objectContaining({ cstat: '776', situacao_documental: 'tachada' })]);
  expect(codigo('UB16-10')).toEqual([expect.objectContaining({ cstat: '', situacao_documental: 'tachada', regra: expect.stringContaining('NT 2026.008') })]);
  expect(codigo('UB07-10')).toEqual([expect.objectContaining({ cstat: '1017', modelo_fonte: '55-65', modelos: '55/65', regra: expect.stringContaining('Implementação Futura') })]);
  expect(codigo('I09-10')).toEqual([expect.objectContaining({ contexto: expect.stringContaining('previsão de implementação futura') })]);
  expect(regras.filter(r => r.cstat === '374').map(r => r.codigo_regra)).toEqual(expect.arrayContaining(['I08-160', 'I08-170']));
  expect(mensagens).toContainEqual(expect.objectContaining({ cstat: '100', tipo: 'resultado' }));
  expect(mensagens).toContainEqual(expect.objectContaining({ cstat: '230', tipo: 'rejeicao', referencias: expect.stringContaining('RecepcaoEventoEPEC.html#Rej_230_1P25-10') }));
  expect(regras).toContainEqual(expect.objectContaining({ pagina: 'RecepcaoEventosIBSCBS', cstat: '1354', codigo_evento: '112110', modelo_evento_fonte: 'NF-e modelo 55' }));
  expect(regras).toContainEqual(expect.objectContaining({ pagina: 'RecepcaoEventoCancelamento', cstat: '811', codigo_regra: '' }));
  expect(new Set(regras.map(nfeRegra.chave)).size).toBe(regras.length);
  expect(new Set(mensagens.map(nfeMensagem.chave)).size).toBe(mensagens.length);
  expect(resultado.tabelas.nfe_regra!.every(r => !r.vigencia_inicio && !r.vigencia_fim)).toBe(true);
  const primeira = aplicarColeta(nfeRegra, [], resultado.tabelas.nfe_regra!, contexto.hoje, importadorNfeMoc.id);
  const repetida = aplicarColeta(nfeRegra, primeira.registros, resultado.tabelas.nfe_regra!, contexto.hoje, importadorNfeMoc.id);
  expect(repetida.diff.incluidos).toEqual([]);
  expect(repetida.diff.alterados).toEqual([]);
});

test('rejeita pacote incompleto, cabeçalho ou código de mensagem desconhecido', async () => {
  const pacote = JSON.parse(readFileSync(fixture, 'utf8'));
  const extrair = (p: unknown) => importadorNfeMoc.extrair({ ...bruto, bytes: Buffer.from(JSON.stringify(p)) }, contexto);
  await expect(extrair({ paginas: pacote.paginas.slice(1) })).rejects.toThrow(/página/i);
  const alterado = structuredClone(pacote);
  alterado.paginas[0].html = alterado.paginas[0].html.replace('Descrição Erro', 'Coluna inesperada');
  await expect(extrair(alterado)).rejects.toThrow(/cabeçalho/i);
  const codigo = structuredClone(pacote);
  codigo.paginas[0].html = codigo.paginas[0].html.replace('>280</td>', '>ABC</td>');
  await expect(extrair(codigo)).rejects.toThrow(/cStat/i);
});
