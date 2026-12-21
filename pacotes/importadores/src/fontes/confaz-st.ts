import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { stSegmento, stMercadoria, stDispositivo, stFonteUf, stPublicacao, stAtoIndice, stAtoDocumento, ufsBrasil } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { limpar } from '../util.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import { importadorConfazCest, prefixos, URL_CEST } from './confaz-cest.ts';

const PNST = 'https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria';
const MVA = 'https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva';
const ATO = 'Convênio ICMS 142/2018';
const anexos = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII','XXIX'];
const meses = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const nomesUf = Object.fromEntries(ufsBrasil.map((uf,i)=>[[
  'Acre','Alagoas','Amazonas','Amapá','Bahia','Ceará','Distrito Federal','Espírito Santo','Goiás','Maranhão','Minas Gerais','Mato Grosso do Sul','Mato Grosso','Pará','Paraíba','Pernambuco','Piauí','Paraná','Rio de Janeiro','Rio Grande do Norte','Rondônia','Roraima','Rio Grande do Sul','Santa Catarina','Sergipe','São Paulo','Tocantins',
][i]!,uf]));

type LinhaSegmento = ReturnType<typeof stSegmento.esquema.parse>;
type LinhaMercadoria = ReturnType<typeof stMercadoria.esquema.parse>;
type LinhaDispositivo = ReturnType<typeof stDispositivo.esquema.parse>;
type LinhaFonteUf = ReturnType<typeof stFonteUf.esquema.parse>;
type LinhaPublicacao = ReturnType<typeof stPublicacao.esquema.parse>;
type LinhaIndice = ReturnType<typeof stAtoIndice.esquema.parse>;
type LinhaAto = ReturnType<typeof stAtoDocumento.esquema.parse>;
type TipoAto = 'protocolo'|'convenio';

const decode = (bytes: Uint8Array) => new TextDecoder('utf8',{fatal:true}).decode(bytes);
const hash = (v: unknown) => sha256(Buffer.from(JSON.stringify(v),'utf8')).slice(0,24);
function urlOficial(href:string, base:string): string {
  const u = new URL(href,base);
  if(u.protocol!=='https:' || u.hostname!=='www.confaz.fazenda.gov.br') throw new Error('Endereço CONFAZ inválido: '+u.href);
  return u.href;
}
function dataIso(ano:string,mes:string,dia:string): string {
  const iso = `${ano.length===2?(Number(ano)>=67?'19':'20')+ano:ano}-${mes.padStart(2,'0')}-${dia.padStart(2,'0')}`;
  const d = new Date(iso+'T00:00:00Z');
  return Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==iso?'':iso;
}
function datas(texto:string): string[] {
  const resultados: string[] = [];
  for(const m of texto.matchAll(/\b(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4}|\d{2})\b/g)) resultados.push(dataIso(m[3]!,m[2]!,m[1]!));
  for(const m of texto.matchAll(/\b(\d{1,2})[º°]?\s+de\s+([a-zç]+)\s+de\s+(\d{4})\b/gi)) {
    const mes=meses.indexOf(m[2]!.toLowerCase())+1;
    if(mes) resultados.push(dataIso(m[3]!,String(mes),m[1]!));
  }
  return [...new Set(resultados.filter(Boolean))];
}

export function extrairSegmentos(html:string): Coletado<LinhaSegmento>[] {
  const $=cheerio.load(html);
  const tabela=$('#content-core table').filter((_i,e)=>$(e).find('tr').first().children('td,th').map((_j,c)=>limpar($(c).text())).get().join('|')==='ITEM|NOME DO SEGMENTO|CÓDIGO DO SEGMENTO');
  if(tabela.length!==1) throw new Error('Anexo I dos segmentos ausente ou ambíguo');
  const linhas=tabela.find('tr').slice(1).toArray().map(e=>{
    const [item,descricao,codigo]= $(e).children('td').map((_i,c)=>limpar($(c).text())).get();
    const anexo=anexos[Number(item)]??'';
    return {dados:stSegmento.esquema.parse({codigo,item,descricao,anexo,url_fonte:URL_CEST}),ato:ATO};
  });
  if(new Set(linhas.map(l=>l.dados.codigo)).size!==linhas.length || linhas.length!==25) throw new Error('Anexo I incompleto ou duplicado');
  return linhas;
}

