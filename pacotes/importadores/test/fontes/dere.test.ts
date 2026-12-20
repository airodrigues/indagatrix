import { expect, test } from 'vitest';
import { extrairCorrespondenciaDere, extrairTranscricaoDere, extrairXsdDere } from '../../src/fontes/dere.ts';

test('DeRE conserva codTrib textual de nove dígitos e correspondência oficial', () => {
  const tabela = 'codTrib;Título;Descrição;Dispositivo legal;Situação em relação à versão 1.3.0\n110111001;Título;"Descrição; condição";LC 214/2025;Mantido\n';
  const depara = 'codTrib;Título na versão 1.3.0;Situação;Número reaproveitado;Providência sugerida;Código na versão 1.4.0;Título do código na versão 1.4.0;Orientação\n110111001;Anterior;Mantido;;Nenhuma;110111001;Título;Orientação\n';
  const r=extrairCorrespondenciaDere(tabela,depara,'https://www.cgibs.gov.br/arquivo.zip');
  expect(r.codtrib[0]).toMatchObject({codigo:'110111001',descricao:'Descrição; condição',versao:'1.4.0'});
  expect(r.correspondencias[0]).toMatchObject({codigo_anterior:'110111001',codigo_novo:'110111001'});
});

test('DeRE conserva mensagens MS com zeros e o evento explícito do leiaute', () => {
  const r=extrairTranscricaoDere({url:'https://www.cgibs.gov.br/arquivo.pdf',versao:'1.4.0',hash:'a'.repeat(64),titulo:'Documento',paginas:2,
    erros:[{codigo:'MS0001',mensagem:'Mensagem oficial',pagina:'2'}],
    eventos:[{evento:'D-1001',titulo:'Informações',pagina:'1',contexto:'Contexto'}]});
  expect(r.dere_erro?.[0]?.dados).toMatchObject({codigo:'MS0001',versao:'1.4.0'});
  expect(r.dere_evento?.[0]?.dados).toMatchObject({evento:'D-1001'});
});

test('DeRE diferencia pacote, ambiente e versão do XSD', () => {
  const xml=Buffer.from('<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://www.dere.gov.br/schemas/evtInfoContrib/v1_0_1"><xs:element name="DeRE"><xs:complexType><xs:sequence><xs:element name="evtInfoContrib"><xs:complexType><xs:sequence><xs:element name="codTrib" type="xs:string"/></xs:sequence></xs:complexType></xs:element></xs:sequence></xs:complexType></xs:element></xs:schema>');
  const r=extrairXsdDere(new Map([['evtInfoContrib-v1_0_1.xsd',xml]]),
    {pacote:'producao-2026-12-04',url:'https://www.cgibs.gov.br/arquivo.zip',ambiente:'producao',versao:'',publicacao:'2026-12-04'},
    new Map([['evtInfoContrib','D-1001']]));
  expect(r.campos.find(c=>c.tag==='codTrib')).toMatchObject({ambiente:'producao',evento:'D-1001',versao_entrada:'1.0.1',caminho:'/DeRE/evtInfoContrib/codTrib'});
});
