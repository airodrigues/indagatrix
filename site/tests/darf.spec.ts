import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('DARF apresenta código com zeros, denominações, períodos, atos e busca', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/darf/');
  await page.getByRole('link',{name:'0013',exact:true}).click();
  await expect(page.getByRole('heading',{name:'DARF 0013 — Tributo específico de teste'})).toBeVisible();
  await expect(page.getByRole('heading',{name:'0013 — Taxa antiga de teste'})).toBeVisible();
  await expect(page.getByText('ATO DECLARATÓRIO EXECUTIVO nº 7')).toBeVisible();
  await expect(page.getByText('CODAC',{exact:true})).toBeVisible();
  await expect(page.getByRole('cell',{name:'06/01/2005',exact:true})).toBeVisible();
  await expect(page.getByRole('definition').filter({hasText:'06/01/2005'})).toBeVisible();
  await expect(page.getByText('Fundamento legal ainda não informado pela fonte.')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.goto('/darf/');
  await page.getByLabel('Buscar código ou denominação').fill('DARF tributo específico');
  await page.getByRole('button',{name:'Buscar',exact:true}).last().click();
  await expect(page.locator('a[href="/darf/0013"]').first()).toBeVisible();
});
