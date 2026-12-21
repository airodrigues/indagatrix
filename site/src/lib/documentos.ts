import { catalogoDocumental,rotasDocumentais,RAIZES_DOCUMENTAIS,limiteFichaDocumental,type RotaDocumental,type ReferenciaDocumental } from '@indagatrix/base';
import { base,consultar } from './dados.ts';
export { RAIZES_DOCUMENTAIS,LIMITE_LISTA_DOCUMENTAL,limiteFichaDocumental,modeloNaoIndicado,type RotaDocumental } from '@indagatrix/base';

export const documentos=()=>catalogoDocumental(base());
export const rotasDocs=(raiz:string)=>rotasDocumentais(documentos(),raiz);
export function caminhosAstroDocs(raiz:string){
  return rotasDocs(raiz).map(doc=>({params:{rota:doc.caminho.slice(raiz.length+2)||undefined},props:{doc}}));
}
export function gruposDocs(raiz:string){
  return [...documentos().colecoes.values()].filter(g=>g.caminho.split('/')[1]===raiz&&g.fichas.length);
}
export function registrosDocs(r:RotaDocumental){
  const f=documentos().fichas.get(r.base);
  if(!f)return [];
  const limite=limiteFichaDocumental(r.grupo);
  const refs=f.registros.slice((r.pagina-1)*limite,r.pagina*limite);
  const linhas=new Map<string,Record<string,string>>();
  for(const [t,rs] of Map.groupBy(refs,x=>x.tabela)){
    const dados=consultar<Record<string,string>>(`SELECT rowid AS _id,* FROM ${t} WHERE rowid IN (${rs.map(()=>'?').join(',')})`,...rs.map(x=>x.id));
    for(const l of dados)linhas.set(`${t}/${l._id}`,l);
  }
  return refs.flatMap(ref=>{const linha=linhas.get(`${ref.tabela}/${ref.id}`);return linha?[{linha,ref}]:[];});
}

const rotulos:Record<string,string>={
  cstat:'cStat / código de retorno',codigo_regra:'Regra de validação',modelo:'Modelo',modelos:'Modelos indicados',
  modelo_fonte:'Origem do modelo na fonte',modelos_tachados:'Modelos tachados',edicao_fonte:'Edição',tipo_edicao:'Tipo de edição',
  situacao_documental:'Situação documental',trechos_tachados:'Trechos tachados',url_regra:'Referência da regra',linha_fonte:'Linha da fonte',
  linhas_fonte:'Linhas da fonte',min_ocorre:'Ocorrência mínima',max_ocorre:'Ocorrência máxima',tipo_base:'Tipo base',
  descricao_tipo:'Descrição do tipo',arquivo_declaracao:'Arquivo da declaração',arquivo_tipo:'Arquivo do tipo',namespace_caminho:'Namespaces no caminho',
  versao_entrada:'Versão da entrada',url_apoio:'Referência complementar',codigo_fpas:'Código FPAS',codigo_receita:'Código de receita',
  inicio_fonte:'Início declarado',fim_fonte:'Fim declarado',obrigatorio:'Obrigatório no esquema',obrigatoriedade:'Obrigatoriedade / condição',
  dados_fonte:'Dados publicados',retificacao:'Retificação (colunas)',url_indice:'Índice da fonte',url_fonte:'Documento oficial'
};
const ocultos=new Set(['_id','chave','efetivo_inicio','efetivo_fim','fonte','url_fonte','visto_em','visto_ate','vigencia_inicio','vigencia_fim','ato']);
const prioridade=['cstat','codigo','codigo_regra','tag','campo','evento','tabela','uf','documento','modelo','modelos','modelo_fonte','modelos_tachados','variante','tipo','edicao_fonte','edicao','versao','pacote','publicacao','ambiente','entrada','caminho','pai','namespace','natureza','ocorrencia','min_ocorre','max_ocorre','tamanho','aplicacao','efeito','obrigatoriedade','situacao_documental'];
export function rotuloCampo(c:string){return rotulos[c]??c.replaceAll('_',' ').replace(/^./,v=>v.toUpperCase());}
export function tituloRegistro(l:Record<string,string>,ref:ReferenciaDocumental){
  if(ref.tabela.endsWith('_regra'))return [l.codigo_regra&&`Regra ${l.codigo_regra}`,l.cstat&&`cStat ${l.cstat}`].filter(Boolean).join(' · ')||l.nome||'Regra publicada';
  return l.mensagem||l.titulo||l.descricao||l.tag||l.campo||l.codigo||l.evento||l.documento||l.tabela||'Registro oficial';
}
export function camposRegistro(l:Record<string,string>,titulo:string){
  const campos=Object.entries(l).filter(([k,v])=>v&&!ocultos.has(k)&&!(['mensagem','titulo','descricao'].includes(k)&&v===titulo));
  const principais=campos.filter(([k])=>prioridade.includes(k)).sort(([a],[b])=>prioridade.indexOf(a)-prioridade.indexOf(b));
  const detalhes=campos.filter(([k])=>!prioridade.includes(k));
  return {principais,detalhes};
}
export function valorCampo(v:string){
  if(/^[\[{]/.test(v)){
    try{
      const obj=JSON.parse(v);
      if(Array.isArray(obj)&&obj.every(x=>Array.isArray(x)&&x.length===2))return obj.map(([k,val])=>`${k}: ${val}`).join('\n');
      return JSON.stringify(obj,null,2);
    }catch{}
  }
  return v;
}
