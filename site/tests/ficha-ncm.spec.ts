import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { pt } from '../src/i18n/pt.ts';

test('/ncm/22030000 mostra fonte, vigência e a mudança futura (fixture de 2027)', async ({ page }) => {
  await page.goto('/ncm/22030000/');
  await expect(page.locator('h1')).toContainText('2203.00.00');
  await expect(page.getByText('Fonte:').first()).toBeVisible();
  await expect(page.getByText('Vigente desde 01/04/2022')).toBeVisible();
  await expect(page.getByText('a partir de 01/01/2027: 16%')).toBeVisible();
  await expect(page.getByText('a partir de 01/01/2027: 5%')).toBeVisible();
  await expect(page.getByRole('link', { name: '03.021.00', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.querySelectorAll('*').length)).toBeLessThan(1500);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(r.violations.map((v) => v.id)).toEqual([]);
});

test('ficha sem TEC mostra o texto de falta de dado', async ({ page }) => {
  await page.goto('/ncm/22029900/');
  await expect(page.getByText(pt.falta.ii)).toBeVisible();
  await expect(page.getByText(pt.falta.ipi)).toBeVisible();
});

test('IPI distingue NT, zero e EX, e usa a descrição da TIPI na lista de alíquota', async ({ page }) => {
  await page.goto('/ncm/22021000/');
  const ipi = page.locator('section[aria-labelledby="t-ipi"]');
  await expect(ipi.locator('.valor')).toHaveText('NT');
  await expect(ipi.getByText('Ex 01: 0% Exceção de teste')).toBeVisible();
  await expect(ipi.getByText('Ex 02: 6,75% Outra exceção de teste')).toBeVisible();
  await expect(ipi.getByText('TIPI — Receita Federal')).toBeVisible();
  await page.goto('/tipi/aliquota/6.75/');
  await expect(page.getByRole('link', { name: '2202.10.00 ex 02' })).toBeVisible();
  await expect(page.getByText('Ex 02 - Outra exceção de teste')).toBeVisible();
});

test('código extinto tem ficha que diz "extinto em"', async ({ page }) => {
  await page.goto('/ncm/22049999/');
  await expect(page.getByText(pt.ncm.extinto('09/12/2026'))).toBeVisible();
});

test('NCM futura sem versão vigente anuncia a data e a TEC prevista', async ({ page }) => {
  await page.goto('/ncm/22050000/');
  await expect(page.getByText('Vigência prevista a partir de 01/01/2027.')).toBeVisible();
  await expect(page.getByText('a partir de 01/01/2027: 12%')).toBeVisible();
  await expect(page.getByText(/Código extinto em/)).toHaveCount(0);
});

test('capítulo e seção ligam até a ficha', async ({ page }) => {
  await page.goto('/secao/IV/');
  await page.getByRole('link', { name: 'Capítulo 22' }).click();
  await page.getByRole('link', { name: '2203.00.00' }).click();
  await expect(page).toHaveURL(/\/ncm\/22030000\/?$/);
});
