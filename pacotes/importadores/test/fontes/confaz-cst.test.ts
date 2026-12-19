import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { cst } from '@indagatrix/tabelas';
import { importadorConfazCst } from '../../src/fontes/confaz-cst.ts';

const html = readFileSync(new URL('../fixtures/confaz-cst/bruto.html', import.meta.url), 'utf8');
const extrair = (texto = html) => importadorConfazCst.extrair(
  { bytes: new TextEncoder().encode(texto), extensao: 'html', url: 'fixture:confaz-cst' },
  { hoje: '2026-12-19', dadosDir: '' },
);

test('preserva origem, tributação e CSOSN; compõe ABB segundo a regra expressa', async () => {
  const r = await extrair();
  expect(r.rejeitados).toEqual([]);
  const linhas = r.tabelas.cst!.map((l) => ({ ...l, dados: cst.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(cst, [], linhas, '2026-12-19', 'confaz-cst');
  const vigentes = vigenteEm(registros, '2026-12-19');
  for (const [tabela, total] of [['origem', 9], ['tributacao', 15], ['composto', 135], ['situacao', 10]] as const) {
    expect(vigentes.filter((l) => l.tabela === tabela)).toHaveLength(total);
  }
  expect(vigentes.find((l) => l.codigo === '000')).toMatchObject({ sistema: 'icms', tabela: 'composto', origem: '0', tributacao: '00', vigencia_inicio: '2023-12-01' });
  expect(vigentes.find((l) => l.codigo === '101' && l.sistema === 'csosn')).toMatchObject({ tabela: 'situacao', origem: '', tributacao: '', vigencia_inicio: '2023-12-01', nota: expect.stringContaining('cláusula terceira, II') });
  expect(vigentes.find((l) => l.codigo === '02' && l.tabela === 'tributacao')?.descricao).toContain('monofásica');
  expect(vigentes.some((l) => l.codigo === '012')).toBe(false);
  expect(linhas.filter((l) => l.dados.tabela === 'tributacao').map((l) => l.dados.codigo)).not.toContain('12');
  expect(vigentes.find((l) => l.codigo === '202' && l.sistema === 'csosn')?.texto).toContain('substituição tributária');
});

test('mantém redações datadas anteriores e interseções de vigência dos códigos compostos', async () => {
  const linhas = (await extrair()).tabelas.cst!;
  const origem = linhas.filter((l) => l.dados.tabela === 'origem' && l.dados.codigo === '0');
  expect(origem).toContainEqual(expect.objectContaining({ vigencia_inicio: '2013-01-01', vigencia_fim: '2013-07-31', dados: expect.objectContaining({ descricao: expect.stringContaining('3 a 5') }) }));
  expect(origem).toContainEqual(expect.objectContaining({ vigencia_inicio: '2013-08-01', dados: expect.objectContaining({ descricao: expect.stringContaining('3, 4, 5 e 8') }) }));
  const mono = linhas.filter((l) => l.dados.codigo === '02' && l.dados.tabela === 'tributacao');
  expect(mono).toContainEqual(expect.objectContaining({ vigencia_inicio: '2023-02-14', vigencia_fim: '2023-11-30' }));
  expect(linhas.filter((l) => l.dados.codigo === '802' && l.dados.tabela === 'composto')).toContainEqual(expect.objectContaining({ vigencia_inicio: '2023-02-14', vigencia_fim: '2023-11-30' }));
  expect(linhas.filter((l) => l.dados.codigo === '800' && l.dados.tabela === 'composto').every((l) => l.vigencia_inicio! >= '2013-08-01')).toBe(true);
});

test('rejeita fonte incompleta e ausência da regra ABB antes de alterar a base', async () => {
  await expect(extrair(html.replace('forma ABB', 'forma desconhecida'))).rejects.toThrow(/ABB/);
  await expect(extrair(html.replace(/<tr[^>]*>\s*<td[^>]*>\s*<p[^>]*>101<\/p>[\s\S]*?<\/tr>/, ''))).rejects.toThrow(/CSOSN/);
  await expect(extrair(html.replace('sem efeitos.', 'com efeitos.'))).rejects.toThrow(/efeitos|remissão/i);
});
