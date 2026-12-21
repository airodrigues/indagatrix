/** JSON-LD enxuto (spec 5.5): BreadcrumbList em toda ficha e DefinedTerm nas fichas de código. */
export interface Migalha { nome: string; url: string }
export interface Termo { codigo: string; nome: string; conjunto: string; urlConjunto: string }

export const SITE = process.env.PUBLIC_SITE ?? 'https://indagatrix.com.br';
const abs = (u: string) => new URL(u, SITE).toString();

export function jsonLd(url: string, migalhas: Migalha[], termo?: Termo): string {
  const grafo: object[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: migalhas.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m.nome, item: abs(m.url) })),
    },
  ];
  if (termo) {
    grafo.push({
      '@type': 'DefinedTerm',
      termCode: termo.codigo,
      name: termo.nome,
      url: abs(url),
      inDefinedTermSet: { '@type': 'DefinedTermSet', name: termo.conjunto, url: abs(termo.urlConjunto) },
    });
  }
  // "<" escapado para o JSON não fechar o <script>
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c');
}

/** Seções do site: imagem de compartilhamento e sitemap por seção. */
export const SECOES_SITE = ['ncm', 'tec', 'tipi', 'cest', 'lessin', 'producao-nacional', 'regime-tarifario', 'duimp', 'correlacao-ncm', 'antidumping', 'medicamentos', 'cfop', 'cst', 'cclasstrib', 'cindop', 'ccredpres', 'reforma', 'imposto-seletivo', 'cbenef', 'lc116', 'nbs', 'ctribnac', 'cnae', 'cbo', 'natureza-juridica', 'iss', 'nfse', 'geral',
  'nfe','nfce','cte','cte-os','gtve','mdfe','bpe','nf3e','nfcom','nfgas','nfag','dce','nfe-abi','nfsvia','dfe','dere','esocial','efd-reinf','efd-icms-ipi','dctfweb'] as const;
export function secaoDaUrl(url: string): string {
  const p = url.split('/').filter(Boolean)[0] ?? '';
  return p === 'secao' ? 'ncm' : (SECOES_SITE as readonly string[]).includes(p) ? p : 'geral';
}
