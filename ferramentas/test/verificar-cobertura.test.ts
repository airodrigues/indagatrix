import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, expect, test } from 'vitest';

let raiz: string;
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'cobertura-'));
  mkdirSync(join(raiz, 'espelho'));
  mkdirSync(join(raiz, 'dist'));
  // A CLI lê as exclusões junto do script. Isole a lista real das exclusões de teste.
  copyFileSync(new URL('../verificar-cobertura.ts', import.meta.url), join(raiz, 'verificar-cobertura.ts'));
  copyFileSync(new URL('../cobertura-grupo5.ts', import.meta.url), join(raiz, 'cobertura-grupo5.ts'));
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
  mapa(2, ['/iss/sp/sao-paulo', '/dctfweb/mit', '/ncm/0101', '/capitulo/01/ii-0', '/lessin/teb', '/blog/artigo']);
  for (const rota of ['ncm/capitulo/01', 'tec/aliquota/10.8', 'tipi/aliquota/NT', 'tipi/aliquota/3.9',
    'cest/0302100', 'lessin/01012100', 'producao-nacional/01012100', 'dirbi/item-a', 'antidumping/item-2',
    'ncm/22030000', 'iss/sp/sao-paulo', 'lessin/pagina/2']) pagina(rota);
  const rodada = executar();
  expect(rodada.status, rodada.stderr).toBe(0);
  const md = relatorio();
  for (const secao of ['capitulo', 'tec', 'cest', 'lessin', 'producao-nacional', 'dirbi', 'antidumping'])
    expect(md).toContain(`| ${secao} | 1 | 0 | 0 |`);
  expect(md).toContain('| aliquota | 2 | 0 | 0 |');
  expect(md).toContain('| ncm | 0 | 0 | 1 |');
  expect(md).toContain('22030000');
  expect(md).toContain('| iss/sp | 1 | 0 | 0 |');
  expect(md).toContain('| /dctfweb/mit | página complementar não gerada |');
  expect(md).not.toContain('artigo');
});

test('Grupo 3 normaliza identidades legais, verifica redirecionamentos ISS e separa índices e auxiliares', () => {
  mapa(1, ['/lc116', '/lc116/1-01', '/lc116/01.01', '/lc116/1-02', '/lc116/cnae', '/nbs/101011100', '/nbs/capitulo/01', '/nbs/reforma',
    '/nfse/ctribnac', '/nfse/ctribnac/10101', '/nfse/ctribnac/010101', '/nfse/ctribnac/010102', '/nfse/erros/e001',
    '/iss/rn', '/iss/rn/acu', '/iss/rn/assu', '/iss/df/brasilia', '/iss/ranking', '/iss/rn/alias-quebrado',
    '/nfse/codigo-de-servico/sao-paulo', '/nfse/codigo-de-servico/sao-paulo/01015', '/nfse/ctiss/belo-horizonte',
    '/cnae/0111301', '/cnae/divisao/01', '/cnae/grau-de-risco', '/cnae/grau-de-risco/3', '/cnae/mei',
    '/cbo/010105', '/natureza-juridica/101-5']);
  for (const rota of ['lc116','lc116/1-01','lc116/1','nbs/101011100','nbs/capitulo/01','nbs/capitulo/16','nbs/999999999',
    'ctribnac','ctribnac/010101','iss/rn','iss/rn/assu','iss/rn/acu','iss/rn/alias-quebrado','iss/df/brasilia','iss/df/pagina/2',
    'nfse/codigo-de-servico/sao-paulo','nfse/codigo-de-servico/sao-paulo/01015','nfse/codigo-de-servico/sao-paulo/01023','nfse/ctiss/belo-horizonte',
    'cnae/0111301','cnae/divisao/01','cnae/grau-de-risco','cnae/grau-de-risco/3','cnae/01','cbo/010105','cbo/01','natureza-juridica/101-5']) pagina(rota);
  writeFileSync(join(raiz,'dist/iss/rn/acu/index.html'), '<meta http-equiv="refresh" content="0;url=/iss/rn/assu"><link rel="canonical" href="https://exemplo.test/iss/rn/assu">','utf8');
  writeFileSync(join(raiz,'dist/iss/rn/alias-quebrado/index.html'), '<meta http-equiv="refresh" content="0;url=/iss/rn/inexistente"><link rel="canonical" href="https://exemplo.test/iss/rn/inexistente">','utf8');
  expect(executar().status).toBe(1);
  const md = relatorio();
  for (const linha of ['lc116 | 1 | 1 | 0','nbs | 1 | 0 | 0','nbs/capitulo | 1 | 0 | 1','ctribnac | 1 | 1 | 0',
    'iss/rn | 1 | 1 | 0','iss/df | 1 | 0 | 0','nfse/codigo-de-servico/sao-paulo | 1 | 0 | 1',
    'cnae | 1 | 0 | 0','cnae/divisao | 1 | 0 | 0','cnae/grau-de-risco | 1 | 0 | 0','cbo | 1 | 0 | 0','natureza-juridica | 1 | 0 | 0']) expect(md).toContain('| '+linha+' |');
  expect(md).toContain('| **Total** | 12 | 3 | 2 | 0 | 3 |');
  expect(md).toContain('Índices do Grupo 3');
  expect(md).toContain('| /ctribnac/ | gerado |');
  expect(md).toContain('| /nfse/ctiss/belo-horizonte/ | gerado |');
  expect(md).toContain('| /iss/rn/acu | /iss/rn/assu |');
  expect(md).toContain('- alias-quebrado');
  expect(md).toMatch(/lc116.*fora dos padrões/);
  expect(md).toContain('| nfse/erros | 0 | 1 | 0 | 1 |');
});

