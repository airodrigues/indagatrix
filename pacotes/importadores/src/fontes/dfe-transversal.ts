import * as cheerio from 'cheerio';
import { dfeAto, rtcErro } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { ContextoBaixar, Importador } from '../tipos.ts';
import { dataIso, limpar } from '../util.ts';

const URL_SINIEF='https://www.confaz.fazenda.gov.br/legislacao/ajustes/2026/2026';
const URL_NFSE='https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc';
const URL_SVRS='https://dfe-portal.svrs.rs.gov.br';
const URL_API='https://consumo.tributos.gov.br/servico/calcular-tributos-consumo/api';
const URL_ERROS=URL_API+'/calculadora/observabilidade/erros';
const portais=['NFe','NFCE','CTe','MDFe','BPe','NF3e','NFCom','NFGas','NFAg','DCe','NFABI'] as const;
type Portal=typeof portais[number];
type Ato=ReturnType<typeof dfeAto.esquema.parse>;
type LinkAjuste={identificacao:string;assunto:string;url:string;urlIndice?:string;documentoIndice?:string};
const meses=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const textoBruto=(bytes:Uint8Array)=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
async function html(ctx:ContextoBaixar,url:string):Promise<string> {
  return textoBruto((await baixarUrl(ctx.fetch,url,{extensao:'html'})).bytes);
}
const comoBruto=(obj:unknown,url:string)=>({bytes:Buffer.from(JSON.stringify(obj),'utf8'),url,extensao:'json'});

/** Relações de assunto somente quando há menção explícita na ementa. */
function documentos(assunto:string):string[] {
  const nomes:Record<string,RegExp>={
    nfe:/\bNF-e\b(?! ABI)|Nota Fiscal Eletrônica\b(?! de Alienação| do Gás| de Água| de Saneamento)/i,
    nfce:/\bNFC-e\b|Nota Fiscal de Consumidor Eletrônica/i,
    cte:/\bCT-e\b(?! OS)|Conhecimento de Transporte Eletrônico(?! para Outros Serviços)/i,
    'cte-os':/\bCT-e OS\b|Conhecimento de Transporte Eletrônico para Outros Serviços/i,
    gtve:/\bGTV-e\b|Guia de Transporte de Valores Eletrônica/i,
    mdfe:/\bMDF-e\b|Manifesto Eletrônico de Documentos Fiscais/i,
    bpe:/\bBP-e\b|Bilhete de Passagem Eletrônico/i,
    nf3e:/\bNF3e\b|Nota Fiscal de Energia Elétrica Eletrônica/i,
    nfcom:/\bNFCom\b|Nota Fiscal Fatura de Serviços de Comunicação Eletrônica/i,
    nfgas:/\bNFGas\b|Nota Fiscal(?: Fatura)? de Gás Eletrônica|Nota Fiscal Eletrônica do Gás/i,
    nfag:/\bNFAg\b|Nota Fiscal(?: Fatura)? de Água(?: e Saneamento)? Eletrônica|Nota Fiscal Eletrônica de Água/i,
    dce:/\bDC-e\b|Declaração de Conteúdo Eletrônica/i,
    nfabi:/\bNF-e ABI\b|Nota Fiscal Eletrônica de Alienação de Bens Imóveis/i,
    nfse:/\bNFS-e\b|Nota Fiscal de Serviç(?:o|os) Eletrônica/i,
  };
  const encontrados=Object.keys(nomes).filter(d=>nomes[d]!.test(assunto));
  return encontrados.length?encontrados:[''];
}

export function extrairIndiceSinief(conteudo:string):LinkAjuste[] {
  const $=cheerio.load(conteudo);
  const linhas=$('#content-core tr').toArray().flatMap(e=>{
    const a=$(e).find('td').first().find('a[href]').first();
    const codigo=limpar(a.text());
    if(!/^\d{1,3}$/.test(codigo))return [];
    const url=a.attr('href')!;
    if(!url.startsWith('https://www.confaz.fazenda.gov.br/legislacao/ajustes/2026/'))throw new Error('URL de ajuste inesperada');
    return [{identificacao:`${Number(codigo)}/26`,assunto:limpar($(e).find('td').eq(1).text()),url}];
  });
  if(!linhas.length||new Set(linhas.map(r=>r.identificacao)).size!==linhas.length)throw new Error('índice SINIEF vazio ou duplicado');
  return linhas;
}

