import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { lerCsvTexto,type Coletado,type Data } from '@indagatrix/nucleo';
import { dereDocumento,dereEvento,dereCampo,dereCodtrib,dereErro,dereRegra,dereTabela,dereTabelaConteudo,
  dereCorrespondencia,dereCampoXml,dereEntradaXml,dereVersaoXml } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip,limpar,dataIso } from '../util.ts';
import { extrairCamposXsd } from './nfe-xsd.ts';
import { dsigSemDtd } from './nfse-xsd.ts';
import documentos from './dere-publicacoes.json' with {type:'json'};
import publicacoesNfse from './nfse-xsd-publicacoes.json' with {type:'json'};

const URL_DERE='https://www.cgibs.gov.br/declaracao-de-regimes-especificos-dere';
type Linha=Record<string,string>;
type Transcricao={url:string;hash:string;titulo:string;versao:string;paginas:number;eventos?:Linha[];campos?:Linha[];
  codtrib?:Linha[];erros?:Linha[];regras?:Linha[];tabelas?:Linha[];itens?:Linha[];matriz?:Linha[];data_indice?:string};
type Coletas=Record<string,Coletado<Linha>[]>;
type PacoteXsd={pacote:string;url:string;ambiente:string;versao:string;publicacao:string};
const transcricoes=():Transcricao[]=>JSON.parse(readFileSync(new URL('./dere-transcricao.json',import.meta.url),'utf8'));
const decodificar=(b:Uint8Array)=>new TextDecoder('utf8',{fatal:true}).decode(b);
const normalizar=(s:string)=>limpar(s);

/** Preserva os códigos do CSV em texto, inclusive destinos múltiplos do de-para. */
export function extrairCorrespondenciaDere(tabela:string,depara:string,url:string){
  const codtrib=lerCsvTexto(tabela,';').map(r=>dereCodtrib.esquema.parse({
    versao:'1.4.0',codigo:r.codTrib,tipo_registro:r.codTrib?.length===9?'codigo':'agrupador',
    titulo:r['Título'],descricao:r['Descrição'],dispositivo_legal:r['Dispositivo legal'],
    situacao_versao:r['Situação em relação à versão 1.3.0'],vigencia:'',pagina:'',linha_fonte:'',url_fonte:url,url_apoio:'',
  }));
  const correspondencias=lerCsvTexto(depara,';').map(r=>dereCorrespondencia.esquema.parse({
    versao_anterior:'1.3.0',versao_nova:'1.4.0',codigo_anterior:r.codTrib,titulo_anterior:r['Título na versão 1.3.0'],
    situacao:r['Situação'],numero_reaproveitado:r['Número reaproveitado'],providencia:r['Providência sugerida'],
    codigo_novo:r['Código na versão 1.4.0'],titulo_novo:r['Título do código na versão 1.4.0'],orientacao:r['Orientação'],url_fonte:url,
  }));
  const novos=new Set(codtrib.filter(r=>r.tipo_registro==='codigo').map(r=>r.codigo));
  for(const r of correspondencias){
    for(const codigo of r.codigo_novo.split(';').map(s=>s.trim()).filter(Boolean)){
      if(!novos.has(codigo))throw new Error(`destino codTrib ausente: ${codigo}`);
    }
  }
  if(new Set(codtrib.map(r=>r.codigo)).size!==codtrib.length||
     new Set(correspondencias.map(r=>r.codigo_anterior)).size!==correspondencias.length)throw new Error('identidade codTrib duplicada');
  return {codtrib,correspondencias};
}

/** Agrupadores são repetidos em seções do Anexo I; todas as referências de página são preservadas. */
function consolidarCodtrib(r:Transcricao):Linha[]{
  const porCodigo=new Map<string,Linha>();
  for(const c of r.codtrib??[]){
    const existente=porCodigo.get(c.codigo!);
    if(existente){
      if(c.codigo!.length===9||existente.titulo!==c.titulo)throw new Error(`codTrib divergente: ${r.versao} ${c.codigo}`);
      existente.pagina+=';'+c.pagina;
      existente.linha_fonte+=';'+c.linha_fonte;
      continue;
    }
    porCodigo.set(c.codigo!,dereCodtrib.esquema.parse({...c,versao:r.versao,tipo_registro:c.codigo!.length===9?'codigo':'agrupador',
      situacao_versao:'',url_fonte:r.url,url_apoio:''}));
  }
  return [...porCodigo.values()];
}

