import * as cheerio from 'cheerio';
import { mitDocumento,mitLeiaute,mitEsquemaCampo,mitDominio,mitReferencia } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import { limpar } from '../util.ts';
import type { Importador } from '../tipos.ts';
import leiauteTranscrito from './mit-leiaute-transcricao.json' with {type:'json'};
import esquemaTranscrito from './mit-esquema-transcricao.json' with {type:'json'};

const indice='https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/declaracoes-e-demonstrativos/DCTFWeb';
const tecnicos='https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/esquemas-e-layouts-da-dctfweb-e-mit/';
const manuais='https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/manuais/modulo-de-inclusao-de-tributos-mit/';
const leiauteUrl=tecnicos+'mit_leiaute_json_importacao_20-02-2025.pdf/@@download/file';
const esquemaUrl=tecnicos+'mit_esquema_json_importacao.pdf/@@download/file';
const exemplosUrl=tecnicos+'mit_exemplos_json_importacao.pdf/@@download/file';
const serproUrl='https://dctfwebcompleta.estaleiro.serpro.gov.br/mit-documentacao/layout_importacao/';

const publicacoes=[
  {documento:'leiaute',tipo:'pdf',titulo:'MIT — Leiaute 1.0 do arquivo JSON de importação (retificado)',versao:'1.0',data_fonte:'2025-02-20',url_fonte:leiauteUrl,hash:'4e840b311ccacfab72a4b44aaf0f2e49443a210b5e1ca445d9000e07d87bf314'},
  {documento:'esquema',tipo:'pdf',titulo:'MIT — Esquema 1.0 do arquivo JSON de importação',versao:'1.0',data_fonte:'2025',url_fonte:esquemaUrl,hash:'f73218daa771456dce9cb9cbbfb37e822ab2618fb0b3728b424cecce0bd63010'},
  {documento:'exemplos',tipo:'pdf',titulo:'MIT — Exemplos JSON de importação (Ex. 4 retificado)',versao:'',data_fonte:'2025',url_fonte:exemplosUrl,hash:'c9ae7fc2e0cf93b0db818695925f183aea642b6c306912dff31cd914584c5c51'},
  {documento:'manual',tipo:'pdf',titulo:'Manual de Orientação do MIT',versao:'1.0',data_fonte:'01/2025',url_fonte:manuais+'manual-mit-1-0-14-02.pdf/@@download/file',hash:'49da7ca211774184c26cf8d4c97e7032dff8c3560a7577a8a9ad62d4ba7d9b57'},
  {documento:'serpro',tipo:'html',titulo:'Documentação MIT — Layout de Importação',versao:'',data_fonte:'',url_fonte:serproUrl,hash:''},
  {documento:'indice',tipo:'html',titulo:'DCTFWeb — legislação, manuais e esquemas',versao:'',data_fonte:'',url_fonte:indice,hash:''},
] as const;

type NoEsquema={
  type:string;
  required?:string[];
  properties?:Record<string,NoEsquema>;
  items?:NoEsquema;
  [atributo:string]:unknown;
};
/** Enumera os caminhos realmente declarados pelo esquema, mantendo inclusive palavras-chave desconhecidas. */
export function extrairCamposEsquemaMit(esquema:NoEsquema){
  const resultado:{dados:ReturnType<typeof mitEsquemaCampo.esquema.parse>}[]=[];
  function visitar(no:NoEsquema,caminho:string,campo:string,obrigatorio:'sim'|'nao'|''){
    const {type,properties,items,...restricoes}=no;
    const dados=mitEsquemaCampo.esquema.parse({versao:'1.0',caminho,campo,tipo:type,obrigatorio,
      restricoes:JSON.stringify(restricoes),url_fonte:esquemaUrl});
    resultado.push({dados});
    for(const [nome,filho] of Object.entries(properties??{})){
      visitar(filho,`${caminho}.${nome}`,nome,no.required?.includes(nome)?'sim':'nao');
    }
    if(items)visitar(items,caminho+'[]','(sem nome)','');
  }
  visitar(esquema,'$','','');
  return resultado;
}

