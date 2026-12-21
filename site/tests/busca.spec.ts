import { expect, test } from '@playwright/test';

test('primeira busca por prefixo na capa transfere menos de 300 KB', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => performance.clearResourceTimings());
  await page.getByRole('searchbox').fill('2203');
  await expect(page.locator('[data-resultados]').getByRole('link', { name: /2203\.00\.00/ }).first()).toHaveAttribute('href', '/ncm/22030000');
  const recursos = await page.evaluate(() => (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .map(({ name, transferSize }) => ({ name, transferSize })));
  expect(recursos.filter(r => r.name.includes('/busca/')).map(r => new URL(r.name).pathname)).toEqual(['/busca/codigo/22.json']);
  const bytes = recursos.reduce((s, r) => s + r.transferSize, 0);
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(300_000);
});

test('primeira busca por código estadual alfanumérico transfere menos de 300 KB', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => performance.clearResourceTimings());
  await page.getByRole('searchbox').fill('SP0100');
  await expect(page.locator('[data-resultados] a[href="/cbenef/sp/sp010010"]')).toBeVisible();
  const bytes = await page.evaluate(() => (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
    .filter(r => new URL(r.name).pathname.startsWith('/busca/')).reduce((s, r) => s + r.transferSize, 0));
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThan(300_000);
});

test('GET, intersecção, ausência de resultados e limpeza', async ({ page }) => {
  await page.goto('/busca?q=CERVEJA+malte');
  const campo = page.getByRole('searchbox');
  await expect(campo).toHaveValue('CERVEJA malte');
  await expect(page.locator('[data-resultados] a')).toHaveCount(1);
  await campo.fill('cervejas');
  await expect(page.locator('[data-resultados] a').nth(1)).toHaveAttribute('href', '/cest/0302100');
  await campo.fill('inexistente');
  await expect(page.getByText('Nenhum resultado.')).toBeVisible();
  await campo.clear();
  await expect(page.getByText('Nenhum resultado.')).toBeHidden();
});

test('cabeçalho permite abrir uma ficha por código com pontuação', async ({ page }) => {
  await page.goto('/tabelas');
  const campo = page.getByRole('searchbox');
  await campo.fill('03.021.00');
  const link = page.locator('[data-resultados] a').first();
  await expect(link).toHaveText(/CEST 03\.021\.00/);
  await link.click();
  await expect(page).toHaveURL(/\/cest\/0302100\/?$/);
});
