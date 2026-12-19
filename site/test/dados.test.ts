import { beforeAll, describe, expect, test } from 'vitest';
import { gerarBaseTeste, DIR_TESTE, BASE_TESTE } from './base-teste.ts';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gerarIndice, normalizar, radical } from '@indagatrix/base';
import { buscar } from '../src/lib/busca-cliente.ts';
import { secao } from '../src/lib/secoes.ts';
import { abrirBase, cestsDoNcm, filhos, fonte, futuro, historico, irmaosMesmaAliquota, usarBase, vigente } from '../src/lib/dados.ts';

beforeAll(() => usarBase(abrirBase(gerarBaseTeste())));

test('normalização e plurais da busca', () => {
  expect(normalizar('2203.00.00')).toBe('22030000');
  expect(normalizar('Cervéja')).toBe('cerveja');
  for (const [plural, singular] of [['cervejas', 'cerveja'], ['animais', 'animal'], ['produtores', 'produtor'], ['avioes', 'aviao']] as const)
    expect(radical(plural)).toBe(radical(singular));
});

test('índice da fixture ordena tabelas e cruza radicais', async () => {
  const destino = join(DIR_TESTE, 'busca');
  const db = abrirBase(BASE_TESTE);
  expect(gerarIndice(db, destino).arquivos).toBeLessThanOrEqual(2000);
  db.close();
  const ler = async (arquivo: string) => JSON.parse(readFileSync(join(destino, arquivo), 'utf8'));
  const resultados = await buscar('CERVEJA', ler);
  expect(resultados.map(r => r.t).slice(0, 2)).toEqual(['NCM', 'CEST']);
  expect(await buscar('cervejas', ler)).toEqual(resultados);
  expect(await buscar('cerveja malte', ler)).toEqual([resultados[0]]);
  expect((await buscar('2203.00', ler))[0]?.u).toBe('/ncm/22030000');
  expect((await buscar('alimentares', ler))[0]?.u).toBe('/secao/IV');
  expect((await buscar('22', ler)).some(r => r.c === '22049999')).toBe(false);
  expect((await buscar('regime teste', ler)).some(r => r.u === '/monofasico/2202')).toBe(true);
  expect((await buscar('tratamento teste', ler)).some(r => r.u === '/zona-franca/22021000')).toBe(true);
});

test('as seções mostram as planilhas carregadas e mantêm referências sem ficha como texto', () => {
  expect(secao('monofasico').lista()[0]?.href).toBe('/monofasico/2202');
  expect(secao('zona-franca').fichas()[0]?.codigo).toBe('22021000');
  const semFicha = secao('producao-nacional').fichas().find(f => f.codigo === '99999999');
  expect(semFicha?.campos?.[0]?.[1]).toBe('9999.99.99');
});

test('desce só pelo prefixo pedido quando a fatia de código é grande', async () => {
  const acessos: string[] = [];
  const ler = async (arquivo: string) => {
    acessos.push(arquivo);
    return arquivo === 'codigo/50.json' ? [{ c: '500', subdividido: true }] : [{ c: '509123' }];
  };
  expect((await buscar('5091', ler))[0]?.c).toBe('509123');
  expect(acessos).toEqual(['codigo/50.json', 'codigo/509.json']);
});

test('limita depois de cruzar os termos e lê só as partes necessárias', async () => {
  const acessos: string[] = [];
  const encontrados = await buscar('teste malte', async arquivo => {
    acessos.push(arquivo);
    if (arquivo === 'texto/prefixos.json') return ['tes', 'mal'];
    if (arquivo === 'texto/tes.json') return { teste: Array.from({ length: 2100 }, (_, i) => i) };
    if (arquivo === 'texto/mal.json') return { malte: Array.from({ length: 100 }, (_, i) => i + 1999) };
    const inicio = arquivo === 'docs/p19.json' ? 1900 : 2000;
    return Array.from({ length: 100 }, (_, i) => ({ c: String(inicio + i) }));
  });
  expect(encontrados).toHaveLength(50);
  expect(encontrados[0]?.c).toBe('1999');
  expect(encontrados.at(-1)?.c).toBe('2048');
  expect(acessos.filter(a => a.startsWith('docs/'))).toEqual(['docs/p19.json', 'docs/p20.json']);
});

describe('dados do site', () => {
  test('cestsDoNcm casa por prefixo sem duplicar', () => {
    expect(cestsDoNcm('22021000')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
    expect(cestsDoNcm('22029900')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
  });
  test('vigente e futuro: TEC de hoje e a de 2027', () => {
    expect(vigente<{ aliquota_ii: string }>('tec', '22030000')?.aliquota_ii).toBe('20');
    expect(futuro<{ aliquota_ii: string; vigencia_inicio: string }>('tec', '22030000')).toMatchObject({ aliquota_ii: '16', vigencia_inicio: '2027-01-01' });
    expect(futuro<{ aliquota: string }>('tipi', '22030000+')?.aliquota).toBe('5');
    expect(futuro('tec', '22021000')).toBeUndefined();
  });
  test('histórico em ordem cronológica', () => {
    expect(historico('tec', '22030000').map((r) => r.aliquota_ii)).toEqual(['20', '16']);
  });
  test('fonte, filhos e irmãos com a mesma alíquota', () => {
    expect(fonte('camex-tec').nome).toBe('Tarifa Externa Comum');
    expect(() => fonte('nao-existe')).toThrow();
    expect(filhos('22').map((f) => f.codigo)).toEqual(['2202', '22030000']);
    expect(filhos('2202').map((f) => f.codigo)).toEqual(['22021000', '22029900']);
    expect(irmaosMesmaAliquota('22021000', 5)).toEqual(['22030000']);
  });
  test('código extinto não está vigente mas tem histórico', () => {
    expect(vigente('ncm', '22049999')).toBeUndefined();
    expect(historico('ncm', '22049999')).toHaveLength(1);
  });
});
