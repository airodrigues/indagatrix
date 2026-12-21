import { expect, test } from '@playwright/test';

for (const width of [1440, 390, 320]) {
  test(`Órbita em ${width}px mantém a composição, os destinos e a aparência`, async ({ page }) => {
    await page.setViewportSize({ width, height: 970 });
    await page.goto('/');
    const topo = page.locator('.cabecalho');
    const mapa = page.locator('.mapa:visible');
    await expect(topo).toHaveCSS('height', width === 1440 ? '80px' : '67px');
    await expect(page.locator('html')).toHaveAttribute('data-paleta', 'ambar');
    await expect(mapa.locator('a')).toHaveCount(6);
    const titulo = (await page.locator('h1').boundingBox())!;
    const desenho = (await mapa.boundingBox())!;
    if (width === 1440) {
      expect(desenho.x).toBeCloseTo(670, 0);
      expect(titulo.x).toBe(96);
    } else {
      expect(desenho.y).toBeGreaterThan(titulo.y + titulo.height);
    }
    for (const [nome, destino] of [['Operação', '/cfop/5102'], ['Serviço', '/lc116/1-01'], ['Produto', '/ncm/22030000']] as const) {
      await page.getByRole('button', { name: nome, exact: true }).click();
      await expect(mapa.locator('.nucleo')).toHaveAttribute('href', destino);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await page.locator('.aparencia summary').click();
    await page.getByLabel('Carbono').check();
    await page.getByLabel('Escuro').check();
    await page.keyboard.press('Escape');
    await mapa.locator('.nucleo').click();
    await expect(page.locator('html')).toHaveAttribute('data-paleta', 'carbono');
    await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
    await mapa.locator('a[href="#t-ii"]').click();
    await expect(page.locator('#t-ii')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const width of [1440, 390]) {
  test(`Menu de documentos e busca na ficha em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    if (width < 1060) await page.getByRole('button', { name: 'Menu' }).click();
    await page.locator('#principal summary').filter({ hasText: 'Documentos' }).click();
    await page.locator('#principal').getByRole('link', { name: 'NF-e', exact: true }).click();
    await expect(page).toHaveURL(/\/nfe\/?$/);
    await page.locator('#busca-topo').fill('22030000');
    await page.locator('[data-resultados] a[href="/ncm/22030000"]').click();
    await expect(page.locator('h1')).toContainText('2203.00.00');
    const principal = (await page.locator('.identidade').boundingBox())!;
    if (width === 1440) {
      expect(principal.x).toBe(96);
      expect(principal.width).toBe(916);
      await expect(page.locator('.lateral')).toBeVisible();
    } else {
      await expect(page.locator('.lateral')).toBeHidden();
    }
  });
}

test('destinos da capa existem na base de teste', async ({ page, request }) => {
  await page.goto('/');
  const links = await page.locator('.heroi .mapa a, .cabecalho nav a, .lista a').evaluateAll(
    els => Array.from(new Set(els.map(el => (el as HTMLAnchorElement).href)))
  );
  for (const url of links) {
    const resposta = await request.get(url);
    expect(resposta.status(), url).toBe(200);
    const ancora = new URL(url).hash.slice(1);
    if (ancora) expect(await resposta.text()).toContain('id="' + ancora + '"');
  }
});

test('catálogo mantém os destinos e mostra as quantidades de cada tabela', async ({ page }) => {
  await page.goto('/');
  const atalhos = page.locator('main .lista a');
  const destinos = await atalhos.evaluateAll(els => els.map(el => el.getAttribute('href')));
  await page.locator('main .secao a').click();
  await expect(page).toHaveURL(/\/tabelas\/?$/);
  expect(await atalhos.evaluateAll(els => els.map(el => el.getAttribute('href')))).toEqual(destinos);
  await expect(page.locator('.lista small').first()).toContainText('códigos');
  await page.locator('.aparencia summary').click();
  await expect(page.locator('.cores .amostra')).toHaveCount(5);
  await page.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(page.locator('.aparencia .painel')).toBeHidden();
});

for (const [width, rota] of [[390, '/'], [1366, '/ncm/22030000/']] as const) {
  test(`Troca de núcleo em ${rota} sem navegação`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(rota);
    const url = page.url();
    const mapa = page.locator('.mapa:visible');
    const trocar = mapa.getByRole('button', { name: 'Trocar código' });
    const painel = page.getByRole('dialog');
    const campo = painel.getByRole('searchbox');
    await trocar.click();
    await campo.fill('5102');
    await painel.getByRole('button', { name: /CFOP 5102/ }).first().click();
    await expect(mapa.locator('.nucleo')).toContainText('5102');
    await expect(mapa.locator('.nucleo')).toHaveAttribute('href', '/cfop/5102');
    await expect(mapa.locator('a[href="/cfop/5102#t-transp"]')).toBeVisible();
    await expect(mapa.locator('a[href*="t-cest"]')).toHaveCount(0);
    await expect(page).toHaveURL(url);
    await trocar.click();
    await campo.fill('inexistente');
    await expect(painel.getByText('Nenhum resultado.')).toBeVisible();
    await campo.fill('2202.99.00');
    await expect(painel.getByRole('button', { name: /NCM 2202/ }).first()).toBeVisible();
    await campo.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(mapa.locator('.nucleo')).toContainText('2202.99.00');
    await expect(mapa.locator('a[href="/ncm/22029900#t-ipi"]')).toContainText('Sem dado');
    await expect(page).toHaveURL(url);
    await trocar.click();
    await painel.getByRole('button', { name: 'Restaurar mapa' }).click();
    await expect(mapa.locator('.nucleo')).toContainText('2203.00.00');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
