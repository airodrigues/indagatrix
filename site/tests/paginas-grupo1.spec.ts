import { expect, test } from '@playwright/test';
import { pt } from '../src/i18n/pt.ts';

// Um exemplo por tipo de página: título com o código, bloco de transparência e link de volta à seção.
const casos: { url: string; titulo: RegExp; volta: string }[] = [
  { url: '/tec/aliquota/20', titulo: /TEC 20%/, volta: '/tec/' },
  { url: '/cest/0302100', titulo: /03\.021\.00/, volta: '/cest/' },
  { url: '/cest/segmento/03', titulo: /segmento 03/, volta: '/cest/' },
  { url: '/lessin/22030000', titulo: /2203\.00\.00/, volta: '/lessin/' },
  { url: '/producao-nacional/22030000', titulo: /2203\.00\.00/, volta: '/producao-nacional/' },
  { url: '/regime-tarifario/IV', titulo: /Anexo IV/, volta: '/regime-tarifario/' },
  { url: '/duimp/ATT_1', titulo: /ATT_1/, volta: '/duimp/' },
  { url: '/correlacao-ncm/22030000', titulo: /2203\.00\.00/, volta: '/correlacao-ncm/' },
  { url: '/antidumping/acido-citrico', titulo: /Ácido cítrico/, volta: '/antidumping/' },
  { url: '/medicamentos/538912020009303', titulo: /BAYCUTEN N/, volta: '/medicamentos/' },
];

for (const c of casos) {
  test(`${c.url}: título, transparência e volta à seção`, async ({ page }) => {
    await page.goto(c.url);
    await expect(page.locator('h1')).toContainText(c.titulo);
    await expect(page.getByRole('heading', { name: pt.ficha.transparencia })).toBeVisible();
    await expect(page.locator(`a[href="${c.volta}"]`).first()).toBeVisible();
  });
}

test('índices de seção existem, inclusive os sem dado', async ({ page }) => {
  for (const u of ['/tec/', '/tipi/', '/cest/', '/lessin/', '/producao-nacional/', '/regime-tarifario/', '/duimp/', '/correlacao-ncm/', '/antidumping/', '/medicamentos/', '/monofasico/', '/nesh/', '/zona-franca/', '/dirbi/']) {
    const r = await page.goto(u);
    expect(r?.status(), u).toBe(200);
  }
  await page.goto('/dirbi/');
  await expect(page.getByText('Sem dado.')).toBeVisible();
  await page.goto('/tipi/');
  await expect(page.getByRole('link', { name: '3,9%' })).toBeVisible();
});

test('referências oficiais sem ficha NCM não geram link quebrado', async ({ page }) => {
  await page.goto('/cest/0302100');
  await expect(page.getByText('9999.99.99')).toBeVisible();
  await expect(page.getByRole('link', { name: '9999.99.99' })).toHaveCount(0);
  await page.goto('/producao-nacional/99999999');
  await expect(page.getByText('9999.99.99').last()).toBeVisible();
  await expect(page.getByRole('link', { name: '9999.99.99' })).toHaveCount(0);
});

test('CEST extinto indica a vigência e evita segmento inexistente', async ({ page }) => {
  await page.goto('/cest/9900001');
  await expect(page.getByText(pt.ncm.extinto('10/12/2026'))).toBeVisible();
  await expect(page.locator('a[href="/cest/segmento/99"]')).toHaveCount(0);
});

test('planilhas manuais alimentam as páginas próprias', async ({ page }) => {
  await page.goto('/monofasico/');
  await page.getByRole('link', { name: '22.02' }).click();
  await expect(page.getByText('Regime de teste')).toBeVisible();
  await page.goto('/zona-franca/');
  await page.getByRole('link', { name: '2202.10.00' }).click();
  await expect(page.getByText('Tratamento de teste')).toBeVisible();
});
