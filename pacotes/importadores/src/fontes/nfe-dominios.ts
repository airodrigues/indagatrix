import * as cheerio from 'cheerio';
import type ExcelJS from 'exceljs';
import type { Coletado } from '@indagatrix/nucleo';
import { nfeDominio } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { dataIso, lerXlsx, limpar, linhas } from '../util.ts';
import { cookieDeSessao, PAGINA_UTRIB } from './nfe-utrib.ts';
import { texto } from './nfe-moc.ts';
import unidades from './nfe-unidades.json' with { type:'json' };

const URL_VISAO = 'https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/VisaoGeral.html';
type Dados = ReturnType<typeof nfeDominio.esquema.parse>;
type Arquivo = {id:string;titulo:string;url:string;base64:string};
const FONTES = [
  ['tpag-nacional',/^Tabela de Meios de pagamento - Publicada em/i], ['cmun',/^Tabela de Municípios - Publicada em/i],
  ['anp',/^Tabela de Código de Produtos da ANP - Vigente a partir de/i], ['combustivel-mono',/^Tabela de códigos de combustíveis sujeitos à tributação monofásica de ICMS - Publicada em/i],
  ['biocombustivel',/^Tabela de Código de Índice de Biocombustível do IBS e CBS - Publicada em/i],
  ['tband',/^Tabela de bandeiras de Cartões de Crédito\/Débito/i], ['gs1',/^Tabela Prefixo GS1$/i], ['veiculos',/^Tabela de Tipo e Espécie de Veículo$/i],
  ['regimes',/^Tabela de Padrões de Regimes Especiais$/i], ['unidades',/^Tabela Unidades de Medida Comercial/i],
] as const;

