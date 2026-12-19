import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { conferir, amostra } from '../conferir-orcamentos.ts';

let dist: string;
beforeEach(() => { dist = mkdtempSync(join(tmpdir(), 'orcamentos-')); });
afterEach(() => rmSync(dist, { recursive: true, force: true }));

function arquivo(nome: string, texto = '') {
  const caminho = join(dist, nome);
  mkdirSync(join(caminho, '..'), { recursive: true });
  writeFileSync(caminho, texto, 'utf8');
}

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
