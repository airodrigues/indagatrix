import type ExcelJS from 'exceljs';
import * as cheerio from 'cheerio';
import { posix } from 'node:path';
import { dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx,lerZip,textoCelula } from '../util.ts';
import publicacoes from './nfse-documentacao-publicacoes.json' with {type:'json'};
import mensagensPdf from './nfse-mensagens-pdf.json' with {type:'json'};

type Publicacao=typeof publicacoes[number];
type Pacote={arquivos:Record<string,string>;hashes:Record<string,string>};
type Registros={
  dfe_regra:{dados:ReturnType<typeof dfeRegra.esquema.parse>}[];
  dfe_mensagem:{dados:ReturnType<typeof dfeMensagem.esquema.parse>}[];
  dfe_evento:{dados:ReturnType<typeof dfeEvento.esquema.parse>}[];
  dfe_campo_leiaute:{dados:ReturnType<typeof dfeCampoLeiaute.esquema.parse>}[];
  dfe_referencia:{dados:ReturnType<typeof dfeReferencia.esquema.parse>}[];
};
const codigoRetorno=/^(?:[EA]\d{1,5}|\d{3,4})$/;
const texto=(v:ExcelJS.CellValue)=>textoCelula(v).replace(/\r\n?/g,'\n').replace(/[ \t]+(?=\n)/g,'');
const vazio=(v:string)=>!v||v==='-'||v==='–';
const origem=(p:Publicacao,secao:string,linha_fonte:string,evento='')=>({
  documento:p.documento,modelo:'',variante:p.ambiente,edicao_fonte:p.id,tipo_edicao:'documento-primario',
  pagina:p.nome,secao,linha_fonte,evento,situacao_documental:'publicada',url_fonte:p.url,
});
function eventoDoCampo(campo:string,caminho:string):string{
  return /(?:^|\/)e(\d{6})(?:\/|$)/i.exec(campo)?.[1]??/\/e(\d{6})(?:\/|$)/i.exec(caminho)?.[1]??'';
}
function valores(row:ExcelJS.Row,largura:number):string[]{
  return Array.from({length:largura},(_,i)=>texto(row.getCell(i+1).value));
}
function tachados(row:ExcelJS.Row,colunas:number[]):string[]{
  return [...new Set(colunas.flatMap(i=>{
    const c=row.getCell(i+1),v=c.value;
    if(c.font?.strike)return [texto(v)];
    if(v&&typeof v==='object'&&'richText' in v)return v.richText.filter(t=>t.font?.strike).map(t=>t.text);
    return [];
  }).filter(Boolean))];
}
function codigosDaCelula(fonte:string):string[]{
  if(vazio(fonte)||/^E(?:X+|-+)$/i.test(fonte))return [''];
  const codigos=fonte.split(/\s+/).filter(Boolean);
  if(codigos.some(c=>!codigoRetorno.test(c)))throw new Error(`código de retorno desconhecido: ${fonte}`);
  return codigos;
}

/** As células mescladas podem ocultar conteúdo físico distinto da célula mestre. */
function leitorCelulasOriginais(bytes:Uint8Array){
  const zip=lerZip(bytes);
  const ler=(nome:string)=>cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(zip.get(nome)!),{xmlMode:true});
  const shared=zip.has('xl/sharedStrings.xml')?ler('xl/sharedStrings.xml'):undefined;
  const strings=shared?shared('si').map((_,e)=>shared(e).find('t').map((_,t)=>shared(t).text()).get().join('')).get():[];
  const rel=ler('xl/_rels/workbook.xml.rels');
  const caminhos=new Map(rel('Relationship').toArray().map(e=>[rel(e).attr('Id')!,rel(e).attr('Target')!]));
  const workbook=ler('xl/workbook.xml');
  const abas=new Map(workbook('sheet').toArray().map(e=>[workbook(e).attr('name')!,caminhos.get(workbook(e).attr('r:id')!)!]));
  return (aba:string)=>{
    const alvo=abas.get(aba);
    if(!alvo)throw new Error(`arquivo de aba não encontrado: ${aba}`);
    const caminho=alvo.startsWith('/')?alvo.slice(1):posix.normalize(posix.join('xl',alvo));
    const $=ler(caminho),map=new Map<string,string>();
    $('c[r]').each((_,e)=>{
      const c=$(e),v=c.children('v').text(),tipo=c.attr('t');
      const bruto=tipo==='s'&&v?strings[Number(v)]??'':tipo==='inlineStr'?c.find('is t').map((_,t)=>$(t).text()).get().join(''):v;
      if(bruto)map.set(c.attr('r')!,bruto.trim().replace(/\r\n?/g,'\n').replace(/[ \t]+(?=\n)/g,''));
    });
    return map;
  };
}

