import * as cheerio from 'cheerio';
import type { Coletado, Data } from '@indagatrix/nucleo';
import { esocialEdicao, esocialTabela, esocialItem, esocialFpas, esocialRelacao } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { dataIso, limpar } from '../util.ts';
import type { Importador } from '../tipos.ts';

const URL_BASE='https://www.gov.br/esocial/pt-br/documentacao-tecnica';
type Edicao={edicao:string;versao:string;nota_tecnica:string;revisao:string;url:string};
const versao='S-1.3';
export const edicoesEsocial:Edicao[]=[
  {edicao:'s-1.3-nt07-2026',versao,nota_tecnica:'07/2026',revisao:'',url:`${URL_BASE}/leiautes-esocial-versao-s-1-3-nt-07-2026/tabelas.html`},
  {edicao:'s-1.3-nt07-2026-rev-2026-09-24',versao,nota_tecnica:'07/2026',revisao:'2026-09-24',url:`${URL_BASE}/leiautes-esocial-v-s-1-3-nt-07-2026-rev-24-09-2026/tabelas.html`},
  {edicao:'s-1.3-nt07-2026-rev-2026-10-20',versao,nota_tecnica:'07/2026',revisao:'2026-10-20',url:`${URL_BASE}/leiautes-esocial-versao-s-1-3-nt-07-2026-rev-20-10-2026/tabelas.html`},
  {edicao:'s-1.3-nt08-2026',versao,nota_tecnica:'08/2026',revisao:'',url:`${URL_BASE}/leiautes-esocial-versao-s-1-3-nt-08-2026/tabelas.html`},
];
const numerosTabelas=Array.from({length:30},(_,i)=>String(i+1).padStart(2,'0')).filter(n=>n!=='16');
type Celula={texto:string;linha:number;coluna:number;rowspan:number;colspan:number;classe:string};
type Item=ReturnType<typeof esocialItem.esquema.parse>;
type Relacao=ReturnType<typeof esocialRelacao.esquema.parse>;
type Resultado={
  esocial_tabela:Coletado<ReturnType<typeof esocialTabela.esquema.parse>>[];
  esocial_item:Coletado<Item>[];
  esocial_fpas:Coletado<ReturnType<typeof esocialFpas.esquema.parse>>[];
  esocial_relacao:Coletado<Relacao>[];
};

/** Preserva as quebras publicadas nos textos de células. */
function textoCelulaHtml(el:cheerio.Cheerio<any>):string{
  const copia=el.clone();
  copia.find('br').replaceWith('\n');
  copia.find('p,div,li').append('\n');
  return copia.text().replace(/\r\n?/g,'\n').split('\n').map(limpar).join('\n').trim();
}

/** Reconstrói a grade lógica usando a origem de cada célula mesclada. */
function expandirGrade($:cheerio.CheerioAPI,linhas:cheerio.Cheerio<any>,largura:number):Celula[][]{
  const grade:Celula[][]=Array.from({length:linhas.length},()=>[]);
  for(const [i,tr] of linhas.toArray().entries()){
    let j=0;
    for(const el of $(tr).children('td,th').toArray()){
      while(grade[i]![j])j++;
      const rowspan=Number($(el).attr('rowspan')??'1');
      const colspan=Number($(el).attr('colspan')??'1');
      if(!Number.isInteger(rowspan)||rowspan<1||!Number.isInteger(colspan)||colspan<1||
         i+rowspan>grade.length||j+colspan>largura)throw new Error(`mesclagem inválida na linha ${i+1}, coluna ${j+1}`);
      const celula:Celula={texto:textoCelulaHtml($(el)),linha:i+1,coluna:j+1,rowspan,colspan,classe:$(el).attr('class')??''};
      for(let y=i;y<i+rowspan;y++){
        for(let x=j;x<j+colspan;x++){
          if(grade[y]![x])throw new Error(`células sobrepostas na linha ${y+1}, coluna ${x+1}`);
          grade[y]![x]=celula;
        }
      }
      j+=colspan;
    }
    if(Array.from({length:largura},(_,k)=>grade[i]![k]).some(c=>!c))throw new Error(`linha ${i+1} com coluna ausente`);
  }
  return grade;
}

