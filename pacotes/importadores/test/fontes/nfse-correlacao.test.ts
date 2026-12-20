import ExcelJS from 'exceljs';
import { aplicarColeta } from '@indagatrix/nucleo';
import { nfseCorrelacao } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorNfseCorrelacao, localizarAnexoVIII, PAGINA_CORRELACAO } from '../../src/fontes/nfse-correlacao.ts';

const URL = `${PAGINA_CORRELACAO}/anexo_viii-tabela-correlacao-v01-02-00-20261026.xlsx/@@download/file`;
const ctx = { hoje: '2026-12-19', dadosDir: '' };
async function planilha(editar?: (s: ExcelJS.Worksheet, regra: ExcelJS.Worksheet) => void) {
  const wb = new ExcelJS.Workbook();
  const s = wb.addWorksheet('tabela geral');
  s.addRow(['Item LC 116', 'Descrição Item', 'NBS', 'DESCRIÇÃO NBS', 'COD_ATIV_SN', 'DESCRIÇÃO ATIV_SN', 'INDOP', 'Local incidência IBS', 'cClassTrib', 'nome cClassTrib']);
  s.addRow(['01.01', 'Análise e desenvolvimento de sistemas.', '1.1502.10.00', 'Serviço de projeto', 9, 'Prestação de serviços - Sujeitos ao Fator “R” – Anexo III ou V', 50101, 'local da prestação', 1, 'Situação integral']);
  s.addRow(s.getRow(2).values);
  s.addRow(['01.01', 'Análise e desenvolvimento de sistemas.', '1.1502.10.00', 'Serviço de projeto', 9, '', 50101, 'local da prestação', '200043', 'Outra classificação']);
  s.addRow(['01.02', 'Programação.', '1.1502.10.00', 'Serviço de projeto', 7, 'Outra atividade', '050101', 'local da prestação', '000001', 'Situação integral']);
  s.addRow(['99.01.01', 'Outros serviços sem incidência', null, 'Outros serviços sem incidência', null, null, null, null, null, null]);
  s.addRow(['99.05.01', 'Operações condominiais', '1.1001.90.00', 'Serviços imobiliários', 'IMP', 'Atividade impeditiva no SN', '020201', 'local do imóvel', '200046', 'Operações com bens imóveis']);
  s.mergeCells('A2:A4'); s.mergeCells('B2:B4'); s.mergeCells('C2:C4');
  const regra = wb.addWorksheet('REGRA OP NÃO ONE_EXT');
  regra.addRow(['Aplicação IndOp em operações NÃO ONEROSAS e/ou EXTERIOR']); regra.mergeCells('A1:F2');
  regra.getRow(3).values = [' P/S ONEROSA (S/N)', 'ADQ EXTERIOR (S/N)', '', ' P/S ONEROSA (S/N)', 'ADQ EXTERIOR (S/N)', ''];
  regra.getRow(4).values = ['', 'NÃO', 'SIM', '', 'NÃO', 'SIM'];
  regra.mergeCells('A3:A4'); regra.mergeCells('B3:C3'); regra.mergeCells('D3:D4'); regra.mergeCells('E3:F3');
  regra.addRow(['SIM', 100101, 100102, 'NÃO', 100201, 100201]);
  regra.addRow(['SIM', 100301, 100302, 'NÃO', 100401, 100401]);
  regra.addRow(['SIM', 100501, 100502, 'NÃO', 100601, 100601]);
  regra.mergeCells('A5:A7'); regra.mergeCells('D5:D7'); regra.mergeCells('E5:F5'); regra.mergeCells('E6:F6'); regra.mergeCells('E7:F7');
  editar?.(s, regra);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}
const extrair = async (editar?: (s: ExcelJS.Worksheet, r: ExcelJS.Worksheet) => void) => importadorNfseCorrelacao.extrair({ bytes: await planilha(editar), extensao: 'xlsx', url: URL }, ctx);

