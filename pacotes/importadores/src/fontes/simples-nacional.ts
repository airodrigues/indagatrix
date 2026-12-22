import { load } from 'cheerio';
import { simplesAnexo, simplesSublimite, ufsBrasil } from '@indagatrix/tabelas';
import type { Coletado } from '@indagatrix/nucleo';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';

export const LC123 = 'https://www2.camara.leg.br/legin/fed/leicom/2006/leicomplementar-123-14-dezembro-2006-548099-normaatualizada-pl.html';
export const LC214 = 'https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html';
export const SUBLIMITE_2026 = 'https://www8.receita.fazenda.gov.br/SIMPLESNACIONAL/noticias/NoticiaCompleta.aspx?id=94c10cc2-7eb5-4ef0-bfb2-5479e72caff8';
const anexos = ['I','II','III','IV','V'];
const limpar = (s:string) => s.replace(/\s+/g,' ').trim();
type Linha = ReturnType<typeof simplesAnexo.esquema.parse>;

function vigencia(texto:string, fonte:string): {inicio:string;fim:string} {
  const datas = [...texto.matchAll(/(\d{1,2})º?\/(\d{1,2})\/(\d{4})/g)].map(m=>`${m[3]}-${m[2]!.padStart(2,'0')}-${m[1]!.padStart(2,'0')}`);
  if (!datas[0] || datas.length>2) throw new Error('Vigência de anexo do Simples não reconhecida: '+texto);
  // A LC 214 estabelece a redação sucessora a partir de 01/01/2027.
  return {inicio:datas[0],fim:datas[1] ?? (fonte===LC123?'2026-12-31':'')};
}

