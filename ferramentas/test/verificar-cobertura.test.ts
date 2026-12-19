import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, beforeEach, expect, test } from 'vitest';

let raiz: string;
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'cobertura-'));
  mkdirSync(join(raiz, 'espelho'));
  mkdirSync(join(raiz, 'dist'));
  // A CLI lê as exclusões junto do script. Isole a lista real das exclusões de teste.
  copyFileSync(new URL('../verificar-cobertura.ts', import.meta.url), join(raiz, 'verificar-cobertura.ts'));
  writeFileSync(join(raiz, 'cobertura-exclusoes.json'), '[]', 'utf8');
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

function mapa(n: number, urls: string[]) {
  const xml = urls.map(url => `<url><loc>https://exemplo.test${url}</loc></url>`).join('\n');
  writeFileSync(join(raiz, 'espelho', `sitemap-${n}.xml`), `<urlset>${xml}</urlset>`, 'utf8');
}

function pagina(rota: string) {
  const pasta = join(raiz, 'dist', rota);
  mkdirSync(pasta, { recursive: true });
  writeFileSync(join(pasta, 'index.html'), '', 'utf8');
}

function executar() {
  return spawnSync(process.execPath, ['verificar-cobertura.ts', '--espelho', 'espelho', '--dist', 'dist'], { cwd: raiz, encoding: 'utf8' });
}
const relatorio = () => readFileSync(join(raiz, 'saida', 'cobertura.md'), 'utf8');

test('dois sitemaps, um coberto e um ausente que só passa com motivo específico', () => {
  mapa(1, ['/ncm/01012100', '/ncm/01012100/?a=1']);
  mapa(2, ['/ncm/22030000']);
  pagina('ncm/01012100');
  mkdirSync(join(raiz, 'dist/ncm/22030000'));
  expect(executar().status).toBe(1);
  expect(relatorio()).toContain('| ncm | 1 | 1 | 0 |');
  expect(relatorio()).toContain('22030000');
  function verificar(secao: string, motivo: string) {
    const json = JSON.stringify([{ secao, codigo: '22030000', motivo }]);
    writeFileSync(join(raiz, 'cobertura-exclusoes.json'), json, 'utf8');
    return executar();
  }
  expect(verificar('lessin', 'Fora do período de teste').status).toBe(1);
  expect(verificar('ncm', '  ').stderr).toMatch(/motivo/i);
  expect(verificar('ncm', 'Fora do período de teste').status).toBe(0);
  expect(relatorio()).toContain('Fora do período de teste');
  expect(relatorio()).toContain('| ncm | 1 | 1 | 0 | 1 | 0 |');
});

test('mapeia rotas, preserva zeros e decimais, separa extras e grupos futuros', () => {
  mapa(1, ['/capitulo/01', '/tec/10.8', '/aliquota/nt', '/aliquota/3.9', '/cest/0302100',
    '/lessin/01012100', '/producao-nacional/01012100', '/dirbi/item-a', '/antidumping/item-2']);
  mapa(2, ['/cfop/5102', '/iss/sp/sao-paulo', '/dctfweb/mit', '/ncm/0101', '/capitulo/01/ii-0', '/lessin/teb', '/blog/artigo']);
  for (const rota of ['ncm/capitulo/01', 'tec/aliquota/10.8', 'tipi/aliquota/NT', 'tipi/aliquota/3.9',
    'cest/0302100', 'lessin/01012100', 'producao-nacional/01012100', 'dirbi/item-a', 'antidumping/item-2',
    'ncm/22030000', 'lessin/pagina/2']) pagina(rota);
  const rodada = executar();
  expect(rodada.status, rodada.stderr).toBe(0);
  const md = relatorio();
  for (const secao of ['capitulo', 'tec', 'cest', 'lessin', 'producao-nacional', 'dirbi', 'antidumping'])
    expect(md).toContain(`| ${secao} | 1 | 0 | 0 |`);
  expect(md).toContain('| aliquota | 2 | 0 | 0 |');
  expect(md).toContain('| ncm | 0 | 0 | 1 |');
  expect(md).toContain('22030000');
  expect(md).toMatch(/cfop.*grupo futuro/);
  expect(md).toMatch(/iss.*grupo futuro/);
  expect(md).toMatch(/dctfweb.*grupo futuro/);
  expect(md).not.toContain('artigo');
});

test('não dá cobertura verde com inventário vazio', () => {
  mapa(1, []);
  const rodada = executar();
  expect(rodada.status).not.toBe(0);
  expect(rodada.stderr).toMatch(/sitemap/i);
});

test('ignora o índice de sitemaps, comentários e arquivos alheios ao inventário', () => {
  const gravar = (nome: string, xml: string) => writeFileSync(join(raiz, 'espelho', nome), xml, 'utf8');
  gravar('sitemap.xml', '<sitemapindex><sitemap><loc>https://exemplo.test/sitemap-1.xml</loc></sitemap></sitemapindex>');
  const url = (c: string) => `<url><loc>https://exemplo.test/ncm/${c}</loc></url>`;
  gravar('sitemap-1.xml', `<urlset><!-- ${url('22030000')} -->${url('01012100')}</urlset>`);
  gravar('outro.xml', `<urlset>${url('22030000')}</urlset>`);
  pagina('ncm/01012100');
  expect(executar().status).toBe(0);
  expect(relatorio()).toContain('| **Total** | 1 | 0 | 0 | 0 | 0 |');
});