/** Identifica os cabeçalhos publicados sem percorrer as milhares de colunas formatadas. */
export async function extrairPlanilhaNfse(p:Publicacao,bytes:Uint8Array,r:Registros){
  if(sha256(bytes)!==p.hash)throw new Error(`planilha alterada: ${p.nome}`);
  const wb=await lerXlsx(bytes);
  const lerOriginais=leitorCelulasOriginais(bytes);
  let reconhecidas=0;
  for(const ws of wb.worksheets){
    const secao=ws.name.trim();
    const primeiras=Array.from({length:Math.min(ws.rowCount,8)},(_,i)=>valores(ws.getRow(i+1),64));
    const hRegra=primeiras.findIndex(v=>v.includes('CÓD. ERRO')&&v.includes('REGRAS DE NEGÓCIO'));
    const hLeiaute=primeiras.findIndex(v=>v.includes('CAMPO')&&v.includes('ELE')&&v.includes('CAMINHO NO XML')&&v.includes('TIPO'));
    const catalogo=/^TIPO EVENTOS DE NFSe$/i.test(secao);
    const matriz=/^(?:RN EVENTOSxEVENTOS|ADN-GERACAO_NSU_DFe|NSU DIST\. MUN_CONTRIB|NFS-e_AJUSTE_LEIAUTE|AJUSTE_BC_REPERCUSSÃO)/i.test(secao);
    if(hRegra<0&&hLeiaute<0&&!catalogo&&!matriz)continue;
    reconhecidas++;
    const h=hRegra>=0?hRegra:hLeiaute>=0?hLeiaute:0;
    const cab=primeiras[h]!;
    const largura=Math.max(cab.findLastIndex(v=>!!v)+1,matriz?Math.min(ws.columnCount,64):0);
    const col=(nome:string)=>cab.indexOf(nome);
    const colsRegras=cab.flatMap((c,i)=>c==='REGRAS DE NEGÓCIO'?[i]:[]);
    const colsMsg=cab.flatMap((c,i)=>c==='MSG. ERRO'?[i]:[]);
    if(hRegra>=0&&!colsMsg.length&&['RN_LEIAUTE_CNC','RN_PAR'].includes(secao))colsMsg.push(col('CÓD. ERRO')+1);
    if(hRegra>=0&&(!colsRegras.length||!colsMsg.length))throw new Error(`cabeçalho incompleto: ${p.nome}/${secao}`);
    const originais=hRegra>=0?lerOriginais(ws.name):new Map<string,string>();
    for(let n=h+2;n<=ws.rowCount;n++){
      const row=ws.getRow(n),v=valores(row,largura);
      if(!v.some(x=>!vazio(x)))continue;
      const get=(nome:string)=>v[col(nome)]??'';
      const campo=get('CAMPO'),caminho=get('CAMINHO NO XML'),evento=eventoDoCampo(campo,caminho);
      const base=origem(p,secao,`l${n}`,evento);
      const divergencias:{celula:string;visivel:string;subjacente:string}[]=[];
      if(hRegra>=0){
        const iCodigo=col('CÓD. ERRO'),celula=row.getCell(iCodigo+1),subjacente=originais.get(celula.address)??'';
        if(celula.isMerged&&celula.master.address!==celula.address&&subjacente&&subjacente!==v[iCodigo]){
          divergencias.push({celula:celula.address,visivel:v[iCodigo]??'',subjacente});v[iCodigo]=subjacente;
          for(const i of colsMsg){
            const msg=row.getCell(i+1),valor=originais.get(msg.address)??'';
            if(msg.isMerged&&msg.master.address!==msg.address){
              divergencias.push({celula:msg.address,visivel:v[i]??'',subjacente:valor});v[i]=valor;
            }
          }
        }
      }
      const contexto=JSON.stringify({cabecalhos:primeiras.slice(0,h+1).map(c=>c.slice(0,largura)),valores:v,
        ...(divergencias.length?{celulas_mescladas_divergentes:divergencias}:{})});
      if(hRegra>=0){
        const regra=[...new Set(colsRegras.map(i=>v[i]??'').filter(x=>!vazio(x)))].join('\n');
        const fonte=get('CÓD. ERRO'),aplicacao=get('APLIC.'),efeito=get('EFEITO');
        const mensagem=[...new Set(colsMsg.map(i=>v[i]??'').filter(x=>!vazio(x)))].join('\n');
        if(!regra){
          if(codigoRetorno.test(fonte)){
            r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...base,tipo:'codigo sem condição publicada',codigo:fonte,descricao:mensagem,dados_fonte:contexto})});
            if(mensagem)r.dfe_mensagem.push({dados:dfeMensagem.esquema.parse({...base,cstat:fonte,tipo:'resultado',mensagem,codigo_regra:v[0]??''})});
          }
          continue;
        }
        if(vazio(fonte)&&vazio(aplicacao)&&vazio(efeito)&&!mensagem){
          r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...base,tipo:'nota documental',codigo:v[0]||`l${n}`,descricao:regra,dados_fonte:contexto})});continue;
        }
        const codes=codigosDaCelula(fonte),trechos=tachados(row,[...colsRegras,...colsMsg,col('CÓD. ERRO')]);
        const situacao_documental=trechos.includes(regra)?'tachada':trechos.length?'parcialmente-tachada':'publicada';
        const linhasMensagem=mensagem.split('\n').filter(Boolean);
        for(const [i,cstat] of codes.entries()){
          const local={...base,situacao_documental,linha_fonte:codes.length>1?`l${n}:c${cstat}`:base.linha_fonte};
          const msg=codes.length>1&&linhasMensagem.length===codes.length?linhasMensagem[i]!:mensagem;
          r.dfe_regra.push({dados:dfeRegra.esquema.parse({...local,codigo_regra:v[0]??'',cstat,cstat_fonte:fonte,regra,aplicacao,efeito,mensagem:msg,contexto,trechos_tachados:trechos.join('\n')})});
          if(cstat&&msg)r.dfe_mensagem.push({dados:dfeMensagem.esquema.parse({...local,cstat,tipo:'regra',mensagem:msg,codigo_regra:v[0]??''})});
        }
      }else if(hLeiaute>=0){
        if(vazio(campo)||vazio(get('ELE')))continue;
        r.dfe_campo_leiaute.push({dados:dfeCampoLeiaute.esquema.parse({...base,numero:v[0]??'',campo,pai:caminho,nivel:'',descricao:get('DESCRIÇÃO'),
          ele:get('ELE'),tipo:get('TIPO'),ocorrencia:get('OCOR.'),tamanho:get('TAM.'),dominio:'',expressao:'',
          observacao:[get('NOTAS EXPLICATIVAS'),get('OBSERVAÇÕES DE NEGÓCIO')].filter(x=>!vazio(x)).join('\n')})});
        if(/^LEIAUTE.EVENTO/i.test(secao)&&/^e\d{6}$/i.test(campo)){
          r.dfe_evento.push({dados:dfeEvento.esquema.parse({...base,evento,titulo:get('DESCRIÇÃO'),schema_fonte:'',autor:'',meio:'',local_evento:'',exige_documento:'',contexto})});
        }
      }else if(catalogo){
        if(v[0]?.startsWith('CÓDIGO DO EVENTO:')){
          r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...base,tipo:'nota documental',codigo:`l${n}`,descricao:v[0],dados_fonte:contexto})});continue;
        }
        const codigo=(v[3]??'').replace(/\s+/g,'');
        if(!/^\d{6}$/.test(codigo)||vazio(v[1]??''))throw new Error(`evento de catálogo inválido: ${p.nome}:l${n}`);
        r.dfe_evento.push({dados:dfeEvento.esquema.parse({...base,evento:codigo,titulo:v[2]||v[1],schema_fonte:'',autor:v[6]??'',meio:'',
          local_evento:v[8]??'',exige_documento:v[10]??'',contexto})});
      }else{
        r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...base,tipo:'matriz documental',codigo:v[0]||`l${n}`,descricao:v.filter(x=>!vazio(x)).join('\n'),dados_fonte:contexto})});
      }
    }
  }
  if(!reconhecidas)throw new Error(`nenhuma aba documental reconhecida: ${p.nome}`);
}