export function extrairIndiceHistorico(conteudo:string,portal:Portal):LinkAjuste[] {
  const $=cheerio.load(conteudo);
  const urlIndice=`${URL_SVRS}/${portal}/Legislacao`;
  if(!$('article header h2 a').length)throw new Error(`índice de legislação não reconhecido: ${portal}`);
  return $('article header h2 a').toArray().flatMap(e=>{
    const titulo=limpar($(e).text());
    const m=titulo.match(/^Ajuste SINIEF\s+(\d+)(?:\/|\s+de\s+)(\d{4}|\d{2})$/i);
    if(!m)return [];
    const ano=m[2]!.slice(-2);
    if(ano==='26')return []; // o índice anual já contém o ato
    const url=$(e).attr('href')??'';
    if(!url.startsWith('https://www.confaz.fazenda.gov.br/legislacao/ajustes/'))throw new Error(`URL de ajuste inesperada: ${titulo}`);
    const assunto=limpar($(e).closest('article').find('p').map((_,p)=>$(p).text()).get().join(' '));
    return [{identificacao:`${Number(m[1])}/${ano}`,assunto,url,urlIndice,documentoIndice:portal.toLowerCase()}];
  });
}

export function extrairAjuste(conteudo:string,link:LinkAjuste):Ato[] {
  const $=cheerio.load(conteudo);
  const paragrafos=$('#content-core p').map((_,e)=>limpar($(e).text())).get();
  const titulo=paragrafos.find(p=>/^AJUSTE SINIEF\s/i.test(p));
  const data=titulo?.match(/^AJUSTE SINIEF\s+(?:N[º°O.]\s*)?(\d+)(?:\/\d{2,4})?,?\s+(?:DE\s+)?(\d{1,2})\s+DE\s+(\p{L}+)\s+DE\s+(\d{4})/iu);
  const pub=paragrafos.find(p=>/^Public(?:ad[oa]|ação) no DOU/i.test(p));
  const dia=pub?.match(/\b(\d{2})[./](\d{2})[./](\d{2,4})\b/);
  if(!data||!dia||!pub||`${Number(data[1])}/${data[4]!.slice(-2)}`!==link.identificacao)throw new Error(`ato ou publicação não reconhecidos: ${link.identificacao}`);
  const mes=meses.indexOf(data[3]!.toLowerCase())+1;
  if(!mes)throw new Error('mês do ajuste desconhecido');
  const data_ato=`${data[4]}-${String(mes).padStart(2,'0')}-${data[2]!.padStart(2,'0')}`;
  const publicacao=`${dia[3]!.length===2?'20'+dia[3]:dia[3]}-${dia[2]}-${dia[1]}`;
  const relacoes=documentos(link.assunto);
  if(relacoes[0]===''&&link.documentoIndice)relacoes[0]=link.documentoIndice;
  return relacoes.map(documento=>dfeAto.esquema.parse({tipo:'sinief',documento,
    identificacao:link.identificacao,data_ato,publicacao,publicacao_fonte:pub,assunto:link.assunto,url_fonte:link.url,url_indice:link.urlIndice??URL_SINIEF}));
}

export function extrairNtsSvrs(conteudo:string,portal:Portal):Ato[] {
  const $=cheerio.load(conteudo);
  const indice=`${URL_SVRS}/${portal}/Documentos`;
  const linhas=$('article header h2 a').toArray().flatMap(e=>{
    const m=$(e).attr('onclick')?.match(/download_arquivo_estatico\('([^']+)',\s*3,\s*'([^']+)'\)/);
    if(!m)return [];
    const artigo=$(e).closest('article');
    const identificacao=limpar($(e).text());
    const publicacao=dataIso(limpar(artigo.find('time').attr('datetime')??artigo.find('time').text()));
    const assunto=limpar(artigo.find('p, li').map((_,p)=>$(p).text()).get().join(' '))||identificacao;
    const url=new URL(`${URL_SVRS}/${portal}/DownloadArquivoEstatico/`);
    url.search=new URLSearchParams({sistema:m[1]!,tipoArquivo:'3',nomeArquivo:m[2]!}).toString();
    return [dfeAto.esquema.parse({tipo:'nt',documento:portal.toLowerCase(),identificacao,data_ato:'',
      publicacao,publicacao_fonte:limpar(artigo.find('time').text()),assunto,url_fonte:url.href,url_indice:indice})];
  });
  if(!linhas.length)throw new Error(`sem NTs reconhecidas: ${portal}`);
  return linhas;
}