function dataDeclarada(valor:string):Data|undefined{
  if(!valor||valor==='-')return undefined;
  const data=dataIso(valor);
  if(!data)throw new Error(`data de vigência não reconhecida: ${valor}`);
  return data as Data;
}

/** Somente uma alíquota individual expressa admite a representação decimal. */
function percentual(valor:string,tabela:string):string{
  if(tabela==='04'&&/^\d+(?:[,.]\d+)?%$/.test(valor))return valor.slice(0,-1).replace(',','.');
  if(tabela==='29'&&/^\d+(?:[,.]\d+)?$/.test(valor))return valor.replace(',','.');
  return '';
}

function notasTabela($:cheerio.CheerioAPI,t:cheerio.Cheerio<any>):string{
  return t.nextUntil('table').filter('div,p,pre').toArray().map(el=>
    $(el).text()).join('\n').replace(/\r\n?/g,'\n').split('\n').map(l=>l.trimEnd()).join('\n').trim();
}

function colunasTabela(grade:Celula[][],largura:number):string[][]{
  return Array.from({length:largura},(_,j)=>{
    const partes:string[]=[];
    let anterior:Celula|undefined;
    for(const linha of grade){
      const c=linha[j]!;
      if(c!==anterior)partes.push(c.texto);
      anterior=c;
    }
    return partes;
  });
}

const matrices=['11','12','22'];
const tiposMatriz:Record<string,Relacao['tipo']>={'11':'categoria','12':'lotacao','22':'fpas'};
const tiposCondicao:Record<string,Relacao['tipo']>={'18':'afastamento','19':'desligamento','23':'tipo-valor-fgts'};
const tabelasVigencia=new Set(['01','03','07','09','18','19','21']);