type Linha = {codigo:string;subcodigo?:string;descricao?:string;grupo?:string;inicio?:string;fim?:string};
type Planilha = { aba:string; cab:string[]; tabela:Dados['tabela']; campo:string; ler:(v:string[],wb:ExcelJS.Workbook)=>Linha };
function codigo(v: string | undefined, padrao: RegExp): string {
  if (!v || !padrao.test(v)) throw new Error(`código de domínio inválido: ${v}`);
  return v;
}
function data(v: string | undefined, wb?: ExcelJS.Workbook): string {
  if (!v) return '';
  let d = dataIso(v);
  // As datas da aba de histórico dos combustíveis são números seriais, embora o cabeçalho seja de vigência.
  if (!d && wb && /^\d{5}$/.test(v)) d = new Date(Date.UTC(wb.properties.date1904?1904:1899,wb.properties.date1904?0:11,wb.properties.date1904?1:30)+Number(v)*86400000).toISOString().slice(0,10);
  if (!d) throw new Error(`data de domínio inválida: ${v}`);
  return d;
}
function intervalo(v: string[], i: number, wb?: ExcelJS.Workbook) { return { inicio:data(v[i],wb),fim:data(v[i+1],wb) }; }
const ANP = /^\d{9}$/;
const BIO_CAB = ['cProdANP','Descrição','pBio (% Anidro Obrigatorio)','Início de vigência','Fim de vigência'];
const MAPA: Record<string,Planilha[]> = {
  'tpag-nacional':[{aba:'Plan1',cab:['tPag','Descrição','dIniVig','dFimVig','Observações'],tabela:'tpag',campo:'tPag',ler:v=>({codigo:codigo(v[0],/^\d{2}$/),descricao:v[1],...intervalo(v,2)})}],
  tband:[{aba:'Plan1',cab:['tBand','Operadora','dIniVig','dFimVig'],tabela:'tband',campo:'tBand',ler:v=>({codigo:codigo(v[0],/^\d{2}$/),descricao:v[1],...intervalo(v,2)})}],
  cmun:[{aba:'Mun',cab:['UF','Nome_UF','cMun','Nome_Município'],tabela:'cmun',campo:'cMun/cMunFG/cMunFGIBS',ler:v=>({codigo:codigo(v[2],/^\d{7}$/),descricao:v[3],grupo:codigo(v[0],/^\d{2}$/)})}],
  anp:[{aba:'cProdANP',cab:['cProdANP'],tabela:'anp',campo:'cProdANP',ler:v=>({codigo:codigo(v[0],ANP)})}],
  'combustivel-mono':[
    {aba:'Dados atuais',cab:['cProdANP','Descrição','pBio','origComb','uTrib','adRemICMS'],tabela:'combustivel-mono-atual',campo:'cProdANP/pBio/origComb/uTrib/adRemICMS',ler:v=>({codigo:codigo(v[0],ANP),descricao:v[1]})},
    {aba:'Dados históricos',cab:['cProdANP','Descrição','adRemICMS','Início da vigência','Fim da vigência'],tabela:'combustivel-mono-historico',campo:'cProdANP/adRemICMS',ler:(v,wb)=>({codigo:codigo(v[0],ANP),descricao:v[1],...intervalo(v,3,wb)})},
  ],
  biocombustivel:['pBioObrigatorio','pBioObrigatorio_Historico'].map(aba=>({aba,cab:BIO_CAB,tabela:'biocombustivel',campo:'cProdANP/pBio',ler:(v:string[])=>({codigo:codigo(v[0],ANP),descricao:v[1],...intervalo(v,3)})})),
  gs1:[{aba:'Prefixo GS1',cab:['fxPrefixIni','fxPrefixFim','indEsp','fxPais_Nome'],tabela:'gs1',campo:'cEAN/cEANTrib',ler:v=>{
    const a=Number(codigo(v[0],/^\d{1,3}$/)),b=Number(codigo(v[1],/^\d{1,3}$/));
    if (a>b) throw new Error(`intervalo GS1 invertido: ${a}-${b}`);
    return {codigo:String(a).padStart(3,'0'),subcodigo:String(b).padStart(3,'0'),descricao:v[3],grupo:codigo(v[2],/^[01]$/)};
  }}],
  veiculos:[{aba:'Tipo',cab:['tpVeic','EspVeic','Descrição tpVeic; EspVeic','dIniVig','dFimVig'],tabela:'veiculos',campo:'tpVeic/espVeic',ler:v=>({codigo:codigo(v[0],/^\d{1,2}$/),subcodigo:codigo(v[1],/^\d$/),descricao:v[2],...intervalo(v,3)})}],
  regimes:[{aba:'Plan1',cab:['UF','Padrão Regime Especial (campo nProc)','Exemplos','Expressão Regular'],tabela:'regimes',campo:'nProc',ler:v=>({codigo:codigo(v[0],/^[A-Z]{2}$/),descricao:v[1]})}],
};

function criar(tabela:Dados['tabela'], campo_xml:string,l:Linha,origem:{edicao_fonte:string;linha_fonte:string;url_fonte:string;dados_fonte:string}): Coletado<Dados> {
  const inicio=l.inicio??'',fim=l.fim??'';
  return {dados:nfeDominio.esquema.parse({tabela,campo_xml,codigo:l.codigo,subcodigo:l.subcodigo??'',descricao:l.descricao??'',grupo:l.grupo??'',inicio,fim,...origem}),
    ...(inicio?{vigencia_inicio:inicio}:{}),...(fim?{vigencia_fim:fim}:{})};
}

