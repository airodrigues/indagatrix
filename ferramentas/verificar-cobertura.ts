import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

// A chave é a seção no sitemap. O diretório é o que o Astro gera no Indagatrix.
const rotas = [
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

const futuras = new Set([
  'cfop', 'cst', 'cclasstrib', 'reforma', 'operacao', 'simples-nacional',
  'lc116', 'iss', 'nbs', 'cnae', 'natureza-juridica', 'cbo',
  'nfe', 'nfce', 'cte', 'cte-os', 'mdfe', 'bpe', 'nf3e', 'nfcom', 'nfgas', 'nfag', 'nfse',
  'nfsvia', 'nfe-abi', 'dce', 'dfe', 'gtve', 'dere', 'dctfweb', 'esocial', 'efd-reinf', 'efd-icms-ipi',
  'cbenef', 'icms', 'icms-st', 'darf', 'gnre',
]);

interface Exclusao { secao: string; codigo: string; motivo: string }

function codigoCanonico(secao: string, codigo: string) {
  return secao === 'aliquota' && codigo.toLowerCase() === 'nt' ? 'NT' : codigo;
}

function inventario(espelho: string) {
  const codigos = new Map<string, Set<string>>();
  const futuros = new Map<string, Set<string>>();
  const fora = new Map<string, Set<string>>();
  for (const arquivo of readdirSync(espelho, { withFileTypes: true })) {
    if (!arquivo.isFile() || !/^sitemap.*\.xml$/i.test(arquivo.name)) continue;
    const xml = readFileSync(join(espelho, arquivo.name), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    if (/<sitemapindex\b/i.test(xml)) continue;
    const locais = xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi);
    let total = 0;
    for (const [, url] of locais) {
      total++;
      const caminho = new URL(url!).pathname.replace(/\/+$/, '');
      const [, secao, ...partes] = caminho.split('/');
      if (!secao || !partes.length || secao === 'blog') continue;
      const codigo = decodeURIComponent(partes.join('/'));
      const regra = rotas.find(([nome]) => nome === secao);
      const destino = regra?.[2].test(codigo) ? codigos : futuras.has(secao) ? futuros : fora;
      const conjunto = destino.get(secao) ?? new Set<string>();
      conjunto.add(codigoCanonico(secao, codigo));
      destino.set(secao, conjunto);
    }
    if (!total) throw new Error('Sitemap sem URLs: ' + arquivo.name);
  }
  if (!codigos.size && !futuros.size) throw new Error('Nenhum código encontrado nos sitemaps de ' + espelho);
  return { codigos, futuros, fora };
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

  const { codigos, futuros, fora } = inventario(espelho);
  const linhas = [
    '# Cobertura das rotas de mercadorias', '',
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
  if (futuros.size || fora.size) {
    linhas.push('## Outras rotas dos sitemaps', '', '| Seção | Rotas distintas | Situação |', '|---|---:|---|');
    for (const [nome, itens] of [...futuros].sort()) linhas.push('| ' + nome + ' | ' + itens.size + ' | grupo futuro |');
    for (const [nome, itens] of [...fora].sort()) linhas.push('| ' + nome + ' | ' + itens.size + ' | fora dos padrões da Tarefa 14 |');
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
