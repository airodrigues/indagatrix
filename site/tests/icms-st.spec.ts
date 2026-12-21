import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('consulta ICMS-ST navega por UF, segmento e CEST com evidência documental', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/icms-st/mva/');
  await page.getByRole('link', { name: 'SP', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ICMS-ST e MVA — SP' })).toBeVisible();
  await page.getByRole('link', { name: '03 — Bebidas' }).click();
  await page.getByRole('link', { name: '03.021.00' }).click();
  await expect(page.getByRole('heading', { name: 'ICMS-ST e MVA — CEST 03.021.00' })).toBeVisible();
  await expect(page.getByText('Hipótese legal transcrita')).toBeVisible();
  await expect(page.getByText('Vigência: 01/01/2020 a 31/12/2020')).toBeVisible();
  await expect(page.getByText('Sem valor informado', { exact: true })).toBeVisible();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await expect(page.getByText('Condição documental').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto('/cest/0301000');
  await page.getByRole('link', { name: 'Consultar margens, condições e fontes estaduais deste CEST' }).click();
  await expect(page.getByText('Nenhuma hipótese ou margem documentada para esta consulta.')).toBeVisible();
});
