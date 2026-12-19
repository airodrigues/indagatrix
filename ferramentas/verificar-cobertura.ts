import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

// A chave é o prefixo de inventário normalizado. O diretório é o que o Astro gera.
const mercadorias = [
  ['ncm', 'ncm', /^\d{8}$/],
  ['cest', 'cest', /^\d{7}$/],
  ['capitulo', 'ncm/capitulo', /^\d{2}$/],
  ['antidumping', 'antidumping', /^[a-z0-9-]+$/i],
  ['lessin', 'lessin', /^\d{8}$/],
  ['producao-nacional', 'producao-nacional', /^\d{8}$/],
  ['dirbi', 'dirbi', /^[a-z0-9-]+$/i],
  ['tec', 'tec/aliquota', /^\d+(?:\.\d+)?$/],
  ['aliquota', 'tipi/aliquota', /^(?:\d+(?:\.\d+)?|nt)$/i],
] as const;

export const operacoes: readonly (readonly [string, string, RegExp])[] = [
  ['cfop', 'cfop', /^\d{4}$/],
  ...['icms', 'csosn', 'ipi', 'pis', 'cofins', 'ibs-cbs'].map(sistema => {
    const secao = 'cst/' + sistema;
    const padrao = sistema === 'icms' ? /^\d{1,3}$/ : ['csosn', 'ibs-cbs'].includes(sistema) ? /^\d{3}$/ : /^\d{2}$/;
    return [secao, secao, padrao] as const;
  }),
  ['cclasstrib', 'cclasstrib', /^\d{6}$/],
  ['cindop', 'cindop', /^\d{6}$/],
  ['ccredpres', 'ccredpres', /^\d+$/],
  ['reforma/anexo', 'reforma/anexo', /^[ivxlcdm]+$/i],
  ['reforma/relacao', 'reforma/relacao', /^\d+$/],
  ['imposto-seletivo/ncm', 'imposto-seletivo/ncm', /^\d{8}$/],
  ['imposto-seletivo/cst', 'imposto-seletivo/cst', /^\d{3}$/],
  ['imposto-seletivo/cclass', 'imposto-seletivo/cclass', /^\d{6}$/],
  ['imposto-seletivo/anexo', 'imposto-seletivo/anexo', /^[ivxlcdm]+$/i],
  ...['df', 'es', 'go', 'pr', 'rj', 'rs', 'sc', 'sp'].map(uf => {
    const secao = 'cbenef/' + uf;
    return [secao, secao, new RegExp(`^${uf}\\d{6}$`, 'i')] as const;
  }),
];
const rotas = [...mercadorias, ...operacoes];
const raizesOperacoes = new Set(operacoes.map(([secao]) => secao.split('/')[0]));
const indicesOperacoes = new Set([...raizesOperacoes, ...operacoes.map(([secao]) => secao)]);

const futuras = new Set([
  'reforma/tags-xml', 'reforma/erros-calculadora', 'simples-nacional',
  'lc116', 'iss', 'nbs', 'cnae', 'natureza-juridica', 'cbo',
  'nfe', 'nfce', 'cte', 'cte-os', 'mdfe', 'bpe', 'nf3e', 'nfcom', 'nfgas', 'nfag', 'nfse',
  'nfsvia', 'nfe-abi', 'dce', 'dfe', 'gtve', 'dere', 'dctfweb', 'esocial', 'efd-reinf', 'efd-icms-ipi',
  'icms', 'icms-st', 'darf', 'gnre',
]);

interface Exclusao { secao: string; codigo: string; motivo: string }

function codigoCanonico(secao: string, codigo: string) {
  if (secao.startsWith('cbenef/') || secao.endsWith('/anexo')) return codigo.toLowerCase();
  return secao === 'aliquota' && codigo.toLowerCase() === 'nt' ? 'NT' : codigo;
}

function inventario(espelho: string) {
  const codigos = new Map<string, Set<string>>();
  const futuros = new Map<string, Set<string>>();
  const fora = new Map<string, Set<string>>();
  const indices = new Set<string>();
  for (const arquivo of readdirSync(espelho, { withFileTypes: true })) {
    if (!arquivo.isFile() || !/^sitemap.*\.xml$/i.test(arquivo.name)) continue;
    const xml = readFileSync(join(espelho, arquivo.name), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    if (/<sitemapindex\b/i.test(xml)) continue;
    const locais = xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi);
    let total = 0;
    for (const [, url] of locais) {
      total++;
      const caminho = decodeURIComponent(new URL(url!).pathname).replace(/\/+$/, '').slice(1);
      const raiz = caminho.split('/')[0]!;
      // As fichas cIndOp do inventário estão sob /reforma/cindop.
      const normalizado = raizesOperacoes.has(raiz) ? caminho.toLowerCase().replace(/^reforma\/cindop(?=\/|$)/, 'cindop') : caminho;
      if (indicesOperacoes.has(normalizado)) {
        indices.add(normalizado);
        continue;
      }
      const regra = rotas.find(([nome, , padrao]) => normalizado.startsWith(nome + '/') && padrao.test(normalizado.slice(nome.length + 1)));
      const [secao, ...partes] = normalizado.split('/');
      if (!secao || !partes.length || secao === 'blog') continue;
      const subsecao = secao + '/' + partes[0];
      const chave = regra?.[0] ?? (futuras.has(subsecao) ? subsecao : secao);
      const codigo = normalizado.slice(chave.length + 1);
      const destino = regra ? codigos : futuras.has(chave) ? futuros : fora;
      const conjunto = destino.get(chave) ?? new Set<string>();
      conjunto.add(codigoCanonico(chave, codigo));
      destino.set(chave, conjunto);
    }
    if (!total) throw new Error('Sitemap sem URLs: ' + arquivo.name);
  }
  if (!codigos.size && !futuros.size) throw new Error('Nenhum código encontrado nos sitemaps de ' + espelho);
  return { codigos, futuros, fora, indices };
}

