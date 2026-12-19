import { consultar } from './dados.ts';

/** Seções do Grupo 1 para a capa e o índice de tabelas, com a contagem vigente de cada uma. */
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
  ];
  return itens.map(([nome, href, q, rot]) => ({ nome, href, info: q ? `${fmt(q)} ${rot}` : '', ok: q > 0 }));
}

export function ultimasAtualizacoes(): { data: string; tabelas: { tabela: string; incluidos: number; alterados: number; excluidos: number }[] }[] {
  const linhas = consultar<{ data: string; tabela: string; incluidos: number; alterados: number; excluidos: number }>('SELECT data, tabela, incluidos, alterados, excluidos FROM atualizacoes ORDER BY data DESC, tabela');
  const m = new Map<string, typeof linhas>();
  for (const l of linhas) m.set(l.data, [...(m.get(l.data) ?? []), l]);
  return [...m].map(([data, tabelas]) => ({ data, tabelas }));
}
