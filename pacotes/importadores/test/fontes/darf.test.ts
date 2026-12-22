import { expect, test } from 'vitest';
import { extrairDarf } from '../../src/fontes/darf.ts';

const ato = { sequencial: 10, numero: 7, tpAto: { codigo: 8, descricao: 'ATO DECLARATÓRIO EXECUTIVO' }, data: '2017-02-15', texto: null, orgaos: [{ codigo: 21501, nome: 'CODAC' }], receitas: null };
const receita = { recCd: 13, recNm: 'Receita de teste', dtInicioVigencia: '2001-01-01', dtFimVigencia: '2005-01-06', fundamentos: [ato] };

test('normaliza códigos DARF em quatro dígitos e conserva períodos e atos relacionados', () => {
  const r = extrairDarf([receita, { ...receita, recCd: '0013', recNm: 'Redação seguinte', dtInicioVigencia: '2005-01-07', dtFimVigencia: null }]);
  expect(r.tabelas.darf_receita).toHaveLength(2);
  expect(r.tabelas.darf_receita![0]).toMatchObject({ dados: { codigo: '0013', codigo_fonte: '13', inicio: '2001-01-01', fim: '2005-01-06' }, vigencia_inicio: '2001-01-01', vigencia_fim: '2005-01-06' });
  expect(r.tabelas.darf_fundamento).toHaveLength(1);
  expect(r.tabelas.darf_fundamento![0]!.dados).toMatchObject({ sequencial: '10', numero: '7', tipo: 'ATO DECLARATÓRIO EXECUTIVO', data: '2017-02-15', orgaos: '[{"codigo":"21501","nome":"CODAC"}]' });
  expect(r.tabelas.darf_receita_fundamento).toHaveLength(2);
  expect(r.tabelas.darf_receita_fundamento!.map(l => l.dados.codigo)).toEqual(['0013', '0013']);
});

test('fundamento ausente fica explícito e vigência invertida ou ato conflitante é recusado', () => {
  const r = extrairDarf([{ ...receita, fundamentos: null }]);
  expect(r.tabelas.darf_receita).toHaveLength(1);
  expect(r.tabelas.darf_receita_fundamento).toEqual([]);
  expect(() => extrairDarf([{ ...receita, dtFimVigencia: '1999-01-01' }])).toThrow(/vigência/i);
  expect(() => extrairDarf([receita, { ...receita, recCd: 14, fundamentos: [{ ...ato, numero: 8 }] }])).toThrow(/conflito/i);
  expect(() => extrairDarf([{ ...receita, recCd: 10000 }])).toThrow();
});
