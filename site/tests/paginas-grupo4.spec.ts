import { expect,test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('rejeição apresenta mensagem, regra, modelos, origem, canônica, sitemaps e busca',async({page,request})=>{
  await page.goto('/nfe/rejeicoes/539/');
  await expect(page.getByRole('heading',{level:1})).toContainText('539');
  await expect(page.getByText('Condição fiscal oficial de teste',{exact:false}).first()).toBeVisible();
  await expect(page.getByText('Modelos indicados: 55/65',{exact:false})).toBeVisible();
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/\/nfe\/rejeicoes\/539\/?$/);
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('DefinedTerm');
  const sitemap=await request.get('/sitemap-nfe.xml');
  expect(await sitemap.text()).toContain('/nfe/rejeicoes/539');
  await page.goto('/busca?q=nfce%20539');
  await expect(page.locator('a[href="/nfe/rejeicoes/539"]').first()).toBeVisible();
  await page.goto('/busca?q=E0123');
  await expect(page.locator('a[href="/nfse/erros/e0123"]').first()).toBeVisible();
});

test('homônimos XML têm ficha nominal e escopos comprovados; ajuste aponta à âncora da tabela',async({page})=>{
  await page.goto('/nfse/tags-xml/cnpj-emit');
  await expect(page.getByText('Emitente fictício',{exact:false}).first()).toBeVisible();
  await expect(page.getByText('Destinatário fictício',{exact:false})).toHaveCount(0);
  await page.goto('/busca?q=AC000001');
  const link=page.locator('a[href="/efd-icms-ipi/ac#ajuste-ac000001"]').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page.locator('#ajuste-ac000001')).toBeVisible();
});

for(const paleta of ['atlantico','jade','ambar','hibisco','carbono']){
  for(const tema of ['claro','escuro']){
    test(`Rejeição · ${paleta} · ${tema} — WCAG AA`,async({page})=>{
      await page.addInitScript(v=>localStorage.setItem('indagatrix:aparencia',JSON.stringify(v)),{paleta,tema});
      await page.goto('/nfe/rejeicoes/539');
      await expect(page.locator('html')).toHaveAttribute('data-paleta',paleta);
      await expect(page.locator('html')).toHaveAttribute('data-tema',tema);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      const resultado=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      expect(resultado.violations.map(v=>v.id)).toEqual([]);
    });
  }
}
