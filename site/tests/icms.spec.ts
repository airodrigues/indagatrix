import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('ICMS estadual mostra o valor zero, histórico, origem e ausência de FCP', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/icms/');
  await page.getByRole('link', { name: /^SP(?: —|$)/ }).click();
  await expect(page.getByRole('heading', { name: /^ICMS interno/ })).toBeVisible();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await expect(page.getByText('Registro substituído em 01/01/2026')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Lei de teste', exact:true })).toHaveAttribute('href', 'https://legislacao.fazenda.sp.gov.br/teste');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('link', { name: 'FCP — Fundo de Combate à Pobreza' }).click();
  await expect(page.getByText('Sem registros documentados para esta consulta.')).toBeVisible();
});