/** Importa linhas e relações oficiais sem calcular contribuições ou expandir expressões de categoria. */
export function extrairTabelasEsocial(html:string,p:Edicao):Resultado{
  const $=cheerio.load(html);
  const resultado:Resultado={esocial_tabela:[],esocial_item:[],esocial_fpas:[],esocial_relacao:[]};
  const identidades=new Set<string>();
  for(const elemento of $('table[id]').toArray()){
    const tabela=$(elemento).attr('id')!;
    const t=$(elemento);
    const cab=t.children('thead').children('tr');
    const titulo=textoCelulaHtml(cab.first().children('th,td').first());
    if(!titulo.startsWith(`Tabela ${tabela} - `))throw new Error(`identificação de tabela desconhecida: ${titulo}`);
    const largura=Number(cab.first().children('th,td').first().attr('colspan'));
    if(!Number.isInteger(largura)||largura<2)throw new Error(`largura inválida: ${tabela}`);
    const ancoragem=cab.first().children('th,td').first().attr('id')??tabela;
    const base={edicao:p.edicao,tabela,url_fonte:`${p.url}#${ancoragem}`};
    const colunas=colunasTabela(expandirGrade($,cab.slice(1),largura),largura);
    const grade=expandirGrade($,t.children('tbody').children('tr'),largura);
    resultado.esocial_tabela.push({dados:esocialTabela.esquema.parse({...base,titulo,colunas:JSON.stringify(colunas),
      notas:notasTabela($,t),quantidade_linhas:String(grade.length)})});

    let codigoFpas='',escopoFpas='',grupo='',subgrupo='';
    for(const [indice,linha] of grade.entries()){
      const linha_fonte=String(indice+1);
      const v=linha.map(c=>c.texto);
      let codigo=v[tabela==='01'?1:0]!,descricao=v[tabela==='01'?2:1]!,detalhe='';
      let tipo_registro:Item['tipo_registro']='codigo';
      let inicio_fonte='',fim_fonte='',criacao_fonte='',extincao_fonte='',aliquota_fonte='';
      const cabecalhoGrupo=linha[0]!.colspan===largura;
      if(cabecalhoGrupo){
        if(tabela!=='24'||linha[0]!.classe.includes('sub-cabecalho')){grupo=v[0]!;subgrupo='';}
        else subgrupo=v[0]!;
        codigo='';descricao=v[0]!;tipo_registro='grupo';
      }
      if(tabelasVigencia.has(tabela)&&!cabecalhoGrupo){
        const pos=tabela==='01'||tabela==='03'?3:2;
        inicio_fonte=v[pos]!;fim_fonte=v[pos+1]!;
      }
      if(tabela==='01')grupo=v[0]!;
      if(tabela==='03')detalhe=v[2]!;
      if(tabela==='06'){criacao_fonte=v[2]!;extincao_fonte=v[3]!;}
      if(tabela==='29')aliquota_fonte=v[2]!;
      if(tabela==='04'){
        if(codigo!==codigoFpas){codigoFpas=codigo;escopoFpas='';}
        if(linha[2]!.colspan===4){
          escopoFpas=v[2]!;tipo_registro='grupo';
        }else{
          tipo_registro='relacao';aliquota_fonte=v[5]!;
        }
        grupo=escopoFpas;
      }
      if(matrices.includes(tabela)||tabela==='23'){tipo_registro='relacao';descricao='';}
      const identidade=JSON.stringify(tipo_registro==='codigo'
        ?[codigo,inicio_fonte,fim_fonte,grupo,subgrupo,tabela==='18'||tabela==='19'?v[4]:'']
        :tabela==='04'?[tipo_registro,codigo,grupo,v[1],v[2],v[3],v[4]]
        :tabela==='11'?[codigo,v[1]]:matrices.includes(tabela)?[codigo]:tabela==='23'?v:[codigo,grupo,subgrupo,descricao]);
      const item=esocialItem.esquema.parse({...base,identidade,linha_fonte,tipo_registro,codigo,grupo,subgrupo,
        descricao,detalhe,inicio_fonte,fim_fonte,criacao_fonte,extincao_fonte,aliquota_fonte,
        aliquota_percentual:percentual(aliquota_fonte,tabela),dados_fonte:JSON.stringify(linha)});
      const chave_linha=esocialItem.chave(item);
      if(identidades.has(chave_linha))throw new Error(`identidade repetida em ${tabela}, linha ${linha_fonte}: ${identidade}`);
      identidades.add(chave_linha);
      const vigencia_inicio=dataDeclarada(inicio_fonte),vigencia_fim=dataDeclarada(fim_fonte);
      resultado.esocial_item.push({dados:item,vigencia_inicio,vigencia_fim});
      if(tabela==='04'&&tipo_registro==='relacao'){
        resultado.esocial_fpas.push({dados:esocialFpas.esquema.parse({...base,chave_linha,linha_fonte,codigo_fpas:codigo,
          atividade:v[1],escopo:escopoFpas,base_calculo:v[2],terceiros:v[3],codigo_terceiros:v[4],
          aliquota_fonte,aliquota_percentual:item.aliquota_percentual,tipo_registro:/^TOTAL\b/i.test(v[3]!)?'total':v[3]?'entidade':'sem-entidade'})});
      }
      const relacaoBase={...base,chave_linha,linha_fonte,codigo,resultado:'',classificacao_fonte:'',categoria_fonte:'',
        origem_fonte:'',incidencia_fonte:'',condicao_fonte:'',codigo_relacionado:''};
      if(matrices.includes(tabela)){
        const inicio=tabela==='11'?2:1;
        for(let j=inicio;j<largura;j++){
          const relacionado=colunas[j]!.at(-1)!;
          if(!/^\d{2}$/.test(relacionado)||!['S','N'].includes(v[j]!))throw new Error(`matriz desconhecida: ${tabela} linha ${linha_fonte}`);
          resultado.esocial_relacao.push({dados:esocialRelacao.esquema.parse({...relacaoBase,tipo:tiposMatriz[tabela],
            tipo_relacionado:tabela==='11'?'lotacao':'classificacao-tributaria',codigo_relacionado:relacionado,
            classificacao_fonte:tabela==='11'?v[1]:'',resultado:v[j]})});
        }
      }else if(tiposCondicao[tabela]){
        resultado.esocial_relacao.push({dados:esocialRelacao.esquema.parse({...relacaoBase,tipo:tiposCondicao[tabela],
          tipo_relacionado:'categoria',categoria_fonte:tabela==='23'?v[1]:v[4],origem_fonte:tabela==='23'?v[2]:'',
          incidencia_fonte:tabela==='23'?v[3]:'',condicao_fonte:tabela==='23'?v[4]:''}),vigencia_inicio,vigencia_fim});
      }
    }
  }
  return resultado;
}

