import type { DatabaseSync } from 'node:sqlite';
import type { EstadoFonte } from '@indagatrix/nucleo';
import { chaveContextoFiscal, normalizarContextoFiscal, type ContextoFiscal, type EntradaContextoFiscal, type TipoCentralFiscal } from '@indagatrix/nucleo/contexto-fiscal';
import { id } from './esquema.ts';

type Linha=Record<string,string>;
type Escopo='central'|'identidade'|'relacao-oficial'|'contexto-geral'|'contexto-uf'|'documental';
type EstadoValor='ausente'|'zero'|'numerico'|'nao-tributado'|'textual';
type EstadoVigencia='vigente'|'futuro'|'encerrado'|'indeterminada'|'intervalo-invertido';
export interface IdentidadeFiscal { tipo:TipoCentralFiscal;codigo:string;uf?:string;sistema?:string;documento?:string }
interface RegistroFiscal {
  dados:Linha;
  vigencia:{inicio:string;fim:string;estado:EstadoVigencia};
  observacao:{inicio:string;fim:string;estado:'aberta'|'encerrada';naData:boolean};
  valores:Record<string,EstadoValor>;
  selecionadoPor?:('ncm-publicado'|'cest-publicado'|'uf-selecionada')[];
}
export interface ColecaoFiscal {
  tabela:string;escopo:Escopo;disponibilidade:'com-registros'|'sem-registros';registros:RegistroFiscal[];fontes:string[];
}
export interface VinculoFiscal {
  destino:IdentidadeFiscal;criterio:'exato'|'prefixo'|'referencia-documental';estado:'catalogado'|'sem-destino';
  href?:string;evidencia:{tabela:string;chave:string;visto_em:string;visto_ate:string}[];
}
export interface ResultadoContextoFiscal {
  chave:string;contexto:ContextoFiscal;central:IdentidadeFiscal;colecoes:ColecaoFiscal[];vinculos:VinculoFiscal[];
  fontes:Record<string,EstadoFonte>;contextoNaoResolvido:string[];
  resumo:{colecoes:{tabela:string;escopo:Escopo;total:number;porVigencia:Record<string,number>;porEstadoValor:Record<string,number>}[];vinculosCatalogados:number;vinculosSemDestino:number};
}

const camposNumericos:Record<string,string[]>={
  tipi:['aliquota'],tec:['aliquota_ii','aliquota_aplicada'],is_ncm:['aliquota_ad_valorem','aliquota_especifica','fator_importacao'],
  ibs_cbs_parametro:['valor'],cclasstrib:['reducao_ibs','reducao_cbs'],icms_interno:['aliquota'],icms_interno_manual:['aliquota'],
  icms_interestadual:['aliquota'],fcp:['percentual'],fcp_manual:['percentual'],fcp_portal:['percentual'],
  st_mva_valor:['valor','aliquota_referencia'],st_mva_manual:['valor','aliquota_referencia'],issqn:['aliquota'],
};
const fontesEsperadas:Record<string,string[]>={
  ncm:['siscomex-ncm'],tipi:['rfb-tipi','manual-tipi'],tec:['camex-tec'],is_ncm:['nfe-ncmis'],
  cest:['confaz-cest'],cest_ncm:['confaz-cest'],lc214_relacao:['svrs-cclasstrib'],cclasstrib:['svrs-cclasstrib'],
  lc214_anexo_item:['camara-lc214-anexos'],nfse_correlacao:['nfse-correlacao'],cst:['confaz-cst','rfb-cst-manual','svrs-cclasstrib'],
  cfop:['confaz-cfop'],nbs:['mdic-nbs'],lc116:['camara-lc116'],ctribnac:['nfse-ctribnac'],ibs_cbs_parametro:['ibs-cbs-parametros-legais'],
};
function estadoValor(v:string):EstadoValor {
  if(!v)return 'ausente';
  if(v==='NT')return 'nao-tributado';
  if(/^-?\d+(?:\.\d+)?$/.test(v))return Number(v)===0?'zero':'numerico';
  return 'textual';
}
function registro(tabela:string,dados:Linha,data:string):RegistroFiscal {
  // Vigência declarada e fotografia da coleta são dimensões independentes.
  const inicio=dados.vigencia_inicio??'',fim=dados.vigencia_fim??'';
  const estado:EstadoVigencia=inicio&&fim&&fim<inicio?'intervalo-invertido':fim&&fim<data?'encerrado':inicio>data?'futuro':inicio?'vigente':'indeterminada';
  const visto=dados.visto_em??'',ate=dados.visto_ate??'';
  const valores=Object.fromEntries((camposNumericos[tabela]??[]).map(c=>[c,estadoValor(dados[c]??'')]));
  if(tabela==='st_mva_valor'&&dados.estado==='texto'&&dados.valor_fonte)valores.valor='textual';
  if(tabela==='fcp_portal'&&dados.estado==='nao-aplica')valores.percentual='nao-tributado';
  return {dados,vigencia:{inicio,fim,estado},observacao:{inicio:visto,fim:ate,estado:ate?'encerrada':'aberta',naData:!!visto&&visto<=data&&(!ate||data<ate)},valores};
}

