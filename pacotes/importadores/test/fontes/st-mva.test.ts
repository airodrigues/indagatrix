import { expect, test } from 'vitest';
import ExcelJS from 'exceljs';
import { extrairPlanilhaPnst, extrairPlanilhaCombustivel, extrairPbSt, extrairAmSt, normalizarValorMva, selecionarPublicacaoCombustivel, importadoresMvaCombustivel, importadoresMvaEstadual, pacotePlanilha } from '../../src/fontes/st-mva.ts';

test('Anexo 05 PB conserva a transcrição vinculada à edição oficial', () => {
  expect(importadoresMvaEstadual.map(i => i.id)).toContain('st-mva-estadual-pb');
  expect(() => extrairPbSt(Buffer.from('%PDF-1.7 edição diversa'))).toThrow(/edição ou hash desconhecido/);
});

test('AM separa a redação original e consolidada e exclui o anexo de antecipação', () => {
  const versao = (id: string, valor: string) => `<div id="${id}">${Array.from({ length: 26 }, (_, i) => `<div class="anexo"><p class="titulo_padrao">ANEXO ${['I','II'][i] ?? i + 1}</p><p class="titulo_padrao_descricao">Segmento</p><table><tr><th>ITEM</th><th>CEST</th><th>NCM/SH</th><th>DESCRIÇÃO</th><th>MVA</th></tr><tr><td>1.</td><td>01.001.00</td><td>3815.12.10</td><td>Produto</td><td><p class="v2_nota_nova_redacao">Nota legal</p><p>${valor}%</p></td></tr></table></div>`).join('')}</div>`;
  const r = extrairAmSt(versao('multivigente', '99') + versao('vigente', '30') + versao('original', '20'));
  expect(r.tabelas.st_mva_item).toHaveLength(48);
  expect(r.tabelas.st_mva_valor!.map(v => v.dados)).toEqual(expect.arrayContaining([
    expect.objectContaining({ valor: '30', versao: 'Lei 6.108/2022 — redação consolidada', condicao: 'Nota legal 30%' }),
    expect.objectContaining({ valor: '20', versao: 'Lei 6.108/2022 — redação original', inicio_fonte: '2022-12-23' }),
  ]));
  expect(r.tabelas.st_mva_valor!.some(v => (v.dados as { valor: string }).valor === '99')).toBe(false);
});

test('registra também as duas fontes legadas, recusando arquivo XLS de edição desconhecida', async () => {
  expect(importadoresMvaCombustivel).toHaveLength(27);
  const imp = importadoresMvaCombustivel.find(i => i.id === 'confaz-st-mva-combustivel-es')!;
  const bytes = pacotePlanilha({ uf: 'ES', url: 'https://www.confaz.fazenda.gov.br/exemplo.xls', versao: '001', inicio: '2020-03-01' }, Buffer.from('d0cf11e00000', 'hex'));
  await expect(imp.extrair({ bytes, url: imp.url, extensao: 'json' }, { hoje: '2026-12-21', dadosDir: 'dados' })).rejects.toThrow(/XLS.*edição|XLS.*hash/i);
});

test('percentual formatado preserva zero e não transforma vazio em zero', () => {
  expect(normalizarValorMva('0.7178', '0.00%', 'percentual')).toMatchObject({ valor: '71.78', estado: 'numerico' });
  expect(normalizarValorMva('0', '0.00%', 'percentual')).toMatchObject({ valor: '0', estado: 'numerico' });
  expect(normalizarValorMva('36,56%', 'General', 'percentual')).toMatchObject({ valor: '36.56', estado: 'numerico' });
  expect(normalizarValorMva('-', '0.00%', 'percentual')).toMatchObject({ valor: '', estado: 'sem-valor' });
  expect(normalizarValorMva('0.7', 'General', 'percentual')).toMatchObject({ valor: '', estado: 'texto' });
  expect(normalizarValorMva('0.7', '0.00%', 'percentual', false)).toMatchObject({ valor: '', estado: 'texto' });
});

