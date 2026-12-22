import { expect, test } from 'vitest';
import { extrairParametrosIbsCbs } from '../../src/fontes/ibs-cbs-parametros.ts';

const lc = [
  'Art. 14. As alíquotas são fixadas por lei específica.', '§ 3º Na ausência de lei específica que estabeleça a alíquota do ente federativo, será aplicada a alíquota de referência da respectiva esfera federativa.',
  'Art. 343. Em relação aos fatos geradores ocorridos de 1º de janeiro a 31 de dezembro de 2026, o IBS será cobrado mediante aplicação da alíquota estadual de 0,1%.',
  'Art. 344. Em relação aos fatos geradores ocorridos de 1º de janeiro de 2027 a 31 de dezembro de 2028, o IBS será cobrado à alíquota estadual de 0,05% e à alíquota municipal de 0,05%.',
  'Parágrafo único. As alíquotas previstas no caput:', 'I - serão aplicadas com a respectiva redução;',
  'Art. 346. Em relação aos fatos geradores ocorridos de 1º de janeiro a 31 de dezembro de 2026, a CBS será cobrada mediante aplicação da alíquota de 0,9%.',
  'Art. 347. Em relação aos fatos geradores ocorridos de 1º de janeiro de 2027 a 31 de dezembro de 2028, a alíquota da CBS será aquela fixada nos termos do art. 14, reduzida em 0,1 ponto percentual, exceto em relação aos combustíveis.', '§ 1º A redução da alíquota prevista no caput será: proporcional à respectiva redução.',
  'Art. 348. Em relação aos fatos geradores ocorridos de 1º de janeiro a 31 de dezembro de 2026:', 'III - as alíquotas não serão aplicadas em relação às operações dos contribuintes optantes pelo Simples Nacional.', '§ 1º Fica dispensado o recolhimento do IBS e da CBS relativo aos fatos geradores ocorridos no período indicado no caput em relação aos sujeitos passivos que cumprirem as obrigações acessórias previstas na legislação.',
  'Art. 349. Observadas as condições, resolução do Senado Federal fixará:', 'I - para os anos de 2027 a 2033, a alíquota de referência da CBS;', 'II - para os anos de 2029 a 2033: a alíquota de referência do IBS.',
  'Art. 472. Nas aquisições de bens e serviços por pessoa jurídica de direito público interno, as alíquotas do IBS e da CBS serão reduzidas.', 'Parágrafo único. Não se aplica o disposto neste artigo nas seguintes hipóteses:', 'I - aquisições presenciais e dispensadas de licitação;', 'II - aquisições sujeitas às alíquotas nacionalmente uniformes;', 'III - aquisições sujeitas aos regimes do Simples Nacional ou do Microempreendedor Individual (MEI).',
].map(t=>`<p>${t}</p>`).join('');
const rs = '<p>RESOLUÇÃO Nº 61, DE 2026</p><p>Art. 1º A alíquota de referência da Contribuição Social sobre Bens e Serviços (CBS) é de 10,5% para o exercício de 2027.</p><p>Art. 2º O redutor a ser aplicado sobre as alíquotas da CBS nas operações contratadas pela administração pública direta, por autarquias e por fundações públicas, inclusive suas importações, é de 39,7% para o exercício de 2027, observadas as exceções previstas no parágrafo único do art. 472.</p>';
const ec = '<dir>"Art. 125. Em 2026, o imposto será cobrado à alíquota estadual de 0,1%, e a contribuição será cobrada à alíquota de 0,9%."</dir><dir>"Art. 127. Em 2027 e 2028, o imposto será cobrado à alíquota estadual de 0,05% e à alíquota municipal de 0,05%. Parágrafo único. A alíquota da contribuição será reduzida em 0,1 ponto percentual."</dir><dir>"Art. 128. De 2029 a 2032, as alíquotas serão fixadas nas seguintes proporções: I - 9/10 (nove décimos), em 2029; II - 8/10 (oito décimos), em 2030; III - 7/10 (sete décimos), em 2031; IV - 6/10 (seis décimos), em 2032."</dir><dir>"Art. 129. Ficam extintos, a partir de 2033, os impostos previstos nos arts. 155, II, e 156, III, da Constituição Federal."</dir>';
const anvisa = '<p>Em 2027, a CBS é cobrada à alíquota de 10,4%, que corresponde à alíquota de referência de 10,5% aprovada pelo Senado Federal (PRS nº 76/2026) reduzida em 0,1 ponto percentual (art. 347 da LC nº 214/2025).</p>';

test('separa alíquota nominal, referência e redutores com as vigências e unidades próprias',()=>{
  const registros=extrairParametrosIbsCbs({lc,rs,ec,anvisa});
  const porCodigo=Object.fromEntries(registros.map(r=>[r.dados.codigo,r]));
  expect(porCodigo['cbs-2027-padrao']).toMatchObject({dados:{natureza:'aliquota-nominal',valor:'10.4',unidade:'%',inicio:'2027-01-01',fim:'2027-12-31'}});
  expect(porCodigo['cbs-2027-referencia']).toMatchObject({dados:{natureza:'aliquota-referencia',valor:'10.5',unidade:'%'}});
  expect(porCodigo['cbs-transicao-2027-2028']).toMatchObject({dados:{natureza:'redutor-transicao',valor:'0.1',unidade:'p.p.',fim:'2028-12-31'}});
  expect(porCodigo['cbs-compras-publicas-2027']).toMatchObject({dados:{natureza:'redutor',valor:'39.7',unidade:'%'}});
  expect(porCodigo['ibs-estadual-2027-2028']).toMatchObject({dados:{valor:'0.05',esfera:'estadual'}});
  expect(porCodigo['ibs-municipal-2027-2028']).toMatchObject({dados:{valor:'0.05',esfera:'municipal'}});
  expect(porCodigo['dispensa-2026']).toMatchObject({dados:{natureza:'dispensa',valor:'',fim:'2026-12-31'}});
  expect(porCodigo['icms-iss-2029']).toMatchObject({dados:{natureza:'proporcao',valor:'9/10',unidade:'proporção'}});
  expect(registros.filter(r=>r.dados.tributo==='CBS'&&r.dados.natureza==='aliquota-referencia')).toHaveLength(1);
});

test('recusa documentos incompletos ou valores oficiais divergentes',()=>{
  expect(()=>extrairParametrosIbsCbs({lc,rs:rs.replace('10,5%','11,3%'),ec,anvisa})).toThrow();
  expect(()=>extrairParametrosIbsCbs({lc,rs,ec,anvisa:anvisa.replace('10,4%','10,6%')})).toThrow();
  expect(()=>extrairParametrosIbsCbs({lc:lc.replace('Art. 348.','Art. 999.'),rs,ec,anvisa})).toThrow();
});
