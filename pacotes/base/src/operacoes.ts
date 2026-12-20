/** Identidades públicas compartilhadas entre as fichas estáticas e o índice de busca. */
export interface GrupoOperacao {
  rota: string;
  nome: string;
  tabela: string;
  codigo: string;
  descricao: string;
  filtro?: string;
}

const grupo = (rota: string, nome: string, tabela: string, codigo = 'codigo', descricao = 'descricao', filtro?: string): GrupoOperacao => ({
  rota, nome, tabela, codigo, descricao, filtro,
});

export const SISTEMAS_CST = ['icms', 'csosn', 'ipi', 'pis', 'cofins', 'ibs-cbs'] as const;
export const UFS_BENEFICIO = ['DF', 'ES', 'GO', 'PR', 'RJ', 'RS', 'SC', 'SP'] as const;
export const GRUPOS_OPERACOES: GrupoOperacao[] = [
  grupo('cfop', 'CFOP', 'cfop'),
  ...SISTEMAS_CST.map(s => grupo(`cst/${s}`, s === 'csosn' ? 'CSOSN' : `CST ${s === 'ibs-cbs' ? 'IBS/CBS' : s.toUpperCase()}`, 'cst', 'codigo', 'descricao', `sistema = '${s}'`)),
  grupo('cclasstrib', 'cClassTrib', 'cclasstrib'),
  grupo('cindop', 'cIndOp', 'cindop', 'codigo', "tipo_operacao || ' — ' || caracteristica_fornecimento || ' — ' || local_fornecimento"),
  grupo('ccredpres', 'cCredPres', 'ccredpres'),
  grupo('reforma/anexo', 'Anexo LC 214', 'lc214_anexo_item', 'anexo', 'titulo_anexo'),
  grupo('reforma/relacao', 'Anexo técnico LC 214', 'lc214_relacao', 'anexo', 'descricao_anexo', "tipo_anexo <> 'legal'"),
  grupo('imposto-seletivo/ncm', 'IS por NCM', 'is_ncm', 'ncm'),
  grupo('imposto-seletivo/cst', 'CST IS', 'cst_is'),
  grupo('imposto-seletivo/cclass', 'cClassTribIS', 'cclass_is'),
  grupo('imposto-seletivo/anexo', 'Anexo IS 2027', 'is_anexo_2027', 'anexo'),
  ...UFS_BENEFICIO.map(uf => grupo(`cbenef/${uf.toLowerCase()}`, `cBenef ${uf}`, 'cbenef', 'codigo', 'descricao', `uf = '${uf}' AND tipo_registro = 'codigo'`)),
];

export const RAIZES_OPERACOES = ['cfop', 'cst', 'cclasstrib', 'cindop', 'ccredpres', 'reforma', 'imposto-seletivo', 'cbenef'] as const;

export const GRUPOS_SERVICOS: GrupoOperacao[] = [
  grupo('lc116', 'LC 116', 'lc116', "replace(ltrim(codigo, '0'), '.', '-')"),
  grupo('nbs', 'NBS', 'nbs', 'codigo', 'descricao', "nivel <> 'capitulo'"),
  grupo('nbs/capitulo', 'Capítulo NBS', 'nbs', 'substr(codigo, 2)', 'descricao', "nivel = 'capitulo'"),
  grupo('ctribnac', 'cTribNac', 'ctribnac'),
  grupo('ctribnac/grupo', 'Grupo cTribNac', 'ctribnac_grupo'),
  grupo('cnae', 'CNAE', 'cnae', 'codigo', 'descricao', "nivel <> 'divisao'"),
  grupo('cnae/divisao', 'Divisão CNAE', 'cnae', 'codigo', 'descricao', "nivel = 'divisao'"),
  grupo('cnae/grau-de-risco', 'Grau de risco', 'cnae_grau_risco', 'grau_risco', "'Grau de risco ' || grau_risco"),
  grupo('cbo', 'CBO', 'cbo', 'codigo', 'titulo'),
  grupo('natureza-juridica', 'Natureza jurídica', 'natureza_juridica', 'codigo_formatado'),
];

export const RAIZES_SERVICOS = ['lc116', 'nbs', 'ctribnac', 'cnae', 'cbo', 'natureza-juridica'] as const;
export const GRUPOS_FICHAS = [...GRUPOS_OPERACOES, ...GRUPOS_SERVICOS];

export const caminhoOperacao = (g: GrupoOperacao, codigo: string) => `/${g.rota}/${codigo.toLowerCase()}`;

/** A identidade da ficha inclui todas as redações e, no IS por NCM, todos os Ex TIPI. */
export function sqlOperacoes(g: GrupoOperacao, ficha = false): string {
  const filtros = [g.filtro, ficha ? `lower(${g.codigo}) = ?` : ''].filter(Boolean);
  return `SELECT *, ${g.codigo} AS codigo_rota, ${g.descricao} AS descricao_rota FROM ${g.tabela}${filtros.length ? ` WHERE ${filtros.join(' AND ')}` : ''} ORDER BY ${g.codigo}, efetivo_inicio DESC, visto_em DESC, visto_ate ASC, chave`;
}