test('normaliza fichas do Grupo 2 sem misturar índices, sistemas, UFs e rotas editoriais', () => {
  mapa(1, ['/cfop', '/cfop/5102', '/cfop/3217', '/cst/icms', '/cst/icms/000', '/cst/icms/101',
    '/cst/csosn/101', '/cst/ipi/00', '/cst/ibs-cbs/000', '/cclasstrib/000001',
    '/reforma/cindop', '/reforma/cindop/010101', '/cindop/010101/?a=1', '/reforma/cindop/030103',
    '/cbenef/SP/SP010010', '/cbenef/sp/sp010010/', '/cbenef/rj', '/cbenef/rj/RJ800000',
    '/cbenef/sp/rj800000', '/reforma/calculadora', '/reforma/tags-xml/tag', '/reforma/erros-calculadora/cal-001',
    '/operacao/exemplo', '/reforma/anexo/IV']);
  for (const rota of ['cfop/5102', 'cfop/5000', 'cst/icms', 'cst/icms/000', 'cst/csosn/101', 'cst/ipi/00',
    'cst/ibs-cbs/000', 'cclasstrib/000001', 'cindop/010101', 'cbenef/sp/sp010010', 'cbenef/rj',
    'reforma/anexo/iv', 'reforma/relacao/90111', 'ccredpres/1', 'imposto-seletivo/ncm/22030000',
    'imposto-seletivo/cst/000', 'imposto-seletivo/cclass/000001', 'imposto-seletivo/anexo/i', 'cfop/pagina/2']) pagina(rota);
  expect(executar().status).toBe(1);
  const md = relatorio();
  for (const linha of ['cfop | 1 | 1 | 1', 'cst/icms | 1 | 1 | 0', 'cst/csosn | 1 | 0 | 0',
    'cst/ipi | 1 | 0 | 0', 'cst/ibs-cbs | 1 | 0 | 0', 'cclasstrib | 1 | 0 | 0', 'cindop | 1 | 1 | 0',
    'cbenef/sp | 1 | 0 | 0', 'cbenef/rj | 0 | 1 | 0', 'reforma/anexo | 1 | 0 | 0', 'reforma/relacao | 0 | 0 | 1',
    'ccredpres | 0 | 0 | 1', 'imposto-seletivo/ncm | 0 | 0 | 1', 'imposto-seletivo/cst | 0 | 0 | 1',
    'imposto-seletivo/cclass | 0 | 0 | 1', 'imposto-seletivo/anexo | 0 | 0 | 1']) expect(md).toContain('| ' + linha + ' |');
  expect(md).toContain('| **Total** | 9 | 4 | 7 | 0 | 4 |');
  expect(md).toContain('- rj800000');
  expect(md).toContain('Índices');
  expect(md).toMatch(/reforma.*fora dos padrões/);
  expect(md).toMatch(/operacao.*fora dos padrões/);
  expect(md).toContain('| reforma/tags-xml | 0 | 1 | 0 | 1 |');
  expect(md).toContain('| reforma/erros-calculadora | 0 | 1 | 0 | 1 |');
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

test('Grupo 4 confere fichas documentais com grafia exata, separa ferramentas e aceita só exclusão específica', () => {
  mapa(1, ['/nfe', '/nfe/rejeicoes', '/nfe/rejeicoes/539', '/nfe/tags-xml/cnpj', '/gtve/tags-xml/demi',
    '/nfse/erros/e001', '/nfse/tags-xml/infdps', '/reforma/tags-xml/refdfe', '/reforma/erros-calculadora/cal-001',
    '/nfe/simulador', '/nfse/validador-xml', '/bpe/transmissao', '/dfe/cclass', '/darf/0013', '/nfse/ctribnac/010101']);
  for (const rota of ['nfe', 'nfe/rejeicoes', 'nfe/rejeicoes/539', 'nfe/tags-xml/CNPJ', 'nfse/erros/e001', 'darf/0013',
    'nfse/tags-xml/infdps', 'reforma/erros-calculadora/cal-001', 'ctribnac/010101']) pagina(rota);
  const rodada = executar();
  expect(rodada.status).toBe(1);
  expect(rodada.stdout).toContain('Ausências sem justificativa: 3');
  const md = relatorio();
  expect(md).toContain('## Grupo 4: documentos fiscais');
  for (const linha of ['nfe/rejeicoes | 1 | 0 | 0 | 0', 'nfe/tags-xml | 0 | 1 | 0 | 1', 'gtve/tags-xml | 0 | 1 | 0 | 1',
    'nfse/erros | 1 | 0 | 0 | 0', 'nfse/tags-xml | 1 | 0 | 0 | 0', 'reforma/tags-xml | 0 | 1 | 0 | 1',
    'reforma/erros-calculadora | 1 | 0 | 0 | 0', '**Total do Grupo 4** | 4 | 3 | 0 | 3', 'ctribnac | 1 | 0 | 0'])
    expect(md).toContain('| ' + linha + ' |');
  expect(md).toContain('| /nfe/ | gerado |');
  expect(md).toContain('| /nfe/rejeicoes/ | gerado |');
  for (const rota of ['/nfe/simulador', '/nfse/validador-xml', '/bpe/transmissao'])
    expect(md).toContain('| ' + rota + ' | ferramenta fora do produto |');
  expect(md).toContain('| /dfe/cclass | página complementar não gerada |');
  expect(md).toContain('| darf | 1 | 0 | 0 | 0 | 0 |');
  expect(md).toContain('- cnpj');

  const exclusoes = [{ secao: 'gtve/tags-xml', codigo: 'demi', motivo: 'Evento 110170 do modelo 67' },
    { secao: 'nfe/tags-xml', codigo: 'cnpj', motivo: 'Teste' }, { secao: 'reforma/tags-xml', codigo: 'refdfe', motivo: 'Teste' }];
  writeFileSync(join(raiz, 'cobertura-exclusoes.json'), JSON.stringify(exclusoes), 'utf8');
  expect(executar().status).toBe(0);
  expect(relatorio()).toContain('| gtve/tags-xml | 0 | 1 | 1 | 0 |');
  expect(relatorio()).toContain('- demi — Evento 110170 do modelo 67');
  writeFileSync(join(raiz, 'cobertura-exclusoes.json'), JSON.stringify([{ secao: 'gtve/eventos', codigo: 'demi', motivo: 'x' }]), 'utf8');
  expect(executar().stderr).toMatch(/exclusão/i);
});

test('Grupo 5 confere identidades oficiais, agrupamentos, índices, ferramentas e lacunas', () => {
  const db = new DatabaseSync(join(raiz, 'base.sqlite'));
  db.exec(`CREATE TABLE st_segmento(codigo TEXT, descricao TEXT, visto_ate TEXT); INSERT INTO st_segmento VALUES ('03', 'Cervejas, chopes e refrigerantes', '');
    CREATE TABLE cest(codigo TEXT); INSERT INTO cest VALUES ('0302100');
    CREATE TABLE st_mercadoria(cest TEXT);
    CREATE TABLE st_mva_item(uf TEXT,cest TEXT,cests TEXT,visto_ate TEXT);
    INSERT INTO st_mva_item VALUES ('SP','0302100','["0302100"]','');
    CREATE TABLE st_mva_manual(uf TEXT,cest TEXT,visto_ate TEXT);
    CREATE TABLE meta(chave TEXT,valor TEXT); INSERT INTO meta VALUES ('hoje','2026-12-22');
    CREATE TABLE darf_receita(codigo TEXT,inicio TEXT,fim TEXT,visto_ate TEXT);
    INSERT INTO darf_receita VALUES ('0013','2001-01-01','2005-01-06',''),('0030','2027-01-01','','')`);
  db.close();
  mapa(1, ['/icms', '/icms/sp', '/icms/sp/ricms', '/icms-st', '/icms-st/mva/sp',
    '/icms-st/mva/cest/0302100', '/icms-st/mva/cest/0301000', '/icms-st/cervejas-chopes-e-refrigerantes',
    '/icms-st/cervejas-chopes-e-refrigerantes/sp', '/icms-st/cervejas-chopes-e-refrigerantes/rj',
    '/gnre/receita/100056', '/darf/0013', '/darf/0019', '/simples-nacional/anexo-i',
    '/icms-st/simulador', '/simples-nacional/calculadora-ibs-cbs', '/difal']);
  for (const rota of ['icms', 'icms/sp', 'icms/sp/fcp', 'icms-st', 'icms-st/mva/uf/sp',
    'icms-st/mva/0302100', 'icms-st/mva/0302100/pagina/2', 'icms-st/segmento/03',
    'icms-st/mva/uf/sp/segmento/03', 'gnre/receita/100056', 'darf/0013', 'darf/0030', 'simples-nacional/anexo-i']) pagina(rota);
  const rodada=spawnSync(process.execPath,['verificar-cobertura.ts','--espelho','espelho','--dist','dist','--base','base.sqlite'], { cwd:raiz,encoding:'utf8' });
  expect(rodada.status, rodada.stderr).toBe(1);
  const md=relatorio();
  expect(md).toContain('## Grupo 5');
  expect(md).toContain('| darf | 1 | 1 | 1 | 0 | 1 |');
  expect(md).toContain('| icms-st/mva | 1 | 1 | 0 | 0 | 1 |');
  expect(md).toContain('/icms-st/mva/cest/0302100 | /icms-st/mva/0302100');
  expect(md).toContain('/icms-st/mva/cest/0302100 | /icms-st/mva/0302100 | gerado | ficha | ocorrência documental de ST/MVA');
  expect(md).toContain('/icms-st/mva/cest/0301000 | /icms-st/mva/0301000 | destino não gerado | ficha | sem registro identificado na base');
  expect(md).toContain('/icms-st/cervejas-chopes-e-refrigerantes/rj | /icms-st/mva/uf/rj/segmento/03 | lacuna documental');
  expect(md).toContain('/icms/sp/ricms');
  expect(md).toContain('/darf/0013 | /darf/0013 | gerado | ficha | código encerrado conforme fim declarado');
  expect(md).toContain('/darf/0019 | /darf/0019 | destino não gerado | ficha | sem registro identificado na base');
  expect(md).toContain('/simples-nacional/calculadora-ibs-cbs | ferramenta fora do produto');
  expect(md).not.toMatch(/darf.*grupo futuro/);
  expect(rodada.stdout).toContain('Ausências sem justificativa: 4');
});