export function extrairNtsNfse(conteudo:string):Ato[] {
  const $=cheerio.load(conteudo);
  const fragmentos=[conteudo];
  for(const e of $('script').toArray()) {
    const script=$(e).html()??'';
    if(!/^\s*window\.__data\s*=/.test(script))continue;
    for(const m of script.matchAll(/"html"\s*:\s*("(?:[^"\\]|\\[\s\S])*")/g))fragmentos.push(JSON.parse(m[1]!));
  }
  const registros=new Map<string,Ato>();
  for(const fragmento of fragmentos) {
    const h=cheerio.load(fragmento);
    for(const e of h('tr').toArray()) {
      const cabecalho=h(e).find('th').first();
      const identificacao=limpar(cabecalho.text()).match(/Nota Técnica\s+\d+(?:\s+v[\d.]+)?/i)?.[0];
      if(!identificacao)continue;
      const celula=h(e).find('td').first();
      const link=celula.find('a[href]').filter((_,a)=>/Nota Técnica/i.test(h(a).text())).first();
      const url=link.attr('href');
      if(!url)throw new Error(`NT NFS-e sem documento: ${identificacao}`);
      const assunto=limpar(celula.find('p').filter((_,p)=>!h(p).find('a').length).map((_,p)=>h(p).text()).get().join(' '))||identificacao;
      const data=limpar(cabecalho.text()).match(/\d{2}\/\d{2}\/\d{4}/)?.[0]??'';
      const documento=/NFS-e Via/i.test(assunto)?'nfsvia':'nfse';
      const r=dfeAto.esquema.parse({tipo:'nt',documento,identificacao,data_ato:'',publicacao:dataIso(data),
        publicacao_fonte:data,assunto,url_fonte:new URL(url,URL_NFSE).href,url_indice:URL_NFSE});
      registros.set(dfeAto.chave(r),r);
    }
  }
  if(!registros.size)throw new Error('sem NTs reconhecidas da NFS-e');
  return [...registros.values()];
}

/** A página do arquivo distingue a data do documento, publicação e criação do cadastro. */
export function preencherDatasNfse(ato:Ato,detalhe:string):Ato {
  const $=cheerio.load(detalhe);
  const titulo=limpar($('main h1').first().text());
  const conteudo=limpar($('main').text());
  const extenso=titulo.match(/, de (\d{1,2}) de (\p{L}+) de (\d{4})/iu);
  const mes=extenso?meses.indexOf(extenso[2]!.toLowerCase())+1:0;
  const data_ato=extenso&&mes?`${extenso[3]}-${String(mes).padStart(2,'0')}-${extenso[1]!.padStart(2,'0')}`:ato.data_ato;
  const registro=conteudo.match(/(Publicado|Criado) em\s*(\d{2}\/\d{2}\/\d{4})/);
  if(!data_ato&&!registro)throw new Error(`datas da NT não reconhecidas: ${ato.identificacao}`);
  return dfeAto.esquema.parse({...ato,data_ato,
    publicacao:registro?.[1]==='Publicado'?dataIso(registro[2]!):ato.publicacao,
    publicacao_fonte:registro?.[0]??ato.publicacao_fonte});
}

export const importadorAjustesSinief:Importador={
  id:'confaz-sinief-dfe',nome:'Ajustes SINIEF 2026 e legislação dos portais DF-e',orgao:'CONFAZ / SVRS',url:URL_SINIEF,formato:'html',ondeRoda:'local',tabelas:[dfeAto],fixtureOpcional:true,
  async baixar(ctx){
    const indice=await html(ctx,URL_SINIEF);
    const historicos:Record<string,string>={};
    for(const portal of portais)historicos[portal]=await html(ctx,`${URL_SVRS}/${portal}/Legislacao`);
    const links=[...extrairIndiceSinief(indice),...portais.flatMap(p=>extrairIndiceHistorico(historicos[p]!,p))];
    const atos=[];
    for(const url of new Set(links.map(link=>link.url)))atos.push({url,html:await html(ctx,url)});
    return comoBruto({indice,historicos,atos},URL_SINIEF);
  },
  async extrair(b){
    const pacote=JSON.parse(textoBruto(b.bytes)) as {indice:string;historicos:Record<Portal,string>;atos:{url:string;html:string}[]};
    const links=[...extrairIndiceSinief(pacote.indice),...portais.flatMap(p=>extrairIndiceHistorico(pacote.historicos[p],p))];
    if(new Set(links.map(link=>link.url)).size!==pacote.atos.length)throw new Error('coleta SINIEF incompleta');
    const linhas=links.flatMap(link=>{
      const ato=pacote.atos.find(a=>a.url===link.url);
      if(!ato)throw new Error(`ato ausente: ${link.identificacao}`);
      return extrairAjuste(ato.html,link);
    });
    const unicas=new Map(linhas.map(r=>[dfeAto.chave(r),r]));
    return {tabelas:{dfe_ato:[...unicas.values()].map(dados=>({dados}))},rejeitados:[]};
  },
};

export const importadorNtsDfe:Importador={
  id:'dfe-indices-nts',nome:'Índices oficiais de Notas Técnicas dos DF-e',orgao:'SVRS / SE-CGNFS-e',url:URL_SVRS,formato:'html',ondeRoda:'local',tabelas:[dfeAto],fixtureOpcional:true,
  async baixar(ctx){
    const indices:Record<string,string>={};
    for(const portal of portais)indices[portal]=await html(ctx,`${URL_SVRS}/${portal}/Documentos`);
    const nfse=await html(ctx,URL_NFSE);
    const detalhes:Record<string,string>={};
    for(const ato of extrairNtsNfse(nfse).filter(a=>!a.publicacao))detalhes[ato.url_fonte]=await html(ctx,ato.url_fonte+'/view');
    return comoBruto({indices,nfse,detalhes},URL_SVRS);
  },
  async extrair(b){
    const pacote=JSON.parse(textoBruto(b.bytes)) as {indices:Record<Portal,string>;nfse:string;detalhes:Record<string,string>};
    const nfse=extrairNtsNfse(pacote.nfse).map(ato=>ato.publicacao?ato:preencherDatasNfse(ato,pacote.detalhes[ato.url_fonte]!));
    const linhas=[...portais.flatMap(p=>extrairNtsSvrs(pacote.indices[p],p)),...nfse];
    const unicas=new Map(linhas.map(r=>[dfeAto.chave(r),r]));
    return {tabelas:{dfe_ato:[...unicas.values()].map(dados=>({dados}))},rejeitados:[]};
  },
};

// Códigos confirmados por consulta ao endpoint oficial, de 20/12/2026.
const codigosRtc=[
  'CAL-001','CAL-002','CAL-003','CAL-004','CAL-005','CAL-006','CAL-007','CAL-008','CAL-009','CAL-010','CAL-011','CAL-012','CAL-999',
  'REG-001','REG-002','REG-003','REG-004','REG-005','REG-006','REG-007','REG-008','REG-009','REG-010','REG-011','REG-012',
  'REG-013','REG-014','REG-015','REG-016','REG-018','REG-019','REG-020','REG-021','REG-022','REG-023','REG-024','REG-025',
  'REG-026','REG-027','REG-028','REG-029','REG-030','REG-031','REG-032','REG-033','REG-034','REG-035','REG-036','REG-037','REG-038','VAL-001',
];
const urlErro=(codigo:string)=>`${URL_ERROS}?codigo=${encodeURIComponent(codigo)}`;

export function extrairErroRtc(codigo:string, resposta:unknown) {
  const r=rtcErro.esquema.parse({...resposta as object,url_fonte:urlErro(codigo)});
  if(r.codigo!==codigo)throw new Error(`resposta de código divergente: ${codigo}`);
  return r;
}

export const importadorErrosRtc:Importador={
  id:'rfb-erros-rtc',nome:'Descrições de erros da Calculadora RTC (observabilidade)',orgao:'Receita Federal',url:URL_ERROS,
  formato:'json',ondeRoda:'local',tabelas:[rtcErro],fixtureOpcional:true,
  async baixar(ctx){
    const respostas:Record<string,unknown>={};
    for(const codigo of codigosRtc){
      const b=await baixarUrl(ctx.fetch,urlErro(codigo),{extensao:'json'});
      respostas[codigo]=JSON.parse(textoBruto(b.bytes));
    }
    return comoBruto(respostas,URL_ERROS);
  },
  async extrair(b){
    const respostas=JSON.parse(textoBruto(b.bytes)) as Record<string,unknown>;
    return {tabelas:{rtc_erro:codigosRtc.map(codigo=>({dados:extrairErroRtc(codigo,respostas[codigo])}))},rejeitados:[]};
  },
};
