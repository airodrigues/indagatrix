import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paletas = ['atlantico', 'jade', 'ambar', 'hibisco', 'carbono'];
const modos = ['claro', 'escuro'] as const;
const paginas = ['/esboco/capa/', '/esboco/ncm/'];

for (const pagina of paginas) {
  for (const paleta of paletas) {
    for (const tema of modos) {
      test(`${pagina} · ${paleta} · ${tema}: renderiza e passa no axe (WCAG AA)`, async ({ page }) => {
        await page.addInitScript((v) => localStorage.setItem('indagatrix:aparencia', JSON.stringify(v)), { paleta, tema });
        await page.goto(pagina);
        await expect(page.locator('html')).toHaveAttribute('data-paleta', paleta);
        await expect(page.locator('html')).toHaveAttribute('data-tema', tema);
        await expect(page.locator('h1')).toBeVisible();
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([]);
      });
    }
  }
}

test('ficha NCM do esboço mostra fonte, vigência, falta de dado e o exemplo marcado', async ({ page }) => {
  await page.goto('/esboco/ncm/');
  await expect(page.getByText('Vigente desde 01/04/2022')).toBeVisible();
  await expect(page.getByText('Fonte:').first()).toBeVisible();
  await expect(page.getByText('a partir de 01/01/2027')).toBeVisible();
  await expect(page.getByText('Exemplo ilustrativo — não é dado real')).toBeVisible();
  await expect(page.getByText('Sem dado.').first()).toBeVisible();
  expect(await page.evaluate(() => document.querySelectorAll('*').length)).toBeLessThan(1500);
});
