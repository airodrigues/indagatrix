import type { APIRoute } from 'astro';
import { SITE } from '../lib/seo.ts';

export const GET: APIRoute = () => new Response(`User-agent: *\nAllow: /\nDisallow: /favoritos\n\nSitemap: ${new URL('/sitemap-index.xml', SITE)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
