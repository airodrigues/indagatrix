import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('índices de UF, município e alias comprovado navegam para a ficha canônica', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'ISS por município', exact: true }).click();
  await page.getByRole('link', { name: 'Rondônia (RO)' }).click();
  await page.getByRole('link', { name: "Alta Floresta D'Oeste" }).click();
  await expect(page).toHaveURL(/\/iss\/ro\/alta-floresta-d-oeste\/?$/);
  await expect(page.getByText('Conveniado Ativo', { exact: true })).toBeVisible();
  await expect(page.getByText('24/11/2026', { exact: true })).toBeVisible();
  await page.goto('/iss/rn/acu');
  await expect(page).toHaveURL(/\/iss\/rn\/assu\/?$/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/iss\/rn\/assu\/?$/);
  const xml = await (await request.get('/sitemap-iss.xml')).text();
  expect(xml).toContain('/iss/rn/assu');
  expect(xml).not.toContain('/iss/rn/acu');
});

test('consulta ISS preserva alíquotas vazias, conflitos e histórico integral paginado', async ({ page }) => {
  await page.goto('/iss/ro/alta-floresta-d-oeste');
  const tabela = page.locator('[data-iss]');
  await expect(tabela.locator('tbody tr')).toHaveCount(40);
  await expect(tabela.getByText('Não informada', { exact: true }).first()).toBeVisible();
  await expect(tabela.getByText(/redações simultaneamente vigentes/)).toBeVisible();
  await tabela.getByRole('button', { name: /próxima/i }).click();
  await expect(tabela.locator('tbody tr')).toHaveCount(25);
  await expect(tabela.getByRole('status')).toContainText('41–65 de 65');
  await tabela.getByLabel('Situação da redação').selectOption('todos');
  await expect(tabela.getByRole('status')).toContainText('1–40 de 69');
  await tabela.getByLabel('Serviço, código ou descrição').fill('01.01.01.001');
  await expect(tabela.locator('tbody tr')).toHaveCount(3);
  await expect(tabela.getByText('3%', { exact: true })).toBeVisible();
  await tabela.getByLabel('Serviço, código ou descrição').fill('');
  await tabela.getByLabel('Situação da redação').selectOption('intervalo-invertido');
  await expect(tabela.locator('tbody tr')).toHaveCount(1);
  await expect(tabela.getByRole('cell', { name: 'Intervalo invertido na fonte', exact: true })).toBeVisible();
  await tabela.getByLabel('Situação da redação').selectOption('reserva-suplantada');
  await expect(tabela.locator('tbody tr')).toHaveCount(1);
  await expect(tabela.getByRole('cell', { name: 'Reserva manual suplantada pela fonte nacional', exact: true })).toBeVisible();
});

test('município sem fonte nacional exibe adesão e reserva quando disponível', async ({ page }) => {
  await page.goto('/iss/rn/assu');
  await expect(page.getByText(/Nenhum registro de alíquota nacional/)).toBeVisible();
  await expect(page.getByText('2%', { exact: true })).toBeVisible();
  await expect(page.getByText(/Reserva manual — Ato municipal de teste/)).toBeVisible();
  await page.goto('/iss/sp/sao-paulo');
  await expect(page.getByText(/Nenhum registro de alíquota nacional/)).toBeVisible();
  await expect(page.getByText('Falha na coleta da partição da UF.')).toBeVisible();
  await expect(page.getByText('Conveniado Ativo', { exact: true })).toBeVisible();
  await expect(page.locator('[data-iss]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Catálogo municipal de códigos de serviço' }).click();
  await page.getByRole('link', { name: '01015', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('01015');
  await expect(page.getByRole('link', { name: '010101', exact: true })).toBeVisible();
});

test('CTISS usa a identidade do município e a descrição original da correlação', async ({ page, request }) => {
  await page.goto('/nfse/ctiss/belo-horizonte');
  await expect(page.getByText('0101-0/01-88', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Correlações', exact: true }).click();
  await expect(page.getByText('6201-5/01-00', { exact: true })).toBeVisible();
  await expect(page.locator('a[href*="/cnae/6201"]')).toHaveCount(0);
  const xml = await (await request.get('/sitemap-nfse.xml')).text();
  expect(xml).toContain('/nfse/ctiss/belo-horizonte');
  expect(xml).toContain('/nfse/codigo-de-servico/sao-paulo/01015');
});

test('ISS por município e CTISS passam no axe sobre a fixture', async ({ page }) => {
  for (const rota of ['/iss/ro/alta-floresta-d-oeste', '/nfse/ctiss/belo-horizonte']) {
    await page.goto(rota);
    const resultado = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect(resultado.violations.map(v => ({ id: v.id, alvos: v.nodes.map(n => n.target) }))).toEqual([]);
  }
});

test('filtros do ISS cabem na tela estreita e a tabela tem rolagem própria', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/iss/ro/alta-floresta-d-oeste');
  const filtro = page.getByLabel('Situação da redação');
  await expect(filtro).toBeEnabled();
  for (const largura of [390, 320]) {
    await page.setViewportSize({ width: largura, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(largura);
    expect(await page.locator('.rolagem').evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
  }
  await filtro.selectOption('reserva-suplantada');
  await expect(page.locator('[data-iss] tbody tr')).toHaveCount(1);
});
