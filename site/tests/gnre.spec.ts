import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('GNRE mantém catálogo, variantes estaduais, tipos de guia e disponibilidade da UF', async ({ page }) => {
  await page.setViewportSize({ width:390, height:844 });
  await page.goto('/gnre/');
  await page.getByRole('link', { name:'100056', exact:true }).click();
  await expect(page.getByRole('heading',{ name:/GNRE 100056/ })).toBeVisible();
  await expect(page.getByText('ICMS Importação (Courier)',{exact:true})).toBeVisible();
  await expect(page.getByText('Simples · Múltiplos documentos de origem',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'PE',exact:true}).first().click();
  await expect(page.getByRole('heading',{name:'GNRE — Pernambuco (PE)'})).toBeVisible();
  await page.getByRole('link',{name:'Produtos',exact:true}).click();
  await expect(page.getByText('Produto de teste')).toBeVisible();
  await expect(page.getByText('01',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.goto('/gnre/es');
  await expect(page.getByText('UF ausente da consulta nacional de tabelas do Portal GNRE.')).toBeVisible();
  await page.goto('/gnre/ce');
  await expect(page.getByText(/Múltiplas receitas como indisponível.*retornou 1 registro/)).toBeVisible();
});
