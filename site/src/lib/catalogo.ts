import { consultar } from './dados.ts';
import { ROOTS, resumoRaiz } from './operacoes.ts';
import { RAIZES_DOCUMENTAIS,gruposDocs } from './documentos.ts';

/** Seções para a capa e o índice de tabelas. O Grupo 2 inclui códigos históricos e futuros. */
export function catalogo(): { nome: string; href: string; info: string; ok: boolean }[] {
  const n = (t: string, extra = '') => Number(consultar<{ n: number }>(`SELECT count(*) AS n FROM ${t}_vigente ${extra}`)[0]?.n ?? 0);
  const fmt = (x: number) => x.toLocaleString('pt-BR');
  const itens: [string, string, number, string][] = [
    ['NCM', '/ncm/', n('ncm', 'WHERE length(codigo) = 8'), 'códigos de 8 dígitos'],
    ['TEC (Imposto de Importação)', '/tec/', n('tec'), 'alíquotas'],
    ['TIPI (IPI)', '/tipi/', n('tipi'), 'alíquotas'],
    ['CEST', '/cest/', n('cest'), 'códigos'],
    ['LESSIN', '/lessin/', n('lessin'), 'itens'],
    ['Produção nacional', '/producao-nacional/', n('producao_nacional'), 'apurações'],
    ['Regimes e exceções à TEC', '/regime-tarifario/', n('regime_tarifario'), 'linhas'],
    ['Atributos da Duimp', '/duimp/', n('atributo_duimp'), 'atributos'],
    ['Correlação NCM 2022 × 2017', '/correlacao-ncm/', n('correlacao_ncm'), 'pares'],
    ['Antidumping', '/antidumping/', n('antidumping'), 'medidas em vigor'],
    ['Medicamentos (CMED)', '/medicamentos/', n('medicamento'), 'apresentações'],
    ['PIS/COFINS monofásico', '/monofasico/', n('monofasico_ncm'), 'regras'],
    ['NESH', '/nesh/', n('nesh'), 'posições'],
    ['Zona Franca de Manaus', '/zona-franca/', n('zfm'), 'itens'],
    ['DIRBI', '/dirbi/', n('dirbi'), 'benefícios'],
    ['ISS por município', '/iss/', n('municipio'), 'localidades'],
    ['Códigos municipais e CTISS', '/nfse/', n('servico_municipal'), 'registros vigentes ou observados'],
    ['ICMS-ST e MVA', '/icms-st/', n('st_segmento'), 'segmentos'],
    ['ICMS e FCP por UF', '/icms/', Number(consultar<{n:number}>("SELECT count(DISTINCT uf) AS n FROM icms_interno WHERE visto_ate = ''")[0]?.n ?? 0), 'UFs com dados'],
    ['GNRE', '/gnre/', n('gnre_receita'), 'códigos de receita'],
    ['DARF', '/darf/', Number(consultar<{n:number}>('SELECT count(DISTINCT codigo) AS n FROM darf_receita')[0]?.n ?? 0), 'códigos de receita'],
    ['Simples Nacional', '/simples-nacional/', Number(consultar<{n:number}>('SELECT count(DISTINCT anexo) AS n FROM simples_anexo WHERE visto_ate=\'\'')[0]?.n ?? 0), 'anexos'],
  ];
  const operacoes = Object.entries(ROOTS).map(([raiz, r]) => {
    const total = resumoRaiz(raiz).reduce((s, x) => s + x.total, 0);
    return { nome: r.nome, href: `/${raiz}/`, info: total ? `${fmt(total)} ${raiz === 'reforma' ? 'anexos' : 'códigos ou agrupamentos'}` : '', ok: total > 0 };
  });
  const documentais=Object.entries(RAIZES_DOCUMENTAIS).filter(([raiz])=>raiz!=='reforma').map(([raiz,nome])=>{
    const total=gruposDocs(raiz).reduce((n,g)=>n+(g.lista?g.fichas.length:g.fichas[0]?.registros.length??0),0);
    return {nome,href:`/${raiz}/`,info:total?`${fmt(total)} códigos ou referências`:'',ok:total>0};
  });
  return [...itens.map(([nome, href, q, rot]) => ({ nome, href, info: q ? `${fmt(q)} ${rot}` : '', ok: q > 0 })), ...operacoes,...documentais];
}

export function ultimasAtualizacoes(): { data: string; tabelas: { tabela: string; incluidos: number; alterados: number; excluidos: number }[] }[] {
  const linhas = consultar<{ data: string; tabela: string; incluidos: number; alterados: number; excluidos: number }>('SELECT data, tabela, incluidos, alterados, excluidos FROM atualizacoes ORDER BY data DESC, tabela');
  const m = new Map<string, typeof linhas>();
  for (const l of linhas) m.set(l.data, [...(m.get(l.data) ?? []), l]);
  return [...m].map(([data, tabelas]) => ({ data, tabelas }));
}