/** Conserva a matriz literal do ato, inclusive fórmulas e notas. Não apura tributos. */
export function extrairAnexosSimples(html:string, fonte: typeof LC123 | typeof LC214): Coletado<Linha>[] {
  const $ = load(html);
  let anexo='', titulo='', redacao='';
  let periodo:ReturnType<typeof vigencia>|undefined;
  const resultado:Coletado<Linha>[]=[];
  const chaves=new Set<string>();
  for(const e of $('p,table').toArray()){
    const el=$(e);
    if(el.parents('table').length) continue;
    const texto=limpar(el.text());
    if(e.tagName==='p'){
      const cabecalho=/^ANEXO ([IVXLCDM]+)$/.exec(texto);
      if(cabecalho){
        anexo=anexos.includes(cabecalho[1]!)?cabecalho[1]!:'';
        titulo=''; redacao=''; periodo=undefined;
      }
      if(!anexo) continue;
      if(/^\(Vigência:/i.test(texto)) periodo=vigencia(texto,fonte);
      if(/^(Alíquotas|Partilha).*Simples Nacional/i.test(texto)) titulo=texto;
      if(/^\((?:Anexo|Tabela) com redação dada/i.test(texto)) redacao=texto;
      continue;
    }
    if(!anexo) continue;
    const tipo=texto.includes('Receita Bruta em 12 Meses')?'aliquotas':texto.includes('Percentual de Repartição dos Tributos')?'partilha':undefined;
    if(!tipo) continue;
    if(!periodo || !titulo) throw new Error('Anexo do Simples sem título ou vigência: '+anexo);
    const linhas=el.find('tr').toArray().map(r=>$(r).children('td,th').toArray().map(c=>({
      texto:limpar($(c).text()),colspan:Number($(c).attr('colspan')??1),rowspan:Number($(c).attr('rowspan')??1),
    })));
    const faixas=linhas.filter(l=>/^[1-6][ªa]\s+Faixa$/i.test(l[0]?.texto??''));
    if(faixas.length!==6 || new Set(faixas.map(l=>l[0]!.texto[0])).size!==6) throw new Error('Tabela do Simples sem as seis faixas: '+anexo);
    const dados=simplesAnexo.esquema.parse({anexo,tipo,titulo,...periodo,linhas:JSON.stringify(linhas),redacao,url_fonte:fonte});
    const chave=simplesAnexo.chave(dados);
    if(chaves.has(chave)) throw new Error('Tabela duplicada do Simples: '+chave);
    chaves.add(chave);
    resultado.push({dados,ato:fonte===LC123?'LC 123/2006, redação da LC 155/2016':'LC 214/2025, texto atualizado pela LC 227/2026',vigencia_inicio:dados.inicio,vigencia_fim:dados.fim||undefined});
    redacao='';
  }
  const esperadas=fonte===LC123?2:8;
  if(anexos.some(a=>resultado.filter(r=>r.dados.anexo===a).length!==esperadas)) throw new Error('Conjunto incompleto de tabelas dos anexos do Simples');
  return resultado;
}

export const importadorSimplesAnexos:Importador={
  id:'camara-simples-anexos',nome:'Câmara — anexos do Simples Nacional (LC 123 e LC 214)',orgao:'Câmara dos Deputados',url:LC123,formato:'json',ondeRoda:'local',fixtureOpcional:true,tabelas:[simplesAnexo],
  baixar:async ctx=>{
    const atual=await baixarUrl(ctx.fetch,LC123,{extensao:'html'});
    const futuro=await baixarUrl(ctx.fetch,LC214,{extensao:'html'});
    for(const bruto of [atual,futuro]) ctx.guardarBrutoAuxiliar?.('camara-simples-anexos',sha256(bruto.bytes),bruto);
    const decoder=new TextDecoder('utf8',{fatal:true});
    return {bytes:new TextEncoder().encode(JSON.stringify([decoder.decode(atual.bytes),decoder.decode(futuro.bytes)])),url:LC123,extensao:'json'};
  },
  extrair:async bruto=>{
    const [atual,futuro]=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(bruto.bytes)) as [string,string];
    return {tabelas:{simples_anexo:[...extrairAnexosSimples(atual,LC123),...extrairAnexosSimples(futuro,LC214)]},rejeitados:[]};
  },
};

/** Âmbito anual expressamente divulgado pela Secretaria-Executiva do CGSN. */
export function extrairSublimite2026(html:string):Coletado<ReturnType<typeof simplesSublimite.esquema.parse>>[] {
  const $=load(html);
  const texto=limpar($('body').text());
  const trecho=/Portaria CGSN nº 54, de 17 de novembro de 2025.*?sublimite para efeito de recolhimento do ICMS e do ISS.*?ano-calendário de 2026:\s*R\$\s*([\d.]+,\d{2})\s*[–-]\s*aplicável a estabelecimentos localizados em todos os Estados e no Distrito Federal/i.exec(texto);
  if(!trecho?.[1]) throw new Error('Sublimite de 2026 ou alcance territorial não identificado');
  const valor=trecho[1].replaceAll('.','').replace(',','.');
  return ufsBrasil.map(uf=>({dados:simplesSublimite.esquema.parse({uf,valor,tributos:'ICMS;ISS',inicio:'2026-01-01',fim:'2026-12-31',url_fonte:SUBLIMITE_2026}),ato:'Portaria CGSN nº 54/2025, art. 2º',vigencia_inicio:'2026-01-01',vigencia_fim:'2026-12-31'}));
}

export const importadorSimplesSublimite:Importador={
  id:'cgsn-sublimite-2026',nome:'CGSN — sublimite ICMS e ISS 2026',orgao:'Comitê Gestor do Simples Nacional',url:SUBLIMITE_2026,formato:'html',ondeRoda:'local',fixtureOpcional:true,tabelas:[simplesSublimite],
  baixar:ctx=>baixarUrl(ctx.fetch,SUBLIMITE_2026,{extensao:'html'}),
  extrair:async b=>({tabelas:{simples_sublimite:extrairSublimite2026(new TextDecoder('utf8',{fatal:true}).decode(b.bytes))},rejeitados:[]}),
};