type BrutoEdicoes={edicao:string;bytes:string;hash:string}[];
const textoBruto=(b:Uint8Array)=>new TextDecoder('utf-8',{fatal:true}).decode(b);
const definicoes=[esocialEdicao,esocialTabela,esocialItem,esocialFpas,esocialRelacao];

export const importadorEsocial:Importador={
  id:'esocial-tabelas',nome:'eSocial — Anexo I do leiaute S-1.3',orgao:'eSocial / Governo Federal',url:edicoesEsocial.at(-1)!.url,
  formato:'html',ondeRoda:'local',tabelas:definicoes,fixtureOpcional:true,
  async baixar(ctx){
    const edicoes:BrutoEdicoes=[];
    for(const p of edicoesEsocial){
      const b=await baixarUrl(ctx.fetch,p.url,{extensao:'html'});
      const hash=sha256(b.bytes);
      ctx.guardarBrutoAuxiliar?.('esocial-tabelas-publicacoes',hash,b);
      edicoes.push({edicao:p.edicao,bytes:Buffer.from(b.bytes).toString('base64'),hash});
    }
    return {url:edicoesEsocial.at(-1)!.url,extensao:'json',bytes:Buffer.from(JSON.stringify(edicoes),'utf8')};
  },
  async extrair(b){
    const bruto=JSON.parse(textoBruto(b.bytes)) as BrutoEdicoes;
    if(bruto.length!==edicoesEsocial.length)throw new Error('coleta de edições eSocial incompleta');
    const tabelas:Record<string,Coletado<Record<string,string>>[]>=Object.fromEntries(definicoes.map(t=>[t.nome,[]]));
    for(const p of edicoesEsocial){
      const doc=bruto.find(x=>x.edicao===p.edicao);
      if(!doc)throw new Error(`publicação ausente: ${p.edicao}`);
      const bytes=Buffer.from(doc.bytes,'base64');
      if(sha256(bytes)!==doc.hash)throw new Error(`publicação divergente: ${p.edicao}`);
      const html=textoBruto(bytes);
      const $=cheerio.load(html);
      const titulo_fonte=$('h1').map((_,e)=>limpar($(e).text())).get().find(x=>x.includes('cons. até NT')&&x.includes(p.nota_tecnica));
      if(!titulo_fonte||!titulo_fonte.includes(p.versao)||(p.revisao&&!titulo_fonte.includes('rev.')))throw new Error(`edição inesperada: ${p.edicao}`);
      tabelas.esocial_edicao!.push({dados:esocialEdicao.esquema.parse({edicao:p.edicao,versao:p.versao,nota_tecnica:p.nota_tecnica,
        revisao:p.revisao,titulo_fonte,sha256:doc.hash,url_fonte:p.url})});
      const dados=extrairTabelasEsocial(html,p);
      const numeros=new Set(dados.esocial_tabela.map(x=>x.dados.tabela));
      if(numeros.size!==numerosTabelas.length||numerosTabelas.some(n=>!numeros.has(n)))throw new Error(`tabelas ausentes em ${p.edicao}`);
      for(const [nome,linhas] of Object.entries(dados))tabelas[nome]!.push(...linhas);
    }
    return {tabelas,rejeitados:[]};
  },
};
