import type { DatabaseSync } from 'node:sqlite';

export const RAIZES_DOCUMENTAIS:Record<string,string>={
  nfe:'NF-e',nfce:'NFC-e',cte:'CT-e','cte-os':'CT-e OS',gtve:'GTV-e',mdfe:'MDF-e',bpe:'BP-e',
  nf3e:'NF3e',nfcom:'NFCom',nfgas:'NFGas',nfag:'NFAg',dce:'DC-e','nfe-abi':'NF-e ABI',
  nfse:'NFS-e',nfsvia:'NFS-e Via',dfe:'Documentos fiscais eletrônicos',reforma:'Reforma tributária',
  dere:'DeRE',esocial:'eSocial','efd-reinf':'EFD-Reinf','efd-icms-ipi':'EFD ICMS/IPI',dctfweb:'DCTFWeb'
};
export const LIMITE_LISTA_DOCUMENTAL=150;
export const LIMITE_FICHA_DOCUMENTAL=60;
export function limiteFichaDocumental(grupo:string):number{
  return ['/efd-icms-ipi','/nfe/codigo-municipio'].includes(grupo)?100:LIMITE_FICHA_DOCUMENTAL;
}
type Linha=Record<string,string>;
export type ReferenciaDocumental={tabela:string;id:number;ordem:number};
export type FichaDocumental={caminho:string;grupo:string;codigo:string;titulo:string;descricao:string;registros:ReferenciaDocumental[];textos:string[];aviso?:string};
export type ColecaoDocumental={caminho:string;titulo:string;lista:boolean;fichas:FichaDocumental[]};
export type CatalogoDocumental={colecoes:Map<string,ColecaoDocumental>;fichas:Map<string,FichaDocumental>};
export type RotaDocumental={tipo:'raiz'|'lista'|'ficha';caminho:string;base:string;raiz:string;grupo:string;pagina:number;paginas:number};
const slug=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9_]+/g,'-').replace(/^-+|-+$/g,'');
const raizDa=(s:string)=>s.split('/')[1]!;
const identificador=(s:string)=>/^[a-z0-9_][a-z0-9_.-]*$/i.test(s)&&!s.endsWith('.');
const texto=(l:Linha)=>l.mensagem||l.descricao||l.descricao_tipo||l.titulo||l.assunto||l.conteudo||l.regra||l.codigo||l.tag||l.campo||'';
const modelos=(l:Linha,m:string)=>!l.modelos||l.modelos.split('/').includes(m);
/** A fonte não expressa o modelo do registro; a página precisa dizer isso em vez de presumir. */
export const modeloNaoIndicado=(l:Record<string,string|undefined>)=>'modelos' in l&&!l.modelos;
const documentais=['nfe','nfce','cte','cte-os','gtve','mdfe','bpe','nf3e','nfcom','nfgas','nfag','dce','nfe-abi','nfse','nfsvia'];
const eSocialSub:Record<string,string>={'01':'categoria','03':'rubrica','18':'afastamento','19':'desligamento'};
const cache=new WeakMap<DatabaseSync,CatalogoDocumental>();

