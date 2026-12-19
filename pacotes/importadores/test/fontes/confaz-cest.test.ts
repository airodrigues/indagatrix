import { expect, test } from 'vitest';
import { importadorConfazCest, prefixos } from '../../src/fontes/confaz-cest.ts';
import { conferirFixture } from './fixture.ts';

test('confaz-cest: redação vigente, revogados fora, um CEST com vários NCMs', async () => {
  const r = await conferirFixture(importadorConfazCest);
  const codigos = r.tabelas.cest!.map((c) => c.dados.codigo);
  expect(codigos).not.toContain('0111000'); // item 110.0 do Anexo II, revogado
  expect(codigos).not.toContain('0300100'); // item 1.0 do Anexo IV, revogado
  expect(new Set(codigos).size).toBe(codigos.length);
  // 03.003.00: redação vigente (Conv. 95/24) cita 2201.10.00 e 2201.90.00
  const rel = r.tabelas.cest_ncm!.filter((c) => c.dados.cest === '0300300').map((c) => c.dados.ncm_prefixo);
  expect(rel).toEqual(['22011000', '22019000']);
});

test('prefixos: "22.02" vira 2202; vários códigos na mesma célula', () => {
  expect(prefixos('22.02')).toEqual(['2202']);
  expect(prefixos('4010.3 5910.00.00')).toEqual(['40103', '59100000']);
  expect(prefixos('')).toEqual([]);
});

test('anexos XXVII em diante (escala industrial não relevante etc.) não definem CEST', async () => {
  const linha = (item: string, cod: string, ncm: string, desc: string) =>
    `<tr><td><p class="A7-2Tabelajustificado">${item}</p></td><td><p class="A7-2Tabelajustificado">${cod}</p></td><td><p class="A7-2Tabelajustificado">${ncm}</p></td><td><p class="A7-2Tabelajustificado">${desc}</p></td></tr>`;
  const html = `<html><body><p class="A6-1Subtitulo">ANEXO IV</p><table>${linha('3.0', '03.003.00', '2201.10.00', 'Água')}</table>
    <p class="A6-1Subtitulo">ANEXO XXVII</p><table>${linha('3.0', '03.003.00', '2201.10.00', 'Água')}${linha('9.0', '99.999.99', '2201', 'Outra')}</table></body></html>`;
  const r = await importadorConfazCest.extrair({ bytes: new TextEncoder().encode(html), url: 'x', extensao: 'html' }, { hoje: '2026-12-19', dadosDir: '' });
  expect(r.tabelas.cest!.map((c) => c.dados.codigo)).toEqual(['0300300']);
  expect(r.rejeitados).toEqual([]);
});

test('item revogado seguido de redação original sem marca "verde" não volta como vigente', async () => {
  const linha = (item: string, cod: string, desc: string) =>
    `<tr><td><p class="A7-2Tabelajustificado">${item}</p></td><td><p class="A7-2Tabelajustificado">${cod}</p></td><td><p class="A7-2Tabelajustificado">2201.10.00</p></td><td><p class="A7-2Tabelajustificado">${desc}</p></td></tr>`;
  const nota = (t: string) => `<tr><td colspan="4"><p class="A8-1Remissao">${t}</p></td></tr>`;
  const html = `<html><body><p class="A6-1Subtitulo">ANEXO IV</p><table>
    ${nota('Revogado o item 4 do Anexo IV pelo Conv. ICMS 150/20, efeitos a partir de 01.06.21.')}${linha('4.0', '03.004.00', 'REVOGADO')}
    ${nota('Redação original, efeitos até 31.05.21')}${linha('4.0', '03.004.00', 'Água mineral em garrafa plástica')}
    ${linha('5.0', '03.005.00', 'Água em copo')}</table></body></html>`;
  const r = await importadorConfazCest.extrair({ bytes: new TextEncoder().encode(html), url: 'x', extensao: 'html' }, { hoje: '2026-12-19', dadosDir: '' });
  expect(r.tabelas.cest!.map((c) => c.dados.codigo)).toEqual(['0300500']);
});