export function extrairTranscricaoDere(r:Transcricao):Coletas {
  const base={versao:r.versao,url_fonte:r.url};
  return {
    dere_evento:(r.eventos??[]).map(x=>({dados:dereEvento.esquema.parse({...x,...base})})),
    dere_campo:(r.campos??[]).map(x=>({dados:dereCampo.esquema.parse({...x,...base})})),
    dere_codtrib:consolidarCodtrib(r).map(dados=>({dados,
      ...(dados.vigencia?{vigencia_inicio:dataIso(dados.vigencia) as Data}:{})})),
    dere_erro:(r.erros??[]).map(x=>({dados:dereErro.esquema.parse({...x,...base})})),
    dere_regra:(r.regras??[]).map(x=>({dados:dereRegra.esquema.parse({...x,...base})})),
    dere_tabela:(r.tabelas??[]).map(x=>({dados:dereTabela.esquema.parse({...x,...base})})),
    dere_tabela_conteudo:(r.itens??[]).map(x=>({dados:dereTabelaConteudo.esquema.parse({...x,...base})})),
    dere_versao_xml:(r.matriz??[]).map(x=>({dados:dereVersaoXml.esquema.parse({...x,...base,data_indice:r.data_indice})})),
  };
}

/** A correspondência com o número de evento deriva da tag declarada no leiaute. */
function mapaEventos(coletas:Coletas):Map<string,string>{
  const candidatos=new Map<string,Set<string>>();
  for(const {dados:c} of coletas.dere_campo??[]){
    if(c.numero!=='2'||c.pai!=='DeRE')continue;
    if(!candidatos.has(c.tag!))candidatos.set(c.tag!,new Set());
    candidatos.get(c.tag!)!.add(c.evento!);
  }
  return new Map([...candidatos].filter(([,ids])=>ids.size===1).map(([tag,ids])=>[tag,[...ids][0]!]));
}

export function extrairXsdDere(arquivos:Map<string,Uint8Array>,p:PacoteXsd,eventos:Map<string,string>){
  const campos=[],entradas=[];
  for(const [entrada,bytes] of arquivos){
    if(!entrada.toLowerCase().endsWith('.xsd')||/xmldsig/i.test(entrada))continue;
    const $=cheerio.load(decodificar(bytes),{xmlMode:true});
    const raiz=$.root().children().first();
    if(!raiz.children().toArray().some(e=>e.name.split(':').at(-1)==='element'))continue;
    const ocorrencias=extrairCamposXsd(arquivos,entrada);
    const candidatos=new Set(ocorrencias.filter(c=>c.caminho===`/DeRE/${c.tag}`).map(c=>eventos.get(c.tag)).filter(Boolean));
    const evento=candidatos.size===1?[...candidatos][0]!:'';
    const versao_entrada=raiz.attr('targetNamespace')?.match(/\/v(\d+)[_.](\d+)[_.](\d+)$/)?.slice(1).join('.')??
      entrada.match(/v[.\s]*(\d+)[_.](\d+)[_.](\d+)/i)?.slice(1).join('.')??'';
    const base={pacote:p.pacote,entrada,evento,versao_entrada,versao_documental:p.versao,publicacao:p.publicacao,ambiente:p.ambiente,url_fonte:p.url};
    campos.push(...ocorrencias.map(c=>dereCampoXml.esquema.parse({...c,...base,notas_tecnicas:''})));
    const irregularidades=[];
    if(raiz.children().toArray().some(e=>e.name.split(':').at(-1)==='element'&&($(e).attr('minOccurs')!==undefined||$(e).attr('maxOccurs')!==undefined)))
      irregularidades.push('A declaração global da raiz contém minOccurs/maxOccurs indevidos.');
    const comprimentosInvalidos=$('[value]').toArray().filter(e=>e.name.split(':').at(-1)==='length'&&!/^\d+$/.test($(e).attr('value')??''));
    for(const e of comprimentosInvalidos)irregularidades.push(`Faceta length publicada com valor inválido: ${$(e).attr('value')}.`);
    entradas.push(dereEntradaXml.esquema.parse({...base,estado:'extraida',
      observacao:['Dependência XMLDSig externa ao ZIP, obtida de W3C e conferida por SHA-256.',...irregularidades].join(' ')}));
  }
  if(!entradas.length)throw new Error(`sem entradas XSD: ${p.pacote}`);
  return {campos,entradas};
}