/** Uma identidade pública por código/escopo, derivada exclusivamente das linhas oficiais. */
export function catalogoDocumental(db:DatabaseSync):CatalogoDocumental {
  const anterior=cache.get(db);if(anterior)return anterior;
  const colecoes=new Map<string,ColecaoDocumental>(),fichas=new Map<string,FichaDocumental>();
  const prioridadeDescricao=new Map<string,number>();
  // Descrição prioritária por contexto oficial (documento, modelos, caminho XML), grafias e códigos de evento de cada ficha.
  const contextos=new Map<string,Map<string,{d:string;ordem:number}>>();
  const grafias=new Map<string,Set<string>>(),codigosEvento=new Map<string,Set<string>>();
  const tabelas=new Set((db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','view')").all() as {name:string}[]).map(r=>r.name));
  const grupo=(caminho:string,titulo:string,lista=true)=>{
    if(!colecoes.has(caminho))colecoes.set(caminho,{caminho,titulo,lista,fichas:[]});
    return colecoes.get(caminho)!;
  };
  function registrar(g:ColecaoDocumental,codigo:string,tabela:string,id:number,l:Linha,caminho?:string,titulo?:string){
    const c=slug(codigo.replaceAll('.','-'));
    if(g.lista&&!identificador(c))return;
    const u=caminho??(g.lista?`${g.caminho}/${c}`:g.caminho);
    let f=fichas.get(u);
    const d=texto(l);
    if(!f){
      f={caminho:u,grupo:g.caminho,codigo,titulo:titulo??(g.lista?`${g.titulo} ${codigo}`:g.titulo),descricao:d,registros:[],textos:[]};
      fichas.set(u,f);g.fichas.push(f);
    }
    const ordem=(l.visto_ate?20:0)+(['tachada','revogada'].includes(l.situacao_documental??'')?10:0)+(l.tipo_edicao==='edicao-anterior'?5:l.tipo_edicao==='documento-primario'?0:1);
    if(d&&(!f.descricao||ordem<(prioridadeDescricao.get(u)??Infinity))){f.descricao=d;prioridadeDescricao.set(u,ordem);}
    if(g.lista){
      if(d){
        const ctx=`${tabela.startsWith('cte_')?'cte:'+(l.modelos??''):l.documento||tabela.split('_')[0]}|${l.caminho||''}`;
        const porCtx=contextos.get(u)??new Map<string,{d:string;ordem:number}>();contextos.set(u,porCtx);
        const atual=porCtx.get(ctx);if(!atual||ordem<atual.ordem)porCtx.set(ctx,{d,ordem});
      }
      if(!caminho){const gr=grafias.get(u)??new Set<string>();gr.add(codigo);grafias.set(u,gr);}
      if(g.caminho==='/nfse/eventos'&&l.evento){const ev=codigosEvento.get(u)??new Set<string>();ev.add(l.evento);codigosEvento.set(u,ev);}
    }
    f.registros.push({tabela,id,ordem});
    const termos=[d,l.codigo_regra,l.regra,l.modelos?.replaceAll('/',' '),l.modelo,l.variante,l.documento,l.tag,l.campo,l.codigo_receita,l.evento].filter(Boolean).join(' ');
    if(termos)f.textos.push(termos);
  }
  function ler(tabela:string,cb:(l:Linha,id:number)=>void){
    if(!tabelas.has(tabela))return;
    for(const r of db.prepare(`SELECT rowid AS _id,* FROM ${tabela}`).iterate() as Iterable<Linha&{_id:number}>)cb(r,r._id);
  }
  const rejeicoes=(doc:string)=>grupo(`/${doc}/${doc==='nfse'?'erros':'rejeicoes'}`,`${doc==='nfe'?'NF-e/NFC-e':RAIZES_DOCUMENTAIS[doc]} — ${doc==='nfse'?'Erros':'Rejeições e cStat'}`);
  const tags=(doc:string)=>grupo(`/${doc}/tags-xml`,`${RAIZES_DOCUMENTAIS[doc]} — Tags XML`);
  const regras=(doc:string)=>grupo(`/${doc}/regras`,`${RAIZES_DOCUMENTAIS[doc]} — Regras de validação`,false);
  const referencias=(doc:string)=>grupo(`/${doc}/referencias`,`${RAIZES_DOCUMENTAIS[doc]} — Referências oficiais`,false);
  const eventos=(doc:string)=>grupo(`/${doc}/eventos`,`${RAIZES_DOCUMENTAIS[doc]} — Eventos`,doc==='nfse');
  for(const doc of documentais){rejeicoes(doc);if(doc!=='nfce')tags(doc);regras(doc);referencias(doc);}
  const transversal=grupo('/dfe/cstat','DF-e — cStat');
  const rejeicoesRtc=new Set<string>();
  const cstat=(l:Linha)=>/^\d{3,4}$/.test(l.cstat??'');
  function mensagem(doc:string,tabela:string,id:number,l:Linha){
    if(/^[a-z]*\d+[a-z]?$/i.test(l.cstat??'')){
      registrar(rejeicoes(doc),l.cstat!,tabela,id,l);
      if(/\b(?:IBS|CBS|RTC)\b|cClassTrib|gIBSCBS/i.test([l.mensagem,l.regra,l.contexto].join(' ')))rejeicoesRtc.add(`${rejeicoes(doc).caminho}/${slug(l.cstat!)}`);
    }
    if(tabela.endsWith('_regra'))registrar(regras(doc),'regras',tabela,id,l);
  }
  for(const t of ['nfe_mensagem','nfe_regra']){
    ler(t,(l,id)=>{
      mensagem('nfe',t,id,l);
      if(t.endsWith('_regra')&&modelos(l,'65'))registrar(regras('nfce'),'regras',t,id,l);
      if(cstat(l))registrar(transversal,l.cstat!,t,id,l);
    });
  }
  for(const t of ['cte_mensagem','cte_regra']){
    ler(t,(l,id)=>{
      for(const [doc,m] of [['cte','57'],['cte-os','67'],['gtve','64']] as const)if(modelos(l,m))mensagem(doc,t,id,l);
      if(cstat(l))registrar(transversal,l.cstat!,t,id,l);
    });
  }
  const docRota=(doc:string)=>doc==='nfabi'?'nfe-abi':doc==='nfse-abrasf'?'nfse':doc;
  for(const t of ['dfe_mensagem','dfe_regra'])ler(t,(l,id)=>{
    const doc=docRota(l.documento!);if(!documentais.includes(doc))return;
    mensagem(doc,t,id,l);
    if(!['nfse','nfsvia'].includes(doc)&&cstat(l))registrar(transversal,l.cstat!,t,id,l);
  });
  const qualificados=new Map<string,{caminho:string;tabela:string;id:number;linha:Linha}[]>();
  function tag(doc:string,tabela:string,id:number,l:Linha){
    const nome=l.tag||l.campo||'';
    if(!/^[a-z_][a-z0-9_.-]*$/i.test(nome))return;
    registrar(tags(doc),nome,tabela,id,l);
    if(doc==='nfse'){
      const caminho=l.caminho||`${l.pai??''}${nome}`;
      if(caminho.includes('/')){
        const lista=qualificados.get(nome.toLowerCase())??[];
        lista.push({caminho,tabela,id,linha:l});qualificados.set(nome.toLowerCase(),lista);
      }
    }
  }
  for(const t of ['nfe_campo_xml','nfe_campo_leiaute'])ler(t,(l,id)=>tag('nfe',t,id,l));
  for(const t of ['cte_campo_xml','cte_campo_leiaute'])ler(t,(l,id)=>{
    for(const [doc,m] of [['cte','57'],['cte-os','67'],['gtve','64']] as const)if(modelos(l,m))tag(doc,t,id,l);
  });
  const abrasf=grupo('/nfse/tags-abrasf','NFS-e — Tags ABRASF');
  for(const t of ['dfe_campo_xml','dfe_campo_leiaute'])ler(t,(l,id)=>{
    if(l.documento==='nfse-abrasf'){
      const nome=l.tag||l.campo||'';
      if(/^[a-z_][a-z0-9_.-]*$/i.test(nome))registrar(abrasf,nome,t,id,l);
    } else {const doc=docRota(l.documento!);if(documentais.includes(doc))tag(doc,t,id,l);}
  });
  // Sufixos de até quatro ancestrais reais desambiguam homônimos da NFS-e.
  for(const [nome,ls] of qualificados){
    const caminhos=[...new Set(ls.map(l=>l.caminho.split('/').filter(Boolean).slice(0,-1).map(slug).join('/')))];
    if(caminhos.length<2)continue;
    for(const l of ls){
      const partes=l.caminho.split('/').filter(Boolean).slice(0,-1);
      for(let n=1;n<=Math.min(4,partes.length);n++){
        const sufixo=partes.slice(-n).map(slug);
        const c=nome+'-'+sufixo.join('-');
        registrar(tags('nfse'),c,l.tabela,l.id,l.linha);
        if(caminhos.filter(p=>p.split('/').slice(-n).join('/')===sufixo.join('/')).length===1)break;
      }
    }
  }
  const rtc=grupo('/reforma/tags-xml','RTC — Tags XML');
  if(tabelas.has('rtc_tag_referencia')){
    for(const t of ['nfe_campo_xml','cte_campo_xml','dfe_campo_xml']){
      if(!tabelas.has(t))continue;
      const consulta=db.prepare(`SELECT t.rowid AS _id,t.* FROM ${t} t JOIN rtc_tag_referencia r ON r.chave_origem=t.chave AND r.tabela_origem=? AND r.visto_em=t.visto_em AND r.visto_ate=t.visto_ate`);
      for(const l of consulta.iterate(t) as Iterable<Linha&{_id:number}>)registrar(rtc,l.tag!,t,l._id,l);
    }
  }
  const errosRtc=grupo('/reforma/erros-calculadora','RTC — Erros da calculadora de tributos');
  ler('rtc_erro',(l,id)=>registrar(errosRtc,l.codigo!,'rtc_erro',id,l));
  ler('cte_referencia',(l,id)=>{for(const [doc,m] of [['cte','57'],['cte-os','67'],['gtve','64']] as const)if(modelos(l,m))registrar(referencias(doc),'referencias','cte_referencia',id,l);});
  ler('dfe_referencia',(l,id)=>{const doc=docRota(l.documento!);if(documentais.includes(doc))registrar(referencias(doc),'referencias','dfe_referencia',id,l);});
  ler('cte_evento',(l,id)=>{for(const [doc,m] of [['cte','57'],['cte-os','67'],['gtve','64']] as const)if(modelos(l,m))registrar(eventos(doc),'eventos','cte_evento',id,l);});
  const nomesEventos=new Map<string,string>();
  ler('dfe_evento',l=>{
    if(l.documento==='nfse'&&l.titulo?.includes('\n')){
      const nome=l.titulo.split('\n').filter(Boolean).at(-1)!;
      if(nome&&!nome.startsWith('Ev.'))nomesEventos.set(l.evento!,nome.replace(/^Evento /,''));
    }
  });
  ler('dfe_evento',(l,id)=>{
    const doc=docRota(l.documento!);if(!documentais.includes(doc))return;
    if(doc==='nfse'){
      const nome=nomesEventos.get(l.evento!)??l.titulo!;
      if(nome)registrar(eventos(doc),nome,'dfe_evento',id,l,undefined,nome);
    }else registrar(eventos(doc),'eventos','dfe_evento',id,l);
  });
  const cronograma=grupo('/nfe/cronograma','NF-e/NFC-e — Cronograma de Notas Técnicas',false);
  ler('nfe_cronograma',(l,id)=>registrar(cronograma,'cronograma','nfe_cronograma',id,l));
  const domin=grupo('/nfe/codigos-de-campo','NF-e — Tabelas auxiliares',false);
  const mun=grupo('/nfe/codigo-municipio','NF-e — Códigos de município',false);
  const pag=grupo('/nfe/meios-de-pagamento','NF-e — Meios de pagamento',false);
  const comb=grupo('/nfe/combustiveis','NF-e — Combustíveis',false);
  ler('nfe_dominio',(l,id)=>{
    const g=l.tabela==='cmun'?mun:['tpag','tband'].includes(l.tabela!)?pag:/anp|combustivel|biocombustivel/.test(l.tabela!)?comb:domin;
    registrar(g,'tabela','nfe_dominio',id,l);
  });
  const abi=grupo('/nfe-abi/codigos','NF-e ABI — Domínios oficiais',false);
  ler('dfe_referencia',(l,id)=>{if(l.documento==='nfabi')registrar(abi,'codigos','dfe_referencia',id,l);});
  const sinief=grupo('/dfe/ajustes-sinief','Ajustes SINIEF',false);
  const sinief26=grupo('/dfe/ajustes-sinief-2026','Ajustes SINIEF 2026',false);
  const nts=grupo('/dfe/notas-tecnicas','Notas Técnicas dos DF-e',false);
  ler('dfe_ato',(l,id)=>{
    if(l.tipo==='sinief'){
      registrar(sinief,'sinief','dfe_ato',id,l);
      if(l.data_ato?.startsWith('2026'))registrar(sinief26,'2026','dfe_ato',id,l);
    }else registrar(nts,'nt','dfe_ato',id,l);
    const doc=docRota(l.documento!);
    if(documentais.includes(doc))registrar(grupo(`/${doc}/atos`,`${RAIZES_DOCUMENTAIS[doc]} — Atos e Notas Técnicas`,false),'atos','dfe_ato',id,l);
  });
  const dereCampos=grupo('/dere/campos','DeRE — Campos');
  for(const t of ['dere_campo','dere_campo_xml'])ler(t,(l,id)=>{if(/^[a-z_][a-z0-9_.-]*$/i.test(l.tag!))registrar(dereCampos,l.tag!,t,id,l);});
  const dereCod=grupo('/dere/codtrib','DeRE — codTrib');
  const gruposDere=grupo('/dere/agrupadores','DeRE — Agrupadores de codTrib',false);
  ler('dere_codtrib',(l,id)=>l.tipo_registro==='agrupador'?registrar(gruposDere,'agrupadores','dere_codtrib',id,l):registrar(dereCod,l.codigo!,'dere_codtrib',id,l));
  ler('dere_correspondencia',(l,id)=>{
    for(const c of new Set([l.codigo_anterior,...(l.codigo_novo??'').split(';').map(x=>x.trim())]))if(c&&fichas.has(`/dere/codtrib/${c}`))registrar(dereCod,c,'dere_correspondencia',id,l);
  });
  const dereErros=grupo('/dere/erros','DeRE — Erros');
  ler('dere_erro',(l,id)=>registrar(dereErros,l.codigo!,'dere_erro',id,l));
  const dereEventos=grupo('/dere/eventos','DeRE — Eventos');
  ler('dere_evento',(l,id)=>registrar(dereEventos,l.evento!,'dere_evento',id,l));
  const dereTab=grupo('/dere/tabelas','DeRE — Tabelas');
  for(const t of ['dere_tabela','dere_tabela_conteudo'])ler(t,(l,id)=>registrar(dereTab,l.tabela!,t,id,l));
  for(const [t,rota,titulo] of [['dere_documento','documentos','Publicações'],['dere_regra','regras','Regras'],['dere_correspondencia','mudancas','Correspondências entre versões'],['dere_entrada_xml','schemas','Entradas XML'],['dere_versao_xml','versoes-xml','Versões XML']]){
    const g=grupo(`/dere/${rota}`,`DeRE — ${titulo}`,false);
    ler(t!,(l,id)=>registrar(g,rota!,t!,id,l));
  }
  const esocialTabelas=grupo('/esocial/tabelas','eSocial — Tabelas');
  const esocialTitulos=new Map<string,string>();
  ler('esocial_tabela',l=>esocialTitulos.set(l.tabela!,l.titulo!));
  function esocialTab(t:string,l:Linha,id:number){
    const titulo=esocialTitulos.get(l.tabela!);
    if(titulo)registrar(esocialTabelas,l.tabela!,t,id,l,`/esocial/${slug(titulo).slice(0,70).replace(/-+$/,'')}`,titulo);
  }
  for(const t of ['esocial_tabela','esocial_item','esocial_fpas','esocial_relacao'])ler(t,(l,id)=>{
    esocialTab(t,l,id);
    const sub=eSocialSub[l.tabela!];
    if(sub&&l.codigo)registrar(grupo(`/esocial/${sub}`,`eSocial — ${sub}`),l.codigo,t,id,l);
    if(t==='esocial_fpas'&&l.codigo_fpas)registrar(grupo('/esocial/fpas','eSocial — FPAS'),l.codigo_fpas,t,id,l);
  });
  const esocEd=grupo('/esocial/edicoes','eSocial — Edições',false);ler('esocial_edicao',(l,id)=>registrar(esocEd,'edicoes','esocial_edicao',id,l));
  const natureza=grupo('/efd-reinf/natureza','EFD-Reinf — Natureza de rendimentos');
  const reinfGrupos:Record<string,ColecaoDocumental>={};
  for(const t of ['01','R-4010','R-4020','R-4040','R-4080'])reinfGrupos[t]=grupo('/efd-reinf/'+(t==='01'?'tabela-01':t.toLowerCase()),`EFD-Reinf — ${t==='01'?'Tabela 01':t}`,false);
  for(const t of ['reinf_item','reinf_alteracao'])ler(t,(l,id)=>{
    if(l.codigo)registrar(natureza,l.codigo,t,id,l);
    if(reinfGrupos[l.tabela!])registrar(reinfGrupos[l.tabela!]!,l.tabela!,t,id,l);
  });
  const reinfPub=grupo('/efd-reinf/publicacoes','EFD-Reinf — Publicações e versões',false);
  ler('reinf_publicacao',(l,id)=>registrar(reinfPub,'publicacoes','reinf_publicacao',id,l));
  const ajustes=grupo('/efd-icms-ipi','EFD ICMS/IPI — Tabela 5.1.1 por UF');
  for(const t of ['efd_ajuste_fonte','efd_ajuste','efd_ajuste_manual'])ler(t,(l,id)=>registrar(ajustes,l.uf!,t,id,l));
  const mit=grupo('/dctfweb/mit','DCTFWeb — MIT',false);
  for(const t of ['mit_documento','mit_referencia','mit_leiaute','mit_dominio','mit_esquema_campo'])ler(t,(l,id)=>registrar(mit,'MIT',t,id,l));
  // As mensagens NF-e/NFC-e têm catálogo conjunto. O índice NFC-e aponta às mesmas fichas, com o escopo documentado.
  rejeicoes('nfce').fichas= rejeicoes('nfe').fichas;
  grupo('/dfe/campos','DF-e — Campos XML por documento').fichas=[...fichas.values()].filter(f=>f.grupo.endsWith('/tags-xml')&&raizDa(f.grupo)!=='reforma');
  grupo('/reforma/rejeicoes','RTC — Regras e mensagens com referência a IBS/CBS/RTC').fichas=[...rejeicoesRtc].flatMap(u=>{const f=fichas.get(u);return f?[f]:[];});
  // Uma identidade com significados diferentes por contexto não recebe um deles como título ou resumo (revisão do Plano 4).
  for(const f of fichas.values()){
    const avisos:string[]=[];
    const gr=[...(grafias.get(f.caminho)??[])].sort();
    if(gr.length>1){f.titulo=`${colecoes.get(f.grupo)!.titulo} ${gr.join(' / ')}`;avisos.push(`Identidade com grafias oficiais: ${gr.join(', ')}.`);}
    const ev=[...(codigosEvento.get(f.caminho)??[])].sort((a,b)=>a.localeCompare(b,'pt-BR',{numeric:true}));
    if(ev.length>1){f.titulo=`${f.titulo} — eventos ${ev.join(', ')}`;avisos.push(`Nome comum a códigos de evento distintos: ${ev.join(', ')}.`);}
    const porCtx=[...(contextos.get(f.caminho)?.values()??[])];
    if(new Set(porCtx.map(x=>x.d.replace(/\s+/g,' ').trim().replace(/[\s.;:]+$/,'').toLocaleLowerCase('pt-BR'))).size>1){
      f.descricao='';
      avisos.push(`Esta identidade aparece em ${porCtx.length} contextos oficiais com descrições diferentes; cada registro mostra a sua.`);
    }
    if(avisos.length)f.aviso=avisos.join(' ');
  }
  for(const g of colecoes.values())g.fichas.sort((a,b)=>a.codigo.localeCompare(b.codigo,'pt-BR',{numeric:true}));
  for(const f of fichas.values())f.registros.sort((a,b)=>a.ordem-b.ordem);
  const resultado={colecoes,fichas};cache.set(db,resultado);return resultado;
}

/** Enumeração compartilhada pelas páginas, sitemaps e conferência do orçamento. */
export function rotasDocumentais(c:CatalogoDocumental,raiz:string):RotaDocumental[]{
  const rotas:RotaDocumental[]=[];
  function paginas(base:string,tipo:RotaDocumental['tipo'],grupo:string,n:number){
    for(let pagina=1;pagina<=n;pagina++)rotas.push({tipo,base,raiz,grupo,pagina,paginas:n,caminho:pagina===1?base:`${base}/pagina/${pagina}`});
  }
  if(!['nfse','reforma'].includes(raiz)&&!c.colecoes.has('/'+raiz))paginas('/'+raiz,'raiz','',1);
  for(const g of c.colecoes.values()){
    if(raizDa(g.caminho)!==raiz)continue;
    if(g.lista)paginas(g.caminho,'lista',g.caminho,Math.max(1,Math.ceil(g.fichas.length/LIMITE_LISTA_DOCUMENTAL)));
    for(const f of g.fichas)if(f.grupo===g.caminho)paginas(f.caminho,'ficha',g.caminho,Math.max(1,Math.ceil(f.registros.length/limiteFichaDocumental(g.caminho))));
  }
  return rotas;
}
