import { expect, test } from '@playwright/test';

test('favoritar /ncm/22030000 e vê-lo em /favoritos depois de recarregar', async ({ page }) => {
  await page.goto('/ncm/22030000/');
  await page.getByRole('button', { name: /Favoritar/ }).click();
  await expect(page.getByRole('button', { name: /Favorito/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/favoritos');
  await page.reload();
  await expect(page.getByRole('link', { name: /NCM 2203\.00\.00/ })).toBeVisible();
  await page.getByRole('button', { name: 'Remover' }).click();
  await expect(page.getByText('Nenhum favorito ainda.')).toBeVisible();
});

test('/atualizacoes/ lista a rodada da fixture e filtra por tabela', async ({ page }) => {
  await page.goto('/atualizacoes/');
  await expect(page.getByRole('link', { name: '19/12/2026' }).first()).toBeVisible();
  await expect(page.locator('tr[data-tabela]')).toHaveCount(100);
  await page.getByRole('button', { name: 'Próxima página' }).click();
  await expect(page.locator('tr[data-tabela]')).toHaveCount(6);
  await page.getByLabel('Filtrar por tabela').selectOption('ncm');
  await expect(page.locator('tr[data-tabela="ncm"]')).toBeVisible();
  await expect(page.locator('tr[data-tabela]')).toHaveCount(1);
  await page.goto('/atualizacoes/2026-12-19');
  await expect(page.locator('h1')).toContainText('19/12/2026');
});

test('/fontes mostra a fonte que falhou com a mensagem', async ({ page }) => {
  await page.goto('/fontes');
  const linha = page.locator('tr', { hasText: 'Defesa comercial' });
  await expect(linha).toContainText('falhou');
  await expect(linha).toContainText('falha ao baixar: HTTP 503');
});

test('rota inexistente responde 404', async ({ page }) => {
  const r = await page.goto('/nao-existe/abc');
  expect(r?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('Página não encontrada');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('JSON-LD da ficha é válido e tem BreadcrumbList e DefinedTerm', async ({ page }) => {
  await page.goto('/ncm/22030000/');
  const texto = await page.locator('script[type="application/ld+json"]').textContent();
  const j = JSON.parse(texto!);
  const tipos = j['@graph'].map((g: { '@type': string }) => g['@type']);
  expect(tipos).toEqual(['BreadcrumbList', 'DefinedTerm']);
  expect(j['@graph'][1].inDefinedTermSet.name).toContain('NCM');
});

test('capa real tem busca em destaque e atalhos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#busca-destaque')).toBeVisible();
  await expect(page.getByRole('link', { name: 'NCM', exact: true })).toBeVisible();
});

test('sitemaps por seção, robots.txt e cabeçalhos no _headers', async ({ request }) => {
  const indice = await (await request.get('/sitemap-index.xml')).text();
  expect(indice).toContain('/sitemap-ncm.xml');
  expect(await (await request.get('/sitemap-ncm.xml')).text()).toContain('/ncm/22030000</loc>');
  expect(await (await request.get('/sitemap-geral.xml')).text()).not.toContain('/favoritos');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: ');
  const headers = await (await request.get('/_headers')).text();
  for (const h of ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) expect(headers).toContain(h);
});
