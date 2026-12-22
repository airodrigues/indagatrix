import { base, consultar } from './dados.ts';
import { rotasIcms } from '@indagatrix/base';
import { POR_PAGINA, SECOES } from './secoes.ts';
import { SECOES_SITE, SITE } from './seo.ts';
import { ROOTS, rotasOperacao } from './operacoes.ts';
import { rotasIss, rotasMunicipais } from './municipios.ts';
import { RAIZES_DOCUMENTAIS,rotasDocs } from './documentos.ts';
import { rotasSt } from './icms-st.ts';
import { rotasGnre } from './gnre.ts';
import { rotasDarf } from './darf.ts';
import { rotasSimples } from './simples-nacional.ts';
import { ROTA_ALIQUOTAS_IBS_CBS } from './ibs-cbs.ts';
import { LINHAS_FICHA, paginasDe } from './paginacao.ts';
import { rotasCapitulosNcm, rotasAliquotasTec, rotasAliquotasTipi } from './listas-mercadorias.ts';

const col = <T extends string>(t: string, c: T) => consultar<Record<T, string>>(t).map((r) => r[c]);

/** Caminhos publicados de cada seção (sem /favoritos e 404, que não são indexados). */
export function caminhosDaSecao(secao: (typeof SECOES_SITE)[number]): string[] {
  if (Object.hasOwn(ROOTS, secao)) return [...rotasOperacao(secao).map(r => r.caminho),...(secao==='reforma'?[ROTA_ALIQUOTAS_IBS_CBS,...rotasDocs(secao).map(r=>r.caminho)]:[])];
  if(Object.hasOwn(RAIZES_DOCUMENTAIS,secao)&&secao!=='nfse')return rotasDocs(secao).map(r=>r.caminho);
  const generica = (id: string) => {
    const s = SECOES.find((x) => x.id === id)!;
    const n = Math.ceil(s.lista().length / POR_PAGINA);
    return [`/${id}/`, ...Array.from({ length: Math.max(0, n - 1) }, (_, i) => `/${id}/pagina/${i + 2}`),
      ...s.fichas().flatMap(f => paginasDe(`/${id}/${f.codigo}`, f.tabela?.linhas.length ?? 0, LINHAS_FICHA).map(p => p.caminho))];
  };
  switch (secao) {
    case 'iss': return rotasIss().filter(r => r.tipo !== 'alias').map(r => r.caminho);
    case 'nfse': return [...rotasMunicipais().map(r => r.caminho),...rotasDocs('nfse').map(r=>r.caminho)];
    case 'ncm':
      return ['/ncm/', ...rotasCapitulosNcm().map(r => r.caminho),
        ...col('SELECT numero FROM secao_vigente ORDER BY capitulo_inicio', 'numero').map((n) => `/secao/${n}`),
        ...col('SELECT DISTINCT chave FROM ncm WHERE length(chave) = 8 ORDER BY chave', 'chave').map((c) => `/ncm/${c}`)];
    case 'tec':
      return ['/tec/', ...rotasAliquotasTec().map(r => r.caminho)];
    case 'tipi':
      return ['/tipi/', ...rotasAliquotasTipi().map(r => r.caminho)];
    case 'cest':
      return ['/cest/', ...col('SELECT DISTINCT segmento FROM cest_vigente', 'segmento').map((s) => `/cest/segmento/${s}`), ...col('SELECT DISTINCT chave FROM cest ORDER BY chave', 'chave').map((c) => `/cest/${c}`)];
    case 'geral':
      return ['/', '/tabelas', '/atualizacoes/', ...col('SELECT DISTINCT data FROM atualizacoes ORDER BY data', 'data').map((d) => `/atualizacoes/${d}`),
        '/fontes', '/sobre', '/contato', '/termos', '/privacidade', ...['monofasico', 'nesh', 'zona-franca', 'dirbi'].flatMap(generica), ...rotasIcms(base()).map(r => r.caminho), ...rotasSt().map(r => r.caminho), ...rotasGnre().map(r => r.caminho), ...rotasDarf().map(r => r.caminho), ...rotasSimples()];
    default:
      return generica(secao);
  }
}

const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function xmlUrlset(caminhos: string[]): string {
  const urls = caminhos.map((c) => `<url><loc>${escapar(new URL(c, SITE).toString())}</loc></url>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`;
}