test('preserva relações muitos-para-muitos, variantes, zeros, mesclas e ocorrências repetidas', async () => {
  const r = await extrair();
  const linhas = r.tabelas.nfse_correlacao!;
  expect(linhas).toHaveLength(5);
  expect(linhas[0]).toMatchObject({ dados: { item_fonte: '01.01', lc116_codigo: '01.01', ctribnac_codigo: '', nbs: '115021000', nbs_fonte: '1.1502.10.00', atividade_sn: '09', atividade_sn_fonte: '9', cindop: '050101', cindop_fonte: '50101', cclasstrib: '000001', linhas_fonte: '[2,3]', versao_fonte: '1.02.00', data_fonte: '2026-10-26' } });
  expect(linhas[1]!.dados).toMatchObject({ cclasstrib: '200043', descricao_atividade_sn: '' });
  expect(linhas[2]!.dados.lc116_codigo).toBe('01.02');
  expect(linhas[3]!.dados).toMatchObject({ tipo_item: 'tecnico', lc116_codigo: '', ctribnac_codigo: '990101', nbs: '', cindop: '', cclasstrib: '' });
  expect(linhas[4]!.dados).toMatchObject({ ctribnac_codigo: '990501', atividade_sn_fonte: 'IMP', atividade_sn: '', descricao_atividade_sn: 'Atividade impeditiva no SN' });
  expect(linhas.every(l => !l.ato && !l.vigencia_inicio)).toBe(true);
  const { registros } = aplicarColeta(nfseCorrelacao, [], linhas, ctx.hoje, 'nfse-correlacao');
  expect(aplicarColeta(nfseCorrelacao, registros, linhas, '2026-12-20', 'nfse-correlacao').registros).toEqual(registros);
});

test('guarda as doze células da matriz especial sem inventar associação com item ou NBS', async () => {
  const regras = (await extrair()).tabelas.nfse_correlacao_regra!;
  expect(regras).toHaveLength(12);
  expect(regras.find(l => l.dados.celula_fonte === 'C5')?.dados).toMatchObject({ onerosa: 'sim', adquirente_exterior: 'sim', cindop: '100102' });
  expect(regras.filter(l => l.dados.cindop === '100201').map(l => l.dados.adquirente_exterior)).toEqual(['nao', 'sim']);
});

test('rejeita leiaute desconhecido, códigos malformados e regras incompletas', async () => {
  await expect(extrair(s => { s.getCell('E1').value = 'PS ONEROSA? (S/N)'; })).rejects.toThrow(/cabeçalho/i);
  await expect(extrair(s => { s.getCell('G2').value = '50101'; })).rejects.toThrow(/INDOP/i);
  await expect(extrair(s => { s.getCell('E2').value = 'XYZ'; })).rejects.toThrow(/atividade/i);
  await expect(extrair(s => { s.getCell('A7').value = '99.05'; })).rejects.toThrow(/item/i);
  await expect(extrair((_, r) => { r.getCell('C5').value = null; })).rejects.toThrow(/INDOP/i);
});

test('localiza a edição atual no índice RTC, incluindo links serializados, e ignora origens alheias', async () => {
  const anterior = `${PAGINA_CORRELACAO}/anexoviii-correlacaoitemnbsindopcclasstrib_ibscbs_v1-01-00.xlsx`;
  const html = `<script>window.__data={"blocks":{"html":${JSON.stringify(`<a href="${anterior}">anterior</a><a href="${URL}">atual</a><a href="${URL.replace('gov.br', 'example.org').replace('01-02', '09-00')}">externo</a>`)}}};</script>`;
  expect(localizarAnexoVIII(html)).toMatchObject({ versao: '1.02.00', data: '2026-10-26', url: URL });
  expect(() => localizarAnexoVIII('<a href="https://example.org/anexo_viii-tabela-correlacao-v09-02-00-20261026.xlsx">externo</a>')).toThrow(/Anexo VIII/i);
  expect(localizarAnexoVIII(`<a href="${anterior}">antigo</a>`).versao).toBe('1.01.00');
});
