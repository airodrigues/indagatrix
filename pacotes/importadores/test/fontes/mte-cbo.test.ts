import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { aplicarColeta } from '@indagatrix/nucleo';
import { cbo, cboSinonimo } from '@indagatrix/tabelas';
import { importadorMteCbo, localizarArquivosCbo, extrairCsvCbo, BASE_CBO, PAGINA_CBO } from '../../src/fontes/mte-cbo.ts';

const bruto = readFileSync(new URL('../fixtures/mte-cbo/bruto.json', import.meta.url));
const ctx = { hoje: '2026-12-20', dadosDir: '' };
const fixture = () => JSON.parse(bruto.toString('utf8')) as Record<string, string>;
const extrair = (dados = fixture()) => importadorMteCbo.extrair({ bytes: new TextEncoder().encode(JSON.stringify(dados)), url: 'fixture:mte-cbo/bruto.json', extensao: 'json' }, ctx);
function editar(nome: string, editarTexto: (s: string) => string) {
  const dados = fixture();
  dados[nome] = Buffer.from(editarTexto(Buffer.from(dados[nome]!, 'base64').toString('latin1')), 'latin1').toString('base64');
  return dados;
}

test('importa as cinco identidades hierárquicas, preservando zeros e acentuação do legado', async () => {
  const r = await extrair();
  const linhas = r.tabelas.cbo!;
  expect(r.rejeitados).toEqual([]);
  expect(linhas.find(l => l.dados.codigo === '0')).toMatchObject({ dados: { nivel: 'grande-grupo', pai: '' } });
  expect(linhas.find(l => l.dados.codigo === '01')).toMatchObject({ dados: { nivel: 'subgrupo-principal', pai: '0' } });
  expect(linhas.find(l => l.dados.codigo === '010')).toMatchObject({ dados: { nivel: 'subgrupo', pai: '01' } });
  expect(linhas.find(l => l.dados.codigo === '0101')).toMatchObject({ dados: { nivel: 'familia', pai: '010', titulo: 'Oficiais generais das forças armadas' } });
  expect(linhas.find(l => l.dados.codigo === '010105')).toMatchObject({ dados: { codigo_formatado: '0101-05', nivel: 'ocupacao', pai: '0101', titulo: 'Oficial general da aeronáutica', versao_fonte: '2002', url_fonte: `${BASE_CBO}/cbo2002-ocupacao.csv/@@download/file` } });
  expect(linhas.every(l => !l.vigencia_inicio)).toBe(true);
});

test('sinônimos conservam identidade por código e título, inclusive aspas e títulos compartilhados', async () => {
  const linhas = (await extrair()).tabelas.cbo_sinonimo!;
  expect(linhas.some(l => l.dados.titulo === 'Modelo "fashion"' && l.dados.codigo === '376410')).toBe(true);
  const capoteiro = linhas.filter(l => l.dados.titulo === 'Capoteiro');
  expect(capoteiro.map(l => l.dados.codigo)).toEqual(['765240', '991310']);
  expect(new Set(capoteiro.map(l => cboSinonimo.chave(l.dados))).size).toBe(2);
  const r = await extrair();
  const registros = aplicarColeta(cbo, [], r.tabelas.cbo!, ctx.hoje, 'mte-cbo').registros;
  expect(aplicarColeta(cbo, registros, r.tabelas.cbo!, '2026-12-21', 'mte-cbo').registros).toEqual(registros);
});

test('preserva família oficial sem ocupação descendente na edição coletada', async () => {
  const dados = editar('ocupacao', s => s.split(/\r?\n/).filter(l => !l.startsWith('376410;')).join('\n'));
  dados.sinonimo = editar('sinonimo', s => s.split(/\r?\n/).filter(l => !l.startsWith('376410;')).join('\n')).sinonimo!;
  const r = await extrair(dados);
  expect(r.tabelas.cbo!.some(l => l.dados.codigo === '3764' && l.dados.nivel === 'familia')).toBe(true);
  expect(r.tabelas.cbo!.some(l => l.dados.pai === '3764')).toBe(false);
});

test('leitura aceita UTF-8 estrito e Windows-1252, rejeita códigos truncados, cabeçalho e linhas inválidas', () => {
  expect(extrairCsvCbo(new TextEncoder().encode('CODIGO;TITULO\n010105;Oficial de aeronáutica\n'), 6)).toEqual([{ codigo: '010105', titulo: 'Oficial de aeronáutica' }]);
  expect(extrairCsvCbo(Buffer.from('CODIGO;TITULO\r\n010105;Oficial de aeronáutica  \r\n', 'latin1'), 6)[0]?.titulo).toBe('Oficial de aeronáutica');
  expect(() => extrairCsvCbo(Buffer.from('CODIGO;TITULO\n10105;Título'), 6)).toThrow(/código/i);
  expect(() => extrairCsvCbo(Buffer.from('CODIGO;DESCRICAO\n010105;Título'), 6)).toThrow(/cabeçalho/i);
  expect(() => extrairCsvCbo(Buffer.from('CODIGO;TITULO\n010105;Título;extra'), 6)).toThrow(/colunas/i);
});

test('rejeita filiação ausente, sinônimo órfão e duplicatas antes de gravar', async () => {
  await expect(extrair(editar('ocupacao', s => s.replace('010105;', '019905;')))).rejects.toThrow(/pai|família/i);
  await expect(extrair(editar('sinonimo', s => s.replace('010105;', '999999;')))).rejects.toThrow(/ocupação/i);
  await expect(extrair(editar('ocupacao', s => s + s.split(/\r?\n/)[1] + '\n'))).rejects.toThrow(/duplicado/i);
  await expect(extrair(editar('sinonimo', s => s + s.split(/\r?\n/)[1] + '\n'))).rejects.toThrow(/duplicado/i);
});

test('localiza seis links oficiais e baixa os CSVs sequencialmente, preservando seus bytes', async () => {
  const dados = fixture();
  const nomes = Object.keys(dados);
  const pagina = nomes.map(n => `<a href="${BASE_CBO}/cbo2002-${n}.csv">${n}</a>`).join('');
  expect(() => localizarArquivosCbo(pagina.replace(BASE_CBO, 'https://example.org'))).toThrow(/ausente/i);
  const chamadas: string[] = [], brutos: string[] = [];
  let ativo = false;
  const fetch = (async (url: string) => {
    expect(ativo).toBe(false);
    ativo = true; chamadas.push(url);
    await Promise.resolve(); ativo = false;
    if (url === PAGINA_CBO) return new Response(pagina);
    const nome = /cbo2002-(.+)\.csv\/@@download\/file$/.exec(url)?.[1];
    return new Response(Buffer.from(dados[nome!]!, 'base64'));
  }) as typeof globalThis.fetch;
  const b = await importadorMteCbo.baixar({ fetch, hoje: ctx.hoje, guardarBrutoAuxiliar: (_, __, b) => brutos.push(b.url) });
  expect(chamadas).toEqual([PAGINA_CBO, ...nomes.map(n => `${BASE_CBO}/cbo2002-${n}.csv/@@download/file`)]);
  expect(brutos).toEqual(chamadas.slice(1));
  expect(JSON.parse(Buffer.from(b.bytes).toString('utf8'))).toEqual(dados);
});
