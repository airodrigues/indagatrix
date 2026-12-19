import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { cbenef } from '@indagatrix/tabelas';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { extrairCbenefXlsx, extrairCbenefGo, registroCbenef } from '../../src/fontes/cbenef.ts';
import { importadoresCbenefManuais, manuaisCbenef } from '../../src/fontes/cbenef-manual.ts';

const fixture = (uf: string) => readFileSync(new URL(`../fixtures/sefaz-${uf}-cbenef/bruto.xlsx`, import.meta.url));

test('SP e ES conservam marcadores, CST, Simples Nacional, descrições e datas', async () => {
  const sp = await extrairCbenefXlsx(fixture('sp'), 'SP', 'fixture:sp');
  expect(sp).toHaveLength(4);
  expect(sp[0]?.dados).toMatchObject({ tipo_registro: 'sem-preenchimento', codigo: '', csts: '00;02;10;15;60;61', simples_nacional: 'SIM' });
  expect(sp[1]?.dados.tipo_registro).toBe('sem-cbenef');
  expect(sp.find((r) => r.dados.codigo === 'SP099090')?.dados.descricao).toContain('decisão judicial');
  const es = await extrairCbenefXlsx(fixture('es'), 'ES', 'fixture:es');
  const energia = es.find((r) => r.dados.codigo === 'ES100001');
  expect(energia).toMatchObject({ vigencia_inicio: '2018-03-01', vigencia_fim: '2032-12-31', dados: { csts: '30;40', simples_nacional: 'SIM' } });
  expect(energia?.dados.base_legal).toContain('Convênio ICMS 190/17');
  expect(es.filter((r) => r.dados.codigo === 'ES100044')).toHaveLength(2);
});

test('RS preserva datas numéricas DDMMYYYY, textos NFA-e e redações encerradas', async () => {
  const rs = await extrairCbenefXlsx(fixture('rs'), 'RS', 'fixture:rs');
  const leite = rs.filter((r) => r.dados.codigo === 'RS051019');
  expect(leite.map((r) => [r.vigencia_inicio, r.vigencia_fim])).toEqual([['2016-10-01', '2019-12-31'], ['2020-01-01', '2024-04-30']]);
  expect(rs.find((r) => r.dados.codigo === 'RS051001')?.dados.descricao_nfa).toContain('ISENÇÃO');
  const { registros } = aplicarColeta(cbenef, [], rs, '2026-12-19', 'sefaz-rs-cbenef');
  expect(vigenteEm(registros, '2026-12-19').some((r) => r.codigo === 'RS051019')).toBe(false);
});

test('recusa dados de outra UF, CST desconhecido, duplicata e cabeçalho alterado', async () => {
  expect(() => registroCbenef('SP', { codigo: 'ES100001', descricao: 'teste', indicadores: { '00': 'SIM' } }, 'fixture:sp')).toThrow(/UF|código/i);
  expect(() => registroCbenef('SP', { codigo: 'SP000001', descricao: 'teste', indicadores: { '99': 'SIM' } }, 'fixture:sp')).toThrow(/CST/i);
  const w = new ExcelJS.Workbook();
  await w.xlsx.load(fixture('sp') as unknown as ArrayBuffer);
  const ws = w.worksheets[0]!;
  ws.addRow(ws.getRow(4).values);
  await expect(extrairCbenefXlsx(new Uint8Array(await w.xlsx.writeBuffer()), 'SP', 'fixture:sp')).rejects.toThrow(/duplicad/i);
  ws.getCell('A1').value = 'Outra coluna';
  await expect(extrairCbenefXlsx(new Uint8Array(await w.xlsx.writeBuffer()), 'SP', 'fixture:sp')).rejects.toThrow(/cabeçalho/i);
});

test('UFs usam partições próprias, e uma regra futura conserva sua data e condição', () => {
  const r = registroCbenef('SP', { codigo: 'SP000001', descricao: 'teste', indicadores: { '20': 'SIM', '40': 'NÃO', '51': '' }, inicio: '01/01/2027' }, 'fixture:sp');
  expect(r.dados).toMatchObject({ csts: '20', cst_indicadores: '{"20":"SIM","40":"NÃO","51":""}', inicio: '2027-01-01' });
  expect(cbenef.arquivo(r.dados)).toBe('cbenef-sp.csv');
  expect(cbenef.arquivo({ uf: 'ES' })).toBe('cbenef-es.csv');
  const { registros } = aplicarColeta(cbenef, [], [r], '2026-12-19', 'fixture:sp');
  expect(vigenteEm(registros, '2026-12-19')).toHaveLength(0);
});

test('GO preserva vigência histórica, revogação e acréscimos do consolidado', () => {
  const html = readFileSync(new URL('../fixtures/sefaz-go-cbenef/bruto.html', import.meta.url), 'utf8');
  const r = extrairCbenefGo(html, 'fixture:go');
  expect(r.find((l) => l.dados.codigo === 'GO811023')).toMatchObject({ vigencia_inicio: '2023-01-01', vigencia_fim: '2023-06-21', dados: { situacao_fonte: 'revogado' } });
  expect(r.find((l) => l.dados.codigo === 'GO800026')).toMatchObject({ vigencia_inicio: '2024-09-16', dados: { codigo: 'GO800026' } });
  expect(r.find((l) => l.dados.codigo === 'GO890002')).toMatchObject({ dados: { situacao_fonte: 'sem-vigencia' } });
});

test('transcrições DF, PR e SC conservam as particularidades do leiaute oficial', async () => {
  const ctx = { hoje: '2026-12-19', dadosDir: '.' };
  const extrair = async (uf: string) => {
    const imp = importadoresCbenefManuais.find((i) => i.id === `manual-cbenef-${uf}`)!;
    return (await imp.extrair(await imp.baixar({ fetch, hoje: ctx.hoje }), ctx)).tabelas.cbenef!;
  };
  const df = await extrair('df');
  expect(df.find((r) => r.dados.codigo === 'DF814104')?.vigencia_fim).toBe('2026-09-30');
  expect(df.find((r) => r.dados.codigo === 'DF817512')?.dados.csts).toBe('');
  const pr = await extrair('pr');
  expect(pr.find((r) => r.dados.codigo === 'PR810086')?.vigencia_fim).toBe('2018-08-02');
  expect(pr.find((r) => r.dados.codigo === 'PR820061')?.dados).toMatchObject({ inicio_fonte: '45383', inicio: '' });
  const sc = await extrair('sc');
  expect(sc.filter((r) => r.dados.codigo === 'SC800022')).toHaveLength(2);
  expect(sc.find((r) => r.dados.codigo === 'SC999999')?.dados.tipo_registro).toBe('codigo');
  expect(manuaisCbenef.find((d) => d.nomeModelo === 'cbenef-rj')?.validar(df[1]!.dados, ctx)).toMatch(/UF/);
});