export const importadoresNfseDocumentacao:Importador[]=(['nfse','nfsvia'] as const).map(documento=>{
  const docs=publicacoes.filter(p=>p.documento===documento);
  const url=documento==='nfse'?'https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual':'https://www.gov.br/nfse/pt-br/nfs-e-via/documentacao-tecnica';
  const id=`${documento}-documentacao`;
  return {id,nome:`Documentação técnica ${documento==='nfse'?'NFS-e Nacional':'NFS-e Via'}`,orgao:'SE/CGNFS-e',url,formato:'json',ondeRoda:'local',
    tabelas:[dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia],
    async baixar(ctx){
      const pacote:Pacote={arquivos:{},hashes:{}};
      for(const p of docs){
        const b=await baixarUrl(ctx.fetch,p.url,{extensao:p.ext}),hash=sha256(b.bytes);
        if(hash!==p.hash)throw new Error(`publicação alterada: ${p.nome}`);
        pacote.hashes[p.id]=hash;ctx.guardarBrutoAuxiliar?.(id+'-brutos',hash,b);
        if(p.ext==='xlsx')pacote.arquivos[p.id]=Buffer.from(b.bytes).toString('base64');
      }
      return {bytes:Buffer.from(JSON.stringify(pacote),'utf8'),url,extensao:'json'};
    },
    async extrair(b){
      const pacote=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes)) as Pacote;
      const r:Registros={dfe_regra:[],dfe_mensagem:[],dfe_evento:[],dfe_campo_leiaute:[],dfe_referencia:[]};
      for(const p of docs){
        if(pacote.hashes[p.id]!==p.hash)throw new Error(`hash de publicação não conferido: ${p.nome}`);
        const base=origem(p,'Publicação oficial','documento');
        r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...base,tipo:'publicacao',codigo:p.nome,descricao:p.nome,dados_fonte:JSON.stringify({publicacao:p.publicacao,sha256:p.hash,ambiente:p.ambiente})})});
        if(p.ext==='xlsx'){
          if(typeof pacote.arquivos[p.id]!=='string')throw new Error(`planilha ausente: ${p.nome}`);
          await extrairPlanilhaNfse(p,Buffer.from(pacote.arquivos[p.id]!,'base64'),r);
        }
        for(const msg of mensagensPdf.filter(m=>m.nome===p.nome&&m.documento===documento)){
          const local={...origem(p,`Página ${msg.pagina}`,`l${msg.linha}:c${msg.codigo}`),url_fonte:p.url+'#page='+msg.pagina};
          if(msg.mensagem)r.dfe_mensagem.push({dados:dfeMensagem.esquema.parse({...local,cstat:msg.codigo,tipo:'resultado',mensagem:msg.mensagem,codigo_regra:''})});
          if(msg.regra)r.dfe_regra.push({dados:dfeRegra.esquema.parse({...local,codigo_regra:'',cstat:msg.codigo,cstat_fonte:msg.codigo_fonte,regra:msg.regra,aplicacao:'',efeito:msg.efeito,mensagem:msg.mensagem,contexto:JSON.stringify(msg),trechos_tachados:''})});
          r.dfe_referencia.push({dados:dfeReferencia.esquema.parse({...local,tipo:'codigo documental',codigo:msg.codigo,descricao:msg.mensagem||msg.regra,dados_fonte:JSON.stringify(msg)})});
        }
      }
      if(!r.dfe_regra.length||!r.dfe_evento.length||!r.dfe_campo_leiaute.length)throw new Error('documentação NFS-e incompleta');
      return {tabelas:r,rejeitados:[]};
    },
  };
});
