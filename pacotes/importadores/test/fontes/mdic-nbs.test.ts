import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nbs } from '@indagatrix/tabelas';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { importadorMdicNbs, importadorRfbNebs, URL_NEBS } from '../../src/fontes/mdic-nbs.ts';

const ctx = { hoje: '2026-12-19', dadosDir: '' };
const csv = 'NBS 2.0;DESCRIÇÃO\n1.01;Construção\n1.0101;Edificações\n1.0101.1;Residenciais\n1.0101.11.00;Serviços; descrição oficial\n1.16;Reservado para possível uso futuro\n';
const extrair = (s = csv) => importadorMdicNbs.extrair({ bytes: Buffer.from(s, 'latin1'), url: 'fixture:nbs', extensao: 'csv' }, ctx);

test('preserva os códigos, níveis, acentos, semicolons e a hierarquia publicada', async () => {
  const linhas = (await extrair()).tabelas.nbs!;
  expect(linhas.map(l => l.dados.codigo)).toEqual(['101', '10101', '101011', '101011100', '116']);
  expect(linhas[3]).toMatchObject({ dados: { codigo_fonte: '1.0101.11.00', nivel: 'subposicao2', tipo_registro: 'servico', pai: '101011', descricao: 'Serviços; descrição oficial' }, vigencia_inicio: '2019-01-01' });
  const terminal = (await extrair(csv + '1.0102.00.00;Posição sem desdobramento\n')).tabelas.nbs!.at(-1);
  expect(terminal?.dados).toMatchObject({ nivel: 'posicao', pai: '101', tipo_registro: 'servico' });
  const aspas = (await extrair(csv + '1.0103.00.00;"Serviços de ""exibição"""\n')).tabelas.nbs!.at(-1);
  expect(aspas?.dados.descricao).toBe('Serviços de "exibição"');
  expect(linhas[4]!.dados.situacao).toBe('reservado');
  const { registros } = aplicarColeta(nbs, [], linhas, ctx.hoje, 'mdic-nbs');
  expect(vigenteEm(registros, '2018-12-31')).toEqual([]);
  expect(vigenteEm(registros, '2019-01-01')).toHaveLength(5);
  expect(aplicarColeta(nbs, registros, linhas, '2026-12-20', 'mdic-nbs').registros).toEqual(registros);
});

test('rejeita formato técnico, duplicação e código sem capítulo ou posição existente', async () => {
  await expect(extrair(csv + '999999999;Marcador\n')).rejects.toThrow(/código/i);
  await expect(extrair(csv + '1.01;Repetido\n')).rejects.toThrow(/duplicado/i);
  await expect(extrair(csv + '1.0201.10.00;Sem pai\n')).rejects.toThrow(/pai/i);
  await expect(extrair(csv.replace('1.0101;Edificações\n', ''))).rejects.toThrow(/pai/i);
  await expect(extrair(csv.replace('1.0101.1;Residenciais\n', ''))).rejects.toThrow(/pai/i);
  await expect(importadorMdicNbs.extrair({ bytes: Buffer.from(csv, 'latin1'), url: 'https://www.gov.br/mdic/', extensao: 'csv' }, ctx)).rejects.toThrow(/edição/i);
});

test('preserva notas com código abreviado e recusa vínculo incompatível', async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  ws.addRow(['codigo', 'codigo_fonte', 'escopo', 'texto', 'pagina_inicio', 'pagina_fim', 'url_fonte', 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim']);
  ws.addRow(['101011100', '1.0101.11', 'codigo', 'Nota oficial', '12', '12', URL_NEBS, 'Portaria Conjunta RFB/SCS nº 2.000/2018', 'Anexo II', '2019-01-01', '']);
  const dadosDir = mkdtempSync(join(tmpdir(), 'nebs-test-'));
  try {
    writeFileSync(join(dadosDir, 'nbs.csv'), 'codigo,visto_ate,vigencia_fim\n101011100,,\n', 'utf8');
    const ler = async () => importadorRfbNebs.extrair({ bytes: new Uint8Array(await wb.xlsx.writeBuffer()), url: 'fixture:nebs', extensao: 'xlsx' }, { ...ctx, dadosDir });
    expect((await ler()).tabelas.nebs![0]!.dados.codigo).toBe('101011100');
    ws.getRow(2).getCell(1).value = '101011200';
    await expect(ler()).rejects.toThrow(/vínculo/i);
    ws.getRow(2).getCell(2).value = '1.0101.12';
    await expect(ler()).rejects.toThrow(/vínculo/i);
  } finally { rmSync(dadosDir, { recursive: true, force: true }); }
});
