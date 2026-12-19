import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import ExcelJS from 'exceljs';
import { importadorNfseCindop, localizarCindop, PAGINA_CINDOP } from '../../src/fontes/nfse-cindop.ts';

const bytes = readFileSync(new URL('../fixtures/nfse-cindop/bruto.xlsx', import.meta.url));
const URL_V103 = `${PAGINA_CINDOP}/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx/@@download/file`;
const extrair = (arquivo: Uint8Array = bytes, url = URL_V103) => importadorNfseCindop.extrair(
  { bytes: arquivo, url, extensao: 'xlsx' }, { hoje: '2026-12-19', dadosDir: '' },
);

async function editar(alterar: (ws: ExcelJS.Worksheet) => void) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(bytes as unknown as ArrayBuffer);
  alterar(wb.getWorksheet('cIndOp Public')!);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

test('preserva código de seis dígitos, categoria, campos da operação, referência e indicadores', async () => {
  const r = await extrair();
  expect(r.rejeitados).toEqual([]);
  expect(r.tabelas.cindop).toHaveLength(9);
  const porCodigo = (codigo: string) => r.tabelas.cindop!.find((l) => l.dados.codigo === codigo);
  expect(porCodigo('010101')).toMatchObject({
    ato: 'Lei Complementar nº 214/2025, Art. 11, I',
    dados: { tipo_operacao: 'Bem Móvel Material', caracteristica_fornecimento: 'Presencial, com retirada no estabelecimento do fornecedor',
      dispositivo_legal: 'Art. 11, I', ind_nfe: '', ind_nfse: 'S', ind_nfse_via: '', versao_fonte: '1.03.00', url_fonte: URL_V103 },
  });
  expect(porCodigo('010101')?.vigencia_inicio).toBeUndefined();
  expect(porCodigo('010101')?.dados.observacao).toContain('locação');
  expect(porCodigo('010104')?.dados).toMatchObject({ ind_nfe: 'S', ind_nfse: '', local_incidencia_ibs_nfse: '-' });
  expect(porCodigo('010201')?.dados).toMatchObject({ ind_nfe: '', ind_nfse: '', ind_nfse_via: '', local_incidencia_ibs_nfse: '-' });
  expect(porCodigo('020102')?.dados.tipo_operacao).toContain('BICE');
  expect(porCodigo('030101')?.dados.caracteristica_fornecimento).toContain('exclusivamente prestados fisicamente sobre a pessoa ou integralmente');
  expect(porCodigo('080101')?.dados).toMatchObject({ ind_nfse_via: 'S', ind_nfse: '', local_incidencia_ibs_nfse: 'Localização do Trecho (NFS-e Via)' });
  expect(porCodigo('100201')?.dados.tipo_operacao).toContain('operações não onerosas');
  expect(porCodigo('100501')?.dados.ind_nfse).toBe('S');
});

test('código numérico formatado mantém zeros; linha parcial, código inválido e duplicata interrompem a coleta', async () => {
  const numerico = await editar((ws) => { ws.getCell('A2').value = 10101; ws.getCell('A2').numFmt = '000000'; });
  expect((await extrair(numerico)).tabelas.cindop?.[0]?.dados.codigo).toBe('010101');
  await expect(extrair(await editar((ws) => { ws.getCell('A2').value = '10101'; }))).rejects.toThrow(/código/i);
  await expect(extrair(await editar((ws) => { ws.getCell('A2').value = null; }))).rejects.toThrow(/código/i);
  await expect(extrair(await editar((ws) => { ws.addRow(ws.getRow(2).values); }))).rejects.toThrow(/duplicado/i);
});

test('cabeçalhos são identificados sem confundir os indicadores NFS-e e NFS-e Via', async () => {
  const trocado = await editar((ws) => {
    for (let i = 1; i <= ws.rowCount; i++) {
      const g = ws.getCell(i, 7).value;
      ws.getCell(i, 7).value = ws.getCell(i, 8).value;
      ws.getCell(i, 8).value = g;
    }
  });
  expect((await extrair(trocado)).tabelas.cindop?.[0]?.dados).toMatchObject({ ind_nfe: '', ind_nfse: 'S' });
  await expect(extrair(await editar((ws) => { ws.getCell('H1').value = 'indNFSe Via'; }))).rejects.toThrow(/cabeçalho|coluna/i);
  await expect(extrair(await editar((ws) => { ws.getCell('B2').value = null; }))).rejects.toThrow(/tipo_operacao|tipo de operação/i);
  await expect(extrair(await editar((ws) => { ws.getCell('G2').value = 'X'; }))).rejects.toThrow(/indicador|ind_nfe/i);
  const explicito = await extrair(await editar((ws) => { ws.getCell('G2').value = 'N'; }));
  expect(explicito.tabelas.cindop?.[0]?.dados.ind_nfe).toBe('N');
});

test('seleciona a versão mais nova do Anexo VII no índice oficial, inclusive em bloco HTML serializado', async () => {
  const links = `<a href="${PAGINA_CINDOP}/anexovii-indop_ibscbs_v1-02-00.xlsx">anterior</a><a href="${PAGINA_CINDOP}/anexovii-indop_ibscbs_v1-03-00-nt009.xlsx">atual</a><a href="${PAGINA_CINDOP}/anexoviii-correlacaoitemnbsindopcclasstrib_ibscbs_v9-00-00.xlsx">outro anexo</a>`;
  const serializado = JSON.stringify(links).replaceAll('/', '\\u002F').replaceAll('<', '\\u003C');
  const html = `<script>window.__data={"state":undefined,"blocks":{"html":${serializado}},"items":[{"url":"${PAGINA_CINDOP}/anexovii-indop_ibscbs_v9-00-00.xlsx"}]};</script>`;
  expect(localizarCindop(html)).toMatchObject({ url: URL_V103, versao: '1.03.00' });
  expect(localizarCindop(`${links}<a href="${PAGINA_CINDOP}/anexovii-indop_ibscbs_v1-10-00.xlsx">nova</a>`).versao).toBe('1.10.00');
  expect(() => localizarCindop('<a href="https://exemplo.com/anexovii-indop_ibscbs_v9-00-00.xlsx">indevido</a>')).toThrow(/Anexo VII/i);
  const requisicoes: string[] = [];
  const f = (async (u: string) => {
    requisicoes.push(u);
    return u === PAGINA_CINDOP ? new Response(html) : new Response(new Uint8Array([0x50, 0x4b, 3, 4]));
  }) as unknown as typeof fetch;
  const download = await importadorNfseCindop.baixar({ fetch: f, hoje: '2026-12-19' });
  expect(download).toMatchObject({ url: URL_V103, extensao: 'xlsx' });
  expect(requisicoes).toEqual([PAGINA_CINDOP, URL_V103]);
});

test('alteração de estrutura ou planilha sem registros é rejeitada; fixture offline conserva a origem', async () => {
  await expect(extrair(await editar((ws) => { ws.spliceColumns(9, 2); }))).rejects.toThrow(/cabeçalho|coluna/i);
  await expect(extrair(await editar((ws) => {
    for (let i = 2; i <= ws.rowCount; i++) ws.getRow(i).eachCell((cel) => { cel.value = null; });
  }))).rejects.toThrow(/nenhum|vazia/i);
  const r = await extrair(bytes, 'fixture:nfse-cindop');
  expect(r.tabelas.cindop![0]?.dados).toMatchObject({ versao_fonte: '', url_fonte: 'fixture:nfse-cindop' });
});