const romanos=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII'];
const prefixos=(ncm:string)=>[2,4,5,6,7,8].map(n=>ncm.slice(0,n));
const placeholders=(v:readonly string[])=>v.map(()=>'?').join(',');
const unico=(linhas:Linha[])=>[...new Map(linhas.map(l=>[JSON.stringify([l.chave,l.visto_em,l.visto_ate]),l])).values()];

// Aceita apenas listas de classificações explicitamente publicadas, sem interpretar intervalos, EX ou texto condicional.
function codigosNcmPublicados(texto:string):string[] {
  const itens=texto.trim().split(/[;,\s]+/).filter(Boolean);
  if(!itens.every(t=>/^[\d.]+$/.test(t)&&/^(?:\d{2}|\d{4,8})$/.test(t.replaceAll('.',''))))return [];
  return itens.map(t=>t.replaceAll('.',''));
}
function mencionaNcm(l:Linha,ncm:string):boolean {
  return codigosNcmPublicados(l.ncm_fonte??'').some(p=>ncm.startsWith(p));
}
function cfopsDaRegra(regra:string):string[]{
  const listas=[...regra.matchAll(/\bCFOPs?\s*[:=]?\s*((?:\d\.?\d{3})(?:\s*(?:,|;|\bou\b|\be\b)\s*\d\.?\d{3})*)/gi)];
  return [...new Set(listas.flatMap(m=>(m[1]!.match(/\d\.?\d{3}/g)??[]).map(c=>c.replace('.',''))))];
}

