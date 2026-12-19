import type { APIRoute } from 'astro';
import { caminhosDaSecao, xmlUrlset } from '../lib/sitemap.ts';
import { SECOES_SITE } from '../lib/seo.ts';

export function getStaticPaths() {
  return SECOES_SITE.map((secao) => ({ params: { secao } }));
}
export const GET: APIRoute = ({ params }) =>
  new Response(xmlUrlset(caminhosDaSecao(params.secao as (typeof SECOES_SITE)[number])), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
