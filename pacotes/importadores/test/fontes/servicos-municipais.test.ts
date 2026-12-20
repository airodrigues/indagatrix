import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { servicoMunicipal, servicoMunicipalRelacao } from '@indagatrix/tabelas';
import { importadorSpCorrelacao, extrairBhCorrelacao, manuaisServicosMunicipais, importadoresServicosMunicipais } from '../../src/fontes/servicos-municipais.ts';

const ctx = { hoje: '2026-12-20', dadosDir: '' };

async function sp(codigo = '01015') {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('DE PARA');
  ws.addRow(['Código de serviço', 'Descrição IN SF/SUREM nº 8/2011', 'Código completo no ambiente nacional', 'Descrição no ambiente nacional', 'Natureza', 'Alíquota']);
  ws.addRow([codigo, 'Serviço', '07.02.01.001', 'Descrição A', 'PJ', '5,00%']);
  ws.addRow([codigo, 'Serviço', '07.02.02.001', 'Descrição B', 'PJ', 'Isento']);
  return importadorSpCorrelacao.extrair({ bytes: new Uint8Array(await wb.xlsx.writeBuffer()), url: 'fixture:sp', extensao: 'xlsx' }, ctx);
}

test('preserva códigos locais e destinos nacionais completos, e isenção sem presumir percentual', async () => {
  const r = await sp();
  const linhas = r.tabelas.servico_municipal_relacao!;
  expect(linhas.map(l => [l.dados.codigo, l.dados.codigo_nacional, l.dados.ctribnac, l.dados.aliquota])).toEqual([
    ['01015', '07.02.01.001', '070201', '5.00'], ['01015', '07.02.02.001', '070202', ''],
  ]);
  expect(linhas[1]!.dados.aliquota_fonte).toBe('Isento');
  expect(new Set(linhas.map(l => servicoMunicipalRelacao.chave(l.dados))).size).toBe(2);
  await expect(sp('1015')).rejects.toThrow(/código/i);
});

test('mantém os períodos explícitos e o identificador CNAE-BH sem dedução para CNAE nacional', () => {
  const cab = 'CORRELAAAO CNAE-BH X CTISS\n\nCADIGO CNAE\tDESCRIAAO CNAE\tCADIGO CTISS\tDESCRIAAO CTISS\tSUBITEM\tALAQUOTA\tINACIO DA VIGANCIA\tFIM DA VIGANCIA';
  const linhas = extrairBhCorrelacao(`${cab}\n6201-5/01-00\tATIVIDADE\t0101-0/01-88\tSERVIÇO\t1.01\t2.0\t01/04/2012\t30/04/2014\n6201-5/01-00\tATIVIDADE\t0101-0/01-88\tSERVIÇO\t1.01\t2.5\t01/05/2014\t`);
  expect(linhas[0]).toMatchObject({ dados: { codigo: '0101-0/01-88', cnae_fonte: '6201-5/01-00', cnae: '', lc116_codigo: '01.01', aliquota: '2.0' }, vigencia_inicio: '2012-04-01', vigencia_fim: '2014-04-30' });
  expect(linhas[1]!.vigencia_fim).toBeUndefined();
  expect(new Set(linhas.map(l => servicoMunicipalRelacao.chave(l.dados))).size).toBe(2);
  expect(() => extrairBhCorrelacao(`${cab}\n6201-5/01-00\tATIVIDADE`)).toThrow();
});

test('identidade separa municípios e tabelas e o modelo manual exige a fonte oficial', () => {
  const r = { codigo_ibge: '3550308', tabela: 'prestado', codigo: '01015', inicio: '' };
  expect(servicoMunicipal.chave(r as any)).not.toBe(servicoMunicipal.chave({ ...r, tabela: 'tomado' } as any));
  expect(servicoMunicipal.chave(r as any)).not.toBe(servicoMunicipal.chave({ ...r, codigo_ibge: '3304557' } as any));
  expect(servicoMunicipalRelacao.arquivo({ codigo_ibge: '3550308', cnae_fonte: '6201501' })).not.toBe(servicoMunicipalRelacao.arquivo({ codigo_ibge: '3550308' }));
  const manual = manuaisServicosMunicipais.find(d => d.id === 'manual-servico-municipal-3550308')!;
  expect(manual.validar({ ...r, descricao: 'Serviço', url_fonte: 'https://example.org', versao_fonte: '2026' } as any, ctx)).not.toBeNull();
});

test('transcrição manual exige ato, formato local e vigências consistentes', async () => {
  const imp = importadoresServicosMunicipais.find(i => i.id === 'manual-servico-municipal-2927408')!;
  async function extrair(editar: Record<string, string> = {}) {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('dados');
    const campos = [...servicoMunicipal.campos, 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim'];
    ws.addRow(campos);
    const dados: Record<string, string> = { codigo_ibge: '2927408', tabela: 'ctiss', codigo: '0000001', descricao: 'Locação de bens móveis',
      versao_fonte: '41.037/2025', url_fonte: 'https://nota.salvador.ba.gov.br/tabela.pdf', ato: 'Decreto nº 41.037/2025', ...editar };
    ws.addRow(campos.map(c => dados[c] ?? ''));
    return imp.extrair({ bytes: new Uint8Array(await wb.xlsx.writeBuffer()), url: 'fixture:manual', extensao: 'xlsx' }, ctx);
  }
  expect((await extrair()).tabelas.servico_municipal![0]!.dados).toMatchObject({ codigo: '0000001', aliquota: '', lc116_codigo: '' });
  await expect(extrair({ codigo: '1' })).rejects.toThrow(/código/i);
  await expect(extrair({ ato: '' })).rejects.toThrow(/ato legal/i);
  await expect(extrair({ inicio: '2025-01-01' })).rejects.toThrow(/vigência/i);
});
