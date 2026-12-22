import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';
import { load } from 'cheerio';
import { operacoes, servicos } from './verificar-cobertura.ts';

export const LIMITES = { arquivos: 95_000, busca: 2_000, gzip: 60_000, nos: 1500 };
const FIXAS = ['/', '/ncm/22030000', '/cest/0302100', '/tipi', '/atualizacoes'];
const FICHA = /^\/(?:ncm\/\d{8}|cest\/\d{7}|(?:lessin|producao-nacional|regime-tarifario|duimp|correlacao-ncm|antidumping|medicamentos|nesh|dirbi|monofasico|zona-franca)\/[^/]+)$/;
const LIMITE_ARQUIVO_BYTES = 25 * 1024 * 1024;
const COLECOES_GRUPO5 = [
  /^\/icms$/, /^\/icms\/[a-z]{2}$/, /^\/icms\/[a-z]{2}\/interestadual$/,
  /^\/icms\/[a-z]{2}\/interestadual\/pagina\/\d+$/, /^\/icms\/[a-z]{2}\/fcp$/,
  /^\/icms\/[a-z]{2}\/beneficios$/, /^\/icms\/[a-z]{2}\/portal$/, /^\/icms\/difal$/,
  /^\/icms-st$/, /^\/icms-st\/mva$/, /^\/icms-st\/mva\/\d{7}$/,
  /^\/icms-st\/mva\/\d{7}\/pagina\/\d+$/, /^\/icms-st\/mva\/uf\/[a-z]{2}$/,
  /^\/icms-st\/mva\/uf\/[a-z]{2}\/segmento\/\d{2}$/, /^\/icms-st\/segmento\/\d{2}$/,
  /^\/gnre$/, /^\/gnre\/receita\/\d{6}$/, /^\/gnre\/[a-z]{2}$/,
  /^\/gnre\/[a-z]{2}\/(?:produto|detalhamento|documento|campo)$/,
  /^\/darf$/, /^\/darf\/\d{4}$/, /^\/darf\/pagina\/\d+$/,
  /^\/simples-nacional$/, /^\/simples-nacional\/anexo-[iv]+$/, /^\/reforma\/aliquotas$/,
];

function arquivosDo(dist: string) {
  return readdirSync(dist, { withFileTypes: true, recursive: true })
    .filter(item => item.isFile())
    .map(item => relative(dist, join(item.parentPath, item.name)).replaceAll('\\', '/'));
}

function selecionar(arquivos: string[]) {
  const fichas = arquivos.filter(a => a.endsWith('/index.html'))
    .map(a => '/' + a.slice(0, -'/index.html'.length))
    .filter(a => !FIXAS.includes(a))
    .map(rota => ({ rota, ordem: createHash('sha256').update('indagatrix-15:' + rota).digest('hex') }))
    .sort((a, b) => a.ordem.localeCompare(b.ordem));
  const mercadorias = fichas.filter(f => FICHA.test(f.rota)).slice(0, 20).map(f => f.rota);
  const tributarias = [...operacoes, ...servicos].flatMap(([, pasta, padrao]) => {
    const prefixo = '/' + pasta + '/';
    const ficha = fichas.find(f => f.rota.startsWith(prefixo) && padrao.test(f.rota.slice(prefixo.length)));
    return ficha ? [ficha.rota] : [];
  });
  const estaduais = COLECOES_GRUPO5.flatMap(padrao => {
    const ficha = fichas.find(f => padrao.test(f.rota));
    return ficha ? [ficha.rota] : [];
  });
  return [...new Set([...FIXAS, ...mercadorias, ...tributarias, ...estaduais])];
}

export function amostra(dist: string) {
  return selecionar(arquivosDo(dist));
}

