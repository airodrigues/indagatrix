import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const rota of ['/cest/0302100', '/tipi/', '/atualizacoes/', '/regime-tarifario/VI', '/busca?q=cerveja',
  '/cfop/5102', '/cst/ibs-cbs/000', '/cclasstrib/000001', '/cindop/010101', '/ccredpres/1',
  '/reforma/anexo/i', '/imposto-seletivo/ncm/22030000', '/cbenef/rj/',
  '/cclasstrib/200052', '/cclasstrib/820007', '/lc116/1-01', '/nbs/101011100',
  '/ctribnac/010101', '/cnae/0111301', '/cbo/010105', '/natureza-juridica/230-5',
  '/icms/sp', '/icms/sp/fcp', '/icms/difal', '/icms-st/mva/0302100', '/gnre/receita/100056',
  '/darf/0013', '/simples-nacional/anexo-i', '/reforma/aliquotas']) {
  test(`WCAG 2.2 AA em ${rota}`, async ({ page }) => {
    const resposta = await page.goto(rota);
    expect(resposta?.status()).toBe(200);
    if (rota.startsWith('/busca')) await expect(page.locator('[data-resultados] a').first()).toBeVisible();
    const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(resultado.violations.map(v => ({ id: v.id, alvos: v.nodes.map(n => n.target) }))).toEqual([]);
  });
}

test('anexo grande mantém todos os itens acessíveis por páginas', async ({ page }) => {
  await page.goto('/regime-tarifario/VI');
  await expect(page.locator('.bloco table').first().locator('tbody tr')).toHaveCount(100);
  expect(await page.locator('body *').count()).toBeLessThan(1500);
  await page.getByRole('link', { name: /próxima/i }).click();
  await expect(page.locator('.bloco table').first().locator('tbody tr')).toHaveCount(1);
  await expect(page.getByText('Item 101')).toBeVisible();
  await page.getByRole('link', { name: /anterior/i }).click();
  await expect(page).toHaveURL(/\/regime-tarifario\/VI\/?$/);
});