const definicoes=[dereDocumento,dereEvento,dereCampo,dereCodtrib,dereErro,dereRegra,dereTabela,dereTabelaConteudo,
  dereCorrespondencia,dereCampoXml,dereEntradaXml,dereVersaoXml];
type Manifesto={documentos:{url:string;hash:string}[];zips:Record<string,string>;dependencia:string};

export const importadorDere:Importador={
  id:'cgibs-dere',nome:'DeRE — documentos, codTrib, mensagens e schemas oficiais',orgao:'RFB / CGIBS',url:URL_DERE,
  formato:'pdf/zip',ondeRoda:'local',tabelas:definicoes,fixtureOpcional:true,atualizacaoSeparada:'cgibs-dere',
  async baixar(ctx){
    const indice=await baixarUrl(ctx.fetch,URL_DERE,{extensao:'html'});
    const $=cheerio.load(decodificar(indice.bytes));
    const links=new Set($('a[href]').toArray().filter(e=>/\(\.(pdf|zip)\s/i.test($(e).text())).map(e=>new URL($(e).attr('href')!,URL_DERE).href));
    if(links.size!==documentos.length||documentos.some(p=>!links.has(p.url)))throw new Error('índice DeRE alterado; conferir as novas publicações');
    ctx.guardarBrutoAuxiliar?.('cgibs-dere-indice',sha256(indice.bytes),indice);
    const bruto:Manifesto={documentos:[],zips:{},dependencia:''};
    for(const p of documentos){
      const b=await baixarUrl(ctx.fetch,p.url,{extensao:p.ext});
      const hash=sha256(b.bytes);
      if(hash!==p.hash)throw new Error(`publicação alterada: ${p.titulo}`);
      ctx.guardarBrutoAuxiliar?.('cgibs-dere-publicacoes',hash,b);
      bruto.documentos.push({url:p.url,hash});
      if(p.ext==='zip')bruto.zips[p.url]=Buffer.from(b.bytes).toString('base64');
    }
    const dep=await baixarUrl(ctx.fetch,publicacoesNfse.dependencia.url,{extensao:'xsd'});
    if(sha256(dep.bytes)!==publicacoesNfse.dependencia.hash)throw new Error('XMLDSig W3C alterado');
    ctx.guardarBrutoAuxiliar?.('cgibs-dere-dependencias',sha256(dep.bytes),dep);
    bruto.dependencia=Buffer.from(dep.bytes).toString('base64');
    return {url:URL_DERE,extensao:'json',bytes:Buffer.from(JSON.stringify(bruto),'utf8')};
  },
  async extrair(b){
    const bruto=JSON.parse(decodificar(b.bytes)) as Manifesto;
    if(bruto.documentos.length!==documentos.length)throw new Error('pacote documental incompleto');
    const coletas:Coletas=Object.fromEntries(definicoes.map(d=>[d.nome,[]]));
    for(const p of documentos){
      if(!bruto.documentos.some(d=>d.url===p.url&&d.hash===p.hash))throw new Error(`publicação não conferida: ${p.titulo}`);
      coletas.dere_documento!.push({dados:dereDocumento.esquema.parse({titulo:p.titulo,versao:p.versao,tipo:p.tipo,
        ambiente:p.ambiente,publicacao:p.publicacao,paginas:p.paginas??'',sumario:p.sumario??'',sha256:p.hash,url_fonte:p.url})});
    }
    for(const r of transcricoes()){
      if(!bruto.documentos.some(p=>p.url===r.url&&p.hash===r.hash))throw new Error(`transcrição sem fonte conferida: ${r.titulo}`);
      for(const [nome,registros] of Object.entries(extrairTranscricaoDere(r)))coletas[nome]!.push(...registros);
    }
    const dependencia=Buffer.from(bruto.dependencia,'base64');
    if(sha256(dependencia)!==publicacoesNfse.dependencia.hash)throw new Error('XMLDSig sem hash conferido');
    const dsig=dsigSemDtd(dependencia);
    const eventos=mapaEventos(coletas);
    for(const p of documentos.filter(x=>x.ext==='zip')){
      const bytes=Buffer.from(bruto.zips[p.url]!,'base64');
      if(sha256(bytes)!==p.hash)throw new Error(`ZIP divergente: ${p.titulo}`);
      const arquivos=lerZip(bytes);
      if(p.tipo==='correspondencia'){
        const arquivoTabela=[...arquivos].find(([nome])=>nome.includes('Tabela 11')&&nome.endsWith('.csv'));
        const arquivoDepara=[...arquivos].find(([nome])=>nome.includes('De-para')&&nome.endsWith('.csv'));
        if(!arquivoTabela||!arquivoDepara)throw new Error('arquivos CSV do codTrib ausentes');
        const dados=extrairCorrespondenciaDere(decodificar(arquivoTabela[1]),decodificar(arquivoDepara[1]),p.url);
        const atuais=new Map(coletas.dere_codtrib!.filter(c=>c.dados.versao==='1.4.0').map(c=>[c.dados.codigo,c.dados]));
        const anteriores=new Map(coletas.dere_codtrib!.filter(c=>c.dados.versao==='1.3.0'&&c.dados.tipo_registro==='codigo').map(c=>[c.dados.codigo,c.dados]));
        if(atuais.size!==dados.codtrib.length||anteriores.size!==dados.correspondencias.length)throw new Error('cobertura codTrib PDF/CSV divergente');
        for(const c of dados.codtrib){
          const pdf=atuais.get(c.codigo);
          if(!pdf||c.tipo_registro==='codigo'&&normalizar(pdf.titulo!)!==normalizar(c.titulo))throw new Error(`codTrib PDF/CSV divergente: ${c.codigo}`);
          // A tabela auxiliar oficial fornece os textos em CSV; a vigência e a página vêm do Anexo I.
          Object.assign(pdf,{titulo:c.titulo,descricao:c.descricao,dispositivo_legal:c.dispositivo_legal,situacao_versao:c.situacao_versao,url_apoio:p.url});
        }
        for(const c of dados.correspondencias){
          const pdf=anteriores.get(c.codigo_anterior);
          if(!pdf||normalizar(pdf.titulo!)!==normalizar(c.titulo_anterior))throw new Error(`codTrib anterior divergente: ${c.codigo_anterior}`);
        }
        coletas.dere_correspondencia!.push(...dados.correspondencias.map(dados=>({dados})));
      } else {
        arquivos.set('xmldsig-core-schema.xsd',dsig);
        const r=extrairXsdDere(arquivos,p,eventos);
        coletas.dere_campo_xml!.push(...r.campos.map(dados=>({dados})));
        coletas.dere_entrada_xml!.push(...r.entradas.map(dados=>({dados})));
      }
    }
    const matrizes=[
      {data:'2026-12-04',producao:'producao-2026-12-04',restrita:'restrita-2026-11-30',documentacao:'1.4.0'},
      {data:'2026-12-15',producao:'producao-2026-12-04',restrita:'restrita-2026-12-15',documentacao:'1.4.0'},
    ] as const;
    for(const matriz of matrizes){
      const linhas=coletas.dere_versao_xml!.filter(c=>c.dados.data_indice===matriz.data);
      for(const ambiente of ['producao','restrita','documentacao'] as const){
        const esperados=new Set(linhas.filter(c=>/^\d/.test(c.dados[ambiente]!)).map(c=>`${c.dados.esquema}:${c.dados[ambiente]}`));
        const obtidos=new Set(coletas.dere_entrada_xml!.filter(c=>c.dados.pacote===matriz[ambiente]).map(c=>
          `${c.dados.entrada!.replace(/-v\d+_\d+_\d+\.xsd$/,'')}:${c.dados.versao_entrada}`));
        if(esperados.size!==obtidos.size||[...esperados].some(c=>!obtidos.has(c)))
          throw new Error(`matriz XSD divergente: ${matriz.data} ${ambiente}`);
      }
    }
    return {tabelas:coletas,rejeitados:[]};
  },
};
