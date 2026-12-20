import ExcelJS from 'exceljs';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { aplicarColeta, CAMPOS_CONTROLE, escreverCsv, vigenteEm } from '@indagatrix/nucleo';
import { municipio, nfseAdesao } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorIbgeMunicipios } from '../../src/fontes/ibge-municipios.ts';
import { importadorNfseMunicipios, localizarAnexoA, PAGINA_MUNICIPIOS_NFSE } from '../../src/fontes/nfse-municipios.ts';
import { importadorNfseAdesao, localizarAdesoes, PAGINA_ADESAO, URL_ADESAO_CONHECIDA } from '../../src/fontes/nfse-adesao.ts';

const hoje = '2026-12-19';
const ctx = { hoje, dadosDir: '' };
const ibgeUrl = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios';
const anexoUrl = `${PAGINA_MUNICIPIOS_NFSE}/anexo-a-municipio-ibge-paises-iso2-snnfse-v1.00-20251210.xlsx/@@download/file`;
const uf = (id: number, sigla: string, nome: string) => ({ id, sigla, nome });
const mt = uf(51, 'MT', 'Mato Grosso'), df = uf(53, 'DF', 'Distrito Federal'), go = uf(52, 'GO', 'Goiás');
const entrada = (id: number, nome: string, UF: ReturnType<typeof uf>, nova = false) => ({ id, nome,
  microrregiao: nova ? null : { mesorregiao: { UF } }, 'regiao-imediata': { 'regiao-intermediaria': { UF } } });
const lista = [entrada(5101837, 'Boa Esperança do Norte', mt, true), entrada(5300108, 'Brasília', df), entrada(5203500, 'Bom Jesus de Goiás', go)];
const ibge = (l = lista) => importadorIbgeMunicipios.extrair({ bytes: new TextEncoder().encode(JSON.stringify(l)), url: ibgeUrl, extensao: 'json' }, ctx);

test('usa a chave IBGE e hierarquia geográfica, inclusive município novo e Brasília', async () => {
  const linhas = (await ibge()).tabelas.municipio!;
  expect(linhas.map(l => l.dados.codigo_ibge)).toEqual(['5101837', '5300108', '5203500']);
  expect(linhas[0]!.dados).toMatchObject({ nome: 'Boa Esperança do Norte', uf: 'MT', codigo_uf: '51', slug: 'boa-esperanca-do-norte', chave_indice: 'mt/boa-esperanca-do-norte' });
  expect(linhas[1]!.dados.chave_indice).toBe('df/brasilia');
  await expect(ibge([...lista, lista[0]!])).rejects.toThrow(/duplicado/i);
  await expect(ibge([entrada(5101837, 'Boa Esperança do Norte', go)])).rejects.toThrow(/UF/i);
});

async function anexo(editar?: (s: ExcelJS.Worksheet) => void) {
  const w = new ExcelJS.Workbook(); const s = w.addWorksheet('TAB.MUN_IBGE');
  s.addRow(['NOME UF', 'Sigla UF', 'NOME MUNICÍPIO', 'CÓDIGO COMPLETO']);
  s.addRow(['Distrito Federal', 'DF', 'Brasília', '5300108']);
  s.addRow(['Goiás', null, 'Bom Jesus de Goiás', 5203500]);
  const loc = w.addWorksheet('TAB.LOC.GERAL'); loc.addRow(['LOCALIDADE', 'CÓDIGO COMPLETO']); loc.addRow(['ÁGUAS MARÍTIMAS', '0000000']);
  editar?.(s);
  return importadorNfseMunicipios.extrair({ bytes: new Uint8Array(await w.xlsx.writeBuffer()), url: anexoUrl, extensao: 'xlsx' }, ctx);
}

test('preserva o código do Anexo A, a sigla ausente e a edição sem importar marcadores de localidade', async () => {
  const linhas = (await anexo()).tabelas.nfse_municipio!;
  expect(linhas).toHaveLength(2);
  expect(linhas[1]!.dados).toMatchObject({ codigo_ibge: '5203500', uf_fonte: '', nome_uf_fonte: 'Goiás', versao_fonte: '1.00', data_fonte: '2025-12-10' });
  await expect(anexo(s => { s.getCell('D3').value = '0000000'; })).rejects.toThrow(/código IBGE/i);
  await expect(anexo(s => { s.getCell('D3').value = '3400101'; })).rejects.toThrow(/código IBGE/i);
  await expect(anexo(s => { s.getCell('D3').value = '5300108'; })).rejects.toThrow(/duplicado/i);
});

