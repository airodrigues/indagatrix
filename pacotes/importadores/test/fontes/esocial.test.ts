import { expect, test } from 'vitest';
import { extrairTabelasEsocial, importadorEsocial } from '../../src/fontes/esocial.ts';
import { sha256 } from '../../src/bruto.ts';

const edicao={edicao:'s-1.3-nt08-2026',versao:'S-1.3',nota_tecnica:'08/2026',revisao:'',url:'https://www.gov.br/esocial/tabelas.html'};

test('eSocial conserva códigos textuais, grupo herdado e vigência declarada',()=>{
  const html=`<table id="01"><thead><tr><th colspan="5">Tabela 01 - Categorias</th></tr>
    <tr><td>GRUPO</td><td>CÓDIGO</td><td>DESCRIÇÃO</td><td>INÍCIO</td><td>TÉRMINO</td></tr></thead><tbody>
    <tr><td rowspan="2">Grupo</td><td>001</td><td>Primeiro<br>detalhe</td><td>01/01/2014</td><td>31/12/2026</td></tr>
    <tr><td>002</td><td>Segundo</td><td>01/01/2027</td><td>-</td></tr></tbody></table>`;
  const r=extrairTabelasEsocial(html,edicao);
  expect(r.esocial_item.map(x=>[x.dados.codigo,x.dados.grupo,x.vigencia_inicio,x.vigencia_fim])).toEqual([
    ['001','Grupo','2014-01-01','2026-12-31'],['002','Grupo','2027-01-01',undefined],
  ]);
  expect(r.esocial_item[0]?.dados.descricao).toBe('Primeiro\ndetalhe');
  expect(JSON.parse(r.esocial_item[1]!.dados.dados_fonte)[0]).toMatchObject({texto:'Grupo',linha:1,rowspan:2});
});

test('FPAS distingue cabeçalho mesclado, terceiros, escopo e alíquota literal',()=>{
  const html=`<table id="04"><thead><tr><th colspan="6">Tabela 04 - FPAS</th></tr>
    <tr><td>CÓDIGO FPAS</td><td>DESCRIÇÃO DE ATIVIDADES</td><td>BASE DE CÁLCULO</td><td>TERCEIROS</td><td>CÓDIGO DE TERCEIROS</td><td>ALÍQUOTA</td></tr></thead><tbody>
    <tr><td rowspan="4">507</td><td rowspan="4">Indústria</td><td colspan="4">EMPRESAS</td></tr>
    <tr><td>Remuneração</td><td>Educação</td><td>0001</td><td>2,5%</td></tr>
    <tr><td colspan="4">COOPERATIVAS</td></tr>
    <tr><td>Remuneração</td><td>Educação</td><td>0001</td><td>2,5%</td></tr></tbody></table><div>Nota oficial: condição.</div>`;
  const r=extrairTabelasEsocial(html,edicao);
  expect(r.esocial_item).toHaveLength(4);
  expect(r.esocial_fpas.map(x=>[x.dados.codigo_fpas,x.dados.escopo,x.dados.codigo_terceiros,x.dados.aliquota_fonte,x.dados.aliquota_percentual])).toEqual([
    ['507','EMPRESAS','0001','2,5%','2.5'],['507','COOPERATIVAS','0001','2,5%','2.5'],
  ]);
  expect(r.esocial_tabela[0]?.dados.notas).toMatch(/Nota oficial/);
});

test('matriz de compatibilidade conserva decisão S/N e regra de classificação, sem inferência',()=>{
  const html=`<table id="11"><thead><tr><th colspan="4">Tabela 11 - Compatibilidade</th></tr>
    <tr><td rowspan="2">CÓD. CATEG.</td><td rowspan="2">CLASSIFICAÇÃO TRIBUTÁRIA</td><td colspan="2">TIPO DE LOTAÇÃO TRIBUTÁRIA</td></tr>
    <tr><td>01</td><td>02</td></tr></thead><tbody><tr><td>102</td><td>{classTrib} igual a [21,22]</td><td>S</td><td>N</td></tr></tbody></table>`;
  const r=extrairTabelasEsocial(html,edicao);
  expect(r.esocial_relacao.map(x=>[x.dados.codigo,x.dados.codigo_relacionado,x.dados.classificacao_fonte,x.dados.resultado])).toEqual([
    ['102','01','{classTrib} igual a [21,22]','S'],['102','02','{classTrib} igual a [21,22]','N'],
  ]);
});

