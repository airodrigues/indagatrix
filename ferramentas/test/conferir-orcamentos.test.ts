import { mkdirSync, mkdtempSync, rmSync, writeFileSync, truncateSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { conferir, amostra, LIMITES } from '../conferir-orcamentos.ts';

let dist: string;
beforeEach(() => { dist = mkdtempSync(join(tmpdir(), 'orcamentos-')); });
afterEach(() => rmSync(dist, { recursive: true, force: true }));

function arquivo(nome: string, texto = '') {
  const caminho = join(dist, nome);
  mkdirSync(join(caminho, '..'), { recursive: true });
  writeFileSync(caminho, texto, 'utf8');
}

test('usa os orçamentos aprovados para o Plano 5', () => {
  expect(LIMITES).toEqual({ arquivos: 95_000, busca: 2_000, gzip: 60_000, nos: 1500 });
});

test('relata cada limite ultrapassado e sai com código 1', () => {
  arquivo('index.html', '<main>' + '<span>x</span>'.repeat(1500) + '</main>');
  arquivo('busca/1.json');
  arquivo('busca/2.json');
  arquivo('estilo.css', '@import url("outro.css");');
  arquivo('ncm/22030000/index.html', '<style>@import "x.css";</style>');
  const resultado = conferir(dist, ['/', '/ncm/22030000'], { arquivos: 4, busca: 1, gzip: 60, nos: 1500 });
  expect(resultado.codigo).toBe(1);
  for (const trecho of ['arquivos do site', 'arquivos da busca', 'HTML gzip', 'nós no DOM', '@import', 'estilo.css'])
    expect(resultado.erros.join('\n')).toContain(trecho);
});

test('limites de arquivos são inclusivos e páginas ausentes falham', () => {
  arquivo('index.html', '<main>ok</main>');
  arquivo('busca/1.json');
  expect(conferir(dist, ['/'], { arquivos: 2, busca: 1, gzip: 60000, nos: 1500 }).codigo).toBe(0);
  expect(conferir(dist, ['/inexistente']).erros.join('\n')).toContain('Página ausente');
});

test('amostra tem as cinco rotas fixas e até 20 fichas distintas, reproduzíveis', () => {
  for (let i = 0; i < 30; i++) arquivo('ncm/' + String(i).padStart(8, '0') + '/index.html');
  const rotas = amostra(dist);
  expect(rotas.slice(0, 5)).toEqual(['/', '/ncm/22030000', '/cest/0302100', '/tipi', '/atualizacoes']);
  expect(new Set(rotas).size).toBe(25);
  expect(amostra(dist)).toEqual(rotas);
});

test('mantém a amostra de mercadorias e inclui uma ficha por coleção do Grupo 2 disponível', () => {
  for (let i = 0; i < 30; i++) arquivo('ncm/' + String(i).padStart(8, '0') + '/index.html');
  const anterior = amostra(dist);
  const fichas = ['cfop/5102', 'cst/icms/000', 'cst/csosn/101', 'cclasstrib/000001', 'cindop/010101',
    'ccredpres/1', 'cbenef/sp/sp010010', 'reforma/anexo/i', 'reforma/relacao/90111', 'imposto-seletivo/ncm/22030000'];
  for (const rota of [...fichas, 'cbenef/rj', 'cfop/pagina/2', 'cst/icms/situacao']) arquivo(rota + '/index.html');
  expect(amostra(dist).slice(0, anterior.length)).toEqual(anterior);
  expect(amostra(dist).slice(anterior.length).sort()).toEqual(fichas.map(r => '/' + r).sort());
});

test('amostra inclui fichas de serviços, estados e regressões de paginação', () => {
  const anterior = amostra(dist);
  const fichas = ['lc116/1-01','nbs/101011100','nbs/capitulo/01','ctribnac/010101','iss/ro/alta-floresta-d-oeste','iss/df/brasilia',
    'nfse/codigo-de-servico/sao-paulo/01015','cnae/0111301','cnae/divisao/01','cnae/grau-de-risco/3','cbo/010105','natureza-juridica/101-5'];
  for (const rota of [...fichas,'iss/ro','iss/df','nbs/999999999','cbo/01','cnae/01']) arquivo(rota+'/index.html');
  expect(amostra(dist).slice(0, anterior.length)).toEqual(anterior);
  expect(amostra(dist).slice(anterior.length).sort()).toEqual(fichas.map(r => '/'+r).sort());
  for (const codigo of ['200052','820007']) arquivo(`cclasstrib/${codigo}/index.html`);
  const resultado = conferir(dist);
  expect(resultado.medidas.map(m => m.rota)).toEqual(expect.arrayContaining(['/cclasstrib/200052','/cclasstrib/820007']));
});

test('mede os arquivos ISS e rejeita recurso acima de 25 MiB', () => {
  arquivo('index.html', '<main>ok</main>');
  arquivo('dados/iss/1100.json', '{}');
  arquivo('dados/iss/2400.json', '{"a":1}');
  expect(conferir(dist, ['/']).iss).toEqual({ arquivos: 2, bytes: 9, maxBytes: 7 });
  truncateSync(join(dist, 'dados/iss/2400.json'), 25 * 1024 * 1024 + 1);
  expect(conferir(dist, ['/']).erros.join('\n')).toContain('25 MiB');
});

test('amostra inclui catálogos, fichas e continuações representativas do Grupo 5', () => {
  const rotas = ['icms/sp', 'icms/sp/interestadual/pagina/2', 'icms/sp/fcp', 'icms/sp/beneficios',
    'icms/sp/portal', 'icms/difal', 'icms-st/mva/0302100', 'icms-st/mva/uf/sp',
    'icms-st/mva/uf/sp/segmento/03', 'icms-st/segmento/03', 'gnre/receita/100056', 'gnre/pe',
    'gnre/pe/produto', 'darf/0013', 'simples-nacional/anexo-i', 'reforma/aliquotas'];
  for (const rota of rotas) arquivo(rota + '/index.html');
  expect(amostra(dist)).toEqual(expect.arrayContaining(rotas.map(r => '/' + r)));
});
