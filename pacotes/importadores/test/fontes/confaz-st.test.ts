import { expect, test } from 'vitest';
import { extrairSegmentos, extrairQuadroUf, extrairIndiceAtos, extrairAtoSt, extrairPublicacoesUf } from '../../src/fontes/confaz-st.ts';

test('segmento do anexo I usa código oficial, não posição sequencial', () => {
  const rows = Array.from({length:25},(_,i)=>{const item=String(i+1).padStart(2,'0'); const codigo=String(i+1+(i>=14?1:0)).padStart(2,'0');return `<tr><td>${item}</td><td>${i===14?'Pneumáticos':'Segmento '+item}</td><td>${codigo}</td></tr>`;});
  const html = '<div id="content-core"><table><tr><td>ITEM</td><td>NOME DO SEGMENTO</td><td>CÓDIGO DO SEGMENTO</td></tr>'+rows.join('')+'</table></div>';
  expect(extrairSegmentos(html)[14]!.dados).toMatchObject({ codigo: '16', item: '15', descricao: 'Pneumáticos' });
});

test('quadro incompleto deve impedir substituição de registros de UF', () => {
  expect(() => extrairQuadroUf('<div id="content-core"><table><tr><td>AC</td></tr></table></div>')).toThrow();
});

test('sumário de protocolo é referência documental e conserva a revogação', () => {
  const html = '<div id="content-core"><table><tr><td>PROTOCOLO</td><td>SUMÁRIO</td></tr><tr><td><a href="https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt122_26">122</a></td><td>Revoga o Protocolo ICMS nº 19/92, que institui substituição tributária.</td></tr></table></div>';
  expect(extrairIndiceAtos(html, 'protocolo', '2026', 'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026')[0]!.dados).toMatchObject({ numero: '122', ano: '2026', acao: 'revogacao', ato_referenciado: 'Protocolo ICMS 19/1992' });
});

test('efeitos de publicação e direção só quando expressamente declarados', () => {
  const url = 'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt122_26';
  const html = '<div id="content-core"><p>PROTOCOLO ICMS Nº 122, DE 14 DE SETEMBRO DE 2026</p><p>Publicado no DOU de 15.09.26.</p><p>Revoga o Protocolo ICMS nº 19/92, que institui substituição tributária em operações do Estado de São Paulo para o Distrito Federal.</p><p>Cláusula primeira Fica revogado o Protocolo ICMS 19/92.</p><p>Cláusula segunda Este protocolo entra em vigor na data da sua publicação no Diário Oficial da União.</p></div>';
  const r = extrairAtoSt(html, { numero: '122', ano: '2026', tipo: 'protocolo', url_fonte: url });
  expect(r.dados).toMatchObject({ origem: 'SP', destino: 'DF', publicacao: '2026-09-15', efeitos_inicio: '2026-09-15', acao: 'revogacao' });
  expect(extrairAtoSt(html.replace('do Estado de São Paulo para o Distrito Federal','nos Estados de São Paulo e do Distrito Federal'),{ numero:'122',ano:'2026',tipo:'protocolo',url_fonte:url }).dados).toMatchObject({ origem:'',destino:'' });
});

test('data de versão fora do span do link é preservada', () => {
  const url='https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria/goias/goias';
  const html='<div id="content-core"><p><span><a href="arquivo.xlsx">Versão 0001</a></span> - Vigência a partir de 10.07.23</p></div>';
  expect(extrairPublicacoesUf(html,'GO',url)[0]!.dados).toMatchObject({versao:'0001',inicio_fonte:'2023-07-10'});
});

test('marca de revogação anterior ao título não troca a identidade do ato', () => {
  const url='https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt030_26';
  const html='<div id="content-core"><p class="A1-1TituloAcordo">REVOGADO</p><p class="A1-1TituloAcordo">PROTOCOLO ICMS Nº 30, DE 31 DE MARÇO DE 2026</p><p>Publicado no DOU de 01.04.26.</p><p>Revogado pelo Prot. ICMS 91/26, efeitos a partir de 15.09.26.</p><p class="A3Ementa">Altera a substituição tributária.</p><p>Cláusula primeira O texto passa a vigorar.</p><p>Cláusula segunda Este protocolo entra em vigor na data de sua publicação, produzindo efeitos até 31.12.26.</p></div>';
  const l=extrairAtoSt(html,{tipo:'protocolo',ano:'2026',numero:'30',url_fonte:url}).dados;
  expect(l.situacao_documental).toBe('revogado');
  expect(l.revogacao_fonte).toContain('15.09.26');
  expect(l.efeitos_inicio).toBe('');
});