const camposEnumerados=new Set(['TipoEvento','SemMovimento','QualificacaoPj','TributacaoLucro','VariacoesMonetarias','RegimePisCofins','BalancoLucroReal','TipoSuspensao','MotivoSuspensao','ComDeposito','ProcessoTerceiro']);
/** Enumera somente listas expressas de códigos, conservando texto, ordem e lacunas. */
export function extrairDominiosMit(campo:string,descricao:string){
  if(!camposEnumerados.has(campo))return [];
  const valores:{codigo:string;descricao:string}[]=[];
  for(const linha of descricao.split('\n')){
    const m=/^(\d+|true|false)(?:\s*:\s*|\s+(?=Sim\b|Não\b))(.+)$/i.exec(linha.trim());
    if(m)valores.push({codigo:m[1]!,descricao:limpar(m[2]!)});
    else if(valores.length)valores.at(-1)!.descricao+=' '+limpar(linha);
  }
  if(!valores.length)throw new Error(`domínio MIT não reconhecido: ${campo}`);
  return valores;
}

type LinhaLeiaute={pagina:string;campo:string;nivel:string;tipo:string;descricao:string;obrigatoriedade:string;retificacao:string[]};
export function extrairLeiauteSerpro(html:string):LinhaLeiaute[]{
  const $=cheerio.load(html);
  const resultado:LinhaLeiaute[]=[];
  function texto(el:cheerio.Cheerio<any>){
    const c=el.clone();
    c.find('br').replaceWith('\n');
    c.find('p,li').append('\n');
    return c.text().split('\n').map(limpar).filter(Boolean).join('\n');
  }
  for(const tabela of $('article table').toArray()){
    const cab=$(tabela).find('thead th').map((_,e)=>limpar($(e).text())).get();
    if(cab.join('|')!=='Campo|Nível|Tipo|Descrição|Obrigatório')continue;
    for(const tr of $(tabela).find('tbody tr').toArray()){
      const v=$(tr).children('td').map((_,e)=>texto($(e))).get();
      if(v.length!==5)throw new Error('MIT Serpro: linha desconhecida');
      const [campo,nivel,tipo,descricao,obrigatoriedade]=v as [string,string,string,string,string];
      resultado.push({pagina:'',campo,nivel,tipo,descricao,obrigatoriedade,retificacao:[]});
    }
  }
  if(!resultado.length)throw new Error('MIT Serpro: leiaute ausente');
  return resultado;
}

function catalogarLeiaute(linhas:LinhaLeiaute[],edicao:string,url:string){
  let secao='';
  const itens=[],dominios=[];
  for(const [i,l] of linhas.entries()){
    if(l.nivel==='1')secao=l.campo;
    const url_fonte=l.pagina?`${url}#page=${l.pagina}`:url;
    const dados=mitLeiaute.esquema.parse({...l,secao,edicao,ordem:String(i+1),
      tipo:limpar(l.tipo),retificacao:JSON.stringify(l.retificacao),url_fonte});
    itens.push({dados});
    dominios.push(...extrairDominiosMit(l.campo,l.descricao).map(d=>({dados:mitDominio.esquema.parse({...d,edicao,secao,campo:l.campo,url_fonte})})));
  }
  return {itens,dominios};
}

