import { expect, test } from 'vitest';
import { importadorAnvisaCmed } from '../../src/fontes/anvisa-cmed.ts';
import { conferirFixture } from './fixture.ts';

test('anvisa-cmed: PMC por alíquota com ponto decimal e data de publicação como início', async () => {
  await conferirFixture(importadorAnvisaCmed);
});

test('anvisa-cmed: preço com marca de nota colada ("253,31*")', async () => {
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('Cabeçalho').addRow(['Publicada em 09/12/2026 17h30min.']);
  const ws = wb.addWorksheet('Lista PMC');
  const cab = ['SUBSTÂNCIA', 'LABORATÓRIO', 'CÓDIGO GGREM', 'REGISTRO', 'EAN 1', 'PRODUTO', 'APRESENTAÇÃO', 'TIPO DE PRODUTO (STATUS DO PRODUTO)', 'REGIME DE PREÇO', 'PMC 0 %', 'PMC 17 %', 'PMC 18 %', 'PMC 20 %', 'LISTA DE CONCESSÃO DE CRÉDITO TRIBUTÁRIO (PIS/COFINS)', 'TARJA'];
  ws.addRow(cab);
  ws.addRow(['X', 'L', '559125060010017', '1562600340012', '7898605330713', 'P', 'A', 'Novo', 'Regulado', '210,25', '253,31*', '256,40*', '262,80*', 'Positiva', 'Tarja Vermelha']);
  const bytes = new Uint8Array(await wb.xlsx.writeBuffer());
  const r = await importadorAnvisaCmed.extrair({ bytes, url: 'x', extensao: 'xlsx' }, { hoje: '2026-12-19', dadosDir: '' });
  const d = r.tabelas.medicamento![0]!.dados;
  expect([d.pmc_0, d.pmc_17, d.pmc_20, d.nota_pmc]).toEqual(['210.25', '253.31', '262.8', '*']);
});
