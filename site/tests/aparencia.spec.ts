import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paletas = ['atlantico', 'jade', 'ambar', 'hibisco', 'carbono'];
const modos = ['claro', 'escuro'] as const;
const paginas = ['/', '/ncm/22030000/', '/cbenef/sp/sp010010/', '/lc116/1-01/', '/iss/ro/alta-floresta-d-oeste/', '/icms/sp'];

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

