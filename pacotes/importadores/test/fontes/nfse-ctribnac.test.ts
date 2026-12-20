import ExcelJS from 'exceljs';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { ctribnac } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorNfseCtribnac, localizarAnexoB, PAGINA_CTRIBNAC } from '../../src/fontes/nfse-ctribnac.ts';

const URL = `${PAGINA_CTRIBNAC}/anexo-b-nbs2-lista-servico-nacional-snnfse-v1.01-20260122.xlsx/@@download/file`;
const contexto = { hoje: '2026-12-19', dadosDir: '' };

async function planilha(editar?: (ws: ExcelJS.Worksheet) => void) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('LISTA.SERV.NAC.');
  ws.addRow(['CÓDIGO DE TRIBUTAÇÃO NACIONAL', 'ITEM', 'SUBITEM', 'DESDOBRO NACIONAL', 'DESCRIÇÃO']);
  ws.addRow([null, 1, 0, 0, 'Serviços de Informática e congêneres.']);
  ws.addRow([null, 1, 3, 0, 'Processamento, armazenamento ou hospedagem de dados.']);
  ws.addRow([10301, 1, 3, 1, 'Processamento de dados.']);
  ws.getCell('A4').numFmt = '000000';
  ws.addRow(['010302', '01', '03', '02', { richText: [{ text: 'Armazenamento ' }, { text: 'ou hospedagem de dados.' }] }]);
  ws.addRow([null, 99, 0, 0, 'Serviços sem a incidência de ISSQN e ICMS']);
  ws.addRow([null, 99, 1, 0, 'Serviços sem a incidência de ISSQN e ICMS']);
  ws.addRow([990101, 99, 1, 1, 'Serviços sem a incidência de ISSQN e ICMS']);
  editar?.(ws);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

const extrair = async (editar?: (ws: ExcelJS.Worksheet) => void) => importadorNfseCtribnac.extrair({ bytes: await planilha(editar), url: URL, extensao: 'xlsx' }, contexto);

test('distingue o código nacional de seis dígitos, a estrutura de origem e a associação expressa à LC 116', async () => {
  const r = await extrair();
  expect(r.rejeitados).toEqual([]);
  expect(r.tabelas.ctribnac!.map(l => l.dados.codigo)).toEqual(['010301', '010302', '990101']);
  expect(r.tabelas.ctribnac![0]).toMatchObject({ dados: { codigo_fonte: '10301', item: '01', subitem: '03', desdobro_nacional: '01', pai: '01.03', lc116_codigo: '01.03', tipo_registro: 'servico', versao_fonte: '1.01', data_fonte: '2026-01-22', url_fonte: URL } });
  expect(r.tabelas.ctribnac![1]!.dados).toMatchObject({ codigo_fonte: '010302', descricao: 'Armazenamento ou hospedagem de dados.' });
  expect(r.tabelas.ctribnac![2]!.dados).toMatchObject({ pai: '99.01', lc116_codigo: '', tipo_registro: 'tecnico' });
  expect(r.tabelas.ctribnac_grupo!.map(l => [l.dados.codigo, l.dados.nivel, l.dados.pai, l.dados.lc116_codigo])).toEqual([
    ['01', 'item', '', '01'], ['01.03', 'subitem', '01', '01.03'], ['99', 'item', '', ''], ['99.01', 'subitem', '99', ''],
  ]);
  const linhas = r.tabelas.ctribnac!;
  expect(linhas.every(l => !l.vigencia_inicio && !l.ato)).toBe(true);
  const { registros } = aplicarColeta(ctribnac, [], linhas, contexto.hoje, 'nfse-ctribnac');
  expect(vigenteEm(registros, '2026-01-22')).toEqual([]);
  expect(vigenteEm(registros, contexto.hoje)).toHaveLength(3);
  expect(aplicarColeta(ctribnac, registros, linhas, '2026-12-20', 'nfse-ctribnac').registros).toEqual(registros);
});

test('aceita mesclas verticais de item e subitem e preserva os grupos sem código nacional', async () => {
  const r = await extrair(ws => { ws.mergeCells('B2:B5'); ws.mergeCells('C3:C5'); });
  expect(r.tabelas.ctribnac!.map(l => l.dados.codigo)).toEqual(['010301', '010302', '990101']);
  expect(r.tabelas.ctribnac_grupo).toHaveLength(4);
  await expect(extrair(ws => ws.mergeCells('A4:A5'))).rejects.toThrow(/mescla/i);
});

test('rejeita perda de zeros, código incompatível, grupo sem pai, duplicata e linha parcial', async () => {
  await expect(extrair(ws => { ws.getCell('A4').value = '10301'; })).rejects.toThrow(/código/i);
  await expect(extrair(ws => { ws.getCell('A4').value = 10302; })).rejects.toThrow(/código/i);
  await expect(extrair(ws => { ws.getCell('A3').value = 10300; })).rejects.toThrow(/grupo/i);
  await expect(extrair(ws => { ws.getRow(3).eachCell(c => { c.value = null; }); })).rejects.toThrow(/pai/i);
  await expect(extrair(ws => { ws.addRow(ws.getRow(4).values); })).rejects.toThrow(/duplicado/i);
  await expect(extrair(ws => { ws.getCell('D4').value = null; })).rejects.toThrow(/desdobro/i);
  await expect(extrair(ws => { ws.getCell('E4').value = null; })).rejects.toThrow(/descrição/i);
  await expect(extrair(ws => { ws.getCell('C1').value = 'ITEM'; })).rejects.toThrow(/cabeçalho/i);
});

test('identifica somente o Anexo B de produção publicado no índice e ordena versões numericamente', async () => {
  const atual = URL.replace('/@@download/file', '');
  const novo = atual.replace('v1.01-20260122', 'v1.10-20261201');
  const links = `<a href="${atual}">atual</a><a href="${novo}">novo</a><a href="${novo.replace('documentacao-atual', 'producao-restrita').replace('v1.10', 'v9.00')}">restrito</a>`;
  const html = `<script>window.__data={"state":undefined,"blocks":{"html":${JSON.stringify(links).replaceAll('/', '\\u002F')}},"items":[{"url":"${novo.replace('v1.10', 'v9.00')}"}]};</script>`;
  expect(localizarAnexoB(html)).toMatchObject({ versao: '1.10', data: '2026-12-01', url: `${novo}/@@download/file` });
  expect(() => localizarAnexoB('<a href="https://example.com/anexo-b-nbs2-lista-servico-nacional-snnfse-v9.00-20261201.xlsx">externo</a>')).toThrow(/Anexo B/i);
  const requisicoes: string[] = [];
  const fetch = (async (u: string) => { requisicoes.push(u); return u === PAGINA_CTRIBNAC ? new Response(html) : new Response(new Uint8Array([0x50, 0x4b, 3, 4])); }) as unknown as typeof globalThis.fetch;
  expect(await importadorNfseCtribnac.baixar({ fetch, hoje: contexto.hoje })).toMatchObject({ url: `${novo}/@@download/file`, extensao: 'xlsx' });
  expect(requisicoes).toEqual([PAGINA_CTRIBNAC, `${novo}/@@download/file`]);
});