async function planilhas(a:Arquivo): Promise<Coletado<Dados>[]> {
  const bytes = Buffer.from(a.base64,'base64');
  if (a.id==='unidades') {
    if (sha256(bytes)!==unidades.hash) throw new Error('hash da planilha XLS de unidades mudou; conferir a edição antes de atualizar a transcrição');
    return unidades.linhas.map(l=>criar('unidades','uCom',l,{edicao_fonte:a.titulo,linha_fonte:`${unidades.aba}:${l.linha}`,url_fonte:a.url,dados_fonte:JSON.stringify({'Unidade':l.codigo,'Descrição':l.descricao})}));
  }
  const wb = await lerXlsx(bytes);
  const config = MAPA[a.id];
  if (!config) throw new Error(`arquivo auxiliar desconhecido: ${a.id}`);
  return config.flatMap(f=>{
    const ws=wb.getWorksheet(f.aba);
    if (!ws) throw new Error(`aba ausente: ${a.id}/${f.aba}`);
    const ls=linhas(ws);
    const cab=ls.findIndex(l=>f.cab.every((h,i)=>limpar(l[i]??'')===h));
    if (cab<0) throw new Error(`cabeçalho desconhecido: ${a.id}/${f.aba}`);
    const linhasFonte=ls.slice(cab+1).map((v,i)=>({v,linha:cab+i+2})).filter(l=>l.v.some(Boolean));
    if (!linhasFonte.length) throw new Error(`tabela sem registros: ${a.id}/${f.aba}`);
    return linhasFonte.map(({v,linha})=>{
      if (v.slice(f.cab.length).some(Boolean)) throw new Error(`colunas auxiliares inesperadas: ${a.id}/${linha}`);
      const l=f.ler(v,wb);
      if (a.id==='anp') {const d=/Vigente a partir de\s+(\d{2}\/\d{2}\/\d{4})/i.exec(a.titulo)?.[1];if (!d) throw new Error('vigência da tabela ANP não identificada');l.inicio=data(d);}
      const dados=Object.fromEntries(f.cab.map((h,i)=>[h,v[i]??'']));
      // NumFmt conserva a representação publicada de percentuais (p.ex. 0,32 formatado como 32%).
      const formatos=Object.fromEntries(f.cab.flatMap((h,i)=>{const fmt=ws.getCell(linha,i+1).numFmt;return fmt?.includes('%')?[[h,fmt]]:[];}));
      return criar(f.tabela,f.campo,l,{edicao_fonte:a.titulo,linha_fonte:`${f.aba}:${linha}`,url_fonte:a.url,dados_fonte:JSON.stringify({valores:dados,formatos})});
    });
  });
}

export const importadorNfeDominios: Importador = {
  id:'nfe-dominios',nome:'NF-e — tabelas auxiliares do Portal Nacional',orgao:'Portal Nacional da NF-e / ENCAT',url:PAGINA_UTRIB,formato:'json',ondeRoda:'qualquer',tabelas:[nfeDominio],
  async baixar(ctx) {
    const cookie=await cookieDeSessao(ctx.fetch);
    const init={headers:{cookie}};
    const indice=await baixarUrl(ctx.fetch,PAGINA_UTRIB,{init,extensao:'html'});
    const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(indice.bytes));
    const arquivos:Arquivo[]=[];
    for (const [id,padrao] of FONTES) {
      const a=$('a[href]').filter((_,e)=>padrao.test(limpar($(e).text()))).first();
      const href=a.attr('href');
      if (!href) throw new Error(`arquivo oficial não encontrado: ${id}`);
      const url=new URL(href,PAGINA_UTRIB);
      if (url.origin!==new URL(PAGINA_UTRIB).origin||!/^\/portal\/exibirArquivo\.aspx$/i.test(url.pathname)) throw new Error(`link de tabela auxiliar inválido: ${id}`);
      const b=await baixarUrl(ctx.fetch,url.href,{init,extensao:id==='unidades'?'xls':'xlsx'});
      ctx.guardarBrutoAuxiliar?.(`nfe-dominio-${id}`,sha256(b.bytes),b);
      arquivos.push({id,titulo:limpar(a.text()),url:url.href,base64:Buffer.from(b.bytes).toString('base64')});
    }
    return {bytes:Buffer.from(JSON.stringify({arquivos}),'utf8'),url:PAGINA_UTRIB,extensao:'json'};
  },
  async extrair(b) {
    const p:{arquivos?:Arquivo[]}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes));
    if (!Array.isArray(p.arquivos)||p.arquivos.length!==FONTES.length||new Set(p.arquivos.map(a=>a.id)).size!==FONTES.length) throw new Error('pacote de arquivos auxiliares incompleto');
    const out:Coletado<Dados>[]=[];
    for (const [id,padrao] of FONTES) {
      const a=p.arquivos.find(x=>x.id===id);
      if (!a||!padrao.test(a.titulo)||new URL(a.url).origin!==new URL(PAGINA_UTRIB).origin) throw new Error(`arquivo auxiliar inválido: ${id}`);
      out.push(...await planilhas(a));
    }
    if (new Set(out.map(c=>nfeDominio.chave(c.dados))).size!==out.length) throw new Error('identidades de domínio repetidas');
    return {tabelas:{nfe_dominio:out},rejeitados:[]};
  },
};

