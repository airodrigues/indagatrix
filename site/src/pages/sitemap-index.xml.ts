import type { APIRoute } from 'astro';
import { SECOES_SITE, SITE } from '../lib/seo.ts';

export const GET: APIRoute = () => {
  const itens = SECOES_SITE.map((s) => `<sitemap><loc>${new URL(`/sitemap-${s}.xml`, SITE)}</loc></sitemap>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${itens}</sitemapindex>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