test('alíquotas variáveis, grupos de tabela e criação de países permanecem expressos',()=>{
  const html=`<table id="29"><thead><tr><th colspan="3">Tabela 29 - Receitas</th></tr><tr><td>CÓDIGO DE RECEITA (CR)</td><td>DESCRIÇÃO</td><td>ALÍQUOTA (%)</td></tr></thead><tbody><tr><td>164651</td><td>RAT</td><td>Variável (RAT X FAP)</td></tr></tbody></table>
  <table id="24"><thead><tr><th colspan="2">Tabela 24 - Agentes</th></tr><tr><td>CÓDIGO</td><td>AGENTE NOCIVO</td></tr></thead><tbody><tr><td colspan="2" class="sub-cabecalho">QUÍMICOS</td></tr><tr><td colspan="2">ARSÊNIO</td></tr><tr><td>01.01.001</td><td>Arsênio</td></tr></tbody></table>
  <table id="06"><thead><tr><th colspan="4">Tabela 06 - Países</th></tr><tr><td>CÓDIGO</td><td>NOME</td><td>DATA DE CRIAÇÃO *</td><td>DATA DE EXTINÇÃO **</td></tr></thead><tbody><tr><td>008</td><td>País</td><td>-</td><td>13/12/1996</td></tr></tbody></table>`;
  const r=extrairTabelasEsocial(html,edicao);
  expect(r.esocial_item[0]?.dados).toMatchObject({codigo:'164651',aliquota_fonte:'Variável (RAT X FAP)',aliquota_percentual:''});
  expect(r.esocial_item.find(x=>x.dados.codigo==='01.01.001')?.dados).toMatchObject({grupo:'QUÍMICOS',subgrupo:'ARSÊNIO'});
  const pais=r.esocial_item.find(x=>x.dados.codigo==='008');
  expect(pais?.dados).toMatchObject({criacao_fonte:'-',extincao_fonte:'13/12/1996'});
  expect(pais?.vigencia_fim).toBeUndefined();
});

test('cabeçalhos intermediários de incidência IRRF são grupos, sem vigência presumida',()=>{
  const html=`<table id="21"><thead><tr><th colspan="4">Tabela 21 - IRRF</th></tr>
  <tr><td>CÓDIGO</td><td>DESCRIÇÃO</td><td>INÍCIO</td><td>TÉRMINO</td></tr></thead><tbody>
  <tr><td colspan="4">Rendimento tributável:</td></tr>
  <tr><td>11</td><td>Remuneração</td><td>01/01/2014</td><td>-</td></tr></tbody></table>`;
  const r=extrairTabelasEsocial(html,edicao);
  expect(r.esocial_item[0]?.dados).toMatchObject({tipo_registro:'grupo',codigo:'',inicio_fonte:'',fim_fonte:''});
  expect(r.esocial_item[1]?.dados).toMatchObject({tipo_registro:'codigo',codigo:'11',grupo:'Rendimento tributável:'});
});

test('o bruto de uma edição preserva BOM e hash dos bytes publicados',async()=>{
  const original=Buffer.from('\uFEFF<html>Documento</html>','utf8');
  const bruto=await importadorEsocial.baixar({hoje:'2026-12-20',fetch:async()=>new Response(original)});
  const edicoes=JSON.parse(Buffer.from(bruto.bytes).toString('utf8')) as {bytes:string;hash:string}[];
  expect(edicoes).toHaveLength(4);
  for(const e of edicoes){
    expect(Buffer.from(e.bytes,'base64').equals(original)).toBe(true);
    expect(e.hash).toBe(sha256(original));
  }
});
