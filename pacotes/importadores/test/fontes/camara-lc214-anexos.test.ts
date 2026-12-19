import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { expect, test } from 'vitest';
import { importadorCamaraLc214Anexos } from '../../src/fontes/camara-lc214-anexos.ts';

const html = readFileSync(new URL('../fixtures/camara-lc214-anexos/bruto.html', import.meta.url), 'utf8');
const extrair = (texto = html) => importadorCamaraLc214Anexos.extrair(
  { bytes: new TextEncoder().encode(texto), url: 'fixture:camara-lc214-anexos', extensao: 'html' },
  { hoje: '2026-12-19', dadosDir: '' },
);

test('preserva texto legal, item e códigos expressos, inclusive prefixo e ausência de coluna', async () => {
  const r = await extrair();
  const itens = r.tabelas.lc214_anexo_item!;
  expect(new Set(itens.map((l) => l.dados.anexo)).size).toBe(14);
  const item = (anexo: string, numero: string) => itens.find((l) => l.dados.anexo === anexo && l.dados.item === numero)!;
  expect(item('I', '1')).toMatchObject({ ato: 'Lei Complementar nº 214/2025, Anexo I', dados: { descricao: expect.stringContaining('1006.20'), tipo_codigo_fonte: '', codigos_fonte: '' } });
  expect(item('II', '1').dados).toMatchObject({ tipo_codigo_fonte: 'NBS', codigos_fonte: '1.2201.1' });
  expect(item('II', '9').dados.codigos_fonte).toBe('');
  expect(itens.some((l) => l.dados.anexo === 'XIV' || l.dados.anexo === 'XVI')).toBe(false);
  expect(item('IV', '12').dados.codigos_fonte).toBe('9021.90.19\n9021.90.80');
  expect(item('V', '1').dados.codigos_fonte).toBe('');
  expect(item('XII', '7').dados.codigos_fonte).toBe('9022.13\n9022.14\n9022.19');
  expect(item('I', '1').vigencia_inicio).toBeUndefined();
});

test('rejeita anexo ausente, tabela incompleta e cabeçalho modificado', async () => {
  await expect(extrair(html.replace('LEI COMPLEMENTAR Nº 214, DE 16 DE JANEIRO DE 2025', 'LEI COMPLEMENTAR Nº 999'))).rejects.toThrow(/LC 214/i);
  const $ = cheerio.load(html);
  $('p').filter((_, e) => $(e).text().replace(/\s+/g, ' ').trim() === 'ANEXO III').remove();
  await expect(extrair($.html())).rejects.toThrow(/anexo/i);
  await expect(extrair(html.replace('rowspan="2"', 'rowspan="5"'))).rejects.toThrow(/linha|item|rowspan/i);
  const cab = cheerio.load(html);
  cab('table').first().find('tr').first().children('td,th').eq(1).text('OUTRA COLUNA');
  await expect(extrair(cab.html())).rejects.toThrow(/cabeçalho/i);
});
