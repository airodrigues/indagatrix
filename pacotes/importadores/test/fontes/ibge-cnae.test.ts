import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { aplicarColeta } from '@indagatrix/nucleo';
import { cnae } from '@indagatrix/tabelas';
import { importadorIbgeCnae, digitoCnae, URL_IBGE_CNAE } from '../../src/fontes/ibge-cnae.ts';

const bruto = readFileSync(new URL('../fixtures/ibge-cnae/bruto.json', import.meta.url));
const ctx = { hoje: '2026-12-20', dadosDir: '' };
const fixture = () => JSON.parse(bruto.toString('utf8'));
async function extrair(editar?: (dados: ReturnType<typeof fixture>) => void, url = 'fixture:ibge-cnae/bruto.json') {
  const dados = fixture();
  editar?.(dados);
  return importadorIbgeCnae.extrair({ bytes: Buffer.from(JSON.stringify(dados), 'utf8'), url, extensao: 'json' }, ctx);
}

test('importa os cinco níveis, preserva zeros, códigos formatados, e classes sem subclasse', async () => {
  const r = await extrair();
  expect(r.rejeitados).toEqual([]);
  const linhas = r.tabelas.cnae!;
  expect(linhas).toHaveLength(14);
  expect(linhas.find(l => l.dados.codigo === '0111301')).toMatchObject({
    dados: { codigo_formatado: '0111-3/01', nivel: 'subclasse', pai: '01113', descricao: 'CULTIVO DE ARROZ', versao_fonte: '2.3', inicio_versao: '2019-01-01', url_fonte: `${URL_IBGE_CNAE}/subclasses` },
    vigencia_inicio: '2019-01-01',
  });
  const classe = linhas.find(l => l.dados.codigo === '01113');
  expect(classe).toMatchObject({ dados: { codigo_formatado: '01.11-3', nivel: 'classe', pai: '011', versao_fonte: '2.0', inicio_versao: '2007-01-01' } });
  expect(classe!.vigencia_inicio).toBeUndefined();
  expect(linhas.find(l => l.dados.codigo === '47903')).toMatchObject({ dados: { nivel: 'classe', pai: '479' } });
  expect(linhas.find(l => l.dados.codigo === '70107')).toBeDefined();
  expect(linhas.find(l => l.dados.codigo === '01')!.dados.pai).toBe('A');
  expect(linhas.find(l => l.dados.codigo === 'A')!.dados.pai).toBe('');
  expect(new Set(linhas.map(l => cnae.chave(l.dados))).size).toBe(linhas.length);
});

test('conserva notas e descritores oficiais, normaliza fins de linha e ignora apenas notas vazias', async () => {
  const r = await extrair(d => { d.grupos[0].observacoes = ['']; });
  const arroz = r.tabelas.cnae!.find(l => l.dados.codigo === '0111301')!.dados;
  const notas = JSON.parse(arroz.observacoes);
  expect(notas).toHaveLength(3);
  expect(notas[1]).toContain('\n\n- a produção de sementes de arroz');
  expect(notas.join('')).not.toContain('\r');
  expect(JSON.parse(arroz.atividades)).toContain('ARROZ; CULTIVO DE');
  expect(JSON.parse(r.tabelas.cnae!.find(l => l.dados.codigo === '011')!.dados.observacoes)).toEqual([]);
  const coleta = aplicarColeta(cnae, [], r.tabelas.cnae!, ctx.hoje, importadorIbgeCnae.id);
  expect(aplicarColeta(cnae, coleta.registros, r.tabelas.cnae!, '2026-12-21', importadorIbgeCnae.id).registros).toEqual(coleta.registros);
});

test('rejeita dígitos inválidos, duplicidade, parentes ausentes ou divergentes, e edição real incompleta', async () => {
  expect(digitoCnae('0111')).toBe('3');
  expect(digitoCnae('0112')).toBe('1');
  await expect(extrair(d => { d.classes[0].id = '01114'; })).rejects.toThrow(/dígito/i);
  await expect(extrair(d => { d.subclasses[0].id = '111301'; })).rejects.toThrow();
  await expect(extrair(d => { d.subclasses.push(d.subclasses[0]); })).rejects.toThrow(/duplicado/i);
  await expect(extrair(d => { d.divisoes = d.divisoes.filter((x: any) => x.id !== '01'); })).rejects.toThrow(/pai|hierarquia/i);
  await expect(extrair(d => { d.subclasses[0].classe.descricao = 'divergente'; })).rejects.toThrow(/divergente/i);
  await expect(extrair(undefined, URL_IBGE_CNAE)).rejects.toThrow(/edição|quantidade/i);
});

test('baixa os cinco endpoints sequencialmente e conserva cada bruto oficial', async () => {
  const dados = fixture();
  const chamadas: string[] = [], brutos: string[] = [];
  let ativo = false;
  const fetch = (async (url: string) => {
    expect(ativo).toBe(false);
    ativo = true;
    chamadas.push(url);
    const nivel = url.split('/').at(-1)!;
    await Promise.resolve();
    ativo = false;
    return new Response(JSON.stringify(dados[nivel]));
  }) as typeof globalThis.fetch;
  const b = await importadorIbgeCnae.baixar({ fetch, hoje: ctx.hoje, guardarBrutoAuxiliar: (_, __, bruto) => brutos.push(bruto.url) });
  expect(chamadas).toEqual(['secoes', 'divisoes', 'grupos', 'classes', 'subclasses'].map(n => `${URL_IBGE_CNAE}/${n}`));
  expect(brutos).toEqual(chamadas);
  expect(JSON.parse(Buffer.from(b.bytes).toString('utf8'))).toEqual(dados);
});
