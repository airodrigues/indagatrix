import { load } from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { ibsCbsParametro } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';

const FONTES = {
  lc:'https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html',
  rs:'https://legis.senado.leg.br/norma/44612226/publicacao/44616287',
  ec:'https://www2.camara.leg.br/legin/fed/emecon/2023/emendaconstitucional-132-20-dezembro-2023-795084-publicacaooriginal-170513-pl.html',
  anvisa:'https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/informes/copy_of_disponiveis-materiais-da-3deg-audiencia-publica-sobre-a-reforma-tributaria',
} as const;
type Documento=keyof typeof FONTES;
type Linha=ReturnType<typeof ibsCbsParametro.esquema.parse>;
type Documentos=Record<Documento,string>;
const limpar=(s:string)=>s.replace(/\s+/g,' ').trim();

function paragrafos(html:string,seletor='p'):string[]{
  const $=load(html);
  return $(seletor).toArray().filter(e=>!$(e).parents('table').length).map(e=>limpar($(e).text())).filter(Boolean);
}
function artigo(linhas:string[],numero:number):string {
  const i=linhas.findIndex(t=>t.startsWith(`Art. ${numero}.`));
  if(i<0)throw new Error(`Artigo ${numero} da LC 214 ausente`);
  const proximo=linhas.findIndex((t,j)=>j>i&&/^Art\. \d+[-A-Z]*\./.test(t));
  return linhas.slice(i,proximo<0?undefined:proximo).filter(t=>!/^(Seção|Subseção|CAPÍTULO|TÍTULO)\b/.test(t)).join('\n');
}
function extrair(linhas:string[],prefixo:string):string {
  const t=linhas.find(s=>s.startsWith(prefixo));
  if(!t)throw new Error(`Dispositivo ausente: ${prefixo}`);
  return t;
}
function conferir(texto:string,trecho:string):void{
  if(!texto.includes(trecho))throw new Error(`Expressão legal não conferida: ${trecho}`);
}
function percentual(texto:string,expressao:RegExp):string {
  const valor=expressao.exec(texto)?.[1];
  if(!valor)throw new Error('Percentual não identificado no dispositivo: '+texto.slice(0,150));
  return valor.replace(',','.');
}

