import { expect, test } from '@playwright/test';

const fichas = { lc116: '/lc116/1-01', nbs: '/nbs/101011100', ctribnac: '/ctribnac/010101', cnae: '/cnae/0111301', cbo: '/cbo/010105', 'natureza-juridica': '/natureza-juridica/230-5' };

test('catálogo, fichas, JSON-LD e sitemaps das classificações do Grupo 3', async ({ page, request }) => {
  await page.goto('/tabelas');
  for (const raiz of Object.keys(fichas)) await expect(page.locator(`a[href="/${raiz}/"]`)).toBeVisible();
  for (const [raiz, caminho] of Object.entries(fichas)) {
    expect((await page.goto(caminho))?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new RegExp(`${caminho}/?$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/og/${raiz}\\.png$`));
    const json = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
    expect(json['@graph'].some((l: Record<string, string>) => l['@type'] === 'DefinedTerm')).toBe(true);
    expect(await (await request.get(`/sitemap-${raiz}.xml`)).text()).toContain(caminho);
  }
});

test('navegação por correlações, notas oficiais e situação EIRELI', async ({ page }) => {
  await page.goto(fichas.lc116);
  await expect(page.locator('a[href="/nbs/999999999"]')).toHaveCount(0);
  await page.locator(`a[href="${fichas.nbs}"]`).first().click();
  await expect(page.getByText('Nota oficial de teste', { exact: true })).toBeVisible();
  await page.goto(fichas.cnae);
  await expect(page.getByText('3%', { exact: true })).toBeVisible();
  await page.locator('a[href="/cnae/grau-de-risco/3"]').click();
  await expect(page.getByRole('link', { name: '01113', exact: true })).toBeVisible();
  await page.goto(fichas['natureza-juridica']);
  await expect(page.getByText('10/12/2022', { exact: true })).toBeVisible();
});

test('busca pelo sinônimo da CBO e navegação por teclado', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('brigadeiro');
  const resultado = page.locator(`[data-resultados] a[href="${fichas.cbo}"]`);
  await expect(resultado).toBeVisible();
  await resultado.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/cbo\/010105\/?$/);
  await expect(page.getByText('Brigadeiro', { exact: true })).toBeVisible();
});

test('documentos oficiais de escopo geral e observações encerradas são visíveis', async ({ page }) => {
  await page.goto('/nbs/');
  await expect(page.getByText('Regra geral de teste', { exact: true })).toBeVisible();
  await expect(page.getByText('Nota de seção de teste', { exact: true })).toBeVisible();
  await page.goto('/cindop/');
  await expect(page.getByText('Regra documental de teste', { exact: true })).toBeVisible();
  await page.goto('/cindop/010101');
  await expect(page.getByText('Observação encerrada · 01/01/2025 a 01/06/2025', { exact: true })).toBeVisible();
  await expect(page.getByText('Regra documental de teste', { exact: true })).toBeVisible();
});
