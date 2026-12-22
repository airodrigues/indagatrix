import { expect, test } from '@playwright/test';

test('catálogo dá acesso às seções do Plano 2 e mantém o RJ sem dados', async ({ page }) => {
  await page.goto('/tabelas');
  for (const href of ['/cfop/', '/cst/', '/cclasstrib/', '/cindop/', '/ccredpres/', '/reforma/', '/imposto-seletivo/', '/cbenef/']) {
    await expect(page.locator(`a[href="${href}"]`)).toBeVisible();
  }
  await page.goto('/cbenef/rj/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('RJ');
  await expect(page.getByText(/Nenhum código oficial disponível/)).toBeVisible();
});

test('fichas fiscais vinculam apenas os códigos oficiais e preservam dados futuros', async ({ page }) => {
  await page.goto('/cfop/5102');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('5102');
  await expect(page.getByText('Venda de mercadoria de teste', { exact: false }).first()).toBeVisible();
  await page.goto('/cclasstrib/000001');
  await expect(page.locator('a[href="/cst/ibs-cbs/000"]').first()).toBeVisible();
  await page.goto('/cbenef/sp/sp010010');
  await expect(page.locator('a[href="/cst/icms/40"]').first()).toBeVisible();
  await page.goto('/imposto-seletivo/ncm/22030000');
  await expect(page.getByText('Futuro', { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/02\/02\/2027/).first()).toBeVisible();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
});

test('busca alfanumérica e SEO das novas fichas', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('searchbox').fill('SP0100');
  await expect(page.locator('[data-resultados] a[href="/cbenef/sp/sp010010"]')).toBeVisible();
  await page.locator('[data-resultados] a[href="/cbenef/sp/sp010010"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/cbenef\/sp\/sp010010\/?$/);
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/cbenef\/sp\/sp010010\/?$/);
  const xml = await (await request.get('/sitemap-cbenef.xml')).text();
  expect(xml).toContain('/cbenef/sp/sp010010');
  expect(xml).not.toContain('/cbenef/rj/rj');
});

test('referência MIN do IS preserva o ato do mineral sem indicar anexo inexistente', async ({ page }) => {
  await page.goto('/imposto-seletivo/ncm/26011100');
  await expect(page.getByText('MIN', { exact: true })).toBeVisible();
  await expect(page.getByText('Lei nº 15.588/2026, art. 22, III, a, 3').first()).toBeVisible();
  await expect(page.getByText('Anexo MIN', { exact: true })).toHaveCount(0);
  await page.goto('/imposto-seletivo/ncm/22030000');
  await expect(page.getByRole('link', { name: 'Anexo IV', exact: true }).first()).toBeVisible();
});

test('NCM expõe alíquota zero, específica, regra e continuação do histórico do IS', async ({page})=>{
  await page.goto('/ncm/22030000');
  const tabela=page.getByRole('region',{name:'Parâmetros de Imposto Seletivo por NCM'});
  await expect(tabela.locator('tbody tr')).toHaveCount(8);
  await expect(tabela.getByText('0%',{exact:true})).toBeVisible();
  await expect(tabela.getByText('R$ 3,5 / 20UN',{exact:true})).toBeVisible();
  await expect(tabela.getByText('VR-TESTE',{exact:false})).toBeVisible();
  await expect(tabela.getByText('Critério variável de teste',{exact:false})).toBeVisible();
  await expect(tabela.getByText('EX 01',{exact:false})).toBeVisible();
  await page.getByRole('link',{name:'Próxima página de registros do IS ›'}).click();
  await expect(page).toHaveURL(/\/imposto-seletivo\/ncm\/22030000\/pagina\/2\/?$/);
  await expect(page.getByRole('heading',{name:'Observação encerrada',exact:true})).toBeVisible();
  await expect(page.getByText('Redação anterior de teste',{exact:true}).first()).toBeVisible();
});

test('filtro de vigência, relações NCM e continuação dos anexos são navegáveis', async ({ page }) => {
  await page.goto('/imposto-seletivo/ncm/');
  await page.getByRole('link', { name: 'Futuros (2)' }).click();
  await expect(page).toHaveURL(/\/situacao\/futuros\/?$/);
  await expect(page.getByRole('link', { name: '22030000' })).toBeVisible();
  await page.goto('/ncm/22030000');
  await expect(page.locator('a[href="/reforma/anexo/i"]')).toBeVisible();
  await expect(page.locator('a[href="/imposto-seletivo/ncm/22030000"]')).toBeVisible();
  await page.goto('/reforma/anexo/i');
  await expect(page.locator('a[href="/ncm/22030000"]').first()).toBeVisible();
  await expect(page.locator('a[href="/ncm/99999999"]')).toHaveCount(0);
  await page.getByRole('link', { name: /próxima/i }).click();
  await expect(page.getByText('Item legal 61', { exact: true })).toBeVisible();
});

for (const [codigo, nfse, svrs] of [['200052', 71, 50], ['820007', 78, 87]] as const) {
  test(`cClassTrib ${codigo} pagina as duas tabelas sem perder relações`, async ({ page }) => {
    await page.goto(`/cclasstrib/${codigo}`);
    let totalNfse = 0, totalSvrs = 0;
    for (;;) {
      expect(await page.locator('html *').count()).toBeLessThan(1500);
      totalNfse += await page.locator('section.bloco').filter({ hasText: 'Correlações oficiais — Anexo VIII da NFS-e' }).locator('tbody tr').count();
      totalSvrs += await page.locator('section.bloco').filter({ hasText: 'Relações oficiais da SVRS' }).locator('tbody tr').count();
      const proxima = page.locator('a[rel=next]');
      if (!await proxima.count()) break;
      await proxima.click();
    }
    expect([totalNfse, totalSvrs]).toEqual([nfse, svrs]);
  });
}
