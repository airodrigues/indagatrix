import ExcelJS from 'exceljs';
import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { stMvaDocumento, stMvaItem, stMvaValor, stMvaFonte, ufsBrasil } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { lerXlsx, limpar, textoCelula } from '../util.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import { extrairPublicacoesUf } from './confaz-st.ts';
import fontes from './st-mva-fontes.json' with {type:'json'};
import transcricoesXls from './st-mva-xls.json' with {type:'json'};
import transcricaoPb from './st-mva-pb.json' with {type:'json'};

type Origem='pnst'|'combustivel'|'estadual';
type Publicacao={uf:string;url:string;versao:string;inicio:string};
type LinhaDoc=ReturnType<typeof stMvaDocumento.esquema.parse>;
type LinhaItem=ReturnType<typeof stMvaItem.esquema.parse>;
type LinhaValor=ReturnType<typeof stMvaValor.esquema.parse>;
type Unidade='percentual'|'BRL'|'';
type LinhaCelula={col:number;texto:string;formato:string;numerica?:boolean;link?:string;calculado?:boolean;erro?:string};
type LinhaAba={linha:number;celulas:LinhaCelula[]};
const hash=(v:unknown)=>sha256(Buffer.from(JSON.stringify(v),'utf8')).slice(0,24);
const norm=(s:string)=>limpar(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase();
const PNST='https://www.confaz.fazenda.gov.br/legislacao/portal-nacional-da-substituicao-tributaria';
const MVA='https://www.confaz.fazenda.gov.br/legislacao/substituicao-tributaria/combustiveis/mva';

function dataValida(texto:string):string {
  const s=texto.trim();
  const m=/(?<!\d)(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4}|\d{2})(?!\d)/g;
  const candidatas=[...s.matchAll(m)].map(x=>`${x[3]!.length===2?'20'+x[3]:x[3]}-${x[2]!.padStart(2,'0')}-${x[1]!.padStart(2,'0')}`);
  const iso=/\b\d{4}-\d{2}-\d{2}\b/.exec(s)?.[0];
  if(iso)candidatas.push(iso);
  return candidatas.find(x=>{const d=new Date(x+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===x;})??'';
}

/** Converte apenas uma unidade expressa no cabeçalho, texto ou formato da célula.
 * O arredondamento de ponto flutuante da planilha não cria uma nova taxa calculada. */
export function normalizarValorMva(raw:string,formato:string,unidade:Unidade,numerica=true):{valor:string;estado:'numerico'|'texto'|'sem-valor'}{
  let s=raw.trim();
  if(!s||/^[-–—]$/.test(s))return {valor:'',estado:'sem-valor'};
  const explicitoPercentual=/%$/.test(s);
  const explicitoReal=/^R\$\s*/i.test(s);
  const formatadoPercentual=numerica&&/%/.test(formato);
  const formatoPontos=formato==='pontos-percentuais';
  if(unidade==='percentual'&&!explicitoPercentual&&!formatadoPercentual&&!formatoPontos)return {valor:'',estado:'texto'};
  if(!unidade|| (unidade==='BRL'&&(explicitoPercentual||formatadoPercentual)))return {valor:'',estado:'texto'};
  if(explicitoReal)s=s.replace(/^R\$\s*/i,'');
  if(explicitoPercentual)s=s.slice(0,-1).trim();
  if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');
  if(!/^-?\d+(?:\.\d+)?$/.test(s))return {valor:'',estado:'texto'};
  const n=Number(s);
  if(!Number.isFinite(n))return {valor:'',estado:'texto'};
  const valor=unidade==='percentual'&&formatadoPercentual&&!explicitoPercentual?Number((n*100).toPrecision(14)):n;
  return {valor:String(valor),estado:'numerico'};
}

function celulas(row:ExcelJS.Row, somenteMestres=false):LinhaCelula[]{
  const cells:LinhaCelula[]=[];
  row.eachCell(c=>{
    if(somenteMestres&&c.isMerged&&c.address!==c.master.address)return;
    const texto=textoCelula(c.value),v=c.value;
    const erro=v&&typeof v==='object'&&'error' in v?String(v.error):undefined;
    if(!texto&&!erro)return;
    const link=c.hyperlink;
    const numerica=typeof v==='number'||Boolean(v&&typeof v==='object'&&'result' in v&&typeof v.result==='number');
    cells.push({col:Number(c.col),texto,formato:c.numFmt??'',...(numerica?{numerica:true}:{}),...(link?{link}:{}),...(c.formula?{calculado:true}:{}),...(erro?{erro}:{})});
  });
  return cells;
}
function linhasReais(ws:ExcelJS.Worksheet):LinhaAba[]{
  const rows:LinhaAba[]=[];
  ws.eachRow(r=>{const c=celulas(r,true);if(c.length)rows.push({linha:r.number,celulas:c});});
  return rows;
}
const textoLinha=(r:LinhaAba)=>r.celulas.map(c=>c.texto).join(' | ');
function meta(ws:ExcelJS.Worksheet, p:Publicacao) {
  const iniciais:Array<string>=[];
  const limite=/\.xls$/i.test(p.url)?12:8;
  for(let i=1;i<=Math.min(ws.rowCount,limite);i++)iniciais.push(celulas(ws.getRow(i),true).map(c=>c.texto).join(' '));
  const inicial=iniciais.join('\n');
  const nomes=Object.keys(nomesUfs).sort((a,b)=>b.length-a.length).join('|');
  const ufFonte=new RegExp(`DESTINATARIA\\s*\\/\\s*DECLARANTE\\s*:\\s*(${nomes}|[A-Z]{2})(?![A-Z])`,'i').exec(norm(inicial))?.[1]??'';
  const versao=/VERS[ÃA]O\s*:\s*(\d+)/i.exec(inicial)?.[1]??'';
  const linhaInicio=iniciais.find(r=>/EFEITOS\s+A\s+PARTIR/i.test(r));
  const inicio=linhaInicio?dataValida(linhaInicio):'';
  return {ufFonte,versao:versao||p.versao,inicio,titulo:limpar(iniciais.find(r=>/\bANEXO\b.*SEGMENTO/i.test(r))??ws.name)};
}
const nomesUfs:Record<string,string>={
  ACRE:'AC',ALAGOAS:'AL',AMAZONAS:'AM',AMAPA:'AP',BAHIA:'BA',CEARA:'CE','DISTRITO FEDERAL':'DF','ESPIRITO SANTO':'ES',GOIAS:'GO',MARANHAO:'MA',
  'MINAS GERAIS':'MG','MATO GROSSO DO SUL':'MS','MATO GROSSO':'MT',PARA:'PA',PARAIBA:'PB',PERNAMBUCO:'PE',PIAUI:'PI',PARANA:'PR','RIO DE JANEIRO':'RJ',
  'RIO GRANDE DO NORTE':'RN',RONDONIA:'RO',RORAIMA:'RR','RIO GRANDE DO SUL':'RS','SANTA CATARINA':'SC',SERGIPE:'SE','SAO PAULO':'SP',TOCANTINS:'TO',
};
function conferirUf(ufFonte:string,uf:string) {
  if(!ufFonte)return false;
  const declarado=nomesUfs[norm(ufFonte)]??norm(ufFonte);
  // Alguns formulários têm o nome e a versão lado a lado. Identidade explícita deve corresponder à UF.
  if(declarado!==uf)throw new Error(`UF declarada divergente: ${ufFonte} / ${uf}`);
  return true;
}
function base(p:Publicacao,tipo_fonte:Origem,codigo:string,versao:string,inicio_fonte:string){
  return {uf:p.uf,tipo_fonte,codigo,url_fonte:p.url,versao,inicio_fonte};
}
function cestLista(raw:string):string[]{
  const tokens=raw.trim().split(/[\s;,]+/).filter(Boolean);
  if(!tokens.length||tokens.some(x=>!/^\d{2}\.\d{3}\.\d{2}$|^\d{7}$/.test(x)))return [];
  return [...new Set(tokens.map(x=>x.replace(/\./g,'')))];
}
function indicesCab(cab:LinhaCelula[],regex:RegExp):number{
  return cab.find(c=>regex.test(norm(c.texto)))?.col??0;
}
function valorCel(r:LinhaCelula[],col:number):string{return limpar(r.find(c=>c.col===col)?.texto??'');}
function tituloValor(h:string):{modalidade:string;unidade:Unidade;aliquota_referencia:string;grupo:string}|null{
  const n=norm(h).replace(/_/g,' ');
  if(/^ESPECIFICAC/.test(n))return null;
  const ref=/(\d+(?:[,.]\d+)?)\s*%/.exec(n)?.[1]??'';
  const grupo=/\b(?:MVA\s*[- ]?ST|PFC|PMPF|ALI[Q\.]*(?:UOTA)?[.,]?\s+INTERNA)\s*(?:ORIGINAL\s*)?(\d+)\b/.exec(n)?.[1]??'';
  if(/^MVA\b/.test(n)){
    const modalidade=/ORIGINAL/.test(n)?'mva-original':/AJUSTAD|INTERESTADUAL|ALIQUOTA DE [47]|ALIQUOTA DE 12|SIGNATARIO/i.test(n)?'mva-ajustada':ref?'mva-especifica':'mva-original';
    return {modalidade,unidade:'percentual',aliquota_referencia:ref.replace(',','.'),grupo};
  }
  if(/^PMPF\b/.test(n))return {modalidade:'pmpf',unidade:'BRL',aliquota_referencia:'',grupo};
  if(/^PFC\b|^PRECO FINAL/.test(n))return {modalidade:'preco-final',unidade:'BRL',aliquota_referencia:'',grupo};
  if(/^PAUTA\b/.test(n))return {modalidade:'pauta',unidade:'BRL',aliquota_referencia:'',grupo};
  if(/^ALI[Q\.]*(?:UOTA)?[.,]?\s+INTERNA/.test(n))return {modalidade:'aliquota-interna',unidade:'percentual',aliquota_referencia:'',grupo};
  return null;
}
function especificacao(cab:LinhaCelula[],r:LinhaCelula[],info:NonNullable<ReturnType<typeof tituloValor>>):string{
  const prefixo=info.modalidade.startsWith('mva')?'MVA':info.modalidade==='preco-final'?'PFC':info.modalidade==='pmpf'?'PMPF':'ALIQ';
  const candidatas=cab.filter(c=>norm(c.texto).startsWith('ESPECIFICAC')&&norm(c.texto).includes(prefixo));
  const c=candidatas.find(c=>info.grupo&&new RegExp('\\b'+info.grupo+'\\b').test(c.texto))??(candidatas.length===1?candidatas[0]:undefined);
  return c?valorCel(r,c.col):'';
}
function valorLinha(p:Publicacao,item:LinhaItem,col:LinhaCelula,h:string,info:NonNullable<ReturnType<typeof tituloValor>>,condicao:string,formato=col.formato):Coletado<LinhaValor>{
  const n=normalizarValorMva(col.texto,formato,info.unidade,Boolean(col.numerica));
  const dados=stMvaValor.esquema.parse({...base(p,item.tipo_fonte as Origem,hash([item.codigo,col.col,h]),item.versao,item.inicio_fonte),
    item_codigo:item.codigo,cest:item.cest,segmento:item.segmento,coluna:String(col.col),modalidade:info.modalidade,aliquota_referencia:info.aliquota_referencia,
    condicao:limpar(condicao),rotulo:limpar(h),valor_fonte:limpar(col.texto),formato_fonte:col.formato,valor:n.valor,unidade:info.unidade,estado:n.estado});
  return {dados};
}

/** Cada linha conserva todas as células originais, e cada valor recuperável aponta para a linha. */
export async function extrairPlanilhaPnst(bytes:Uint8Array,p:Publicacao):Promise<ResultadoExtracao>{
  const wb=await lerXlsx(bytes);
  const documentos:Coletado<LinhaDoc>[]=[],itens:Coletado<LinhaItem>[]=[],valores:Coletado<LinhaValor>[]=[];
  let confirmouUf=false;
  for(const ws of wb.worksheets){
    const m=meta(ws,p),rows=linhasReais(ws);
    if(!rows.length)continue;
    const modelo=/leiaute|layout|orienta/i.test(ws.name);
    const ufDeclarada=nomesUfs[norm(m.ufFonte)]??norm(m.ufFonte);
    const divergente=Boolean(ufDeclarada&&ufDeclarada!==p.uf);
    if(!modelo&&!divergente)confirmouUf=conferirUf(m.ufFonte,p.uf)||confirmouUf;
    let cab:LinhaCelula[]=[];
    const rCab=rows.find(r=>r.linha<=40&&indicesCab(r.celulas,/^CEST(?:\s*\(\d+\))?$/));
    if(rCab&&!modelo&&!divergente)cab=celulas(ws.getRow(rCab.linha));
    const cCest=indicesCab(cab,/^CEST(?:\s*\(\d+\))?$/);
    const cDesc=indicesCab(cab,/^DESCRI(CAO|CAO CEST|CAO DO CODIGO CEST|CAO PRODUTO)/);
    const cNcm=indicesCab(cab,/^N(CM|BM)(?:\b|\/)/);
    const cItem=indicesCab(cab,/^ITEM$/);
    const cInterna=indicesCab(cab,/^OP[., ]*INTERNA/);
    const docCodigo=hash([p.url,ws.name]);
    const notas:LinhaAba[]=[];
    // Segundo nível do cabeçalho de MVA ajustada, publicado em PI/SE.
    const sub=rCab?rows.find(r=>r.linha===rCab.linha+1):undefined;
    if(sub&&cab.some(c=>/AJUSTADA A ALIQUOTA/.test(norm(c.texto)))){
      const subCompleto=celulas(ws.getRow(sub.linha));
      cab=cab.map(c=>{
        if(!/AJUSTADA A ALIQUOTA/.test(norm(c.texto)))return c;
        const v=subCompleto.find(x=>x.col===c.col);
        if(!v)return c;
        const n=normalizarValorMva(v.texto,v.formato,'percentual');
        const texto=norm(v.texto)==='ORIGINAL'?'MVA-ST ORIGINAL':n.estado==='numerico'?c.texto+' '+n.valor+'%':c.texto+' '+v.texto;
        return {...c,texto};
      });
    }
    for(const row of rows){
      if(!cCest||row.linha<=rCab!.linha|| (sub?.linha===row.linha&&cab.some(c=>/AJUSTADA A ALIQUOTA/.test(norm(c.texto))))){notas.push(row);continue;}
      const r=celulas(ws.getRow(row.linha));
      const raw=valorCel(r,cCest),cests=cestLista(raw),item=valorCel(r,cItem),descricao=valorCel(r,cDesc);
      const temValores=cab.some(c=>tituloValor(c.texto)&&valorCel(r,c.col));
      const linhaMaterial=cests.length>0||(raw&&/^\d+(?:[.,]\d+)?$/.test(item)&&temValores&&norm(raw)!=='CEST');
      if(!linhaMaterial){notas.push(row);continue;}
      const segmento=cests.length&&cests.every(x=>x.slice(0,2)===cests[0]!.slice(0,2))?cests[0]!.slice(0,2):'';
      const acordos=cab.filter(c=>/^(?:TODAS?\s+UF|UF\b|[A-Z]{2}(?:\s*[,;]|$))/.test(norm(c.texto))&&!/^(CEST|ITEM|NCM|MVA|PFC)$/.test(norm(c.texto)))
        .map(c=>({origem:c.texto,ato:valorCel(r,c.col)})).filter(a=>a.ato);
      const codigo=hash([docCodigo,item,raw,row.linha]);
      const dados=stMvaItem.esquema.parse({...base(p,'pnst',codigo,m.versao,m.inicio),documento:docCodigo,aba:ws.name,linha:String(row.linha),
        item,cest:cests.length===1?cests[0]:'',cest_fonte:raw,cests:JSON.stringify(cests),segmento,ncm_fonte:valorCel(r,cNcm),descricao,
        interna_fonte:valorCel(r,cInterna),acordos_fonte:JSON.stringify(acordos),condicao:'',colunas_fonte:JSON.stringify(r)});
      itens.push({dados});
      for(const h of cab){
        const info=tituloValor(h.texto),c=r.find(x=>x.col===h.col);
        if(!info||!c)continue;
        valores.push(valorLinha(p,dados,c,h.texto,info,especificacao(cab,r,info)));
      }
    }
    const excluida=/\(excl\.|exclu[ií]d/i.test(ws.name)||(!cCest&&/SAI[U]? DO REGIME|EXCLUSAO DO REGIME/i.test(norm(notas.map(textoLinha).join(' '))));
    const situacao=modelo?'leiaute':divergente?'nao-reconhecida':excluida?'exclusao':cCest?'tabela':p.uf==='RS'?'referencia':'nao-reconhecida';
    documentos.push({dados:stMvaDocumento.esquema.parse({...base(p,'pnst',docCodigo,m.versao,m.inicio),aba:ws.name,titulo:m.titulo,
      uf_declarada:ufDeclarada,versao_indice:p.versao,inicio_indice:p.inicio,situacao,cabecalho_fonte:JSON.stringify(cab),notas_fonte:JSON.stringify(notas)})});
  }
  if(!confirmouUf||!documentos.length||(!itens.length&&p.uf!=='RS'))throw new Error('Planilha PNST sem identidade ou conteúdo confirmado: '+p.uf);
  return {tabelas:{st_mva_documento:documentos,st_mva_item:itens,st_mva_valor:valores},rejeitados:[]};
}

export function selecionarPublicacaoCombustivel(html:string,url:string):{url:string;versao:string;inicio:string;rotulo:string}{
  const $=cheerio.load(html);
  const candidatos=$('#content-core a[href]').toArray().map(a=>{
    const rotulo=limpar($(a).text()),link=new URL($(a).attr('href')!,url);
    return {url:link.href,versao:/\b[vV]?(\d{3})\b/.exec(rotulo)?.[1]??'',inicio:dataValida(rotulo),rotulo};
  }).filter(x=>x.inicio&&/\.xlsx?(?:$|\/)/i.test(x.url)&&new URL(x.url).hostname==='www.confaz.fazenda.gov.br');
  candidatos.sort((a,b)=>b.inicio.localeCompare(a.inicio)||b.versao.localeCompare(a.versao));
  if(!candidatos.length)throw new Error('Planilha de combustíveis não localizada: '+url);
  return candidatos[0]!;
}

type ColunaCombustivel={col:number;produto:string;operacao:string;aliquota:string};
/** O ato de combustíveis publica uma grade por tipo de remetente, produto e operação.
 * Conserva as edições antigas como observações documentais, inclusive as da monofasia superveniente. */
export async function extrairPlanilhaCombustivel(bytes:Uint8Array,p:Publicacao):Promise<ResultadoExtracao>{
  const wb=await lerXlsx(bytes);
  const documentos:Coletado<LinhaDoc>[]=[],itens:Coletado<LinhaItem>[]=[],valores:Coletado<LinhaValor>[]=[];
  for(const ws of wb.worksheets){
    const rows=linhasReais(ws);
    if(!rows.length)continue;
    const m=meta(ws,p);
    if(m.ufFonte)conferirUf(m.ufFonte,p.uf);
    const docCodigo=hash([p.url,ws.name]);
    let contexto='',colunas:ColunaCombustivel[]=[],colUf=0;
    const notas:LinhaAba[]=[];
    for(let i=0;i<rows.length;i++){
      const row=rows[i]!,texto=textoLinha(row);
      const secao=row.celulas.find(c=>/^(?:APENDICE|ANEXO)\s+[IVX]+\s*[-–]/.test(norm(c.texto)));
      if(secao){contexto=secao.texto;colunas=[];notas.push(row);continue;}
      if(!contexto){notas.push(row);continue;}
      const r=celulas(ws.getRow(row.linha));
      const operacoes=r.filter(c=>/^(INTERNAS?|INTERESTADUAIS|IMPORTACAO)$/.test(norm(c.texto)));
      if(operacoes.length>=2){
        const anterior=rows[i-1];
        const produtos=anterior?celulas(ws.getRow(anterior.linha)):[];
        // Cabeçalhos mesclados replicam "Internas/Interestaduais" na segunda linha;
        // essa linha não pode substituir o nome do produto da primeira.
        if(produtos.some(c=>/^(INTERNAS?|INTERESTADUAIS)$/.test(norm(c.texto)))){notas.push(row);continue;}
        colUf=indicesCab(produtos,/^UF$/);
        colunas=operacoes.map(c=>({col:c.col,produto:valorCel(produtos,c.col),operacao:c.texto,aliquota:''})).filter(c=>c.produto&&!/^UF$/.test(norm(c.produto)));
        notas.push(row);
        const sub=rows[i+1];
        if(sub){
          const ref=sub.celulas.filter(c=>colunas.some(x=>x.col===c.col)).map(c=>{
            const n=normalizarValorMva(c.texto,c.formato,'percentual');
            // O subcabeçalho do Ato COTEPE contém alíquotas de 4, 7 e 12%, inclusive células sem estilo.
            const valor=n.valor||(/^0\.(?:04|07|12)$/.test(c.texto)?String(Number(c.texto)*100):'');
            return {c,valor};
          });
          if(ref.filter(x=>['4','7','12'].includes(x.valor)||/IMPORTACAO.*4%/.test(norm(x.c.texto))).length>=2&&ref.every(x=>['4','7','12'].includes(x.valor)||/IMPORTACAO.*4%/.test(norm(x.c.texto)))){
            colunas=colunas.map(c=>{
              const v=ref.find(x=>x.c.col===c.col);
              return v?{...c,aliquota:v.valor||'4',operacao:/IMPORTACAO/.test(norm(v.c.texto))?'Importação':c.operacao}:c;
            });
            notas.push(sub);i++;
          }
        }
        continue;
      }
      // Algumas planilhas intercalam linhas de memória de cálculo entre o cabeçalho
      // de operação e o subcabeçalho de 4%, 7% e 12%.
      const referencias=row.celulas.filter(c=>colunas.some(x=>x.col===c.col)).map(c=>{
        const n=normalizarValorMva(c.texto,c.formato,'percentual');
        return {c,valor:n.valor||(/^0\.(?:04|07|12)$/.test(c.texto)?String(Number(c.texto)*100):'')};
      });
      if(referencias.some(x=>/IMPORTACAO.*4%/.test(norm(x.c.texto)))&&referencias.every(x=>['4','7','12'].includes(x.valor)||/IMPORTACAO.*4%/.test(norm(x.c.texto)))){
        colunas=colunas.map(c=>{
          const v=referencias.find(x=>x.c.col===c.col);
          return v?{...c,aliquota:v.valor||'4',operacao:/IMPORTACAO/.test(norm(v.c.texto))?'Importação':c.operacao}:c;
        });
        notas.push(row);continue;
      }
      const dadosGrade=r.filter(c=>colunas.some(x=>x.col===c.col));
      const pareceDado=dadosGrade.length>0&&dadosGrade.some(c=>/^[-–—]$|^-?\d+(?:[.,]\d+)?%?$|^\*\d+$/.test(c.texto.trim()));
      if(!pareceDado||/^(OBSERVA|NOTA|MEMORIA)/i.test(norm(texto))){notas.push(row);continue;}
      const codigo=hash([docCodigo,contexto,row.linha]);
      const origem=valorCel(r,colUf);
      const dados=stMvaItem.esquema.parse({...base(p,'combustivel',codigo,m.versao,m.inicio),documento:docCodigo,aba:ws.name,linha:String(row.linha),
        item:origem,cest:'',cest_fonte:'',cests:'[]',segmento:'06',ncm_fonte:'',descricao:limpar(contexto),interna_fonte:'',acordos_fonte:'[]',condicao:origem,colunas_fonte:JSON.stringify(r)});
      itens.push({dados,ato:'Ato COTEPE/ICMS 61/2019'});
      for(const c of dadosGrade){
        const h=colunas.find(x=>x.col===c.col)!;
        const rotulo=[h.produto,h.operacao,h.aliquota?h.aliquota+'%':''].filter(Boolean).join(' | ');
        const modalidade=h.aliquota?'mva-ajustada':/INTERNAS?/i.test(h.operacao)?'mva-original':'mva-informada';
        valores.push(valorLinha(p,dados,c,rotulo,{modalidade,unidade:'percentual',aliquota_referencia:h.aliquota,grupo:''},[contexto,origem].filter(Boolean).join(' | ')));
      }
    }
    documentos.push({dados:stMvaDocumento.esquema.parse({...base(p,'combustivel',docCodigo,m.versao,m.inicio),aba:ws.name,titulo:ws.name,uf_declarada:m.ufFonte,versao_indice:p.versao,inicio_indice:p.inicio,
      situacao:itens.some(l=>l.dados.documento===docCodigo)?'tabela':'referencia',cabecalho_fonte:'[]',notas_fonte:JSON.stringify(notas)}),ato:'Ato COTEPE/ICMS 61/2019'});
  }
  if(!itens.length)throw new Error('Grade de combustíveis não reconhecida: '+p.uf);
  return {tabelas:{st_mva_documento:documentos,st_mva_item:itens,st_mva_valor:valores},rejeitados:[]};
}

/** Parte 2 do Anexo VII do RICMS/MG. Células de grade complexa ficam na linha e nas notas,
 * sem atribuir percentuais aos grupos quando o quadro contém colspans/subtabelas. */
export function extrairMgSt(html:string,p:Publicacao):ResultadoExtracao{
  const $=cheerio.load(html),itens:Coletado<LinhaItem>[]=[],valores:Coletado<LinhaValor>[]=[];
  const notas:LinhaAba[]=[],escopos=new Map<string,string>();
  const docCodigo=hash(p.url);
  let grupo='',cabecalho:string[]=[];
  for(const [i,tr] of $('tr').toArray().entries()){
    const c=$(tr).children('td,th').map((_j,td)=>limpar($(td).text())).get();
    const row={linha:i+1,celulas:c.map((texto,j)=>({col:j+1,texto,formato:''}))};
    const j=c.findIndex(x=>/^\d{2}\.\d{3}\.\d{2}$/.test(x));
    if(j<1){
      const final=c.at(-1)??'';
      if(/^\d{1,2}\.\s+[A-ZÁÉÍÓÚÇÃÕ]/.test(final))grupo=final;
      const esc=/^(\d{1,2}\.\d+(?:\.\d+)?)\s+(.+)/.exec(final);
      if(esc&&c.length<=2)escopos.set(esc[1]!,final);
      if(c.some(x=>norm(x)==='MVA (%)'))cabecalho=c;
      if(c.some(Boolean))notas.push(row);
      continue;
    }
    const cest=c[j]!.replace(/\./g,''),item=c[j-1]!,ncm=c[j+1]??'',descricao=c[j+2]??'',ambito=c[j+3]??'';
    const referencias=(ambito.match(/\b\d{1,2}\.\d+(?:\.\d+)?\b/g)??[]).map(k=>escopos.get(k)??'').filter(Boolean);
    const condicao=[ambito,...referencias].filter(Boolean).join(' | ');
    const codigo=hash([docCodigo,i+1,item,cest]);
    const dados=stMvaItem.esquema.parse({...base(p,'estadual',codigo,p.versao,p.inicio),documento:docCodigo,aba:grupo,linha:String(i+1),
      item,cest,cest_fonte:c[j],cests:JSON.stringify([cest]),segmento:cest.slice(0,2),ncm_fonte:ncm,descricao,interna_fonte:'',acordos_fonte:JSON.stringify(referencias),
      condicao,colunas_fonte:JSON.stringify(row.celulas)});
    itens.push({dados,ato:'Decreto MG 48.589/2023, Anexo VII, Parte 2'});
    if(c.length===j+5&&cabecalho.some(x=>norm(x)==='MVA (%)')){
      const v=row.celulas[j+4]!;
      if(v.texto)valores.push(valorLinha(p,dados,v,'MVA (%)',{modalidade:'mva-original',unidade:'percentual',aliquota_referencia:'',grupo:''},condicao,'pontos-percentuais'));
    }
  }
  if(!itens.length)throw new Error('Parte 2 do Anexo VII MG não reconhecida');
  const documento=stMvaDocumento.esquema.parse({...base(p,'estadual',docCodigo,p.versao,p.inicio),aba:'Parte 2',titulo:'RICMS/MG Anexo VII — mercadorias, âmbito e MVA',
    uf_declarada:'MG',versao_indice:p.versao,inicio_indice:p.inicio,situacao:'tabela',cabecalho_fonte:JSON.stringify(cabecalho),notas_fonte:JSON.stringify(notas)});
  return {tabelas:{st_mva_documento:[{dados:documento,ato:'Decreto MG 48.589/2023'}],st_mva_item:itens,st_mva_valor:valores},rejeitados:[]};
}

/** A Portaria paulista lista enquadramentos e revogações; conserva a referência
 * legal, sem substituição automática dos percentuais históricos do PNST. */
function extrairReferenciaSp(html:string,p:Publicacao):ResultadoExtracao {
  const $=cheerio.load(html),linhas:string[]=[];
  let anexo='';
  for(const e of $('p').toArray()){
    const t=limpar($(e).text().replace(/\u200b/g,''));
    if(!t)continue;
    if(/^ANEXO\s+[IVXL]+\b/i.test(t))anexo=t;
    if(p.versao.includes('34/2026')||/revogad|fica revogad|ficam revogad/i.test(t)||/^ANEXO\s+[IVXL]+\b/i.test(t))
      linhas.push([anexo,t].filter(Boolean).join(' | '));
  }
  if(linhas.length<2)throw new Error('Ato estadual sem texto reconhecido: '+p.url);
  return {tabelas:{st_mva_documento:[{dados:stMvaDocumento.esquema.parse({...base(p,'estadual',hash(p.url),p.versao,p.inicio),aba:'ato',titulo:p.versao,
    uf_declarada:'SP',versao_indice:'',inicio_indice:'',situacao:'referencia',cabecalho_fonte:'[]',notas_fonte:JSON.stringify(linhas)}),ato:p.versao}],st_mva_item:[],st_mva_valor:[]},rejeitados:[]};
}

interface PublicacaoComIndice extends Publicacao{url_indice:string}
type PacotePlanilha={publicacao:Publicacao;bytes:string};
const tabelas=[stMvaDocumento,stMvaItem,stMvaValor];
const conferirPublicacao=(p:Publicacao,uf:string)=>{
  if(p.uf!==uf||new URL(p.url).hostname!=='www.confaz.fazenda.gov.br'||new URL(p.url).protocol!=='https:')throw new Error('Identidade ou URL da publicação inválida');
};
export function pacotePlanilha(p:Publicacao,bytes:Uint8Array):Uint8Array{
  return Buffer.from(JSON.stringify({publicacao:p,bytes:Buffer.from(bytes).toString('base64')}),'utf8');
}

/** Duas publicações XLS legadas foram lidas e conferidas localmente. Só a edição
 * com hash reconhecido pode usar a transcrição, mantendo valores e mesclas. */
async function converterXls(original: Uint8Array, uf: string): Promise<Uint8Array> {
  const transcricao = transcricoesXls[uf as keyof typeof transcricoesXls];
  if (!transcricao || sha256(original) !== transcricao.sha256) throw new Error('XLS de edição ou hash desconhecido: revisar a transcrição');
  const wb = new ExcelJS.Workbook();
  for (const aba of transcricao.abas) {
    const ws = wb.addWorksheet(aba.nome);
    for (const c of aba.celulas) {
      const celula = ws.getCell(c.linha, c.coluna);
      if (c.tipo === 'data') celula.value = new Date(String(c.valor) + 'Z');
      else if (c.tipo === 'booleano') celula.value = Boolean(c.valor);
      else if (c.tipo === 'erro') celula.value = { error: String(c.valor) as ExcelJS.CellErrorValue['error'] };
      else celula.value = c.valor;
      celula.numFmt = c.formato;
    }
    for (const [r1,c1,r2,c2] of aba.mesclas) ws.mergeCells(r1!,c1!,r2!,c2!);
  }
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

function criarImportadorPlanilha(tipo:'pnst'|'combustivel',fonte:PublicacaoComIndice):Importador{
  const id='confaz-st-mva-'+tipo+'-'+fonte.uf.toLowerCase();
  return {id,nome:`ICMS-ST/MVA — ${tipo} ${fonte.uf}`,orgao:'CONFAZ',url:fonte.url_indice,formato:'json',
    ondeRoda:'qualquer',fixtureOpcional:true,tabelas,atualizacaoSeparada:id,
    baixar:async ctx=>{
      let p:Publicacao;
      if(tipo==='combustivel'&&fonte.uf==='AC'){
        // O índice respondeu timeout no coletor; o link da planilha foi confirmado no portal.
        p={uf:fonte.uf,url:fonte.url,versao:fonte.versao,inicio:fonte.inicio};
      }else{
        const b=await baixarUrl(ctx.fetch,fonte.url_indice,{extensao:'html'});
        ctx.guardarBrutoAuxiliar?.(id+'-indice',sha256(b.bytes),b);
        const html=new TextDecoder('utf8',{fatal:true}).decode(b.bytes);
        if(tipo==='pnst'){
          const candidatas=extrairPublicacoesUf(html,fonte.uf,fonte.url_indice).map(l=>l.dados).filter(l=>l.tipo==='planilha');
          candidatas.sort((a,b)=>b.versao.localeCompare(a.versao)||b.inicio_fonte.localeCompare(a.inicio_fonte));
          const l=candidatas[0];
          if(!l)throw new Error('Planilha PNST ausente');
          p={uf:fonte.uf,url:l.url_documento,versao:l.versao,inicio:l.inicio_fonte};
        }else p={uf:fonte.uf,...selecionarPublicacaoCombustivel(html,fonte.url_indice)};
      }
      conferirPublicacao(p,fonte.uf);
      const b=await baixarUrl(ctx.fetch,p.url);
      ctx.guardarBrutoAuxiliar?.(id+'-planilha',sha256(b.bytes),b);
      return {bytes:pacotePlanilha(p,b.bytes),url:p.url,extensao:'json'};
    },
    extrair:async b=>{
      const {publicacao:p,bytes}=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as PacotePlanilha;
      conferirPublicacao(p,fonte.uf);
      const original=Buffer.from(bytes,'base64');
      const assinatura=original.subarray(0,4).toString('hex');
      const planilha=tipo==='combustivel'&&assinatura==='d0cf11e0'?await converterXls(original,p.uf):original;
      if(Buffer.from(planilha).subarray(0,4).toString('hex')!=='504b0304')throw new Error('A publicação não contém uma planilha XLSX reconhecida');
      return tipo==='pnst'?extrairPlanilhaPnst(planilha,p):extrairPlanilhaCombustivel(planilha,p);
    },
  };
}

export const importadoresMvaPnst=fontes.pnst.map(f=>criarImportadorPlanilha('pnst',f));
export const importadoresMvaCombustivel=fontes.combustivel.map(f=>criarImportadorPlanilha('combustivel',f));
const pb:Publicacao={uf:'PB',url:'https://sefaz.pb.gov.br/images/anexos/2026/12/ANEXO%20%2005%20REL-%20MERC-EF-%20SUBST-%20TRIB-%20E%20RESP-%20TAX-%20VAL-%20%20AGREG-%20NR%20A%20PARTIR%20DE%2001-01-2024%20-%20ATUALIZADO%20EM%2018-12-2026.pdf',versao:'Anexo 05 — atualização de 18/12/2026',inicio:'2024-01-01'};

/** Linhas completas reconhecidas na grade de sete colunas do PDF oficial.
 * A redação consolidada pode conter hipóteses históricas e condicionais. */
export function extrairPbSt(bytes:Uint8Array):ResultadoExtracao {
  if(sha256(bytes)!==transcricaoPb.sha256)throw new Error('PDF PB de edição ou hash desconhecido: revisar a transcrição');
  const docCodigo=hash(pb.url),ato='RICMS/PB, Decreto 19.830/1997, art. 390, Anexo 05';
  const itens:Coletado<LinhaItem>[]=[],valores:Coletado<LinhaValor>[]=[];
  for(const r of transcricaoPb.linhas){
    const [item,cestFonte,ncm,descricao,legislacao,mva,aliquota]=r.colunas as [string,string,string,string,string,string,string];
    const cest=cestFonte.replaceAll('.',''),codigo=hash([docCodigo,r.pagina,r.y,cest,item]);
    const dados=stMvaItem.esquema.parse({...base(pb,'estadual',codigo,pb.versao,pb.inicio),documento:docCodigo,aba:`PDF p. ${r.pagina}`,linha:String(Math.round(r.y*10)),item,cest,cest_fonte:cestFonte,cests:JSON.stringify([cest]),segmento:cest.slice(0,2),ncm_fonte:ncm,descricao,interna_fonte:'',acordos_fonte:legislacao,condicao:mva,colunas_fonte:JSON.stringify(r.colunas)});
    itens.push({dados,ato});
    let coluna=0;
    const inserir=(texto:string,rotulo:string,modalidade:string,referencia='',unidade:Unidade='percentual')=>{
      valores.push(valorLinha(pb,dados,{col:++coluna,texto,formato:''},rotulo,{modalidade,unidade,aliquota_referencia:referencia,grupo:''},mva));
    };
    const originais=[...mva.matchAll(/Operação Interna\s*\(Original\)\s*=\s*(\d+(?:,\d+)?\s*%)/gi)];
    const interestaduais=[...mva.matchAll(/Op\.\s*Interestadual\s*(?:c\/\s*(\d+(?:,\d+)?)\s*%)?\s*=\s*(\d+(?:,\d+)?\s*%)/gi)];
    const rotulo=(v:RegExpMatchArray,label:string)=>{
      const grupo=[...mva.slice(0,v.index).matchAll(/(?:Com|Sem) contrato de fidelidade|Lista (?:Positiva|Negativa|Neutra)|(?:Lubrificantes )?Não derivados de petróleo|Derivados de petróleo|Outros Produtos, exceto lubrificantes/gi)].at(-1)?.[0];
      return grupo?`${grupo} | ${label}`:label;
    };
    for(const v of originais)inserir(v[1]!,rotulo(v,'Operação interna (original)'),'mva-original');
    for(const v of interestaduais)inserir(v[2]!,rotulo(v,v[1]?`Operação interestadual c/ ${v[1]}%`:'Operação interestadual'),v[1]?'mva-ajustada':'mva-informada',v[1]?.replace(',','.')??'');
    if(!originais.length&&!interestaduais.length)inserir(mva,'MVA publicada','mva-informada');
    inserir(aliquota,'Alíquota publicada','aliquota-interna');
  }
  const documento=stMvaDocumento.esquema.parse({...base(pb,'estadual',docCodigo,pb.versao,pb.inicio),aba:'Anexo 05',titulo:'RICMS/PB — relação de mercadorias e taxas de valor agregado',uf_declarada:'PB',versao_indice:pb.versao,inicio_indice:pb.inicio,situacao:'tabela',cabecalho_fonte:JSON.stringify(['ITEM','CEST','NCM/SH','DESCRIÇÃO','LEGISLAÇÃO','MVA','ALÍQUOTA']),notas_fonte:'Extração parcial de linhas completas. Consolidado até Decreto 49.323/2026; efeitos de cada hipótese exigem conferência.'});
  return {tabelas:{st_mva_documento:[{dados:documento,ato}],st_mva_item:itens,st_mva_valor:valores},rejeitados:[]};
}
const importadorPb:Importador={id:'st-mva-estadual-pb',nome:'ICMS-ST/MVA — Anexo 05 PB',orgao:'SEFAZ PB',url:pb.url,formato:'pdf',ondeRoda:'local',fixtureOpcional:true,tabelas,atualizacaoSeparada:'st-mva-estadual-pb',baixar:ctx=>baixarUrl(ctx.fetch,pb.url,{extensao:'pdf'}),extrair:async b=>extrairPbSt(b.bytes)};
const am:Publicacao={uf:'AM',url:'https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=84be7172-451e-4ca0-802e-1a0303e5f0b2',versao:'Lei 6.108/2022',inicio:''};

/** A SEFAZ-AM oferece três exibições do mesmo ato. A multivigente intercala
 * redações antigas e novas, por isso usamos as duas versões separadas. */
export function extrairAmSt(html:string):ResultadoExtracao{
  const $=cheerio.load(html),documentos:Coletado<LinhaDoc>[]=[],itens:Coletado<LinhaItem>[]=[],valores:Coletado<LinhaValor>[]=[];
  for(const edicao of ['vigente','original']){
    const p={...am,versao:`Lei 6.108/2022 — redação ${edicao==='vigente'?'consolidada':'original'}`,inicio:edicao==='original'?'2022-12-23':''};
    const anexos=$(`#${edicao} .anexo table`).toArray();
    if(anexos.length!==26)throw new Error(`Anexos da Lei AM 6.108/2022 não reconhecidos na versão ${edicao}`);
    for(const t of anexos){
      const anexo=limpar($(t).parent().children('.titulo_padrao').text());
      if(anexo==='ANEXO I'||anexo==='ANEXO II')continue;
      const titulo=limpar($(t).parent().children('.titulo_padrao_descricao').text()),ato=`Lei AM 6.108/2022, ${anexo}`;
      const docCodigo=hash([p.url,edicao,anexo]);
      const linhas=$(t).find('tr').toArray().map(tr=>$(tr).children('td,th').toArray());
      const texto=(e:(typeof linhas)[number][number],removerNotas=false)=>{
        const copia=$(e).clone();
        if(removerNotas)copia.find('[class*="nota_"]').remove();
        copia.find('p').each((_,p)=>{$(p).prepend(' ').append(' ');});
        copia.find('br').replaceWith(' ');
        return limpar(copia.text());
      };
      const bruto=(e:(typeof linhas)[number][number])=>texto(e);
      const semNotas=(e:(typeof linhas)[number][number])=>texto(e,true);
      const cabecalho=linhas[0]!.map(semNotas),notas=linhas[0]!.map(bruto);
      if(cabecalho.length<5||cabecalho[1]!=='CEST'||!cabecalho.slice(4).every(h=>norm(h).startsWith('MVA')))throw new Error('Cabeçalho AM inesperado: '+anexo);
      const antes=itens.length;
      for(const [i,c] of linhas.slice(1).entries()){
        const raw=c.map(bruto),limpas=c.map(semNotas);
        const cest=cestLista(limpas[1]??'');
        if(cest.length!==1||c.length!==cabecalho.length)continue;
        const codigo=hash([docCodigo,i+2,cest[0]]);
        const dados=stMvaItem.esquema.parse({...base(p,'estadual',codigo,p.versao,p.inicio),documento:docCodigo,aba:`${anexo} — ${titulo}`,linha:String(i+2),item:limpas[0]??'',cest:cest[0],cest_fonte:raw[1],cests:JSON.stringify(cest),segmento:cest[0]!.slice(0,2),ncm_fonte:limpas[2],descricao:limpas[3],interna_fonte:'',acordos_fonte:'',condicao:raw[3]!==limpas[3]?raw[3]:'',colunas_fonte:JSON.stringify(raw)});
        itens.push({dados,ato});
        for(let j=4;j<c.length;j++){
          const condicao=[notas[j]!==cabecalho[j]?notas[j]:'',raw[j]!==limpas[j]?raw[j]:''].filter(Boolean).join(' | ');
          valores.push(valorLinha(p,dados,{col:j+1,texto:limpas[j]!,formato:''},cabecalho[j]!,{modalidade:'mva-informada',unidade:'percentual',aliquota_referencia:'',grupo:''},condicao));
        }
      }
      if(itens.length===antes)throw new Error('Anexo AM sem mercadoria reconhecida: '+anexo);
      documentos.push({dados:stMvaDocumento.esquema.parse({...base(p,'estadual',docCodigo,p.versao,p.inicio),aba:anexo,titulo,uf_declarada:'AM',versao_indice:p.versao,inicio_indice:p.inicio,situacao:'tabela',cabecalho_fonte:JSON.stringify(cabecalho),notas_fonte:JSON.stringify(notas)}),ato});
    }
  }
  return {tabelas:{st_mva_documento:documentos,st_mva_item:itens,st_mva_valor:valores},rejeitados:[]};
}
const importadorAm:Importador={id:'st-mva-estadual-am',nome:'ICMS-ST/MVA — Lei 6.108/2022 AM',orgao:'SEFAZ AM',url:am.url,formato:'html',ondeRoda:'local',fixtureOpcional:true,tabelas,atualizacaoSeparada:'st-mva-estadual-am',baixar:ctx=>baixarUrl(ctx.fetch,am.url,{extensao:'html'}),extrair:async b=>extrairAmSt(new TextDecoder('windows-1252').decode(b.bytes))};
type PacoteEstadual=Record<string,string>;
export const importadoresMvaEstadual:Importador[]=['MG','SP'].map(uf=>{
  const docs=fontes.estadual.filter(f=>f.uf===uf),id='st-mva-estadual-'+uf.toLowerCase(),url=docs[0]!.url;
  return {id,nome:'ICMS-ST/MVA — legislação '+uf,orgao:'SEFAZ '+uf,url,formato:'json',ondeRoda:'qualquer',fixtureOpcional:true,tabelas,atualizacaoSeparada:id,
    baixar:async ctx=>{
      const pacote:PacoteEstadual={};
      for(const p of docs){
        const b=await baixarUrl(ctx.fetch,p.url,{extensao:'html'});
        ctx.guardarBrutoAuxiliar?.(id+'-'+p.id,sha256(b.bytes),b);
        pacote[p.id]=Buffer.from(b.bytes).toString('base64');
      }
      return {bytes:Buffer.from(JSON.stringify(pacote),'utf8'),url,extensao:'json'};
    },
    extrair:async b=>{
      const pacote=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as PacoteEstadual;
      const resultado:ResultadoExtracao={tabelas:{st_mva_documento:[],st_mva_item:[],st_mva_valor:[]},rejeitados:[]};
      for(const p of docs){
        const original=pacote[p.id];
        if(!original)throw new Error('Documento estadual ausente: '+p.id);
        const html=new TextDecoder(uf==='MG'?'windows-1252':'utf8').decode(Buffer.from(original,'base64'));
        const r=uf==='MG'?extrairMgSt(html,p):extrairReferenciaSp(html,p);
        for(const [t,linhas] of Object.entries(r.tabelas))resultado.tabelas[t]!.push(...linhas);
      }
      return resultado;
    },
  };
});
importadoresMvaEstadual.push(importadorPb,importadorAm);
export const importadorMvaFontes:Importador={
  id:'st-mva-disponibilidade',nome:'ICMS-ST/MVA — disponibilidade revisada das UFs',orgao:'CONFAZ e fiscos estaduais',url:PNST,formato:'json',ondeRoda:'local',fixtureOpcional:true,tabelas:[stMvaFonte],
  baixar:async()=>({bytes:Buffer.from(JSON.stringify(fontes.status),'utf8'),url:PNST,extensao:'json'}),
  extrair:async b=>{
    const dados=(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as unknown[]).map(x=>stMvaFonte.esquema.parse(x));
    if(new Set(dados.map(x=>x.uf)).size!==ufsBrasil.length||dados.length!==ufsBrasil.length)throw new Error('Disponibilidade incompleta das UFs');
    return {tabelas:{st_mva_fonte:dados.map(d=>({dados:d}))},rejeitados:[]};
  },
};