function paginas(dist: string, secao: string, pasta: string, padrao: RegExp) {
  const dir = join(dist, pasta);
  const encontrados = new Set<string>();
  if (!existsSync(dir)) return encontrados;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    if (!item.isDirectory() || !padrao.test(item.name)) continue;
    if (existsSync(join(dir, item.name, 'index.html'))) encontrados.add(codigoCanonico(secao, item.name));
  }
  return encontrados;
}

export function verificarCobertura(espelho: string, dist: string, exclusoes: Exclusao[]) {
  if (!existsSync(dist)) throw new Error('Diretório do build ausente: ' + dist);
  const motivos = new Map<string, string>();
  for (const { secao, codigo, motivo } of exclusoes) {
    const regra = rotas.find(([nome]) => nome === secao);
    if (typeof codigo !== 'string' || !regra?.[2].test(codigo) || typeof motivo !== 'string' || !motivo.trim())
      throw new Error('Exclusão exige seção, código e motivo válidos: ' + secao + '/' + codigo);
    motivos.set(secao + '/' + codigoCanonico(secao, codigo), motivo.trim());
  }

  const { codigos, futuros, fora, indices } = inventario(espelho);
  const linhas = [
    '# Cobertura das fichas de mercadorias e operações tributárias', '',
    'Ausentes incluem as exclusões justificadas. Apenas os pendentes causam falha.', '',
    '| Seção | Cobertos | Ausentes | Extras | Justificados | Pendentes |',
    '|---|---:|---:|---:|---:|---:|',
  ];
  const detalhes: string[] = [];
  let pendentes = 0, totalCobertos = 0, totalAusentes = 0, totalExtras = 0;
  for (const [secao, pasta, padrao] of rotas) {
    const esperados = codigos.get(secao) ?? new Set<string>();
    const gerados = paginas(dist, secao, pasta, padrao);
    const ausentes = [...esperados].filter(c => !gerados.has(c)).sort();
    const extras = [...gerados].filter(c => !esperados.has(c)).sort();
    const faltantes = ausentes.filter(c => !motivos.has(secao + '/' + c));
    const cobertos = esperados.size - ausentes.length;
    totalCobertos += cobertos;
    totalAusentes += ausentes.length;
    totalExtras += extras.length;
    pendentes += faltantes.length;
    linhas.push(`| ${secao} | ${cobertos} | ${ausentes.length} | ${extras.length} | ${ausentes.length - faltantes.length} | ${faltantes.length} |`);
    if (!ausentes.length && !extras.length) continue;
    detalhes.push('## ' + secao, '');
    if (faltantes.length) detalhes.push('### Ausentes sem justificativa', '', ...faltantes.map(c => '- ' + c), '');
    const aceitos = ausentes.filter(c => motivos.has(secao + '/' + c));
    if (aceitos.length) detalhes.push('### Ausentes justificados', '',
      ...aceitos.map(c => '- ' + c + ' — ' + motivos.get(secao + '/' + c)), '');
    if (extras.length) detalhes.push('### Extras', '', extras.join(', '), '');
  }
  linhas.push(`| **Total** | ${totalCobertos} | ${totalAusentes} | ${totalExtras} | ${totalAusentes - pendentes} | ${pendentes} |`, '');
  if (indices.size) {
    linhas.push('## Índices do Grupo 2 (fora da contagem de fichas)', '', '| Rota normalizada | Situação |', '|---|---|');
    for (const rota of [...indices].sort()) linhas.push(`| /${rota}/ | ${existsSync(join(dist, rota, 'index.html')) ? 'gerado' : 'ausente'} |`);
    linhas.push('');
  }
  if (futuros.size || fora.size) {
    linhas.push('## Outras rotas dos sitemaps', '', '| Seção | Rotas distintas | Situação |', '|---|---:|---|');
    for (const [nome, itens] of [...futuros].sort()) linhas.push('| ' + nome + ' | ' + itens.size + ' | grupo futuro |');
    for (const [nome, itens] of [...fora].sort()) linhas.push('| ' + nome + ' | ' + itens.size + ' | fora dos padrões de fichas dos Planos 1 e 2 |');
    linhas.push('');
  }
  return { pendentes, markdown: [...linhas, ...detalhes].join('\n') };
}

if (import.meta.main) {
  const { values } = parseArgs({ options: {
    espelho: { type: 'string', default: 'D:\\IA\\FiscalWeb\\mirror' },
    dist: { type: 'string', default: 'site/dist' },
  } });
  const arquivo = new URL('./cobertura-exclusoes.json', import.meta.url);
  const resultado = verificarCobertura(values.espelho, values.dist, JSON.parse(readFileSync(arquivo, 'utf8')));
  mkdirSync('saida', { recursive: true });
  writeFileSync('saida/cobertura.md', resultado.markdown, 'utf8');
  console.log('Cobertura em saida/cobertura.md. Ausências sem justificativa:', resultado.pendentes);
  if (resultado.pendentes) process.exitCode = 1;
}
