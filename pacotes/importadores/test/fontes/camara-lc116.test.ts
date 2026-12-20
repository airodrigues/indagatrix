import { readFileSync } from 'node:fs';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { lc116 } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorCamaraLc116 } from '../../src/fontes/camara-lc116.ts';

const documentos = JSON.parse(readFileSync(new URL('../fixtures/camara-lc116/bruto.json', import.meta.url), 'utf8')) as Record<string, string>;
const extrair = (bruto = documentos) => importadorCamaraLc116.extrair({
  bytes: new TextEncoder().encode(JSON.stringify(bruto)), url: 'fixture:camara-lc116', extensao: 'json',
}, { hoje: '2026-12-19', dadosDir: '' });

test('reúne os itens, subitens e redações legais com códigos textualizados e hierarquia', async () => {
  const r = await extrair();
  const linhas = r.tabelas.lc116!;
  expect(r.rejeitados).toEqual([]);
  expect(linhas).toHaveLength(248);
  expect(linhas.filter(l => l.dados.nivel === 'item')).toHaveLength(40);
  expect(linhas.filter(l => l.dados.nivel === 'subitem')).toHaveLength(208);
  expect(linhas.find(l => l.dados.codigo === '01')).toMatchObject({ dados: { codigo_fonte: '1', pai: '', nivel: 'item' }, vigencia_inicio: '2003-08-01' });
  expect(linhas.find(l => l.dados.codigo === '01.01')).toMatchObject({ dados: { codigo_fonte: '1.01', pai: '01', nivel: 'subitem', descricao: 'Análise e desenvolvimento de sistemas.' } });
  expect(linhas.find(l => l.dados.codigo === '40.01')?.dados.pai).toBe('40');
  expect(linhas.some(l => l.dados.codigo.startsWith('99'))).toBe(false);
});

test('aplica as publicações de 2016 e 2021 às redações e conserva o encerramento programado', async () => {
  const linhas = (await extrair()).tabelas.lc116!;
  const historico = linhas.filter(l => l.dados.codigo === '01.03');
  expect(historico).toHaveLength(2);
  expect(historico[0]).toMatchObject({ vigencia_inicio: '2003-08-01', vigencia_fim: '2016-12-29', dados: { descricao: 'Processamento de dados e congêneres.', ato_fim: expect.stringContaining('157/2016') } });
  expect(historico[1]).toMatchObject({ vigencia_inicio: '2016-12-30', vigencia_fim: '2032-12-31', ato: expect.stringContaining('157/2016'), dados: { descricao: expect.stringMatching(/^Processamento, armazenamento/), ato_fim: expect.stringContaining('543') } });
  expect(linhas.find(l => l.dados.codigo === '01.09')?.vigencia_inicio).toBe('2016-12-30');
  expect(linhas.find(l => l.dados.codigo === '11.05')).toMatchObject({ vigencia_inicio: '2021-09-23', ato: expect.stringContaining('183/2021') });
  const coletados = linhas.map(l => ({ ...l, dados: lc116.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(lc116, [], coletados, '2026-12-19', 'camara-lc116');
  expect(vigenteEm(registros, '2003-08-01')).toHaveLength(233);
  expect(vigenteEm(registros, '2016-12-29').find(r => r.codigo === '01.03')?.descricao).toBe(historico[0]!.dados.descricao);
  expect(vigenteEm(registros, '2016-12-30').find(r => r.codigo === '01.03')?.descricao).toBe(historico[1]!.dados.descricao);
  expect(vigenteEm(registros, '2026-12-19')).toHaveLength(240);
  expect(vigenteEm(registros, '2033-01-01')).toHaveLength(0);
  expect(aplicarColeta(lc116, registros, coletados, '2026-12-20', 'camara-lc116').registros).toEqual(registros);
});

test('separa os cinco vetos da lista legal e conserva o texto proposto e a mensagem', async () => {
  const r = await extrair();
  const vetos = r.tabelas.lc116_veto!;
  expect(vetos.map(l => l.dados.codigo).sort()).toEqual(['03.01', '07.14', '07.15', '13.01', '17.07']);
  expect(vetos.find(l => l.dados.codigo === '03.01')).toMatchObject({ ato: expect.stringContaining('362'), dados: { pai: '03', marcador: '(VETADO)', descricao_proposta: 'Locação de bens móveis.', publicacao: '2003-08-01' } });
  for (const v of vetos) {
    expect(v.vigencia_inicio).toBeUndefined();
    expect(r.tabelas.lc116!.some(l => l.dados.codigo === v.dados.codigo)).toBe(false);
  }
});

test('conserva a redação publicada, as diferenças de transcrição e as remissões do consolidado', async () => {
  const linhas = (await extrair()).tabelas.lc116!;
  expect(linhas.find(l => l.dados.codigo === '04.02')?.dados).toMatchObject({ descricao: expect.stringContaining('ultra-sonografia'), descricao_consolidada: expect.stringContaining('ultrassonografia') });
  expect(linhas.find(l => l.dados.codigo === '06.05')?.dados).toMatchObject({ descricao: expect.stringContaining('spa e congêneres'), descricao_consolidada: expect.stringContaining('spae') });
  expect(linhas.find(l => l.dados.codigo === '03.04')?.dados.nota).toContain('ADI');
});

test('rejeita lacunas, alterações não reconhecidas e fim legal sem confirmação', async () => {
  await expect(extrair({ ...documentos, consolidado: documentos.consolidado!.replace('Programação.', 'Redação desconhecida.') })).rejects.toThrow(/diverg/i);
  await expect(extrair({ ...documentos, original: documentos.original!.replace(/<p[^>]*>1\.02 - Programação\.<\/p>/, '') })).rejects.toThrow(/lista|ausente|diverg/i);
  await expect(extrair({ ...documentos, lc214: documentos.lc214!.replace('2033', '2034') })).rejects.toThrow(/revoga|2033/i);
});

test('não aceita remissão a um ato desconhecido mesmo se o texto do subitem coincidir', async () => {
  const alterado = documentos.consolidado!.replace(/Lei Complementar nº 157, de 29\/12\/2016/, 'Lei Complementar nº 999, de 01/01/2026');
  expect(alterado).not.toBe(documentos.consolidado);
  await expect(extrair({ ...documentos, consolidado: alterado })).rejects.toThrow(/remiss/i);
});
