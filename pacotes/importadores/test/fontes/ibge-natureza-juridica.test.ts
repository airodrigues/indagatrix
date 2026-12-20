import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { naturezaJuridica } from '@indagatrix/tabelas';
import { digitoNaturezaJuridica, importadorNaturezaJuridica, edicoesNaturezaJuridica, URL_DREI_EIRELI } from '../../src/fontes/ibge-natureza-juridica.ts';

const ctx = { hoje: '2026-12-20', dadosDir: '' };
const atual = edicoesNaturezaJuridica['2021'];
const linha = {
  codigo: '1015', codigo_formatado: '101-5', grupo: '1', descricao_grupo: 'Administração Pública',
  descricao: 'Órgão Público do Poder Executivo Federal', versao_fonte: '2021', url_fonte: atual.url,
  url_ato: edicoesNaturezaJuridica['2018'].ato, ato: 'Resolução CONCLA nº 1/2018', vigencia_inicio: atual.inicio,
};

async function extrair(linhas: Record<string, string>[], url = 'fixture:natureza-juridica') {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  const campos = [...naturezaJuridica.campos, 'ato', 'vigencia_inicio', 'vigencia_fim'];
  ws.addRow(campos);
  for (const r of linhas) ws.addRow(campos.map(c => r[c] ?? ''));
  return importadorNaturezaJuridica.extrair({ bytes: new Uint8Array(await wb.xlsx.writeBuffer()), url, extensao: 'xlsx' }, ctx);
}

test('valida dígito e conserva identidade formatada, grupo e data da versão', async () => {
  expect(['101', '104', '330', '412', '503'].map(digitoNaturezaJuridica)).toEqual(['5', '0', '1', '0', '7']);
  const r = await extrair([linha]);
  expect(r.tabelas.natureza_juridica![0]).toMatchObject({ dados: { codigo: '1015', codigo_formatado: '101-5', grupo: '1', versao_fonte: '2021' }, vigencia_inicio: '2021-11-17' });
  await expect(extrair([{ ...linha, codigo: '1014', codigo_formatado: '101-4' }])).rejects.toThrow(/dígito/i);
  await expect(extrair([{ ...linha, grupo: '2' }])).rejects.toThrow(/grupo/i);
  await expect(extrair([{ ...linha, url_fonte: 'https://example.com/fonte.pdf' }])).rejects.toThrow(/fonte/i);
});

test('preserva os dígitos publicados em 2016 e os corrigidos na retificação de 2017', async () => {
  const registro = { ...linha, codigo: '3306', codigo_formatado: '330-6', grupo: '3', descricao_grupo: 'Entidades sem Fins Lucrativos', descricao: 'Organização Social (OS)' };
  const original = edicoesNaturezaJuridica['2016'];
  const corrigida = edicoesNaturezaJuridica['2016-retificada'];
  const r = await extrair([
    { ...registro, versao_fonte: '2016', url_fonte: original.url, url_ato: original.ato, vigencia_inicio: original.inicio, vigencia_fim: original.fim },
    { ...registro, codigo: '3301', codigo_formatado: '330-1', versao_fonte: '2016-retificada', url_fonte: corrigida.url, url_ato: corrigida.ato, vigencia_inicio: corrigida.inicio, vigencia_fim: corrigida.fim },
  ]);
  expect(r.tabelas.natureza_juridica!.map(l => l.dados.codigo)).toEqual(['3306', '3301']);
  expect(r.tabelas.natureza_juridica!.map(l => l.vigencia_fim)).toEqual(['2017-02-14', '2018-11-19']);
  await expect(extrair([{ ...registro, codigo: '3306', codigo_formatado: '330-6', versao_fonte: '2016-retificada', url_fonte: corrigida.url, url_ato: corrigida.ato, vigencia_inicio: corrigida.inicio, vigencia_fim: corrigida.fim }])).rejects.toThrow(/dígito/i);
});

test('distingue transformação legal de EIRELI e atualização cadastral da classificação CONCLA', async () => {
  const eireli = { ...linha, codigo: '2305', codigo_formatado: '230-5', grupo: '2', descricao_grupo: 'Entidades Empresariais', descricao: 'Empresa Individual de Responsabilidade Limitada (de Natureza Empresária)',
    data_transformacao_eireli: '2021-08-27', data_atualizacao_cnpj: '2022-12-10', url_situacao_cnpj: URL_DREI_EIRELI };
  const r = await extrair([eireli]);
  expect(r.tabelas.natureza_juridica![0]).toMatchObject({ dados: { data_transformacao_eireli: '2021-08-27', data_atualizacao_cnpj: '2022-12-10' }, vigencia_inicio: '2021-11-17' });
  await expect(extrair([{ ...eireli, data_atualizacao_cnpj: '' }])).rejects.toThrow(/EIRELI/i);
  await expect(extrair([{ ...linha, data_atualizacao_cnpj: '2022-12-10' }])).rejects.toThrow(/EIRELI/i);
});

test('rejeita intervalos incoerentes, duplicatas e edição incompleta na coleta real', async () => {
  await expect(extrair([{ ...linha, vigencia_inicio: '2021-09-20' }])).rejects.toThrow(/vigência/i);
  await expect(extrair([linha, linha])).rejects.toThrow(/duplicad/i);
  await expect(extrair([linha], importadorNaturezaJuridica.url)).rejects.toThrow(/quantidade/i);
});