/** O consolidado é documental: conserva ordem, notas e redações, inclusive listas de escala. */
export async function extrairConvenioSt(html:string): Promise<ResultadoExtracao> {
  const $=cheerio.load(html);
  const segmentos=extrairSegmentos(html);
  const atual=await importadorConfazCest.extrair({bytes:Buffer.from(html,'utf8'),url:URL_CEST,extensao:'html'},{hoje:'2026-12-21',dadosDir:''});
  if(atual.rejeitados.length) throw new Error('CEST: '+atual.rejeitados[0]!.motivo);
  const principais=new Map(atual.tabelas.cest!.map(l=>[l.dados.codigo,l]));
  const ncmsPrincipais=new Map<string,Set<string>>();
  for(const l of atual.tabelas.cest_ncm!){
    const conjunto=ncmsPrincipais.get(l.dados.cest!)??new Set<string>();
    conjunto.add(l.dados.ncm_prefixo!);
    ncmsPrincipais.set(l.dados.cest!,conjunto);
  }
  const principaisConfirmados=new Set<string>();
  const mercadorias: Coletado<LinhaMercadoria>[]=[];
  const dispositivos: Coletado<LinhaDispositivo>[]=[];
  let anexo='',nota='',ordem=0,referencia='';
  const chaves = new Map<string,number>();
  const chave=(tipo:string,conteudo:unknown)=>{
    const base=tipo+'-'+hash(conteudo);
    const n=(chaves.get(base)??0)+1; chaves.set(base,n);
    return base+'-'+n;
  };
  for(const e of $('#content-core p.A6-1Subtitulo, #content-core tr, #content-core p.A5-1TextoAcordo, #content-core p.A5-2NovaRedacao, #content-core p.A8-1Remissao, #content-core p.A8-2RemissaoAnt, #content-core p.A8-3RedacaoAnt').toArray()){
    const el=$(e);
    if(el.parents('tr').length) continue;
    const texto=limpar(el.text());
    if(!texto) continue;
    const cab=/^ANEXO ([IVXL]+)$/.exec(texto);
    if(cab){anexo=cab[1]!;nota='';referencia='';ordem=0;continue;}
    if(e.tagName==='p' && el.hasClass('A6-1Subtitulo')) continue;
    ordem++;
    const cel=el.children('td').map((_i,c)=>limpar($(c).text())).get();
    const item=cel[0]??'',cest=cel[1]??'',ncm=cel[2]??'',descricao=cel[3]??'';
    const marcas=el.find('.A8-1Remissao,.A8-2RemissaoAnt,.A8-3RedacaoAnt').length||el.is('.A8-1Remissao,.A8-2RemissaoAnt,.A8-3RedacaoAnt');
    if(marcas&&cel.length<=2) nota=texto;
    if(anexo && anexos.indexOf(anexo)>=1 && anexos.indexOf(anexo)<=26 && /^\d{2}\.\d{3}\.\d{2}$/.test(cest)){
      const codigoCest=cest.replace(/\./g,'');
      const principal=principais.get(codigoCest);
      const ncms=new Set(prefixos(ncm)),ncmsAtuais=ncmsPrincipais.get(codigoCest)??new Set<string>();
      const corresponde=principal?.dados.descricao===descricao && principal.dados.anexo===anexo && principal.dados.item===item && ncms.size===ncmsAtuais.size && [...ncms].every(c=>ncmsAtuais.has(c));
      const antiga=el.find('[class*="verde"]').length>0;
      const notaAnterior=/^(?:x?Redação (?:original|anterior))/i.test(nota);
      const estado=/^revogad/i.test(descricao)?'revogado':antiga?'redacao-anterior':anexo==='XXVII'?(notaAnterior?'indeterminado':'lista-principal'):corresponde&&!principaisConfirmados.has(codigoCest)?'lista-principal':'indeterminado';
      if(anexo!=='XXVII'&&estado==='lista-principal')principaisConfirmados.add(codigoCest);
      const inicio=estado==='lista-principal'&&corresponde?principal?.vigencia_inicio??'':'';
      // As notas do consolidado podem abranger várias linhas; manter a data no contexto publicado.
      const fim='';
      const dados=stMercadoria.esquema.parse({codigo:chave('item',[anexo,cel,estado]),anexo,ordem:String(ordem),tipo_lista:anexo==='XXVII'?'escala':'segmento',
        item,cest:codigoCest,segmento:codigoCest.slice(0,2),ncm_fonte:ncm,descricao,estado_documental:estado,nota_precedente:nota,inicio,fim,colunas_fonte:JSON.stringify(cel),url_fonte:URL_CEST});
      mercadorias.push({dados,ato:estado==='lista-principal'&&corresponde?principal?.ato??ATO:ATO});
      continue;
    }
    if(!anexo){
      const m=/^Cláusula\s+([a-zç]+(?:\s+(?:primeira|segunda|terceira|quarta|quinta|sexta|sétima|oitava|nona))?)/i.exec(texto);
      if(m&&!marcas) referencia=m[0];
      if(!referencia) continue;
    }else if(anexo==='I' || (!marcas && anexos.indexOf(anexo)<=26)) continue;
    const tipo=marcas?'nota':anexo?'anexo-complementar':'clausula';
    dispositivos.push({dados:stDispositivo.esquema.parse({codigo:chave(tipo,[anexo,referencia,texto]),anexo,ordem:String(ordem),tipo,referencia,texto,url_fonte:URL_CEST}),ato:ATO});
  }
  const cobertos=new Set(mercadorias.filter(l=>l.dados.tipo_lista==='segmento'&&l.dados.estado_documental==='lista-principal').map(l=>l.dados.cest));
  if(principais.size!==cobertos.size||[...principais.keys()].some(k=>!cobertos.has(k))) throw new Error('Divergência com o catálogo CEST extraído do mesmo ato');
  return {tabelas:{st_segmento:segmentos,st_mercadoria:mercadorias,st_dispositivo:dispositivos},rejeitados:[]};
}

