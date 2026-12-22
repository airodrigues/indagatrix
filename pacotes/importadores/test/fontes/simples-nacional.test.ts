import { expect, test } from 'vitest';
import { extrairAnexosSimples, extrairSublimite2026, LC123, LC214 } from '../../src/fontes/simples-nacional.ts';

const faixas = '<table><tr><td colspan="2">Receita Bruta em 12 Meses (em R$)</td><td>Alíquota</td><td>Valor a Deduzir (em R$)</td></tr>' +
  Array.from({length:6}, (_,i)=>`<tr><td>${i+1}ª Faixa</td><td>Até 180.000,00</td><td>4,00%</td><td>-</td></tr>`).join('') + '</table>';
const partilha = '<table><tr><td>Faixas</td><td colspan="2">Percentual de Repartição dos Tributos</td></tr><tr><td></td><td>IRPJ</td><td>ICMS</td></tr>' +
  Array.from({length:6}, (_,i)=>`<tr><td>${i+1}ª Faixa</td><td>5,50%</td><td>34,00%</td></tr>`).join('') +
  '<tr><td colspan="3">(*) Exceção expressa na tabela.</td></tr></table>';
const anexos = ['I','II','III','IV','V'];
const vigente = anexos.map(a=>`<p>ANEXO ${a}</p><p>(Vigência: 01/01/2018)</p><p>Alíquotas e Partilha do Simples Nacional</p>${faixas}${partilha}`).join('');
const futuro = anexos.map(a=>`<p>ANEXO ${a}</p><p>Alíquotas e Partilha do Simples Nacional</p><p>(Vigência: 1º/1/2027 a 31/12/2028)</p>${faixas}${partilha}<p>(Vigência: 1º/1/2029)</p>${faixas}` +
  [2029,2030,2031,2032,2033].map(ano=>`<p>(Vigência: 1º/1/${ano}${ano<2033?` até 31/12/${ano}`:''})</p>${partilha}`).join('')).join('');

test('separa vigências e tipos de tabela dos cinco anexos, preservando exceções e células mescladas',()=>{
  const atuais=extrairAnexosSimples(vigente,LC123);
  const futuros=extrairAnexosSimples(futuro,LC214);
  expect(atuais).toHaveLength(10);
  expect(futuros).toHaveLength(40);
  expect(atuais[0]).toMatchObject({dados:{anexo:'I',tipo:'aliquotas',inicio:'2018-01-01',fim:'2026-12-31'},vigencia_inicio:'2018-01-01',vigencia_fim:'2026-12-31'});
  expect(futuros[1]).toMatchObject({dados:{tipo:'partilha',inicio:'2027-01-01',fim:'2028-12-31'}});
  expect(futuros[7]).toMatchObject({dados:{tipo:'partilha',inicio:'2033-01-01',fim:''}});
  const linhas=JSON.parse(futuros[1]!.dados.linhas);
  expect(linhas[0][1]).toMatchObject({texto:'Percentual de Repartição dos Tributos',colspan:2});
  expect(linhas.at(-1)[0].texto).toContain('Exceção');
});

test('rejeita fonte incompleta ou sem identificação de vigência',()=>{
  expect(()=>extrairAnexosSimples(vigente.replace('01/01/2018','sem data'),LC123)).toThrow();
  expect(()=>extrairAnexosSimples(vigente.replace(partilha,''),LC123)).toThrow();
});

test('sublimite nacional de 2026 abrange as 27 UFs apenas quando o alcance está expresso',()=>{
  const aviso='<p>Portaria CGSN nº 54, de 17 de novembro de 2025, publicada no Diário Oficial da União em 19/11/2025, foi definido o sublimite para efeito de recolhimento do ICMS e do ISS no âmbito do Simples Nacional para o ano-calendário de 2026:</p><p>R$ 3.600.000,00 – aplicável a estabelecimentos localizados em todos os Estados e no Distrito Federal.</p>';
  const registros=extrairSublimite2026(aviso);
  expect(registros).toHaveLength(27);
  expect(registros.find(r=>r.dados.uf==='DF')).toMatchObject({dados:{valor:'3600000.00',tributos:'ICMS;ISS',inicio:'2026-01-01',fim:'2026-12-31'}});
  expect(()=>extrairSublimite2026(aviso.replace('todos os Estados','alguns Estados'))).toThrow();
  expect(()=>extrairSublimite2026(aviso.replace('2026','2027'))).toThrow();
});