function temImport(css: string) {
  return /@import\b/i.test(css.replace(/\/\*[\s\S]*?\*\//g, ''));
}

export function conferir(dist: string, rotas?: string[], limites = LIMITES) {
  const arquivos = arquivosDo(dist);
  const erros: string[] = [];
  const medidas: { rota: string; gzip: number; nos: number }[] = [];
  const busca = arquivos.filter(a => a.startsWith('busca/')).length;
  if (arquivos.length > limites.arquivos) erros.push('Limite de arquivos do site: ' + arquivos.length + ' > ' + limites.arquivos);
  if (busca > limites.busca) erros.push('Limite de arquivos da busca: ' + busca + ' > ' + limites.busca);

  const paginas = rotas ?? selecionar(arquivos);
  // Casos conhecidos de páginas muito grandes também entram na verificação.
  for (const rota of ['/regime-tarifario/VI', '/ncm/capitulo/84', '/reforma/anexo/iv', '/cbenef/sc/situacao/vigentes/pagina/3',
    '/cclasstrib/200052', '/cclasstrib/820007', '/iss/sp/itaoca', '/iss/mg/pouso-alto', '/iss/df/brasilia', '/nfse/ctiss/belo-horizonte/correlacoes', '/nbs/capitulo/11']) {
    if (!rotas && existsSync(join(dist, rota, 'index.html')) && !paginas.includes(rota)) paginas.push(rota);
  }

  for (const rota of paginas) {
    const caminho = join(dist, rota, 'index.html');
    if (!existsSync(caminho)) {
      erros.push('Página ausente: ' + rota);
      continue;
    }
    const html = readFileSync(caminho, 'utf8');
    const gzip = gzipSync(html).length;
    const $ = load(html);
    const nos = $('*').length;
    medidas.push({ rota, gzip, nos });
    if (gzip >= limites.gzip) erros.push(rota + ': HTML gzip ' + gzip + ' >= ' + limites.gzip + ' bytes');
    if (nos >= limites.nos) erros.push(rota + ': nós no DOM ' + nos + ' >= ' + limites.nos);
  }

  const iss = { arquivos: 0, bytes: 0, maxBytes: 0 };
  for (const arquivo of arquivos) {
    const tamanho = statSync(join(dist, arquivo)).size;
    if (tamanho > LIMITE_ARQUIVO_BYTES) erros.push(`${arquivo}: arquivo excede 25 MiB (${tamanho} bytes)`);
    if (/^dados\/iss\/\d{4}\.json$/.test(arquivo)) {
      iss.arquivos++;
      iss.bytes += tamanho;
      iss.maxBytes = Math.max(iss.maxBytes, tamanho);
    }
    if (arquivo.endsWith('.css')) {
      if (temImport(readFileSync(join(dist, arquivo), 'utf8'))) erros.push(arquivo + ': @import em CSS');
    } else if (arquivo.endsWith('.html')) {
      const html = readFileSync(join(dist, arquivo), 'utf8');
      for (const [, css] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
        if (temImport(css!)) {
          erros.push(arquivo + ': @import em CSS inline');
          break;
        }
      }
    }
  }
  return { codigo: erros.length ? 1 : 0, erros, medidas, arquivos: arquivos.length, busca, iss };
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    dist: { type: 'string', default: 'site/dist' },
    lighthouse: { type: 'boolean', default: false },
  } });
  if (values.lighthouse) {
    const config = JSON.parse(readFileSync('lighthouserc.json', 'utf8'));
    config.ci.collect.staticDistDir = values.dist;
    config.ci.collect.url = amostra(values.dist).map(rota => 'http://localhost' + rota + (rota === '/' ? '' : '/'));
    mkdirSync('saida', { recursive: true });
    writeFileSync('saida/lighthouserc.json', JSON.stringify(config, null, 2) + '\n', 'utf8');
  } else {
    const resultado = conferir(values.dist);
    console.log('Arquivos do site:', resultado.arquivos, '· busca:', resultado.busca);
    console.log('Partições ISS:', resultado.iss.arquivos, '· bytes:', resultado.iss.bytes, '· maior:', resultado.iss.maxBytes);
    console.table(resultado.medidas);
    for (const erro of resultado.erros) console.error(erro);
    process.exitCode = resultado.codigo;
  }
}