/** Reúne parâmetros legais sem cálculo de carga por código, produto ou operação. */
export function extrairParametrosIbsCbs(html:Documentos):Coletado<Linha>[] {
  const lc=paragrafos(html.lc), rs=paragrafos(html.rs), ec=paragrafos(html.ec,'dir');
  const a14=artigo(lc,14), a343=artigo(lc,343), a344=artigo(lc,344), a346=artigo(lc,346), a347=artigo(lc,347), a348=artigo(lc,348), a349=artigo(lc,349), a472=artigo(lc,472);
  const e125=extrair(ec,'"Art. 125.'), e127=extrair(ec,'"Art. 127.'), e128=extrair(ec,'"Art. 128.'), e129=extrair(ec,'"Art. 129.');
  const s1=extrair(rs,'Art. 1º'),s2=extrair(rs,'Art. 2º');
  conferir(rs.join(' '),'RESOLUÇÃO Nº 61, DE 2026');
  for(const t of [a343,a346,a348]) conferir(t,'1º de janeiro a 31 de dezembro de 2026');
  for(const t of [a344,a347]) conferir(t,'1º de janeiro de 2027 a 31 de dezembro de 2028');
  for(const t of [s1,s2]) conferir(t,'exercício de 2027');
  const nominalIbs2026=percentual(a343,/alíquota estadual de (\d+,\d+)%/), nominalCbs2026=percentual(a346,/alíquota de (\d+,\d+)%/);
  const estadual=percentual(a344,/alíquota estadual de (\d+,\d+)%/),municipal=percentual(a344,/alíquota municipal de (\d+,\d+)%/);
  const redutor=percentual(a347,/reduzida em (\d+,\d+)(?: \([^)]*\))? ponto percentual/);
  if(percentual(e125,/alíquota estadual de (\d+,\d+)%/)!==nominalIbs2026 || percentual(e125,/alíquota de (\d+,\d+)%/)!==nominalCbs2026 ||
    percentual(e127,/alíquota estadual de (\d+,\d+)%/)!==estadual || percentual(e127,/alíquota municipal de (\d+,\d+)%/)!==municipal ||
    percentual(e127,/reduzida em (\d+,\d+)(?: \([^)]*\))? ponto percentual/)!==redutor)throw new Error('Divergência entre ADCT e LC 214');
  const referencia=percentual(s1,/é de (\d+,\d+)%/),publicas=percentual(s2,/é de (\d+,\d+)%/);
  const av=paragrafos(html.anvisa).find(t=>t.includes('Em 2027, a CBS é cobrada à alíquota de'));
  if(!av)throw new Error('Alíquota-padrão de 2027 ausente na confirmação oficial');
  const padrao=percentual(av,/Em 2027, a CBS é cobrada à alíquota de (\d+,\d+)%/);
  if(percentual(av,/alíquota de referência de (\d+,\d+)%/)!==referencia ||
    percentual(av,/reduzida em (\d+,\d+) ponto percentual/)!==redutor ||
    Math.round(Number(padrao)*100)!==Math.round((Number(referencia)-Number(redutor))*100))throw new Error('Divergência na alíquota-padrão publicada');
  conferir(a348,'Fica dispensado o recolhimento'); conferir(a348,'obrigações acessórias'); conferir(a348,'Simples Nacional');
  conferir(a472,'Simples Nacional'); conferir(a472,'Parágrafo único.');
  conferir(a349,'2027 a 2033'); conferir(a349,'2029 a 2033');
  const registros:Coletado<Linha>[]=[];
  const incluir=(codigo:string,tributo:Linha['tributo'],esfera:Linha['esfera'],natureza:Linha['natureza'],descricao:string,valor:string,unidade:Linha['unidade'],inicio:string,fim:string,doc:Documento,dispositivo:string,texto_fonte:string)=>{
    const dados=ibsCbsParametro.esquema.parse({codigo,tributo,esfera,natureza,descricao,valor,unidade,inicio,fim,dispositivo,texto_fonte,url_fonte:FONTES[doc]});
    registros.push({dados,ato:dispositivo,vigencia_inicio:inicio||undefined,vigencia_fim:fim||undefined});
  };
  const ini26='2026-01-01',fim26='2026-12-31',ini27='2027-01-01',fim27='2027-12-31',fim28='2028-12-31';
  incluir('ibs-estadual-2026','IBS','estadual','aliquota-nominal','Alíquota estadual de transição',nominalIbs2026,'%',ini26,fim26,'lc','LC 214/2025, arts. 343 e 348',a343+'\n'+a348);
  incluir('cbs-2026','CBS','federal','aliquota-nominal','Alíquota de transição',nominalCbs2026,'%',ini26,fim26,'lc','LC 214/2025, arts. 346 e 348',a346+'\n'+a348);
  incluir('ibs-estadual-2027-2028','IBS','estadual','aliquota-nominal','Alíquota estadual de transição',estadual,'%',ini27,fim28,'lc','LC 214/2025, art. 344',a344);
  incluir('ibs-municipal-2027-2028','IBS','municipal','aliquota-nominal','Alíquota municipal de transição',municipal,'%',ini27,fim28,'lc','LC 214/2025, art. 344',a344);
  incluir('cbs-2027-referencia','CBS','federal','aliquota-referencia','Alíquota de referência de 2027',referencia,'%',ini27,fim27,'rs','Resolução do Senado nº 61/2026, art. 1º',s1+'\n'+a14);
  incluir('cbs-2027-padrao','CBS','federal','aliquota-nominal','Alíquota-padrão de 2027 confirmada em publicação oficial',padrao,'%',ini27,fim27,'anvisa','Resolução do Senado nº 61/2026, art. 1º; LC 214/2025, arts. 14 e 347',av+'\n'+a347+'\n'+a14);
  incluir('cbs-transicao-2027-2028','CBS','federal','redutor-transicao','Redução temporal em pontos percentuais',redutor,'p.p.',ini27,fim28,'lc','LC 214/2025, art. 347',a347);
  incluir('cbs-compras-publicas-2027','CBS','federal','redutor','Redutor das compras públicas, com exceções',publicas,'%',ini27,fim27,'rs','Resolução do Senado nº 61/2026, art. 2º; LC 214/2025, art. 472',s2+'\n'+a472);
  incluir('dispensa-2026','IBS/CBS','nacional','dispensa','Dispensa condicionada de recolhimento em 2026','','',ini26,fim26,'lc','LC 214/2025, art. 348, § 1º',a348);
  incluir('criterios-2026','IBS/CBS','nacional','criterio','Exceções e compensação na transição de 2026','','',ini26,fim26,'lc','LC 214/2025, art. 348',a348);
  incluir('referencias-cbs-futuras','CBS','federal','criterio','Fixação anual das referências de 2028 a 2033','','','2028-01-01','2033-12-31','lc','LC 214/2025, art. 349',a349+'\n'+a14);
  incluir('referencias-ibs-futuras','IBS','nacional','criterio','Fixação anual das referências de 2029 a 2033','','','2029-01-01','2033-12-31','lc','LC 214/2025, art. 349',a349+'\n'+a14);
  for(const ano of [2029,2030,2031,2032]){
    const proporcao=new RegExp(`(\\d+/\\d+) \\([^)]*\\), em ${ano}`).exec(e128)?.[1];
    if(!proporcao)throw new Error('Proporção anual ausente: '+ano);
    incluir(`icms-iss-${ano}`,'ICMS/ISS','nacional','proporcao','Proporção das alíquotas fixadas pelas legislações respectivas',proporcao,'proporção',`${ano}-01-01`,`${ano}-12-31`,'ec','ADCT, art. 128 (EC 132/2023)',e128);
  }
  conferir(e129,'a partir de 2033');
  incluir('icms-iss-extincao','ICMS/ISS','nacional','extincao','Extinção de ICMS e ISS','','','2033-01-01','','ec','ADCT, art. 129 (EC 132/2023)',e129);
  return registros;
}

export const importadorIbsCbsParametros:Importador={
  id:'ibs-cbs-parametros-legais',nome:'Parâmetros legais de IBS/CBS e transição',orgao:'Câmara dos Deputados, Senado Federal e Anvisa',url:FONTES.lc,formato:'json',ondeRoda:'local',fixtureOpcional:true,tabelas:[ibsCbsParametro],
  baixar:async ctx=>{
    const documentos={} as Documentos;
    for(const doc of Object.keys(FONTES) as Documento[]){
      const b=await baixarUrl(ctx.fetch,FONTES[doc],{extensao:'html'});
      ctx.guardarBrutoAuxiliar?.('ibs-cbs-parametros-legais',sha256(b.bytes),b);
      documentos[doc]=new TextDecoder('utf8',{fatal:true}).decode(b.bytes);
    }
    return {bytes:new TextEncoder().encode(JSON.stringify(documentos)),url:FONTES.lc,extensao:'json'};
  },
  extrair:async b=>({tabelas:{ibs_cbs_parametro:extrairParametrosIbsCbs(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)))},rejeitados:[]}),
};
