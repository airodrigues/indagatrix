import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { isNcm } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorNfeNcmIs, importadorNfeCclassTribIs, localizarTabelaIs } from '../../src/fontes/nfe-is.ts';

const ncm = readFileSync(new URL('../fixtures/nfe-ncmis/bruto.xlsx', import.meta.url));
const classes = readFileSync(new URL('../fixtures/nfe-cclasstribis/bruto.xlsx', import.meta.url));
const extrairNcm = (bytes: Uint8Array = ncm) => importadorNfeNcmIs.extrair({ bytes, url: 'fixture:nfe-ncmis', extensao: 'xlsx' }, { hoje: '2026-12-19', dadosDir: '' });
const extrairClasses = (bytes: Uint8Array = classes) => importadorNfeCclassTribIs.extrair({ bytes, url: 'fixture:nfe-cclasstribis', extensao: 'xlsx' }, { hoje: '2026-12-19', dadosDir: '' });

async function editar(bytes: Uint8Array, f: (w: ExcelJS.Workbook) => void) {
  const w = new ExcelJS.Workbook();
  await w.xlsx.load(bytes as unknown as ArrayBuffer);
  f(w);
  return new Uint8Array(await w.xlsx.writeBuffer());
}

test('preserva NCM e EXTIPI, alíquota específica e unidade, zero e alíquota variável', async () => {
  const r = await extrairNcm();
  expect(r.rejeitados).toEqual([]);
  const produtos = r.tabelas.is_ncm!;
  expect(produtos).toHaveLength(13);
  const produto = (codigo: string, ex = '') => produtos.find((l) => l.dados.ncm === codigo && l.dados.ex_tipi === ex)!;
  expect(produto('22084000').dados.aliquota_ad_valorem).toBe('20');
  expect(produto('22084000', '01').dados.aliquota_ad_valorem).toBe('24');
  expect(produto('24021000', '01')).toMatchObject({ vigencia_inicio: '2027-02-02', vigencia_fim: '2027-12-31', dados: { aliquota_ad_valorem: '66.7', aliquota_especifica: '3.5', unidade_tributavel: '20UN', ind_ad_rem: '1', regra_base_calculo: 'VR-VAREJO-15', fator_importacao: '1' } });
  expect(produto('24022000', '01').dados.aliquota_especifica).toBe('');
  expect(produto('26011100').dados).toMatchObject({ aliquota_ad_valorem: '0', linha_anexo: 'MIN' });
  expect(produto('87032100').dados).toMatchObject({ aliquota_ad_valorem: '', regra_aliquota: 'Alíquota-base + Ajustes Lei 15.588/2026', fator_importacao: '1.17' });
  const { registros } = aplicarColeta(isNcm, [], produtos.map((l) => ({ ...l, dados: isNcm.esquema.parse(l.dados) })), '2026-12-19', 'nfe-ncmis');
  expect(vigenteEm(registros, '2026-12-19')).toHaveLength(0);
  expect(vigenteEm(registros, '2027-02-02')).toHaveLength(13);
  expect(vigenteEm(registros, '2028-01-01').some((l) => l.ncm === '24022000' && l.ex_tipi === '')).toBe(false);
});

test('valida CST e cClassTribIS, condições, redução, base de cálculo e anomalia de tipo na fonte', async () => {
  const r = await extrairClasses();
  expect(r.tabelas.cst_is).toHaveLength(5);
  expect(r.tabelas.cclass_is).toHaveLength(8);
  const c = (codigo: string) => r.tabelas.cclass_is!.find((l) => l.dados.codigo === codigo)!;
  expect(c('000006').dados).toMatchObject({ cst: '000', ncm_aplicavel: 'não se aplica', tipo_aliquota: 'Do cClassIS', aliquota_ad_valorem: '0.5', regra_base_calculo: 'RECEITA-PROPRIA' });
  expect(c('200010')).toMatchObject({ vigencia_fim: '2027-12-31', dados: { percentual_reducao: '100', ncm_aplicavel: '2601; 2701; 2709; 2711' } });
  expect(c('200013').dados).toMatchObject({ regra_reducao: '', regra_reducao_fonte: '2026-12-18', tipo_regra_reducao: 'data' });
  expect(c('200014').dados.regra_reducao).toContain('50.000 litros de álcool, 40%');
  expect(c('410008').dados.descricao).toContain('Caminhão');
  expect(c('550004').dados.ind_trib_regular).toBe('1');
});

test('recusa código inválido, EXTIPI duplicado, datas invertidas e alíquota com tipo inválido', async () => {
  await expect(extrairNcm(await editar(ncm, (w) => { w.worksheets[0]!.getCell('A2').value = '2202100'; }))).rejects.toThrow();
  await expect(extrairNcm(await editar(ncm, (w) => { w.worksheets[0]!.addRow(w.worksheets[0]!.getRow(2).values); }))).rejects.toThrow(/repetida|duplicada|sobreposição/i);
  await expect(extrairNcm(await editar(ncm, (w) => { w.worksheets[0]!.getCell('O2').value = '2027-01-01'; }))).rejects.toThrow(/vigência|intervalo/i);
  await expect(extrairNcm(await editar(ncm, (w) => { w.worksheets[0]!.getCell('E2').value = '8%'; }))).rejects.toThrow();
});

test('recusa alterações de cabeçalho, prefixo inválido e vínculo com CST divergente', async () => {
  await expect(extrairNcm(await editar(ncm, (w) => { w.worksheets[0]!.getCell('E1').value = 'outra coluna'; }))).rejects.toThrow(/cabeçalho|coluna/i);
  await expect(extrairClasses(await editar(classes, (w) => { w.getWorksheet('cClassIS')!.getCell('A2').value = '200'; }))).rejects.toThrow(/CST/i);
  await expect(extrairClasses(await editar(classes, (w) => { w.getWorksheet('cClassIS')!.getCell('J2').value = '870'; }))).rejects.toThrow();
});

test('descobre links oficiais das duas tabelas pelo título do catálogo', () => {
  const portal = 'https://www.nfe.fazenda.gov.br/portal/';
  const html = '<a href="exibirArquivo.aspx?conteudo=abc"><span class="tituloConteudo">Tabela de NCM do Imposto Seletivo - Publicada em 18/12/2026</span></a><a href="exibirArquivo.aspx?conteudo=def"><span class="tituloConteudo">Tabela de Classificação Tributária do Imposto Seletivo - Publicada em 18/12/2026</span></a>';
  expect(localizarTabelaIs(html, 'ncm')).toBe(`${portal}exibirArquivo.aspx?conteudo=abc`);
  expect(localizarTabelaIs(html, 'classe')).toBe(`${portal}exibirArquivo.aspx?conteudo=def`);
  expect(() => localizarTabelaIs(html.replace('exibirArquivo.aspx?conteudo=abc', 'https://exemplo.com/a'), 'ncm')).toThrow(/oficial/i);
});
