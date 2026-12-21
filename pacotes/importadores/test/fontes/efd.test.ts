import { expect, test } from 'vitest';
import { extrairAjustesEfd } from '../../src/fontes/sped-efd-ajustes.ts';
import { extrairLinhasReinf } from '../../src/fontes/reinf-tabelas.ts';

test('ajustes preservam código, descrição Windows-1252 e vigência por período',()=>{
  const bytes=Buffer.from('versão=5 COD_AJUR, DESC_AJUR, DT_INI, DT_FIM\r\nAC000001|Crédito|01012009|31122020\r\nAC000001|Crédito novo|01012021|','latin1');
  const r=extrairAjustesEfd(bytes,'AC','727','tb16531.txt');
  expect(r.versao).toBe('5');
  expect(r.linhas.map(x=>[x.dados.codigo,x.dados.descricao,x.vigencia_inicio,x.vigencia_fim])).toEqual([
    ['AC000001','Crédito','2009-01-01','2020-12-31'],['AC000001','Crédito novo','2021-01-01',undefined]]);
  expect(()=>extrairAjustesEfd(bytes,'RR','727','tb16531.txt')).toThrow();
});

test('Reinf conserva código de receita textual e datas; edição sem data mantém vazio',()=>{
  const cab=['Cód. da natureza do rendimento','Natureza de rendimento','Código de receita','Período de apuração','Início da vigência','Fim da vigência'];
  const r=extrairLinhasReinf([cab,['20001','Descrição','047305','Diário','01/01/2024','']],'2026-01-15','R-4080','arquivo.xlsx','aba','https://www.gov.br/sped');
  expect(r[0]?.dados.codigo_receita).toBe('047305');
  expect(r[0]?.vigencia_inicio).toBe('2024-01-01');
  const e=extrairLinhasReinf([['CodNatRend','NaturezaRendimento','Código de Receita','Frequencia Apuracao'],['20001','Descrição','47305','Diário']],'editavel','R-4080','arquivo.xlsx','4080','https://www.gov.br/sped');
  expect(e[0]?.dados.codigo_receita).toBe('47305');
  expect(e[0]?.vigencia_inicio).toBeUndefined();
});