export const importadorConvenioSt:Importador={
  id:'confaz-st-convenio142',nome:'ICMS-ST — segmentos, mercadorias e dispositivos',orgao:'CONFAZ',url:URL_CEST,formato:'html',
  ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[stSegmento,stMercadoria,stDispositivo],
  baixar:ctx=>baixarUrl(ctx.fetch,URL_CEST,{extensao:'html'}),
  extrair:b=>extrairConvenioSt(decode(b.bytes)),
};

export function extrairQuadroUf(html:string,url=PNST): Map<string,string> {
  const $=cheerio.load(html);
  const quadro=new Map<string,string>();
  for(const td of $('#content-core table td').toArray()){
    const uf=limpar($(td).text());
    if(!(ufsBrasil as readonly string[]).includes(uf))continue;
    if(quadro.has(uf))throw new Error('UF repetida no quadro CONFAZ: '+uf);
    const link=$(td).find('a').filter((_i,e)=>limpar($(e).text())===uf).first().attr('href');
    quadro.set(uf,link?urlOficial(link,url):'');
  }
  if(quadro.size!==ufsBrasil.length)throw new Error('Quadro CONFAZ incompleto: '+quadro.size+' UFs');
  return quadro;
}

export function extrairPublicacoesUf(html:string,uf:string,url:string): Coletado<LinhaPublicacao>[] {
  const $=cheerio.load(html);
  if(!$('#content-core').length)throw new Error('Índice estadual ausente: '+uf);
  const linhas=new Map<string,Coletado<LinhaPublicacao>>();
  for(const a of $('#content-core a[href]').toArray()){
    const rotulo=limpar($(a).text()),href=$(a).attr('href')!;
    // Links vazios de layout e navegação não são publicações.
    if(!rotulo)continue;
    const urlDocumento=urlOficial(href,url);
    const bloco=$(a).closest('p,li,td');
    const linksVisiveis=bloco.find('a').filter((_i,e)=>Boolean(limpar($(e).text())));
    const contexto=limpar(bloco.length&&linksVisiveis.length===1?bloco.text():$(a).parent().text());
    const planilha=/\.(?:xlsx?|ods)(?:$|[/?#])/i.test(urlDocumento);
    const versao=/\bvers[ãa]o\s*(\d{4})\b/i.exec(rotulo)?.[1]??'';
    const inicio=/vigência a partir de/i.test(contexto)&&datas(contexto).length===1?datas(contexto)[0]!:'';
    const codigo=hash([rotulo,contexto,urlDocumento]);
    const dados=stPublicacao.esquema.parse({uf,codigo,tipo:planilha?'planilha':'referencia',rotulo,contexto,versao,inicio_fonte:inicio,url_documento:urlDocumento,url_fonte:url});
    linhas.set(codigo,{dados});
  }
  if(![...linhas.values()].some(l=>l.dados.tipo==='planilha'))throw new Error('Índice sem planilha identificável: '+uf);
  return [...linhas.values()];
}

type PacotePortal={pnst:string;mva:string;estados:Record<string,{url:string;html:string}>};
export function extrairPortalSt(p:PacotePortal): ResultadoExtracao {
  const pnst=extrairQuadroUf(p.pnst),mva=extrairQuadroUf(p.mva,MVA);
  const fontes:Coletado<LinhaFonteUf>[]=[];
  const publicacoes:Coletado<LinhaPublicacao>[]=[];
  for(const uf of ufsBrasil){
    const urlPnst=pnst.get(uf)!,urlMva=mva.get(uf)!;
    fontes.push({dados:stFonteUf.esquema.parse({uf,situacao_pnst:urlPnst?'link-publicado':'sem-envio',url_pnst:urlPnst,
      situacao_mva:urlMva?'link-publicado':'sem-envio',url_mva:urlMva,url_fonte:PNST})});
    if(!urlPnst)continue;
    const e=p.estados[uf];
    if(!e||e.url!==urlPnst)throw new Error('Índice estadual faltante: '+uf);
    publicacoes.push(...extrairPublicacoesUf(e.html,uf,e.url));
  }
  return {tabelas:{st_fonte_uf:fontes,st_publicacao:publicacoes},rejeitados:[]};
}

export const importadorPortalSt:Importador={
  id:'confaz-st-portal',nome:'Portal Nacional da ST — disponibilidade e publicações',orgao:'CONFAZ',url:PNST,formato:'json',
  ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[stFonteUf,stPublicacao],
  baixar:async ctx=>{
    const pnst=decode((await baixarUrl(ctx.fetch,PNST,{extensao:'html'})).bytes);
    const mva=decode((await baixarUrl(ctx.fetch,MVA,{extensao:'html'})).bytes);
    const estados:PacotePortal['estados']={};
    for(const [uf,url] of extrairQuadroUf(pnst)){
      if(!url)continue;
      const b=await baixarUrl(ctx.fetch,url,{extensao:'html'});
      ctx.guardarBrutoAuxiliar?.('confaz-st-portal-'+uf.toLowerCase(),sha256(b.bytes),b);
      estados[uf]={url,html:decode(b.bytes)};
    }
    return {bytes:Buffer.from(JSON.stringify({pnst,mva,estados}),'utf8'),url:PNST,extensao:'json'};
  },
  extrair:async b=>extrairPortalSt(JSON.parse(decode(b.bytes)) as PacotePortal),
};

const tiposAto={protocolo:'protocolos',convenio:'convenios'} as const;
const raizAto=(tipo:TipoAto)=>'https://www.confaz.fazenda.gov.br/legislacao/'+tiposAto[tipo];
const ementaSt=(s:string)=>/substitui[çc][ãa]o tribut[áa]ria|substitui[çc][ãa]os+(?:no|do)s+(?:ICM|ICMS)|antecipação[^.]{0,100}encerramento/i.test(s);
function acaoAto(ementa:string):string {
  if(/\brevoga\b/i.test(ementa))return 'revogacao';
  if(/\bexclu(?:i|são|sao)\b/i.test(ementa))return 'exclusao';
  if(/\badesão\b|\badere\b/i.test(ementa))return 'adesao';
  if(/\bprorroga\b/i.test(ementa))return 'prorrogacao';
  if(/^(?:Altera|Acrescenta|Dá nova redação)/i.test(ementa))return 'alteracao';
  if(/^(?:Institui|Dispõe sobre o regime)/i.test(ementa))return 'instituicao';
  return 'outro';
}
function referenciaAto(ementa:string):string {
  const m=/(Protocolo|Convênio)\s*(ICMS|ICM)\s*(?:n[º°o.]\s*)?(\d+)\s*(?:\/(\d{2,4})|,?\s*de\s*\d{1,2}(?:[º°])?\s+de\s+[a-zç]+\s+de\s+(\d{4}))/i.exec(ementa);
  if(!m)return '';
  const ano=m[4]??m[5]!;
  return `${m[1]!.toLowerCase()==='protocolo'?'Protocolo':'Convênio'} ${m[2]!.toUpperCase()} ${Number(m[3])}/${ano.length===2?(Number(ano)>=67?'19':'20')+ano:ano}`;
}
const nomesOrdenados=Object.keys(nomesUf).sort((a,b)=>b.length-a.length).join('|');
const codigoUf=(nome:string|undefined)=>Object.entries(nomesUf).find(([n])=>n.toLowerCase()===nome?.toLowerCase())?.[1]??'';
function direcao(texto:string):{origem:string;destino:string}{
  const m=new RegExp(`(?:do Estado d[aeo]|do|da)\\s+(${nomesOrdenados})\\s+(?:com destino (?:ao|a|à)|para (?:o|a|à))(?: Estado d[aeo])?\\s+(${nomesOrdenados})(?=[.,;]|$)`,'i').exec(texto);
  const d=new RegExp(`(?:operações(?: interestaduais)? destinadas (?:ao|a|à)|com destino (?:ao|a|à))(?: Estado d[aeo])?\\s+(${nomesOrdenados})(?=[.,;]|$)`,'i').exec(texto);
  return {origem:codigoUf(m?.[1]),destino:codigoUf(m?.[2]??d?.[1])};
}
function ufsCitadas(texto:string):string {
  const ocorrencias=[...texto.matchAll(new RegExp(`(?<![\\p{L}])(${nomesOrdenados})(?![\\p{L}])`,'giu'))];
  return JSON.stringify([...new Set(ocorrencias.map(m=>codigoUf(m[1])))].sort());
}

function camposAto(tipo:TipoAto,ano:string,numero:string,ementa:string,url:string){
  return {tipo,ano,numero,codigo:`${tipo}-${ano}-${numero}`,ementa,acao:acaoAto(ementa),ato_referenciado:referenciaAto(ementa),...direcao(ementa),url_fonte:url};
}

export function extrairIndiceAtos(html:string,tipo:TipoAto,ano:string,url:string):Coletado<LinhaIndice>[] {
  const $=cheerio.load(html);
  const linhas:Coletado<LinhaIndice>[]=[];
  const vistos=new Set<string>();
  let numerados=0;
  for(const tr of $('#content-core tr').toArray()){
    const cel=$(tr).children('td'),n=limpar(cel.eq(0).text()),ementa=limpar(cel.eq(1).text());
    if(!/^\d+$/.test(n)||!ementa)continue;
    numerados++;
    if(!ementaSt(ementa))continue;
    const href=cel.eq(0).find('a[href]').first().attr('href');
    if(!href)throw new Error(`Ato sem link: ${ano}/${n}`);
    const numero=String(Number(n)),link=urlOficial(href,url);
    const dados=stAtoIndice.esquema.parse({...camposAto(tipo,ano,numero,ementa,link),url_indice:url});
    if(vistos.has(dados.codigo))throw new Error('Ato repetido no índice: '+dados.codigo);
    vistos.add(dados.codigo);
    linhas.push({dados});
  }
  if(!numerados){
    const historicoNaoNumerado=tipo==='convenio' && Number(ano)<1970 && $('#content-core tr').length>1 && !ementaSt($('#content-core').text());
    if(!historicoNaoNumerado)throw new Error('Sem sumário numerado: '+url);
  }
  return linhas;
}

function extrairAnos(html:string,tipo:TipoAto):Map<string,string> {
  const $=cheerio.load(html),anos=new Map<string,string>();
  for(const a of $('#content-core a[href]').toArray()){
    const ano=limpar($(a).text());
    if(!/^(?:19|20)\d{2}$/.test(ano)||anos.has(ano))continue;
    anos.set(ano,urlOficial($(a).attr('href')!,raizAto(tipo)));
  }
  if(anos.size<40)throw new Error('Índice anual CONFAZ incompleto: '+tipo);
  return anos;
}
type PacoteIndice={raiz:string;anos:Record<string,{url:string;html:string}>};
function extrairPacoteIndice(p:PacoteIndice,tipo:TipoAto):Coletado<LinhaIndice>[] {
  const linhas:Coletado<LinhaIndice>[]=[];
  for(const [ano,url] of extrairAnos(p.raiz,tipo)){
    const d=p.anos[ano];
    if(!d||d.url!==url)throw new Error('Sumário anual ausente: '+ano);
    linhas.push(...extrairIndiceAtos(d.html,tipo,ano,url));
  }
  return linhas;
}

export const importadoresIndiceSt:Importador[]=(['protocolo','convenio'] as const).map(tipo=>({
  id:'confaz-st-indice-'+tipo,nome:'ICMS-ST — sumários de '+tiposAto[tipo],orgao:'CONFAZ',url:raizAto(tipo),formato:'json',
  ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[stAtoIndice],atualizacaoSeparada:'confaz-st-indice-'+tipo,
  baixar:async ctx=>{
    const raiz=decode((await baixarUrl(ctx.fetch,raizAto(tipo),{extensao:'html'})).bytes);
    const anos:PacoteIndice['anos']={};
    for(const [ano,url] of extrairAnos(raiz,tipo)){
      const b=await baixarUrl(ctx.fetch,url,{extensao:'html'});
      ctx.guardarBrutoAuxiliar?.('confaz-st-'+tipo+'-indice-'+ano,sha256(b.bytes),b);
      anos[ano]={url,html:decode(b.bytes)};
    }
    return {bytes:Buffer.from(JSON.stringify({raiz,anos}),'utf8'),url:raizAto(tipo),extensao:'json'};
  },
  extrair:async b=>({tabelas:{st_ato_indice:extrairPacoteIndice(JSON.parse(decode(b.bytes)),tipo)},rejeitados:[]}),
}));

type IdentidadeAto={tipo:TipoAto;ano:string;numero:string;url_fonte:string};
export function extrairAtoSt(html:string,id:IdentidadeAto):Coletado<LinhaAto>{
  const $=cheerio.load(html),core=$('#content-core');
  const ps=core.find('p').toArray().map(e=>limpar($(e).text())).filter(Boolean);
  const titulos=core.find('.A1-1TituloAcordo,.TituloAcordo').map((_i,e)=>limpar($(e).text())).get().filter(Boolean);
  const titulo=titulos.join(' ')||ps[0]||'';
  const n=new RegExp(`^(?:REVOGADO\\s+)?(?:PROTOCOLO|CONV[ÊE]NIO)\\s+ICMS\\s+(?:N[º°O.]\\s*)?0*${id.numero}\\b`,'i');
  if(!n.test(titulo)||!titulo.includes(id.ano))throw new Error('Identidade de ato divergente: '+id.url_fonte);
  const ementa=limpar(core.find('.A3Ementa,.Ementa').first().text())||ps.find((t,i)=>i>0&&ementaSt(t))||'';
  if(!ementa)throw new Error('Ementa não localizada: '+id.url_fonte);
  const pub=ps.find(t=>/^(?:Publicad[oa]|Publicação)\b.*\bDOU\b/i.test(t))??'';
  const publicacao=datas(pub)[0]??'';
  const primeiro=ps.findIndex(t=>/^Cláusula\s/i.test(t));
  if(primeiro<0)throw new Error('Cláusulas ausentes: '+id.url_fonte);
  const indiceEfeito=ps.findLastIndex(t=>/^Cláusula\s/i.test(t)&&/entra em vigor|produz(?:indo)? efeitos/i.test(t));
  const fim=indiceEfeito>=primeiro?indiceEfeito+1:ps.length;
  const dispositivos=ps.slice(primeiro,fim).join('\n');
  const efeitosFonte=indiceEfeito>=primeiro?ps[indiceEfeito]!:'';
  const inicioExpresso=/(?:efeitos a partir de|entra em vigor (?:em|a partir de|no dia))\s+(.+)/i.exec(efeitosFonte)?.[1]??'';
  const declaradas=datas(inicioExpresso);
  const efeitosInicio=declaradas.length===1?declaradas[0]!:
    !inicioExpresso&&/entra em vigor na data da (?:sua )?publicação/i.test(efeitosFonte)&&!/produz(?:indo)? efeitos|exceto|ressalv/i.test(efeitosFonte)?publicacao:'';
  const preambulo=ps.slice(0,primeiro).filter(t=>t!==titulo&&t!==pub&&t!==ementa&&!/^[P R O T C L E N V Ê I]+$/i.test(t)).join('\n');
  const tabelas=core.find('table').toArray().map(t=>$(t).find('tr').toArray().map(tr=>$(tr).children('td,th').map((_i,c)=>limpar($(c).text())).get()));
  const dados=stAtoDocumento.esquema.parse({...camposAto(id.tipo,id.ano,id.numero,ementa,id.url_fonte),titulo,publicacao,
    efeitos_inicio:efeitosInicio,efeitos_fonte:efeitosFonte,preambulo,ufs_citadas:ufsCitadas([ementa,preambulo,dispositivos].join(' ')),dispositivos:dispositivos+(tabelas.length?'\n'+JSON.stringify(tabelas):''),
    cest_citados:JSON.stringify([...new Set((dispositivos.match(/\b\d{2}\.\d{3}\.\d{2}\b/g)??[]))]),situacao_documental:!ementaSt(ementa)?'divergencia-ementa':/^REVOGADO/i.test(titulo)?'revogado':'texto-localizado',
    revogacao_fonte:ps.filter(t=>/^Revogad[oa] pelo/i.test(t)).join('\n'),observacao_indice:''});
  return {dados,ato:`${id.tipo==='protocolo'?'Protocolo':'Convênio'} ICMS ${id.numero}/${id.ano}`};
}

/** Texto de cada ato ST do ano de abertura do Plano 5. Os sumários históricos são independentes. */
type PacoteAtos={raiz:string;urlIndice:string;indice:string;documentos:Record<string,{url:string;html:string}>};
const ANO_ATOS='2026';

/** O sumário de 2026 contém quatro links para atos de outro número ou ano. */
const correcoesLink:Record<string,{original:string;corrigido:string}>={
  'protocolo-2026-24':{original:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2025/pt024_25',corrigido:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt024_26'},
  'protocolo-2026-22':{original:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2025/pt022_25',corrigido:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt022_26'},
  'protocolo-2026-16':{original:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2025/pt016_25',corrigido:'https://www.confaz.fazenda.gov.br/legislacao/protocolos/2026/pt016_26'},
  'convenio-2026-45':{original:'https://www.confaz.fazenda.gov.br/legislacao/convenios/2026/CV037_26',corrigido:'https://www.confaz.fazenda.gov.br/legislacao/convenios/2026/CV045_26'},
};
function urlTexto(l:LinhaIndice):string {
  const c=correcoesLink[l.codigo];
  return c?.original===l.url_fonte?c.corrigido:l.url_fonte;
}

function atosForaSumario(raiz:string,indice:string,tipo:TipoAto):IdentidadeAto[]{
  const $=cheerio.load(indice);
  const numeros=new Set($('#content-core tr').toArray().map(tr=>limpar($(tr).children('td').first().text())).filter(s=>/^\d+$/.test(s)).map(n=>String(Number(n))));
  const r=cheerio.load(raiz);
  const atos=new Map<string,IdentidadeAto>();
  for(const a of r('#content-core a[href]').toArray()){
    const rotulo=limpar(r(a).text());
    const m=/^(\d{1,4})(?:\/\d{2})?$/.exec(rotulo);
    if(!m||rotulo===ANO_ATOS)continue;
    const url=urlOficial(r(a).attr('href')!,raizAto(tipo));
    if(!url.includes('/'+ANO_ATOS+'/'))continue;
    const numero=String(Number(m[1]));
    if(numeros.has(numero))continue;
    atos.set(numero,{tipo,ano:ANO_ATOS,numero,url_fonte:url});
  }
  return [...atos.values()];
}

export const importadoresAtosSt:Importador[]=(['protocolo','convenio'] as const).map(tipo=>({
  id:'confaz-st-atos-'+tipo+'-'+ANO_ATOS,nome:'ICMS-ST — texto de '+tiposAto[tipo]+' '+ANO_ATOS,orgao:'CONFAZ',
  url:raizAto(tipo)+'/'+ANO_ATOS,formato:'json',ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[stAtoDocumento],
  atualizacaoSeparada:'confaz-st-atos-'+tipo+'-'+ANO_ATOS,
  baixar:async ctx=>{
    const raiz=decode((await baixarUrl(ctx.fetch,raizAto(tipo),{extensao:'html'})).bytes);
    const urlIndice=extrairAnos(raiz,tipo).get(ANO_ATOS);
    if(!urlIndice)throw new Error('Sumário de '+ANO_ATOS+' ausente');
    const indice=decode((await baixarUrl(ctx.fetch,urlIndice,{extensao:'html'})).bytes);
    const documentos:PacoteAtos['documentos']={};
    for(const l of extrairIndiceAtos(indice,tipo,ANO_ATOS,urlIndice)){
      const url=urlTexto(l.dados),b=await baixarUrl(ctx.fetch,url,{extensao:'html'});
      ctx.guardarBrutoAuxiliar?.('confaz-st-'+tipo+'-'+ANO_ATOS+'-'+l.dados.numero,sha256(b.bytes),b);
      documentos[l.dados.codigo]={url,html:decode(b.bytes)};
    }
    for(const id of atosForaSumario(raiz,indice,tipo)){
      const b=await baixarUrl(ctx.fetch,id.url_fonte,{extensao:'html'});
      ctx.guardarBrutoAuxiliar?.('confaz-st-'+tipo+'-'+ANO_ATOS+'-'+id.numero,sha256(b.bytes),b);
      documentos[`${tipo}-${ANO_ATOS}-${id.numero}`]={url:id.url_fonte,html:decode(b.bytes)};
    }
    return {bytes:Buffer.from(JSON.stringify({raiz,urlIndice,indice,documentos}),'utf8'),url:urlIndice,extensao:'json'};
  },
  extrair:async b=>{
    const p=JSON.parse(decode(b.bytes)) as PacoteAtos;
    const linhas=extrairIndiceAtos(p.indice,tipo,ANO_ATOS,p.urlIndice).map(l=>{
      const d=p.documentos[l.dados.codigo];
      if(!d||d.url!==urlTexto(l.dados))throw new Error('Documento de ato ausente: '+l.dados.codigo);
      const r=extrairAtoSt(d.html,{tipo,ano:ANO_ATOS,numero:l.dados.numero,url_fonte:d.url});
      if(d.url!==l.dados.url_fonte || r.dados.ementa!==l.dados.ementa)
        r.dados.observacao_indice=JSON.stringify({url:l.dados.url_fonte,ementa:l.dados.ementa});
      return r;
    });
    for(const id of atosForaSumario(p.raiz,p.indice,tipo)){
      const d=p.documentos[`${tipo}-${ANO_ATOS}-${id.numero}`];
      if(!d||d.url!==id.url_fonte)throw new Error('Documento em sistematização ausente: '+id.numero);
      const r=extrairAtoSt(d.html,id);
      if(r.dados.situacao_documental==='divergencia-ementa')continue;
      r.dados.observacao_indice='Publicado no índice geral, ainda sem sumário anual.';
      linhas.push(r);
    }
    return {tabelas:{st_ato_documento:linhas},rejeitados:[]};
  },
}));