const CAB = ['Regiao', 'UF', 'NomeMunicipio', 'CNPJ', 'StatusConvenioSEFIN', 'AderenteAmbienteNacional', 'AderenteEmissorNacional', 'AderenteMAN', 'AtivoNaBase', 'AtivoUltimoPeriodo', 'Populacao', 'Situação', 'Publicação', 'Início de Vigência', 'Data última atualização', 'Hora última atualização'];
function adesaoRow(uf: string, nome: string, status = 'Conveniado Ativo') { return ['Centro-Oeste', uf, nome, '00000000000000', status, 'Sim', 'Sim', 'Não', 'Sim', 'Sim', 123, 'Ativo', '19/04/2024', '01/05/2025', '09/04/25', '11:47']; }
async function adesao(editar?: (s: ExcelJS.Worksheet) => void, cadastro = lista) {
  const dadosDir = mkdtempSync(join(tmpdir(), 'indagatrix-adesao-'));
  const linhas = (await ibge(cadastro)).tabelas.municipio!;
  const { registros } = aplicarColeta(municipio, [], linhas, hoje, 'ibge-municipios');
  escreverCsv(join(dadosDir, 'municipio.csv'), [...CAMPOS_CONTROLE, ...municipio.campos], registros);
  const w = new ExcelJS.Workbook(); const s = w.addWorksheet('Plan1'); s.addRow(CAB);
  s.addRow(adesaoRow('DF', 'BRASILIA')); s.addRow(adesaoRow('GO', 'BOM JESUS')); s.addRow(adesaoRow('MT', 'NOME NÃO RECONHECIDO'));
  editar?.(s);
  return importadorNfseAdesao.extrair({ bytes: new Uint8Array(await w.xlsx.writeBuffer()), url: URL_ADESAO_CONHECIDA, extensao: 'xlsx' }, { hoje, dadosDir });
}

test('associa por nome e UF ou variante verificada, e conserva nome não resolvido sem adivinhar identidade', async () => {
  const linhas = (await adesao()).tabelas.nfse_adesao!;
  expect(linhas[0]!.dados).toMatchObject({ codigo_ibge: '5300108', metodo_vinculo: 'nome-uf', uf_fonte: 'DF', status_convenio: 'Conveniado Ativo', aderente_emissor_nacional: 'sim', aderente_man: 'nao', publicacao_convenio: '2024-04-19', inicio_vigencia_convenio: '2025-05-01', atualizacao_fonte: '09/04/25', hora_atualizacao_fonte: '11:47' });
  expect(linhas[1]!.dados).toMatchObject({ codigo_ibge: '5203500', metodo_vinculo: 'alias-verificado', nome_fonte: 'BOM JESUS' });
  expect(linhas[1]!.dados.url_evidencia_vinculo).toContain('tesouro.gov.br');
  expect(linhas[2]!.dados).toMatchObject({ codigo_ibge: '', metodo_vinculo: 'pendente' });
  expect(linhas[0]!.dados).not.toHaveProperty('populacao');
  expect(linhas[0]!.dados).not.toHaveProperty('cnpj');
  expect(linhas.every(l => !l.vigencia_inicio)).toBe(true);
  const { registros } = aplicarColeta(nfseAdesao, [], linhas, hoje, 'nfse-adesao');
  expect(vigenteEm(registros, '2025-05-01')).toHaveLength(0);
  expect(vigenteEm(registros, hoje)).toHaveLength(3);
  expect(aplicarColeta(nfseAdesao, registros, linhas, '2026-12-20', 'nfse-adesao').registros).toEqual(registros);
});

test('preserva datas ausentes e recusa datas inválidas, indicadores desconhecidos e vínculo duplicado', async () => {
  const r = await adesao(s => { for (const j of [12, 13, 14, 15, 16]) s.getRow(2).getCell(j).value = ''; });
  expect(r.tabelas.nfse_adesao![0]!.dados).toMatchObject({ situacao: '', publicacao_convenio: '', inicio_vigencia_convenio: '', atualizacao_fonte: '', hora_atualizacao_fonte: '' });
  await expect(adesao(s => { s.getCell('N2').value = '31/02/2025'; })).rejects.toThrow(/data/i);
  await expect(adesao(s => { s.getCell('G2').value = 'Talvez'; })).rejects.toThrow(/indicador/i);
  await expect(adesao(s => { s.addRow(adesaoRow('GO', 'Bom Jesus de Goiás')); })).rejects.toThrow(/duplicado/i);
});

test('não associa variantes que conflitam com identidade atual nem nomes de outra UF', async () => {
  const r = await adesao(s => { s.getCell('B4').value = 'GO'; s.getCell('C4').value = 'BRASILIA'; }, [...lista, entrada(5203559, 'Bom Jesus', go)]);
  expect(r.tabelas.nfse_adesao![1]!.dados).toMatchObject({ codigo_ibge: '', metodo_vinculo: 'pendente' });
  expect(r.tabelas.nfse_adesao![2]!.dados).toMatchObject({ codigo_ibge: '', metodo_vinculo: 'pendente' });
});

test('reconhece versões de produção e a edição publicada da planilha de adesão', () => {
  const novo = anexoUrl.replace('v1.00-20251210', 'v1.01-20261201');
  expect(localizarAnexoA(`<a href="${anexoUrl}">anterior</a><a href="${novo}">nova</a>`)).toMatchObject({ url: novo, versao: '1.01' });
  expect(() => localizarAnexoA(`<a href="${novo.replace('documentacao-atual','producao-restrita')}">teste</a>`)).toThrow(/Anexo A/i);
  const outra = `${PAGINA_ADESAO}/municipios-aderentes-20261205.xlsx/@@download/file`;
  expect(localizarAdesoes(`<a href="${outra}">planilha</a>`)).toMatchObject({ url: outra, data: '2026-12-05' });
  expect(localizarAdesoes('<p>Painel interativo</p>').url).toBe(URL_ADESAO_CONHECIDA);
});