function referencias(html:string){
  const $=cheerio.load(html);
  const resultado=[];
  for(const a of $('a[href]').toArray()){
    const titulo=limpar($(a).text()),href=$(a).attr('href')!;
    const tipo=/^Instrução Normativa RFB nº (?:2\.237|2\.005),/.test(titulo)?'ato':
      /^(?:Manual de Orientação da DCTFWeb|Guia Rápido da DCTFWeb|Perguntas e Respostas da DCTFWeb|MIT - Manual de Orientação)$/.test(titulo)?'manual':
        /^(?:Notas Orientativas|Esquemas XSD do Relatório XML de Saída da DCTFWeb)$/.test(titulo)?'indice':'';
    if(tipo)resultado.push({dados:mitReferencia.esquema.parse({tipo,titulo,descricao:'',url_fonte:new URL(href,indice).href,url_indice:indice})});
  }
  if(resultado.filter(r=>r.dados.tipo==='ato').length!==2)throw new Error('MIT: referências legais do índice não reconhecidas');
  const exemplos=[
    ['1','Apuração sem movimento e sem ocorrência de evento especial','2'],
    ['2','Apuração sem movimento e com ocorrência de evento especial','2'],
    ['3','Apuração com débitos e suspensões e sem ocorrência de evento especial','3'],
    ['4','Apuração com débitos e com ocorrência de eventos especiais','5'],
  ];
  for(const [numero,titulo,pagina] of exemplos)resultado.push({dados:mitReferencia.esquema.parse({tipo:'exemplo',titulo:`Ex. ${numero} - ${titulo}`,descricao:'',url_fonte:`${exemplosUrl}#page=${pagina}`,url_indice:exemplosUrl})});
  resultado.push({dados:mitReferencia.esquema.parse({tipo:'nome-arquivo',titulo:'Regra de formação do nome do arquivo JSON',
    descricao:'CNPJ raiz do contribuinte (8 dígitos) + "-MIT-" + período da Apuração (formato AAAAMM) + extensão .json',
    url_fonte:leiauteUrl+'#page=10',url_indice:leiauteUrl})});
  return resultado;
}

export const importadorMit:Importador={
  id:'dctfweb-mit',nome:'DCTFWeb/MIT — documentação de importação JSON',orgao:'Receita Federal / Serpro',
  url:indice,formato:'pdf/html',ondeRoda:'local',fixtureOpcional:true,
  tabelas:[mitDocumento,mitLeiaute,mitEsquemaCampo,mitDominio,mitReferencia],
  async baixar(ctx){
    const arquivos=[];
    for(const p of publicacoes){
      const b=await baixarUrl(ctx.fetch,p.url_fonte,{extensao:p.tipo});
      ctx.guardarBrutoAuxiliar?.('dctfweb-mit',sha256(b.bytes),b);
      arquivos.push({documento:p.documento,conteudo:Buffer.from(b.bytes).toString('base64')});
    }
    return {bytes:Buffer.from(JSON.stringify(arquivos)),url:indice,extensao:'json'};
  },
  async extrair(b){
    const arquivos=JSON.parse(Buffer.from(b.bytes).toString('utf8')) as {documento:string;conteudo:string}[];
    if(arquivos.length!==publicacoes.length)throw new Error('MIT: publicações incompletas');
    const documentos=[];
    const brutos=new Map<string,Buffer>();
    for(const p of publicacoes){
      const a=arquivos.find(a=>a.documento===p.documento);
      if(!a)throw new Error(`MIT: documento ausente ${p.documento}`);
      const bytes=Buffer.from(a.conteudo,'base64'),hash=sha256(bytes);
      if(p.hash&&p.hash!==hash)throw new Error(`MIT: ${p.documento} mudou; conferir transcrição e metadados`);
      brutos.set(p.documento,bytes);
      documentos.push({dados:mitDocumento.esquema.parse({...p,sha256:hash})});
    }
    const pdf=catalogarLeiaute(leiauteTranscrito,'rfb-2025-02-20',leiauteUrl);
    const html=catalogarLeiaute(extrairLeiauteSerpro(brutos.get('serpro')!.toString('utf8')),'serpro-html',serproUrl);
    return {tabelas:{mit_documento:documentos,mit_leiaute:[...pdf.itens,...html.itens],mit_dominio:[...pdf.dominios,...html.dominios],
      mit_esquema_campo:extrairCamposEsquemaMit(esquemaTranscrito),mit_referencia:referencias(brutos.get('indice')!.toString('utf8'))},rejeitados:[]};
  }
};
