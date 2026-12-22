import { expect, test } from 'vitest';
import { extrairTabelaGnre, extrairUfsGnre, extrairVersoesGnre } from '../../src/fontes/gnre.ts';

const resposta = (cabecalho: string[], linhas: string[][]) => ({ success: true, content:
  `<thead><tr>${cabecalho.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${linhas.map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>` });

test('receitas GNRE distinguem código nacional, descrição estadual e modalidade de guia', () => {
  const dados = resposta(['Código', 'Descrição'], [['100056', 'ICMS Importação'], ['100056', 'ICMS Importação (Courier)']]);
  const r = extrairTabelaGnre(dados, 'receita', 'PE', '1');
  expect(r).toHaveLength(2);
  expect(r).toEqual(expect.arrayContaining([
    expect.objectContaining({ uf: 'PE', codigo: '100056', tipo_guia: '1', descricao: 'ICMS Importação (Courier)' }),
    expect.objectContaining({ uf: 'PE', codigo: '100056', tipo_guia: '1', descricao: 'ICMS Importação' }),
  ]));
  expect(extrairTabelaGnre(resposta(['Código', 'Descrição'], [['100056', 'ICMS Importação']]), 'receita', '', '0')[0]).toMatchObject({ uf: '', codigo: '100056' });
  expect(extrairTabelaGnre(resposta(['Código', 'Descrição'], []), 'receita', 'PE', '2')).toEqual([]);
  expect(() => extrairTabelaGnre({ success: false, content: '' }, 'receita', 'PE', '2')).toThrow();
  expect(() => extrairTabelaGnre(resposta(['Erro'], [['Sem dados']]), 'receita', 'PE', '0')).toThrow();
});

test('detalhamentos e campos adicionais mantêm códigos textuais e condições por UF', () => {
  const detalhe = extrairTabelaGnre(resposta(['Receita', 'Código', 'Descrição'], [['100013', '000064', 'Apuração Mensal']]), 'detalhamento', 'PE');
  expect(detalhe[0]).toMatchObject({ receita: '100013', codigo: '000064', descricao: 'Apuração Mensal', uf: 'PE' });
  const campo = extrairTabelaGnre(resposta(['Receita', 'Código', 'Título', 'Tipo', 'Obrigatório'], [['100030', '91', 'Chave de Acesso', 'T', 'Não']]), 'campo', 'PE');
  expect(campo[0]).toMatchObject({ receita: '100030', codigo: '91', descricao: 'Chave de Acesso', tipo_campo: 'T', obrigatorio: 'Não' });
  const vazio = { success: true, content: '<thead><tr><th>Receita</th><th>Código</th><th>Descrição</th></tr></thead><tbody><tr><td colspan="3">Não há Produtos para a UF selecionada.</td></tr></tbody>' };
  expect(extrairTabelaGnre(vazio, 'produto', 'AL')).toEqual([]);
});

test('UFs ausentes da consulta são explícitas e a versão conserva datas operacionais', () => {
  const ufs = extrairUfsGnre({ success: true, ufs: '<option value="0">Todas</option><option value="PE">Pernambuco</option>' });
  expect(ufs).toEqual([{ uf: 'PE', nome: 'Pernambuco' }]);
  const r = extrairVersoesGnre({ dados: { versoes: [{ siglaUF: 'PE', versao: { numero: '2.00', dataInicio: '02/04/2019 00:00:00.000' }, dataInicio: '11/06/2019 00:00:00.000', habilitada: true, vigente: true }], ufsTipoGuia: [{ uf: 'PE', multDoc: true, multRec: false }], receitasUfPix: [] } }, ufs);
  expect(r.ufs).toHaveLength(27);
  expect(r.ufs.find(x => x.uf === 'ES')).toMatchObject({ situacao: 'fora-portal' });
  expect(r.ufs.find(x => x.uf === 'PE')).toMatchObject({ situacao: 'disponivel', mult_doc: 'sim', mult_rec: 'nao' });
  expect(r.versoes[0]).toMatchObject({ uf: 'PE', numero: '2.00', inicio_uf: '2019-06-11', inicio_versao: '2019-04-02' });
});
