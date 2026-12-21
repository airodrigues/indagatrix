import { expect, test } from 'vitest';
import { extrairTipiXml } from '../../src/fontes/rfb-tipi.ts';

const p = (texto: string) => `<w:p><w:r><w:t>${texto}</w:t></w:r></w:p>`;
const linha = (...celulas: string[]) => `<w:tr>${celulas.map(c => `<w:tc>${p(c)}</w:tc>`).join('')}</w:tr>`;
const documento = (...linhas: string[]) => `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
${p('Capítulo 22')}${p('Notas.')}${p('NC (22-1) Condição prevista no ato.')}
<w:tbl>${linha('NCM', 'DESCRIÇÃO', 'ALÍQUOTA (%)')}${linhas.join('')}</w:tbl>
</w:body></w:document>`;

test('TIPI preserva descrição, EX, zero, NT e notas sem atribuir data não declarada', () => {
  const resultado = extrairTipiXml(documento(
    linha('22.01', 'Posição', ''),
    linha('2201.10.00', 'Águas', '0'),
    linha('', 'Ex 01 - Mineral', 'NT'),
    linha('', 'Ex 02 - Outra', '3,25'),
  ));
  expect(resultado.tabelas.tipi?.map(c => c.dados)).toEqual([
    { ncm: '22011000', ex: '', descricao: 'Águas', descricao_ex: '', aliquota: '0' },
    { ncm: '22011000', ex: '01', descricao: 'Ex 01 - Mineral', descricao_ex: 'Mineral', aliquota: 'NT' },
    { ncm: '22011000', ex: '02', descricao: 'Ex 02 - Outra', descricao_ex: 'Outra', aliquota: '3.25' },
  ]);
  expect(resultado.tabelas.tipi?.every(c => !c.vigencia_inicio && !c.vigencia_fim)).toBe(true);
  expect(resultado.tabelas.tipi_nota?.some(c => c.dados.escopo === 'capitulo-22' && c.dados.texto.includes('NC (22-1)'))).toBe(true);
});

test('TIPI recusa alíquota ausente, EX órfão e chave duplicada', () => {
  expect(() => extrairTipiXml(documento(linha('2201.10.00', 'Águas', '')))).toThrow();
  expect(() => extrairTipiXml(documento(linha('', 'Ex 01 - Mineral', 'NT')))).toThrow();
  expect(() => extrairTipiXml(documento(linha('2201.10.00', 'Águas', '0'), linha('2201.10.00', 'Águas', '3')))).toThrow();
});

test('TIPI conserva hífen inquebrável do Word', () => {
  const xml = documento(linha('2844.42.00', 'Actínio225', '0'))
    .replace('Actínio225', 'Actínio</w:t><w:noBreakHyphen/><w:t>225');
  expect(extrairTipiXml(xml).tabelas.tipi?.[0]?.dados.descricao).toBe('Actínio-225');
});