/** Consulta somente a base recebida; nenhum estado global de produto, UF ou data. */
export function consultarContextoFiscal(db:DatabaseSync,entrada:EntradaContextoFiscal):ResultadoContextoFiscal {
  const contexto=normalizarContextoFiscal(entrada);
  const {tipo,codigo,data,uf,origem,destino}=contexto;
  const central:IdentidadeFiscal={tipo,codigo,...(tipo==='cbenef'?{uf}:{}),...(tipo==='cst'?{sistema:contexto.sistema}:{}),...(tipo==='regra-dfe'?{documento:contexto.documento}:{})};
  const colecoes:ColecaoFiscal[]=[],vinculos=new Map<string,VinculoFiscal>();
  const cacheDestino=new Map<string,boolean>();
  const cacheNcmPrefixo=new Map<string,string[]>();
  const fonte=db.prepare('SELECT * FROM fontes WHERE id=?');
  const fontesPorUf=(tabela:string):string[]=>{
    if(!uf)return [];
    const u=uf.toLowerCase();
    const candidatos=tabela==='cbenef'?[`manual-cbenef-${u}`,`sefaz-${u}-cbenef`]:
      tabela==='icms_interno'?[`icms-interno-${u}`]:
      tabela==='fcp'||tabela==='beneficio_estadual'?[`fcp-beneficios-${u}`]:
      tabela==='st_mva_item'||tabela==='st_mva_valor'?[`confaz-st-mva-combustivel-${u}`,`confaz-st-mva-pnst-${u}`,`st-mva-estadual-${u}`]:[];
    return candidatos.filter(f=>!!fonte.get(f));
  };
  const selecionar=(t:string,where:string,params:string[]=[])=>db.prepare(`SELECT * FROM ${id(t)} WHERE ${where} ORDER BY chave,visto_em,visto_ate`).all(...params) as Linha[];
  const adicionar=(tabela:string,escopo:Escopo,linhas:Linha[],selecao?:(l:Linha)=>RegistroFiscal['selecionadoPor'])=>{
    const registros=unico(linhas).map(l=>({...registro(tabela,l,data),selecionadoPor:selecao?.(l)}));
    const fontes=[...new Set([...(fontesEsperadas[tabela]??[]),...fontesPorUf(tabela),...linhas.map(l=>l.fonte!).filter(Boolean)])];
    colecoes.push({tabela,escopo,disponibilidade:registros.length?'com-registros':'sem-registros',registros,fontes});
    return linhas;
  };
  const consultar=(t:string,escopo:Escopo,where:string,params:string[]=[])=>adicionar(t,escopo,selecionar(t,where,params));
  const referencia=(dest:IdentidadeFiscal):{tabela:string;where:string;params:string[];href?:string}|undefined=>{
    const c=dest.codigo;
    switch(dest.tipo){
      case 'ncm':return /^\d{8}$/.test(c)?{tabela:'ncm',where:'chave=?',params:[c],href:`/ncm/${c}`}:undefined;
      case 'cest':return {tabela:'cest',where:'codigo=?',params:[c],href:`/cest/${c}`};
      case 'is-ncm':return {tabela:'is_ncm',where:'ncm=?',params:[c],href:`/imposto-seletivo/ncm/${c}`};
      case 'nbs':return /^\d{9}$/.test(c)?{tabela:'nbs',where:"codigo=? AND tipo_registro='servico'",params:[c],href:`/nbs/${c}`}:undefined;
      case 'tipi-aliquota':return {tabela:'tipi',where:'aliquota=?',params:[c],href:`/tipi/aliquota/${c}`};
      case 'tec-aliquota':return {tabela:'tec',where:'aliquota_ii=?',params:[c],href:`/tec/aliquota/${c}`};
      case 'cst':return {tabela:'cst',where:'sistema=? AND codigo=?',params:[dest.sistema??'',c],href:`/cst/${dest.sistema}/${c}`};
      case 'cbenef':return {tabela:'cbenef',where:"uf=? AND codigo=? AND tipo_registro='codigo'",params:[dest.uf??'',c],href:`/cbenef/${dest.uf?.toLowerCase()}/${c.toLowerCase()}`};
      case 'lc116':return {tabela:'lc116',where:'codigo=?',params:[c],href:`/lc116/${c.replace(/^0/,'').replace('.','-')}`};
      case 'anexo-lc214':return {tabela:'lc214_anexo_item',where:'anexo=?',params:[c],href:`/reforma/anexo/${c.toLowerCase()}`};
      case 'anexo-tecnico':return {tabela:'lc214_relacao',where:"anexo=? AND tipo_anexo<>'legal'",params:[c],href:`/reforma/relacao/${c}`};
      case 'uf':return {tabela:'icms_interno_fonte',where:'uf=?',params:[c],href:`/icms-st/mva/uf/${c.toLowerCase()}`};
      case 'regra-dfe':return dest.documento==='nfe'||dest.documento==='cte'?{tabela:dest.documento+'_regra',where:'upper(codigo_regra)=?',params:[c]}:{tabela:'dfe_regra',where:'documento=? AND upper(codigo_regra)=?',params:[dest.documento??'',c]};
      default:return {tabela:dest.tipo,where:'codigo=?',params:[c],href:`/${dest.tipo}/${c.toLowerCase()}`};
    }
  };
  const vincular=(dest:IdentidadeFiscal,tabela:string,l:Linha,criterio:VinculoFiscal['criterio']='exato',inicioClassificacao?:string)=>{
    if(!dest.codigo||JSON.stringify(dest)===JSON.stringify(central))return;
    const ref=referencia(dest);
    const chave=JSON.stringify([dest,criterio,inicioClassificacao??'']);
    let v=vinculos.get(chave);
    if(!v){
      const chaveRef=JSON.stringify([dest,inicioClassificacao??'']);
      let existe=cacheDestino.get(chaveRef);
      if(existe===undefined){
        existe=!!ref&&!!db.prepare(`SELECT 1 FROM ${id(ref.tabela)} WHERE ${ref.where}${inicioClassificacao&&dest.tipo==='cclasstrib'?' AND inicio=?':''} LIMIT 1`).get(...ref.params,...(inicioClassificacao&&dest.tipo==='cclasstrib'?[inicioClassificacao]:[]));
        cacheDestino.set(chaveRef,existe);
      }
      let href=existe?ref?.href:undefined;
      // As rotas estáticas de alíquotas são enumeradas somente da visão vigente do build.
      if(href&&ref&&(dest.tipo==='tipi-aliquota'||dest.tipo==='tec-aliquota')){
        if(!db.prepare(`SELECT 1 FROM ${id(ref.tabela+'_vigente')} WHERE ${ref.where} LIMIT 1`).get(...ref.params))href=undefined;
      }
      if(existe&&dest.tipo==='regra-dfe'&&ref){
        const codigos=db.prepare(`SELECT DISTINCT cstat FROM ${id(ref.tabela)} WHERE ${ref.where}`).all(...ref.params) as {cstat:string}[];
        if(codigos.length===1&&/^[a-z]*\d+[a-z]?$/i.test(codigos[0]!.cstat)){
          const doc=dest.documento==='nfabi'?'nfe-abi':dest.documento;
          const cstat=codigos[0]!.cstat.toLowerCase();
          if(doc==='cte'){
            if(/^\d{3,4}$/.test(cstat))href=`/dfe/cstat/${cstat}`;
          }else href=`/${doc}/${doc==='nfse'?'erros':'rejeicoes'}/${cstat}`;
        }
      }
      v={destino:dest,criterio,estado:existe?'catalogado':'sem-destino',href,evidencia:[]};
      vinculos.set(chave,v);
    }
    const evidencia={tabela,chave:l.chave!,visto_em:l.visto_em!,visto_ate:l.visto_ate!};
    if(!v.evidencia.some(e=>e.tabela===tabela&&e.chave===evidencia.chave&&e.visto_em===evidencia.visto_em&&e.visto_ate===evidencia.visto_ate))v.evidencia.push(evidencia);
  };
  const vincularNcm=(p:string,tabela:string,l:Linha)=>{
    let codigos=cacheNcmPrefixo.get(p);
    if(!codigos){
      const ns=selecionar('ncm','length(chave)=8 AND chave>=? AND chave<?',[p,p+':']);
      codigos=[...new Set(ns.map(n=>n.codigo!))];
      cacheNcmPrefixo.set(p,codigos);
    }
    for(const c of codigos.length?codigos:[p])vincular({tipo:'ncm',codigo:c},tabela,l,p.length<8?'prefixo':'exato');
  };
  const cests=new Set<string>();
  const relacoesCest=(where:string,params:string[])=>{
    for(const l of consultar('cest_ncm','relacao-oficial',where,params)){
      cests.add(l.cest!);
      if(tipo==='cest')vincularNcm(l.ncm_prefixo!,'cest_ncm',l);
      else vincular({tipo:'cest',codigo:l.cest!},'cest_ncm',l,l.ncm_prefixo!.length<8?'prefixo':'exato');
    }
  };
  const relacoesReforma=(where:string,params:string[])=>{
    const linhas=consultar('lc214_relacao','relacao-oficial',where,params);
    for(const l of linhas){
      vincular({tipo:'cclasstrib',codigo:l.cclasstrib!},'lc214_relacao',l,tipo==='ncm'&&l.codigo!.length<8?'prefixo':'exato',l.inicio_classificacao);
      const anexo=l.tipo_anexo==='legal'?romanos[Number(l.anexo)]??'':l.anexo!;
      if(anexo)vincular({tipo:l.tipo_anexo==='legal'?'anexo-lc214':'anexo-tecnico',codigo:anexo},'lc214_relacao',l);
      if(tipo!=='ncm'&&l.tipo_codigo==='NCM'&&/^\d{2,8}$/.test(l.codigo!))vincularNcm(l.codigo!,'lc214_relacao',l);
      if(tipo!=='nbs'&&l.tipo_codigo==='NBS')vincular({tipo:'nbs',codigo:l.codigo!.replaceAll('.','')},'lc214_relacao',l);
    }
    if(tipo!=='cclasstrib'){
      const classificacoes=Map.groupBy(linhas,l=>JSON.stringify([l.cclasstrib,l.inicio_classificacao]));
      adicionar('cclasstrib','relacao-oficial',[...classificacoes.keys()].flatMap(k=>selecionar('cclasstrib','codigo=? AND inicio=?',JSON.parse(k) as string[])));
    }
  };
  const nsfColunas=[['nbs','nbs'],['lc116','lc116_codigo'],['ctribnac','ctribnac_codigo'],['cindop','cindop'],['cclasstrib','cclasstrib']] as const;
  const relacoesServico=(campo:string,c:string)=>{
    for(const l of consultar('nfse_correlacao','relacao-oficial',`${id(campo)}=?`,[c])){
      for(const [tipo,coluna] of nsfColunas)vincular({tipo,codigo:l[coluna]??''},'nfse_correlacao',l);
    }
  };
  const refCentral=referencia(central);
  if(refCentral)consultar(refCentral.tabela,'central',refCentral.where+(tipo==='is-ncm'&&contexto.ex?' AND ex_tipi=?':''),[...refCentral.params,...(tipo==='is-ncm'&&contexto.ex?[contexto.ex]:[])]);

  if(tipo==='ncm'||tipo==='is-ncm'){
    const ps=prefixos(codigo);
    if(tipo==='is-ncm')for(const l of selecionar('is_ncm',contexto.ex?'ncm=? AND ex_tipi=?':'ncm=?',contexto.ex?[codigo,contexto.ex]:[codigo]))vincular({tipo:'ncm',codigo},'is_ncm',l);
    if(tipo==='ncm'){
      for(const l of consultar('tipi','identidade',contexto.ex?'ncm=? AND ex=?':'ncm=?',contexto.ex?[codigo,contexto.ex]:[codigo]))vincular({tipo:'tipi-aliquota',codigo:l.aliquota!},'tipi',l);
      for(const l of consultar('tec','identidade','ncm=?',[codigo]))vincular({tipo:'tec-aliquota',codigo:l.aliquota_ii!},'tec',l);
      for(const l of consultar('is_ncm','identidade',contexto.ex?'ncm=? AND ex_tipi=?':'ncm=?',contexto.ex?[codigo,contexto.ex]:[codigo]))vincular({tipo:'is-ncm',codigo},'is_ncm',l);
      relacoesCest(`ncm_prefixo IN (${placeholders(ps)})`,ps);
      relacoesReforma(`tipo_codigo='NCM' AND codigo IN (${placeholders(ps)})`,ps);
      consultar('ibs_cbs_parametro','contexto-geral',"tributo IN ('IBS','CBS','IBS/CBS')");
    }
  }
  if(tipo==='cest'){
    cests.add(codigo);relacoesCest('cest=?',[codigo]);
  }
  if(tipo==='tipi-aliquota'||tipo==='tec-aliquota'){
    const t=tipo==='tipi-aliquota'?'tipi':'tec',campo=t==='tipi'?'aliquota':'aliquota_ii';
    for(const l of selecionar(t,`${campo}=?`,[codigo]))vincular({tipo:'ncm',codigo:l.ncm!},t,l);
  }
  if(tipo==='nbs'){
    const grafias=[...new Set([codigo,...selecionar('nbs','codigo=?',[codigo]).map(l=>l.codigo_fonte!).filter(Boolean)])];
    relacoesReforma(`tipo_codigo='NBS' AND codigo IN (${placeholders(grafias)})`,grafias);
  }
  const campoServico=nsfColunas.find(([t])=>t===tipo)?.[1];
  if(campoServico){
    relacoesServico(campoServico,codigo);
    consultar('ibs_cbs_parametro','contexto-geral',"tributo IN ('IBS','CBS','IBS/CBS')");
  }
  if(tipo==='lc116'||tipo==='ctribnac'){
    const campo=tipo==='lc116'?'lc116_codigo':'codigo';
    for(const l of consultar('ctribnac','relacao-oficial',`${campo}=?`,[codigo])){
      vincular({tipo:'lc116',codigo:l.lc116_codigo!},'ctribnac',l);
      vincular({tipo:'ctribnac',codigo:l.codigo!},'ctribnac',l);
    }
  }
  if(tipo==='cclasstrib'){
    for(const l of selecionar('cclasstrib','codigo=?',[codigo]))vincular({tipo:'cst',codigo:l.cst!,sistema:'ibs-cbs'},'cclasstrib',l);
    relacoesReforma('cclasstrib=?',[codigo]);
  }
  if(tipo==='anexo-lc214'||tipo==='anexo-tecnico'){
    relacoesReforma(tipo==='anexo-lc214'?"anexo=? AND tipo_anexo='legal'":"anexo=? AND tipo_anexo<>'legal'",[tipo==='anexo-lc214'?String(romanos.indexOf(codigo)):codigo]);
  }
  if(tipo==='cst'&&contexto.sistema==='ibs-cbs'){
    for(const l of consultar('cclasstrib','relacao-oficial','cst=?',[codigo]))vincular({tipo:'cclasstrib',codigo:l.codigo!},'cclasstrib',l,'exato',l.inicio);
    consultar('ibs_cbs_parametro','contexto-geral',"tributo IN ('IBS','CBS','IBS/CBS')");
  }
  if(tipo==='cst'&&contexto.sistema==='icms'&&codigo.length===2){
    for(const l of consultar('cbenef','relacao-oficial',"( ';' || csts || ';' ) LIKE ? AND tipo_registro='codigo' AND (?='' OR uf=?)",[`%;${codigo};%`,uf??'',uf??'']))vincular({tipo:'cbenef',codigo:l.codigo!,uf:l.uf},'cbenef',l);
  }
  if(tipo==='cbenef'){
    for(const l of selecionar('cbenef',refCentral!.where,refCentral!.params))for(const c of l.csts!.split(';').filter(Boolean))vincular({tipo:'cst',codigo:c,sistema:'icms'},'cbenef',l);
  }
  if(tipo==='cfop'){
    // Somente listas explícitas introduzidas por CFOP/CFOPs, sem buscar números de outras naturezas.
    for(const t of ['nfe_regra','cte_regra','dfe_regra']){
      const linhas=selecionar(t,'upper(regra) LIKE ? AND (regra LIKE ? OR regra LIKE ?)',['%CFOP%',`%${codigo}%`,`%${codigo[0]}.${codigo.slice(1)}%`]).filter(l=>cfopsDaRegra(l.regra!).includes(codigo));
      adicionar(t,'documental',linhas);
      for(const l of linhas)if(l.codigo_regra)vincular({tipo:'regra-dfe',codigo:l.codigo_regra.toUpperCase(),documento:t==='dfe_regra'?l.documento:t.slice(0,3)},t,l,'referencia-documental');
    }
  }
  if(tipo==='regra-dfe'){
    for(const l of selecionar(refCentral!.tabela,refCentral!.where,refCentral!.params))for(const c of cfopsDaRegra(l.regra!))vincular({tipo:'cfop',codigo:c},refCentral!.tabela,l,'referencia-documental');
  }

  const produtoInformado=tipo==='ncm'?codigo:contexto.produto;
  // O produto informado em uma consulta CEST só fornece contexto fiscal se houver relação documentada.
  const produtoCestSemVinculo=tipo==='cest'&&!!produtoInformado&&!selecionar('cest_ncm','cest=?',[codigo])
    .some(l=>produtoInformado.startsWith(l.ncm_prefixo!));
  const produto=produtoCestSemVinculo?undefined:produtoInformado;
  const produtoCompativelComCest=(l:Linha)=>tipo!=='cest'||!produto||
    !codigosNcmPublicados(l.ncm_fonte??'').length||mencionaNcm(l,produto);
  if(tipo==='uf'&&produto){
    const ps=prefixos(produto);
    for(const l of consultar('cest_ncm','contexto-geral',`ncm_prefixo IN (${placeholders(ps)})`,ps))cests.add(l.cest!);
  }
  if(tipo==='ncm'&&cests.size){
    const cs=[...cests];
    consultar('cest','relacao-oficial',`codigo IN (${placeholders(cs)})`,cs);
  }
  if((tipo==='ncm'||tipo==='cest')&&(cests.size||produto)){
    const cs=[...cests];
    const buscarProduto=tipo!=='cest'&&produto;
    const mercadorias=selecionar('st_mercadoria',`(${cs.length?`cest IN (${placeholders(cs)})`:'0'} OR ${buscarProduto?'ncm_fonte LIKE ?':'0'})`,[...cs,...(buscarProduto?[`%${buscarProduto.slice(0,2)}%`]:[])]).filter(l=>(
      cs.includes(l.cest!)||!!buscarProduto&&mencionaNcm(l,buscarProduto))&&produtoCompativelComCest(l));
    adicionar('st_mercadoria','documental',mercadorias);
    const segmentos=[...new Set(mercadorias.map(m=>m.segmento!).filter(Boolean))];
    if(segmentos.length)consultar('st_segmento','relacao-oficial',`codigo IN (${placeholders(segmentos)})`,segmentos);
  }
  if(uf||produto){
    for(const t of ['icms_interno','icms_interno_manual','fcp','fcp_manual','beneficio_estadual','beneficio_estadual_manual']){
      const rows=selecionar(t,"(?='' OR uf=?)",[uf??'',uf??'']).filter(l=>produto?mencionaNcm(l,produto)||!!uf&&!l.ncm_fonte:!!uf);
      // Uma hipótese geral da UF e uma referência NCM possuem âmbitos diferentes.
      adicionar(t,'relacao-oficial',produto?rows.filter(l=>mencionaNcm(l,produto)):[]);
      if(uf)adicionar(t,'contexto-uf',produto||tipo==='cest'?rows.filter(l=>!l.ncm_fonte):rows);
      if(tipo==='ncm')for(const l of rows.filter(l=>produto&&mencionaNcm(l,produto)))vincular({tipo:'uf',codigo:l.uf!},t,l,'referencia-documental');
    }
    if(uf){
      consultar('icms_interno_fonte','documental','uf=?',[uf]);
      consultar('fcp_fonte','documental','uf=?',[uf]);
    }
  }
  if(origem&&destino)consultar('icms_interestadual','contexto-uf','origem=? AND destino=?',[origem,destino]);
  if(cests.size||produto||tipo==='uf'){
    const cs=[...cests];
    const todosDaUf=tipo==='uf'&&!produto;
    const filtroCest=cs.length?`(cest IN (${placeholders(cs)}) OR ${cs.map(()=>'cests LIKE ?').join(' OR ')})`:'0';
    const candidatos=uf?['uf=?']:[];
    const paramsUf=uf?[uf]:[];
    const buscarProduto=tipo!=='cest'&&produto;
    const filtroProduto=buscarProduto?'ncm_fonte LIKE ?':'0';
    if(!todosDaUf)candidatos.push(`(${filtroCest} OR ${filtroProduto})`);
    const temCest=(l:Linha)=>{
      if(cs.includes(l.cest!))return true;
      try{const lista:unknown=JSON.parse(l.cests??'[]');return Array.isArray(lista)&&lista.some(c=>typeof c==='string'&&cs.includes(c));}
      catch{return false;}
    };
    const selecaoMva=(l:Linha):NonNullable<RegistroFiscal['selecionadoPor']>=>[
      ...(todosDaUf?['uf-selecionada' as const]:[]),
      ...(temCest(l)?['cest-publicado' as const]:[]),
      ...(produto&&mencionaNcm(l,produto)?['ncm-publicado' as const]:[]),
    ];
    const itens=selecionar('st_mva_item',candidatos.join(' AND '),[...paramsUf,...cs,...cs.map(c=>`%"${c}"%`),...(buscarProduto?[`%${buscarProduto.slice(0,2)}%`]:[])]).filter(l=>(
      todosDaUf||temCest(l)||!!buscarProduto&&mencionaNcm(l,buscarProduto))&&produtoCompativelComCest(l));
    adicionar('st_mva_item','documental',itens,selecaoMva);
    const valores:Linha[]=[];
    const selecaoValores=new Map<string,NonNullable<RegistroFiscal['selecionadoPor']>>();
    for(const [grupo,rows] of Map.groupBy(itens,l=>JSON.stringify([l.uf,l.tipo_fonte]))){
      const [u,t]=JSON.parse(grupo) as [string,string];
      const codigos=[...new Set(rows.map(l=>l.codigo!))];
      for(let i=0;i<codigos.length;i+=500){
        const parte=codigos.slice(i,i+500);
        for(const v of selecionar('st_mva_valor',`uf=? AND tipo_fonte=? AND item_codigo IN (${placeholders(parte)})`,[u,t,...parte])){
          const origens=rows.filter(l=>l.codigo===v.item_codigo&&l.versao===v.versao&&(
            l.visto_em===v.visto_em&&l.visto_ate===v.visto_ate||(!l.visto_ate||v.visto_em!<l.visto_ate)&&(!v.visto_ate||l.visto_em!<v.visto_ate)));
          if(!origens.length)continue;
          valores.push(v);
          selecaoValores.set(JSON.stringify([v.chave,v.visto_em,v.visto_ate]),[...new Set(origens.flatMap(selecaoMva))]);
        }
      }
    }
    adicionar('st_mva_valor','documental',valores,v=>selecaoValores.get(JSON.stringify([v.chave,v.visto_em,v.visto_ate])));
    const manuais=selecionar('st_mva_manual',"(?='' OR uf=?)",[uf??'',uf??'']).filter(l=>(
      todosDaUf||cs.includes(l.cest!)||!!buscarProduto&&mencionaNcm(l,buscarProduto))&&produtoCompativelComCest(l));
    adicionar('st_mva_manual','relacao-oficial',manuais,selecaoMva);
    if(tipo==='ncm'||tipo==='cest')for(const l of [...itens,...manuais])vincular({tipo:'uf',codigo:l.uf!},l.tipo_fonte?'st_mva_item':'st_mva_manual',l,'referencia-documental');
    if(tipo==='uf'){
      consultar('st_mva_fonte','documental','uf=?',[uf!]);
      for(const l of [...itens,...manuais]){
        const codigos=[l.cest!];
        try{const lista:unknown=JSON.parse(l.cests??'[]');if(Array.isArray(lista))codigos.push(...lista.filter((c):c is string=>typeof c==='string'));}catch{/* Campo literal preservado no registro. */}
        for(const c of new Set(codigos))if(/^\d{7}$/.test(c))vincular({tipo:'cest',codigo:c},l.tipo_fonte?'st_mva_item':'st_mva_manual',l,'referencia-documental');
      }
    }
  }
  const idsFonte=new Set(colecoes.flatMap(c=>c.fontes));
  const fontes:Record<string,EstadoFonte>={};
  for(const f of idsFonte){const l=fonte.get(f) as unknown as EstadoFonte|undefined;if(l)fontes[f]=l;}
  const contextoNaoResolvido=[...(contexto.operacao?['operacao']:[]),...(contexto.regime?['regime']:[]),...(contexto.ex&&tipo!=='ncm'&&tipo!=='is-ncm'?['ex']:[]),...(!!origem!==!!destino?['par-interestadual']:[]),...(produtoCestSemVinculo?['produto-cest']:[])];
  const listaVinculos=[...vinculos.values()];
  const resumo={
    colecoes:colecoes.map(c=>({tabela:c.tabela,escopo:c.escopo,total:c.registros.length,
      porVigencia:Object.fromEntries([...Map.groupBy(c.registros,r=>r.vigencia.estado)].map(([k,rs])=>[k,rs.length])),
      porEstadoValor:Object.fromEntries([...Map.groupBy(c.registros.flatMap(r=>Object.values(r.valores)),v=>v)].map(([k,vs])=>[k,vs.length])),
    })),
    vinculosCatalogados:listaVinculos.filter(v=>v.estado==='catalogado').length,
    vinculosSemDestino:listaVinculos.filter(v=>v.estado==='sem-destino').length,
  };
  return {chave:chaveContextoFiscal(contexto),contexto,central,colecoes,vinculos:listaVinculos,fontes,contextoNaoResolvido,resumo};
}
