import { readFileSync } from 'node:fs';
import { aplicarColeta, proximaVersao, vigenteEm } from '@indagatrix/nucleo';
import { cfop } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorConfazCfop } from '../../src/fontes/confaz-cfop.ts';

const html = readFileSync(new URL('../fixtures/confaz-cfop/bruto.html', import.meta.url), 'utf8');
const extrair = (texto = html) => importadorConfazCfop.extrair(
  { bytes: new TextEncoder().encode(texto), url: 'fixture:confaz-cfop', extensao: 'html' },
  { hoje: '2026-12-19', dadosDir: '' },
);

test('reconhece grupos, subgrupos e operações do Anexo II, inclusive os terminados em 50', async () => {
  const r = await extrair();
  const linhas = r.tabelas.cfop!;
  expect(linhas).toHaveLength(33);
  expect(r.rejeitados).toEqual([]);
  const dados = (codigo: string) => linhas.find((l) => l.dados.codigo === codigo)?.dados;
  expect(dados('1000')).toMatchObject({ nivel: 'grupo', pai: '', descricao: 'ENTRADAS OU AQUISIÇÕES DE SERVIÇOS DO ESTADO' });
  expect(dados('1100')).toMatchObject({ nivel: 'subgrupo', pai: '1000' });
  expect(dados('1250')).toMatchObject({ nivel: 'subgrupo', pai: '1000' });
  expect(dados('1255')).toMatchObject({
    nivel: 'operacao', pai: '1250',
    descricao: 'Compra de energia elétrica por estabelecimento prestador de serviço de comunicação.',
    texto: 'Classificam-se neste código as compras de energia elétrica utilizada por estabelecimento prestador de serviços de comunicação.',
  });
  for (const prefixo of ['1', '2', '3', '5', '6', '7']) {
    expect(dados(`${prefixo}101`)).toMatchObject({ nivel: 'operacao', pai: `${prefixo}100` });
  }
  expect(linhas.find((l) => l.dados.codigo === '1101')).toMatchObject({ vigencia_inicio: '2024-06-01', ato: expect.stringContaining('03/24') });
});

test('preserva as duas redações do CFOP 7.667 e suas vigências, sem sobreposição', async () => {
  const linhas = (await extrair()).tabelas.cfop!;
  const versoes = linhas.filter((l) => l.dados.codigo === '7667');
  expect(versoes).toHaveLength(2);
  expect(versoes).toContainEqual(expect.objectContaining({
    dados: expect.objectContaining({ descricao: expect.stringMatching(/^Venda de/), pai: '7650', inicio: '2024-06-01' }),
    vigencia_inicio: '2024-06-01', vigencia_fim: '2026-01-31', ato: expect.stringContaining('03/24'),
  }));
  expect(versoes).toContainEqual(expect.objectContaining({
    dados: expect.objectContaining({ descricao: expect.stringMatching(/^Saída de/), pai: '7650', inicio: '2026-02-01' }),
    vigencia_inicio: '2026-02-01', ato: expect.stringContaining('39/25'),
  }));
  const coletados = versoes.map((l) => ({ ...l, dados: cfop.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(cfop, [], coletados, '2026-12-19', 'confaz-cfop');
  expect(vigenteEm(registros, '2026-01-31').map((l) => l.descricao)).toEqual([expect.stringMatching(/^Venda de/)]);
  expect(vigenteEm(registros, '2026-02-01').map((l) => l.descricao)).toEqual([expect.stringMatching(/^Saída de/)]);
  expect(proximaVersao(registros, '7667+2026-02-01', '2026-01-31')?.vigencia_inicio).toBe('2026-02-01');
  const novaColeta = aplicarColeta(cfop, registros, coletados, '2026-12-20', 'confaz-cfop');
  expect(novaColeta.registros).toEqual(registros);
  expect(novaColeta.diff).toMatchObject({ incluidos: [], alterados: [], excluidos: [], reabertos: [] });
});

test('conserva a continuação em outro parágrafo e uma referência a código no corpo do texto', async () => {
  const texto = html.replace('utilizadas em processo de industrialização ou produção rural.</p>', 'utilizadas em processo de industrialização ou produção rural.</p><p class="A5-1TextoAcordo">Complemento da descrição, com referência ao código 5.101.</p>');
  const linhas = (await extrair(texto)).tabelas.cfop!;
  expect(linhas).toHaveLength(33);
  expect(linhas.find((l) => l.dados.codigo === '1101')?.dados.texto).toContain('\nComplemento da descrição, com referência ao código 5.101.');
});

test('revogação com data expressa mantém apenas a redação histórica com fim declarado', async () => {
  const texto = html
    .replace('Nova redação dada ao CFOP 7.667 do Anexo II pelo Ajuste SINIEF 39/25', 'Revogado o CFOP 7.667 do Anexo II pelo Ajuste SINIEF 39/25')
    .replace(/7\.667 - Saída de[^<]*<\/p>\s*<p[^>]*>Classificam-se neste código as saídas de combustíveis[^<]*<\/p>/, '7.667 - REVOGADO.</p>');
  const versoes = (await extrair(texto)).tabelas.cfop!.filter((l) => l.dados.codigo === '7667');
  expect(versoes).toHaveLength(1);
  expect(versoes[0]).toMatchObject({ vigencia_fim: '2026-01-31', dados: { nota: expect.stringContaining('Revogado o CFOP 7.667') } });
});

test('não admite versões simultâneas, remissões sem data ou hierarquia incompleta', async () => {
  await expect(extrair(html.replace('31.01.26', '01.02.26'))).rejects.toThrow(/sobreposi/i);
  await expect(extrair(html.replace('01.02.26.', 'data a confirmar.'))).rejects.toThrow(/remissão/i);
  await expect(extrair(html.replace(/<p[^>]*>1\.100 - [^<]*<\/p>\s*<p[^>]*>Classificam-se neste grupo[^<]*<\/p>/, ''))).rejects.toThrow(/hierarquia/i);
  await expect(extrair(html.replace(/(<p[^>]*>1\.101 - [^<]*<\/p>\s*<p[^>]*>Classificam-se neste código[^<]*<\/p>)/, '$1$1'))).rejects.toThrow(/duplicad/i);
});