test('MVA ajustada conserva condição, alíquota de referência e UF', async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Autopeças');
  ws.addRow(['Versão: 0001']);
  ws.addRow(['Unidade Federada Destinatária / Declarante: BA']);
  ws.addRow(['Produção de efeitos a partir de 01/01/2023']);
  ws.addRow(['ANEXO II – SEGMENTO: AUTOPEÇAS']);
  ws.addRow(['ITEM', 'CEST', 'Descrição', 'NCM', 'Op. Interna', 'SP, MG', 'MVA-ST 1 (Aliq. Interestadual de 4%)', 'MVA-ST 1', 'Especificação MVA-ST 1']);
  ws.addRow(['1', '01.001.00', 'Catalisadores', '3815.12.10', 'SIM', 'PT 41/08', 0.98, 0.7178, 'Regra geral']);
  ws.getCell('G6').numFmt = '0.00%';
  ws.getCell('H6').numFmt = '0.00%';
  const bytes = Buffer.from(await wb.xlsx.writeBuffer());
  const r = await extrairPlanilhaPnst(bytes, { uf: 'BA', url: 'https://www.confaz.fazenda.gov.br/teste.xlsx', versao: '0001', inicio: '2023-01-01' });
  expect(r.tabelas.st_mva_item![0]!.dados).toMatchObject({ uf: 'BA', cest: '0100100', ncm_fonte: '3815.12.10', interna_fonte: 'SIM' });
  expect(r.tabelas.st_mva_item![0]!.dados.acordos_fonte).toContain('PT 41/08');
  expect(r.tabelas.st_mva_valor!.map(l => l.dados)).toEqual(expect.arrayContaining([
    expect.objectContaining({ modalidade: 'mva-ajustada', valor: '98', aliquota_referencia: '4', condicao: 'Regra geral' }),
    expect.objectContaining({ modalidade: 'mva-original', valor: '71.78', condicao: 'Regra geral' }),
  ]));
  await expect(extrairPlanilhaPnst(bytes, { uf: 'SP', url: 'https://www.confaz.fazenda.gov.br/teste.xlsx', versao: '0001', inicio: '2023-01-01' })).rejects.toThrow();
});

test('seleção de combustível lê a data inteira depois do número da versão', () => {
  const html = '<div id="content-core"><a href="rn-v001.xlsx">RN - V001 - 01.04.23</a><a href="rn-v003.xlsx">RN-v003-20-03-25</a></div>';
  expect(selecionarPublicacaoCombustivel(html, 'https://www.confaz.fazenda.gov.br/legislacao/mva/')).toMatchObject({ inicio: '2025-03-20', versao: '003' });
});

test('cabeçalho mesclado de combustível conserva produto e alíquota de referência', async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Combustíveis');
  ws.addRow(['UF DESTINATÁRIA/DECLARANTE: AM']);
  ws.addRow(['VERSÃO: 001']);
  ws.addRow(['PRODUÇÃO DE EFEITOS A PARTIR DE: 01/03/2020']);
  ws.addRow(['APÊNDICE I - OPERAÇÕES DAS DISTRIBUIDORAS']);
  ws.addRow(['Álcool Hidratado']);
  ws.mergeCells('A5:D5');
  ws.addRow(['Internas','Interestaduais']);
  ws.mergeCells('B6:D6');
  ws.addRow(['',0.07,0.12,'Importação 4%']);
  ws.getCell('B7').numFmt='0%'; ws.getCell('C7').numFmt='0%';
  ws.addRow([0.3469,0.6701,0.5803,0.724]);
  for(const col of ['A','B','C','D']) ws.getCell(col+'8').numFmt='0.00%';
  const r=await extrairPlanilhaCombustivel(Buffer.from(await wb.xlsx.writeBuffer()),{uf:'AM',url:'https://www.confaz.fazenda.gov.br/teste.xlsx',versao:'001',inicio:'2020-03-01'});
  expect(r.tabelas.st_mva_item).toHaveLength(1);
  expect(r.tabelas.st_mva_valor!.map(l=>l.dados)).toEqual(expect.arrayContaining([
    expect.objectContaining({rotulo:'Álcool Hidratado | Internas',valor:'34.69'}),
    expect.objectContaining({rotulo:'Álcool Hidratado | Interestaduais | 7%',valor:'67.01'}),
    expect.objectContaining({rotulo:'Álcool Hidratado | Importação | 4%',valor:'72.4'}),
  ]));
});