export const importadorNfeVisaoGeral:Importador={
  id:'nfe-visao-geral',nome:'MOC online NF-e — tabelas da visão geral',orgao:'SEFAZ-PR (MOC nacional)',url:URL_VISAO,formato:'html',ondeRoda:'qualquer',tabelas:[nfeDominio],
  async baixar(ctx){return baixarUrl(ctx.fetch,URL_VISAO,{extensao:'html'});},
  async extrair(b){
    const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes));
    const edicao_fonte=limpar($('span,div').filter((_,e)=>!$(e).children().length&&/^Atualizado até/i.test(limpar($(e).text()))).first().text());
    if(!edicao_fonte)throw new Error('edição da visão geral MOC ausente');
    const defs=[
      {cab:['Cód','GrupoCST','Descrição Enquadramento Legal do IPI'],tabela:'cenq',campo:'cEnq',ler:(v:string[])=>({codigo:codigo(v[0],/^\d{3}$/),grupo:v[1],descricao:v[2]})},
      {cab:['Código ANP','Descrição do Produto'],tabela:'anp-moc',campo:'cProdANP',ler:(v:string[])=>({codigo:codigo(v[0],ANP),descricao:v[1]})},
      {cab:['NCM','Descrição'],tabela:'recopi',campo:'NCM/nRECOPI',ler:(v:string[])=>({codigo:codigo(v[0],/^\d{8}$/),descricao:v[1]})},
      {cab:['NCM Especial','Descrição'],tabela:'ncm-exportacao',campo:'NCM',ler:(v:string[])=>({codigo:codigo(v[0],/^\d{4}\.\d{2}\.\d{2}$/).replaceAll('.',''),descricao:v[1]})},
    ] as const;
    const tabelas=$('#principal table').filter((_,t)=>!$(t).parents('table').length);
    const vistos=new Set<string>(),out:Coletado<Dados>[]=[];
    tabelas.each((i,t)=>{
      const rows=$(t).children('tbody,thead').children('tr').add($(t).children('tr'));
      const cab=rows.first().children('th,td').map((_,x)=>limpar($(x).text())).get();
      const d=defs.find(f=>f.cab.join('|')===cab.join('|'));
      if(!d)return;
      if(vistos.has(d.tabela))throw new Error(`tabela MOC duplicada: ${d.tabela}`);
      vistos.add(d.tabela);
      rows.slice(1).each((j,r)=>{
        const v=$(r).children('td,th').map((_,x)=>texto($(x))).get();
        if(v.length!==d.cab.length)throw new Error(`linha auxiliar MOC inválida: ${d.tabela}/${j+2}`);
        out.push(criar(d.tabela,d.campo,d.ler(v),{edicao_fonte,linha_fonte:`${i+1}:${j+2}`,url_fonte:URL_VISAO,dados_fonte:JSON.stringify(Object.fromEntries(d.cab.map((h,k)=>[h,v[k]])))}));
      });
    });
    if(vistos.size!==defs.length||!out.length)throw new Error('tabelas auxiliares da visão geral incompletas');
    if(new Set(out.map(c=>nfeDominio.chave(c.dados))).size!==out.length)throw new Error('identidades da visão geral repetidas');
    return {tabelas:{nfe_dominio:out},rejeitados:[]};
  },
};
