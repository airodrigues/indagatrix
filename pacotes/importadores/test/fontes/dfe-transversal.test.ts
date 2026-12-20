import { expect, test } from 'vitest';
import { extrairAjuste, extrairIndiceHistorico, extrairNtsSvrs, extrairNtsNfse, preencherDatasNfse, extrairErroRtc } from '../../src/fontes/dfe-transversal.ts';

test('Ajuste SINIEF conserva ementa, data e publicação do ato oficial', () => {
  const ementa='Institui a Nota Fiscal de Consumidor Eletrônica, modelo 65.';
  const html='<div id="content-core"><p>AJUSTE SINIEF Nº 1, DE 4 DE DEZEMBRO DE 2026</p><p>Publicado no DOU de 10.12.26, pelo Despacho 59/26.</p></div>';
  expect(extrairAjuste(html,{identificacao:'1/26',assunto:ementa,url:'https://www.confaz.fazenda.gov.br/ato'})).toMatchObject([
    {documento:'nfce',data_ato:'2026-12-04',publicacao:'2026-12-10',assunto:ementa},
  ]);
});

test('NT usa o documento do índice e a data publicada, sem atribuir outros modelos', () => {
  const html='<article><header><time datetime=" 02/12/2026">02/12/2026</time><h2><a onclick="download_arquivo_estatico(\'CTE\', 3, \'nota.pdf\');">Nota Técnica 2026.005</a></h2></header><p>Assunto oficial.</p></article>';
  expect(extrairNtsSvrs(html,'CTe')).toMatchObject([{documento:'cte',identificacao:'Nota Técnica 2026.005',publicacao:'2026-12-02',assunto:'Assunto oficial.'}]);
  const nfse='<table><tr><th>Nota Técnica 010 v1.00</th><td><p>Adequações da NFS-e Via.</p><a href="https://www.gov.br/nt.pdf">Nota Técnica SE/CGNFS-e nº 010</a></td></tr></table>';
  expect(extrairNtsNfse(nfse)).toMatchObject([{documento:'nfsvia',publicacao:'',assunto:'Adequações da NFS-e Via.'}]);
  const [nt]=extrairNtsNfse(nfse);
  expect(preencherDatasNfse(nt!,'<main><h1>Nota Técnica SE/CGNFS-e nº 010, de 7 de fevereiro de 2026</h1>Criado em 08/02/2026 09:30</main>'))
    .toMatchObject({data_ato:'2026-02-07',publicacao:'',publicacao_fonte:'Criado em 08/02/2026'});
  expect(preencherDatasNfse(nt!,'<main><h1>Nota Técnica 010</h1>Publicado em 02/10/2026 17:49</main>'))
    .toMatchObject({data_ato:'',publicacao:'2026-10-02',publicacao_fonte:'Publicado em 02/10/2026'});
});

test('ajustes históricos usam links e ementas do índice oficial e reconhecem cabeçalhos antigos', () => {
  const indice='<article><header><h2><a href="https://www.confaz.fazenda.gov.br/legislacao/ajustes/2007/AJ_009_07">Ajuste SINIEF 09/2007</a></h2></header><p>Institui o Conhecimento de Transporte Eletrônico.</p></article>';
  const [link]=extrairIndiceHistorico(indice,'CTe');
  expect(link).toMatchObject({identificacao:'9/07',documentoIndice:'cte'});
  const ato='<div id="content-core"><p>AJUSTE SINIEF Nº 09, 25 DE OUTUBRO DE 2007</p><p>Publicado no DOU de 30.10.07, pelo Despacho 91/07.</p></div>';
  expect(extrairAjuste(ato,link!)).toMatchObject([{data_ato:'2007-10-25',publicacao:'2007-10-30',documento:'cte'}]);
});

test('API de observabilidade só aceita resposta do código consultado', () => {
  expect(extrairErroRtc('CAL-001',{codigo:'CAL-001',titulo:'Título',descricao:'Descrição'})).toMatchObject({codigo:'CAL-001',titulo:'Título'});
  expect(()=>extrairErroRtc('CAL-001',{codigo:'CAL-002',titulo:'Título',descricao:'Descrição'})).toThrow();
});
