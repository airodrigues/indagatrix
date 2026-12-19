import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { cst } from '@indagatrix/tabelas';
import { importadorRfbCst } from '../../src/fontes/rfb-cst.ts';

const bytes = readFileSync(new URL('../fixtures/rfb-cst-manual/bruto.xlsx', import.meta.url));
const extrair = (bruto: Uint8Array = bytes) => importadorRfbCst.extrair({ bytes: bruto, extensao: 'xlsx', url: 'fixture:rfb-cst' }, { hoje: '2026-12-19', dadosDir: '' });

test('transcrição oficial preserva zeros, tributo, ato e data; chaves e partições isoladas', async () => {
  const r = await extrair();
  const linhas = r.tabelas.cst!;
  expect(r.rejeitados).toEqual([]);
  expect(linhas).toHaveLength(80);
  for (const [sistema, total] of [['ipi', 14], ['pis', 33], ['cofins', 33]] as const) {
    expect(linhas.filter((l) => l.dados.sistema === sistema)).toHaveLength(total);
  }
  const registros = linhas.map((l) => cst.esquema.parse(l.dados));
  expect(new Set(registros.map(cst.chave)).size).toBe(80);
  expect(registros.filter((l) => l.codigo === '01').map(cst.arquivo).sort()).toEqual(['cst-cofins.csv', 'cst-ipi.csv', 'cst-pis.csv']);
  expect(linhas.find((l) => l.dados.sistema === 'ipi' && l.dados.codigo === '00')).toMatchObject({ vigencia_inicio: '2010-04-01', ato: expect.stringContaining('1.009/2010') });
});

test('planilha federal incompleta ou com sistema de outra fonte é rejeitada integralmente', async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ArrayBuffer);
  wb.getWorksheet('dados')!.getRow(2).getCell(1).value = 'icms';
  await expect(extrair(new Uint8Array(await wb.xlsx.writeBuffer()))).rejects.toThrow(/federal|sistema/i);
  wb.getWorksheet('dados')!.spliceRows(2, 14);
  await expect(extrair(new Uint8Array(await wb.xlsx.writeBuffer()))).rejects.toThrow(/incompleta|IPI/i);
});

test('rejeita duas vigências sobrepostas no mesmo código do mesmo sistema', async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ArrayBuffer);
  const ws = wb.getWorksheet('dados')!;
  const versao = ws.addRow(ws.getRow(2).values);
  versao.getCell(8).value = '2025-01-01';
  versao.getCell(12).value = '2025-01-01';
  await expect(extrair(new Uint8Array(await wb.xlsx.writeBuffer()))).rejects.toThrow(/sobreposição/);
});
