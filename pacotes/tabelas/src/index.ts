import { createHash } from 'node:crypto';
import { z } from 'zod';
import { aliquota, definir, digitos, ncm8 } from './definir.ts';

export { definir, ncm8, digitos, aliquota };

/** Resumo curto e estável de um texto (8 hex do SHA-1), para chaves compostas. */
export const resumo = (t: string) => createHash('sha1').update(t).digest('hex').slice(0, 8);

const ROMANO = z.string().regex(/^[IVX]+$/, 'número romano');

export const secao = definir({
  nome: 'secao',
  campos: ['numero', 'descricao', 'capitulo_inicio', 'capitulo_fim'] as const,
  chave: (r) => r.numero,
  // capitulo_fim vazio = a fonte não permite determinar (ver docs/fontes/camex-tec.md)
  formas: { numero: ROMANO, capitulo_inicio: digitos(2, 2), capitulo_fim: z.union([digitos(2, 2), z.literal('')]) },
});

export const NIVEIS = { 2: 'capitulo', 4: 'posicao', 5: 'subposicao1', 6: 'subposicao2', 7: 'item', 8: 'subitem' } as const;
export const ncm = definir({
  nome: 'ncm',
  campos: ['codigo', 'descricao', 'nivel'] as const,
  chave: (r) => r.codigo,
  formas: { codigo: z.string().regex(/^(\d{2}|\d{4,8})$/), nivel: z.enum(Object.values(NIVEIS)) },
});

export const tipi = definir({
  nome: 'tipi',
  campos: ['ncm', 'ex', 'aliquota', 'descricao_ex', 'descricao'] as const,
  chave: (r) => `${r.ncm}+${r.ex}`,
  formas: { ncm: ncm8, aliquota: z.union([z.literal('NT'), aliquota]) },
});

export const tipiNota = definir({
  nome: 'tipi_nota',
  campos: ['escopo', 'texto'] as const,
  chave: r => r.escopo,
  formas: { escopo: z.string().min(1), texto: z.string().min(1) },
});

export const tec = definir({
  nome: 'tec',
  campos: ['ncm', 'aliquota_ii', 'bit_bk', 'aliquota_aplicada', 'fundamento'] as const,
  chave: (r) => r.ncm,
  formas: { ncm: ncm8, aliquota_ii: aliquota, aliquota_aplicada: aliquota, bit_bk: z.enum(['BIT', 'BK', '']) },
});

export const cest = definir({
  nome: 'cest',
  campos: ['codigo', 'segmento', 'item', 'descricao', 'anexo'] as const,
  chave: (r) => r.codigo,
  formas: { codigo: digitos(7, 7), segmento: digitos(2, 2) },
});

export const cestNcm = definir({
  nome: 'cest_ncm',
  campos: ['cest', 'ncm_prefixo'] as const,
  chave: (r) => `${r.cest}+${r.ncm_prefixo}`,
  formas: { cest: digitos(7, 7), ncm_prefixo: digitos(2, 8) },
});

export const cfop = definir({
  nome: 'cfop',
  // A fonte contém redações sucessivas do mesmo código; o início declarado distingue os períodos.
  campos: ['codigo', 'nivel', 'pai', 'descricao', 'texto', 'inicio', 'nota'] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: {
    codigo: z.string().regex(/^[123567]\d{3}$/),
    nivel: z.enum(['grupo', 'subgrupo', 'operacao']),
    pai: z.string().regex(/^(?:[123567]\d{3})?$/),
    inicio: z.iso.date(),
  },
});

/** A publicação original e os atos de alteração distinguem cada redação da lista legal. */
export const lc116 = definir({
  nome: 'lc116',
  campos: ['codigo', 'codigo_fonte', 'nivel', 'pai', 'descricao', 'descricao_consolidada', 'inicio', 'nota', 'url_fonte', 'ato_fim', 'url_fim'] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: {
    codigo: z.string().regex(/^\d{2}(?:\.\d{2})?$/),
    codigo_fonte: z.string().regex(/^\d{1,2}(?:\.\d{2})?$/),
    nivel: z.enum(['item', 'subitem']),
    pai: z.string().regex(/^(?:\d{2})?$/),
    descricao: z.string().min(1), inicio: z.iso.date(),
  },
});

/** Proposições vetadas são referências documentais e nunca redações da lista em vigor. */
export const lc116Veto = definir({
  nome: 'lc116_veto',
  campos: ['codigo', 'codigo_fonte', 'pai', 'marcador', 'descricao_proposta', 'publicacao', 'url_fonte'] as const,
  chave: (r) => r.codigo,
  formas: {
    codigo: z.string().regex(/^\d{2}\.\d{2}$/), codigo_fonte: z.string().regex(/^\d{1,2}\.\d{2}$/),
    pai: digitos(2, 2), marcador: z.literal('(VETADO)'), descricao_proposta: z.string().min(1), publicacao: z.iso.date(),
  },
});

const tipoCtribnac = z.enum(['servico', 'tecnico']);
const grupoCtribnac = z.string().regex(/^\d{2}(?:\.\d{2})?$/);

/** Apenas códigos completos da lista nacional; os cabeçalhos não possuem cTribNac. */
export const ctribnac = definir({
  nome: 'ctribnac',
  campos: ['codigo', 'codigo_fonte', 'item', 'subitem', 'desdobro_nacional', 'pai', 'lc116_codigo', 'tipo_registro', 'descricao', 'versao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: (r) => r.codigo,
  formas: { codigo: digitos(6, 6), codigo_fonte: digitos(1, 6), item: digitos(2, 2), subitem: digitos(2, 2), desdobro_nacional: digitos(2, 2), pai: grupoCtribnac, lc116_codigo: z.union([grupoCtribnac, z.literal('')]), tipo_registro: tipoCtribnac, descricao: z.string().min(1) },
});

export const ctribnacGrupo = definir({
  nome: 'ctribnac_grupo',
  campos: ['codigo', 'nivel', 'item', 'subitem', 'pai', 'lc116_codigo', 'tipo_registro', 'descricao', 'versao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: (r) => r.codigo,
  formas: { codigo: grupoCtribnac, nivel: z.enum(['item', 'subitem']), item: digitos(2, 2), subitem: digitos(2, 2), pai: z.union([grupoCtribnac, z.literal('')]), lc116_codigo: z.union([grupoCtribnac, z.literal('')]), tipo_registro: tipoCtribnac, descricao: z.string().min(1) },
});

const sistemasCst = z.enum(['icms', 'csosn', 'ipi', 'pis', 'cofins', 'ibs-cbs']);
const arquivoCst = (sistema: string) => `cst-${sistemasCst.parse(sistema)}.csv`;

/** Cada origem oficial atualiza apenas as partições dos sistemas que fornece. */
export const cst = {
  ...definir({
    nome: 'cst',
    campos: ['sistema', 'tabela', 'codigo', 'descricao', 'texto', 'origem', 'tributacao', 'inicio', 'nota'] as const,
    chave: (r) => `${r.sistema}+${r.tabela}+${r.codigo}+${r.inicio}`,
    formas: {
      sistema: sistemasCst,
      tabela: z.enum(['origem', 'tributacao', 'composto', 'situacao']),
      codigo: digitos(1, 3),
      origem: z.string().regex(/^\d?$/),
      tributacao: z.string().regex(/^\d{0,2}$/),
      inicio: z.union([z.iso.date(), z.literal('')]),
    },
  }),
  arquivo: (r: { sistema: string }) => arquivoCst(r.sistema),
  arquivos: sistemasCst.options.map(arquivoCst),
};

const indicadorCst = z.enum(['sim', 'nao', '']);
const indicadoresCstIbsCbs = ['ind_exige_trib', 'ind_monofasica', 'ind_reducao_aliq', 'ind_diferimento', 'ind_reducao_bc', 'ind_transferencia_cred', 'ind_cred_pres_ibs_zfm', 'ind_ajuste_compet'] as const;

/** Detalhes específicos do IBS/CBS vinculados ao catálogo CST por código e início. */
export const cstIbsCbs = definir({
  nome: 'cst_ibs_cbs',
  campos: ['codigo', 'inicio', 'inicio_fonte', 'fim_fonte', 'publicacao_fonte', 'inclusao_fonte', ...indicadoresCstIbsCbs] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: { codigo: digitos(3, 3), inicio: z.iso.date(), ...Object.fromEntries(indicadoresCstIbsCbs.map((c) => [c, indicadorCst])) },
});

const indicadoresClassTrib = [
  'ind_trib_regular', 'ind_permite_cred_pres', 'ind_mono_retem', 'ind_mono_ret', 'ind_mono_dif', 'ind_mono_val',
  'ind_estorno_cred', 'ind_pbio_diferenca', 'possui_ind_dfe', 'ind_nfe', 'ind_nfce', 'ind_cte', 'ind_cte_os',
  'ind_bpe', 'ind_nf3e', 'ind_nfcom', 'ind_nfse', 'ind_bpe_tm', 'ind_bpe_ta', 'ind_nfag', 'ind_nfse_via',
  'ind_nfe_abi', 'ind_nfgas', 'ind_dere', 'ind_dir', 'ind_duimp',
] as const;

export const cclasstrib = definir({
  nome: 'cclasstrib',
  campos: [
    'codigo', 'cst', 'inicio', 'descricao', 'descricao_reduzida', 'reducao_ibs', 'reducao_cbs', 'tipo_aliquota',
    'tipo_receita_bruta_sn', 'tipo_doacao', 'nro_anexo', 'url_legislacao', 'texto_reg_ibs', 'texto_reg_cbs',
    'inicio_fonte', 'fim_fonte', 'publicacao_fonte', 'inclusao_fonte', ...indicadoresClassTrib,
  ] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: {
    codigo: digitos(6, 6), cst: digitos(3, 3), inicio: z.iso.date(), reducao_ibs: aliquota, reducao_cbs: aliquota,
    tipo_aliquota: z.enum(['1', '2', '3', '4', '5', '']), tipo_receita_bruta_sn: z.enum(['0', '1', '2', '3', '4', '5', '9', '']),
    tipo_doacao: z.enum(['0', '1', '2', '']), nro_anexo: z.string().regex(/^\d*$/),
    ...Object.fromEntries(indicadoresClassTrib.map((c) => [c, indicadorCst])),
  },
});

export const lc214Relacao = definir({
  nome: 'lc214_relacao',
  campos: [
    'cclasstrib', 'inicio_classificacao', 'anexo', 'tipo_anexo', 'artigo_anexo', 'sequencia_anexo', 'tipo_codigo', 'codigo',
    'item_lei', 'descricao_anexo', 'descricao_item', 'permissao', 'condicao', 'excecao', 'observacao',
    'inicio_fonte', 'fim_fonte', 'url_legislacao', 'variante', 'ocorrencias_fonte',
  ] as const,
  chave: (r) => `${r.cclasstrib}+${r.inicio_classificacao}+${r.anexo}+${r.tipo_codigo}+${r.codigo}+${r.inicio_fonte}+${r.variante}`,
  formas: {
    cclasstrib: digitos(6, 6), inicio_classificacao: z.iso.date(), anexo: digitos(1, 5),
    tipo_anexo: z.enum(['legal', 'tecnico-lc214', 'tecnico-regulamento']), tipo_codigo: z.enum(['NCM', 'NBS']),
    codigo: digitos(2, 9), permissao: z.enum(['PERMITIDO', 'VEDADO', '']), variante: z.string().regex(/^[0-9a-f]{64}$/),
  },
});

export const lc214AnexoItem = definir({
  nome: 'lc214_anexo_item',
  campos: ['anexo', 'item', 'titulo_anexo', 'descricao', 'tipo_codigo_fonte', 'codigos_fonte'] as const,
  chave: (r) => `${r.anexo}+${r.item}`,
  formas: { anexo: ROMANO, item: z.string().regex(/^\d+(?:\.\d+)*$/), titulo_anexo: z.string().min(1), descricao: z.string().min(1) },
});

const indicadorIs = z.enum(['0', '1']);
const percentualIs = z.string().regex(/^(?:\d+(?:\.\d+)?)?$/);
const dataOpcionalIs = z.union([z.iso.date(), z.literal('')]);

export const isNcm = definir({
  nome: 'is_ncm',
  campos: ['ncm', 'ex_tipi', 'descricao', 'linha_anexo', 'aliquota_ad_valorem', 'regra_aliquota', 'aliquota_especifica', 'unidade_tributavel',
    'fator_importacao', 'regra_base_calculo', 'ind_ad_rem', 'ind_q_trib', 'ind_inf_alcool', 'inicio', 'url_fonte'] as const,
  chave: (r) => `${r.ncm}+${r.ex_tipi}+${r.inicio}`,
  formas: { ncm: ncm8, ex_tipi: z.string().regex(/^(?:\d{2})?$/), descricao: z.string().min(1), linha_anexo: z.string().min(1),
    aliquota_ad_valorem: percentualIs, aliquota_especifica: percentualIs, fator_importacao: percentualIs,
    ind_ad_rem: indicadorIs, ind_q_trib: indicadorIs, ind_inf_alcool: indicadorIs, inicio: z.iso.date() },
});

export const cstIs = definir({
  nome: 'cst_is', campos: ['codigo', 'descricao', 'ind_gis', 'ind_gred', 'inicio', 'url_fonte'] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: { codigo: digitos(3, 3), descricao: z.string().min(1), ind_gis: indicadorIs, ind_gred: indicadorIs, inicio: z.iso.date() },
});

export const cclassIs = definir({
  nome: 'cclass_is', campos: ['codigo', 'cst', 'nome', 'descricao', 'texto_lc214', 'ref_lc214', 'texto_lei15588', 'ref_lei15588', 'ncm_aplicavel', 'outras_normas',
    'tipo_aliquota', 'aliquota_ad_valorem', 'percentual_reducao', 'regra_reducao', 'regra_reducao_fonte', 'tipo_regra_reducao', 'ind_trib_regular',
    'inicio', 'atualizacao_fonte', 'ind_nfe', 'ind_nfce', 'ind_dere', 'ind_dir', 'ind_duimp', 'url_legislacao', 'hiperlink_legislacao', 'regra_base_calculo', 'url_fonte'] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: { codigo: digitos(6, 6), cst: digitos(3, 3), nome: z.string().min(1), descricao: z.string().min(1),
    ncm_aplicavel: z.string().regex(/^(?:todos|não se aplica|\d{4,8}(?:; \d{4,8})*)$/),
    tipo_aliquota: z.enum(['Do produto', 'Do cClassIS', 'Sem alíquota']), aliquota_ad_valorem: percentualIs, percentual_reducao: percentualIs,
    tipo_regra_reducao: z.enum(['texto', 'data', '']), ind_trib_regular: indicadorIs, inicio: z.iso.date(), atualizacao_fonte: dataOpcionalIs,
    ind_nfe: indicadorIs, ind_nfce: indicadorIs, ind_dere: indicadorIs, ind_dir: indicadorIs, ind_duimp: indicadorIs },
});

export const isAnexo2027 = definir({
  nome: 'is_anexo_2027', campos: ['anexo', 'linha', 'criterio', 'descricao_criterio', 'descricao', 'tipo_regra', 'aliquota_inicial', 'regra_inicial', 'fator_conversao',
    'aliquota_ad_valorem', 'regra_aliquota', 'aliquota_especifica', 'unidade_especifica', 'ajuste_pp', 'percentual_reducao'] as const,
  chave: (r) => `${r.anexo}+${r.criterio}+${r.linha}`,
  formas: { anexo: z.enum(['I', 'II', 'III', 'IV', 'V', 'VI']), linha: digitos(1, 3), criterio: z.string().regex(/^[1-5]?$/), descricao: z.string().min(1),
    tipo_regra: z.enum(['base', 'ajuste', 'aliquota', 'reducao']), aliquota_inicial: percentualIs, fator_conversao: percentualIs,
    aliquota_ad_valorem: percentualIs, aliquota_especifica: percentualIs, ajuste_pp: z.string().regex(/^(?:[+-]?\d+(?:\.\d+)?)?$/), percentual_reducao: percentualIs },
});

export const ufsCbenef = ['DF', 'ES', 'GO', 'PR', 'RJ', 'RS', 'SC', 'SP'] as const;
const ufCbenef = z.enum(ufsCbenef);
const arquivoCbenef = (uf: string) => `cbenef-${ufCbenef.parse(uf).toLowerCase()}.csv`;
export const cbenef = {
  ...definir({
    nome: 'cbenef',
    campos: ['uf', 'codigo', 'tipo_registro', 'descricao', 'descricao_nfa', 'base_legal', 'beneficio', 'tributo', 'simples_nacional',
      'csts', 'cst_indicadores', 'observacao', 'inicio', 'inicio_fonte', 'fim_fonte', 'nota_vigencia', 'situacao_fonte', 'versao_fonte', 'url_fonte'] as const,
    chave: (r) => `${r.uf}+${r.tipo_registro}+${r.codigo}+${r.inicio}`,
    formas: { uf: ufCbenef, tipo_registro: z.enum(['codigo', 'sem-preenchimento', 'sem-cbenef']), inicio: z.union([z.iso.date(), z.literal('')]),
      csts: z.string().regex(/^(?:\d{2}(?:;\d{2})*)?$/), situacao_fonte: z.enum(['', 'revogado', 'sem-vigencia']) },
  }),
  arquivo: (r: { uf: string }) => arquivoCbenef(r.uf),
  arquivos: ufsCbenef.map(arquivoCbenef),
};

const indicadorIndOp = z.enum(['S', 'N', '']);
export const cindop = definir({
  nome: 'cindop',
  campos: [
    'codigo', 'tipo_operacao', 'caracteristica_fornecimento', 'local_fornecimento', 'dispositivo_legal', 'observacao',
    'ind_nfe', 'ind_nfse', 'ind_nfse_via', 'local_incidencia_ibs_nfse', 'versao_fonte', 'url_fonte',
  ] as const,
  chave: (r) => r.codigo,
  formas: {
    codigo: digitos(6, 6), tipo_operacao: z.string().min(1), caracteristica_fornecimento: z.string().min(1),
    local_fornecimento: z.string().min(1), dispositivo_legal: z.string().min(1),
    ind_nfe: indicadorIndOp, ind_nfse: indicadorIndOp, ind_nfse_via: indicadorIndOp,
    versao_fonte: z.string().regex(/^(?:\d+\.\d{2,3}\.\d{2,3})?$/),
  },
});

const codigoCredPres = z.string().regex(/^\d+$/);
const indicadoresCredPres = ['apropria_dfe', 'apropria_evento', 'deduz_cred_pres', 'declaracao_pagamento', 'ind_nfe', 'ind_nfce', 'ind_cte', 'ind_nfse'] as const;
export const ccredpres = definir({
  nome: 'ccredpres',
  campos: ['codigo', 'descricao', ...indicadoresCredPres] as const,
  chave: (r) => r.codigo,
  formas: { codigo: codigoCredPres, descricao: z.string().min(1), ...Object.fromEntries(indicadoresCredPres.map((c) => [c, indicadorCst])) },
});

export const ccredpresTributo = definir({
  nome: 'ccredpres_tributo',
  campos: ['codigo', 'tributo', 'aplicavel', 'inicio_fonte', 'fim_fonte'] as const,
  chave: (r) => `${r.codigo}+${r.tributo}`,
  formas: { codigo: codigoCredPres, tributo: z.enum(['ibs', 'cbs']), aplicavel: indicadorCst },
});

export const monofasicoNcm = definir({
  nome: 'monofasico_ncm',
  campos: ['ncm_prefixo', 'regime', 'lei', 'artigo'] as const,
  chave: (r) => `${r.ncm_prefixo}+${r.regime}`,
  formas: { ncm_prefixo: digitos(2, 8) },
});

export const antidumping = definir({
  nome: 'antidumping',
  // a página de medidas em vigor não traz resolução nem NCM; `prazo` é o texto da fonte
  // (asterisco = prazo prorrogado por revisão em curso), por isso não vira vigencia_fim
  campos: ['id', 'produto', 'paises', 'direito', 'prazo'] as const,
  chave: (r) => r.id,
});

export const antidumpingNcm = definir({
  nome: 'antidumping_ncm',
  campos: ['id', 'ncm'] as const,
  chave: (r) => `${r.id}+${r.ncm}`,
  formas: { ncm: ncm8 },
});

export const utrib = definir({
  nome: 'utrib',
  campos: ['ncm', 'unidade', 'descricao_unidade'] as const,
  chave: (r) => r.ncm,
  formas: { ncm: ncm8 },
});

export const nesh = definir({
  nome: 'nesh',
  campos: ['posicao', 'texto'] as const,
  chave: (r) => r.posicao,
  formas: { posicao: digitos(4, 4) },
});

export const lessin = definir({
  nome: 'lessin',
  campos: ['ncm', 'ex', 'descricao', 'codigo_lessin', 'aliquota_ii', 'quota', 'unidade_quota', 'fundamento'] as const,
  // a mesma NCM aparece por fundamentos diferentes (TEB, desabastecimento…) e a fonte repete o nº de Ex
  // para produtos diferentes: a chave leva um resumo da descrição
  chave: (r) => `${r.ncm}+${r.ex}+${r.codigo_lessin}+${resumo(r.fundamento)}+${resumo(r.descricao)}`,
  formas: { ncm: ncm8, aliquota_ii: aliquota },
});

export const producaoNacional = definir({
  nome: 'producao_nacional',
  campos: ['ncm', 'descricao', 'fabricante', 'marca', 'modelo', 'fabricante_nacional', 'consulta_publica'] as const,
  chave: (r) => `${r.ncm}+${r.modelo}+${r.consulta_publica}`,
  formas: { ncm: ncm8 },
});

export const regimeTarifario = definir({
  nome: 'regime_tarifario',
  // a mesma NCM/Ex aparece em períodos sucessivos (inclusive futuros) e em tabelas diferentes do mesmo anexo:
  // `inicio` repete o início de vigência declarado para distinguir os períodos
  campos: ['anexo', 'ncm', 'ex', 'descricao', 'aliquota', 'quota', 'unidade_quota', 'inicio'] as const,
  chave: (r) => `${r.anexo}+${r.ncm}+${r.ex}+${r.inicio}+${resumo(r.descricao)}`,
  formas: { ncm: digitos(4, 8), aliquota },
});

export const dirbi = definir({
  nome: 'dirbi',
  campos: ['numero', 'nome', 'dispositivos', 'tributos', 'pa_inicio', 'pa_fim'] as const,
  chave: (r) => r.numero,
});

export const atributoDuimp = definir({
  nome: 'atributo_duimp',
  campos: ['codigo', 'nome', 'forma_preenchimento', 'orgaos'] as const,
  chave: (r) => r.codigo,
});

export const atributoDuimpNcm = definir({
  nome: 'atributo_duimp_ncm',
  campos: ['ncm', 'codigo', 'modalidade', 'obrigatorio'] as const,
  chave: (r) => `${r.ncm}+${r.codigo}+${r.modalidade}`,
  formas: { ncm: ncm8 },
});

export const correlacaoNcm = definir({
  nome: 'correlacao_ncm',
  // observacao: texto da fonte quando a correlação não é código a código ("Códigos aplicáveis da posição 30.04")
  campos: ['ncm_novo', 'ncm_antigo', 'parcial', 'observacao'] as const,
  chave: (r) => `${r.ncm_novo}+${r.ncm_antigo}${r.observacao ? `+${resumo(r.observacao)}` : ''}`,
  formas: { ncm_novo: z.union([ncm8, z.literal('')]), ncm_antigo: z.union([ncm8, z.literal('')]), parcial: z.enum(['sim', 'nao']) },
});

export const zfm = definir({
  nome: 'zfm',
  campos: ['ncm', 'tratamento'] as const,
  chave: (r) => r.ncm,
  formas: { ncm: ncm8 },
});

export const medicamento = definir({
  nome: 'medicamento',
  campos: ['ggrem', 'ean', 'registro', 'produto', 'apresentacao', 'substancia', 'laboratorio', 'tipo', 'regime_preco', 'pmc_0', 'pmc_17', 'pmc_18', 'pmc_20', 'nota_pmc', 'lista_pis_cofins', 'tarja'] as const,
  chave: (r) => r.ggrem,
  formas: { ggrem: digitos(15, 15), pmc_0: aliquota, pmc_17: aliquota, pmc_18: aliquota, pmc_20: aliquota },
});

export const registroMedicamento = definir({
  nome: 'registro_medicamento',
  campos: ['registro', 'produto', 'categoria', 'situacao', 'vencimento', 'empresa', 'principio_ativo'] as const,
  chave: (r) => r.registro,
});

export const NIVEIS_NBS = { 3: 'capitulo', 5: 'posicao', 6: 'subposicao1', 7: 'subposicao2', 8: 'item', 9: 'subitem' } as const;
const codigoNbs = z.string().regex(/^1(?:0[1-9]|1\d|2[0-6])(?:\d{2,6})?$/);
export const nbs = definir({
  nome: 'nbs',
  campos: ['codigo', 'codigo_fonte', 'nivel', 'tipo_registro', 'pai', 'secao', 'descricao', 'descricao_csv', 'situacao', 'inicio', 'url_fonte'] as const,
  chave: (r) => `${r.codigo}+${r.inicio}`,
  formas: { codigo: codigoNbs, nivel: z.enum(Object.values(NIVEIS_NBS)), tipo_registro: z.enum(['hierarquia', 'servico']), pai: z.union([codigoNbs, z.literal('')]), secao: ROMANO, situacao: z.enum(['normal', 'reservado']) },
});

export const nebs = definir({
  nome: 'nebs',
  campos: ['codigo', 'codigo_fonte', 'escopo', 'texto', 'pagina_inicio', 'pagina_fim', 'url_fonte'] as const,
  chave: (r) => `${r.escopo}+${r.codigo}`,
  formas: { escopo: z.enum(['codigo', 'secao', 'geral']), pagina_inicio: digitos(1, 4), pagina_fim: digitos(1, 4) },
});

const seisOpcional = z.union([digitos(6, 6), z.literal('')]);
/** Relações referenciais do Anexo VIII, inclusive variantes e destinos ausentes. */
export const nfseCorrelacao = definir({
  nome: 'nfse_correlacao',
  campos: ['item_fonte', 'tipo_item', 'lc116_codigo', 'ctribnac_codigo', 'descricao_item', 'nbs_fonte', 'nbs', 'descricao_nbs',
    'atividade_sn_fonte', 'atividade_sn', 'descricao_atividade_sn', 'cindop_fonte', 'cindop', 'local_incidencia_ibs',
    'cclasstrib_fonte', 'cclasstrib', 'nome_cclasstrib', 'variante', 'linhas_fonte', 'versao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: (r) => `${r.item_fonte}+${r.nbs}+${r.cindop}+${r.cclasstrib}+${r.variante}`,
  formas: { tipo_item: z.enum(['lc116', 'tecnico']), lc116_codigo: z.string().regex(/^(?:\d{2}\.\d{2})?$/), ctribnac_codigo: seisOpcional,
    nbs: z.string().regex(/^(?:\d{9})?$/), cindop: seisOpcional, cclasstrib: seisOpcional,
    atividade_sn: z.string().regex(/^(?:\d{2})?$/), variante: z.string().regex(/^[0-9a-f]{64}$/) },
});

export const nfseCorrelacaoRegra = definir({
  nome: 'nfse_correlacao_regra',
  campos: ['onerosa', 'adquirente_exterior', 'cindop', 'cindop_fonte', 'celula_fonte', 'titulo', 'versao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: (r) => `${r.onerosa}+${r.adquirente_exterior}+${r.cindop}`,
  formas: { onerosa: z.enum(['sim', 'nao']), adquirente_exterior: z.enum(['sim', 'nao']), cindop: digitos(6, 6), celula_fonte: z.string().regex(/^[BCEF]\d+$/) },
});

export const codigoIbge = z.string().regex(/^(?:1[1-7]|2[1-9]|3[1235]|4[1-3]|5[0-3])\d{5}$/);
const siglaUf = z.string().regex(/^[A-Z]{2}$/);
export const municipio = definir({
  nome: 'municipio',
  campos: ['codigo_ibge', 'nome', 'uf', 'codigo_uf', 'nome_uf', 'slug', 'chave_indice', 'url_fonte'] as const,
  chave: r => r.codigo_ibge,
  formas: { codigo_ibge: codigoIbge, nome: z.string().min(1), uf: siglaUf, codigo_uf: digitos(2, 2), nome_uf: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), chave_indice: z.string().regex(/^[a-z]{2}\/[a-z0-9]+(?:-[a-z0-9]+)*$/) },
});

/** Identidades e grafias expressamente publicadas no Anexo A da NFS-e. */
export const nfseMunicipio = definir({
  nome: 'nfse_municipio',
  campos: ['codigo_ibge', 'nome_fonte', 'uf_fonte', 'nome_uf_fonte', 'versao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: r => r.codigo_ibge,
  formas: { codigo_ibge: codigoIbge, nome_fonte: z.string().min(1), uf_fonte: z.union([siglaUf, z.literal('')]), nome_uf_fonte: z.string().min(1) },
});

const indicadorAdesao = z.enum(['sim', 'nao', '']);
const dataOpcionalAdesao = z.union([z.iso.date(), z.literal('')]);
export const nfseAdesao = definir({
  nome: 'nfse_adesao',
  campos: ['codigo_ibge', 'uf_fonte', 'nome_fonte', 'metodo_vinculo', 'url_evidencia_vinculo', 'motivo_vinculo',
    'status_convenio', 'aderente_ambiente_nacional', 'aderente_emissor_nacional', 'aderente_man', 'ativo_na_base', 'ativo_ultimo_periodo', 'situacao',
    'publicacao_fonte', 'inicio_vigencia_fonte', 'publicacao_convenio', 'inicio_vigencia_convenio', 'atualizacao_fonte', 'hora_atualizacao_fonte', 'data_fonte', 'url_fonte'] as const,
  chave: r => r.codigo_ibge || `pendente+${r.uf_fonte}+${r.nome_fonte}`,
  formas: { codigo_ibge: z.union([codigoIbge, z.literal('')]), uf_fonte: siglaUf, nome_fonte: z.string().min(1),
    metodo_vinculo: z.enum(['nome-uf', 'alias-verificado', 'pendente']), status_convenio: z.string().min(1),
    aderente_ambiente_nacional: indicadorAdesao, aderente_emissor_nacional: indicadorAdesao, aderente_man: indicadorAdesao, ativo_na_base: indicadorAdesao,
    ativo_ultimo_periodo: indicadorAdesao, publicacao_convenio: dataOpcionalAdesao, inicio_vigencia_convenio: dataOpcionalAdesao, data_fonte: dataOpcionalAdesao },
});

export const ufsBrasil = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'] as const;
export const ufsIss = ufsBrasil;
const ufIss = z.enum(ufsIss);
const codigoServicoIss = z.string().regex(/^\d{2}\.\d{2}\.\d{2}\.\d{3}$/);
const timestampIss = z.iso.datetime({ local: true });
const arquivoIss = (uf: string) => `issqn-${ufIss.parse(uf).toLowerCase()}.csv`;
export const issqn = {
  ...definir({
    nome: 'issqn', campos: ['codigo_ibge','uf','nome_municipio','codigo_servico','incidencia','ctribnac','aliquota','aliquota_fonte','dt_ini','dt_fim','situacao_fonte'] as const,
    chave: r => `${r.codigo_ibge}+${r.codigo_servico}+${r.incidencia}+${r.dt_ini}`,
    formas: { codigo_ibge: codigoIbge, uf: ufIss, nome_municipio: z.string().min(1), codigo_servico: codigoServicoIss, incidencia: codigoServicoIss,
      ctribnac: digitos(6,6), aliquota, aliquota_fonte: z.string().regex(/^(?:\d+(?:,\d+)?)?$/), dt_ini: timestampIss, dt_fim: z.union([timestampIss,z.literal('')]), situacao_fonte: z.enum(['normal','intervalo-invertido']) },
  }),
  arquivo: (r: { uf: string }) => arquivoIss(r.uf),
  arquivos: ufsIss.map(arquivoIss),
  preservarVigenciaDeclarada: true,
};

export const issqnManual = {
  ...definir({
    nome: 'issqn_manual', campos: ['codigo_ibge','uf','codigo_servico','incidencia','ctribnac','aliquota','descricao','inicio','referencia_fonte'] as const,
    chave: r => `${r.codigo_ibge}+${encodeURIComponent(r.codigo_servico)}+${encodeURIComponent(r.incidencia)}+${r.inicio}`,
    formas: { codigo_ibge: codigoIbge, uf: ufIss, codigo_servico: z.string().min(1), ctribnac: seisOpcional, aliquota: z.string().regex(/^\d+(?:\.\d+)?$/), descricao: z.string().min(1), inicio: z.iso.date(), referencia_fonte: z.string().min(1) },
  }),
  preservarVigenciaDeclarada: true,
};

export const municipiosServico = ['3550308', '3304557', '3106200', '2927408'] as const;
const dataMunicipal = z.union([z.iso.date(), z.literal('')]);
const tipoTabelaMunicipal = z.enum(['prestado', 'tomado', 'ctiss']);
const codigoMunicipal = z.string().regex(/^\d[\d./-]*$/);
const camposMunicipais = ['codigo_ibge', 'tabela', 'codigo', 'descricao', 'item_lista_fonte', 'lc116_codigo', 'aliquota', 'aliquota_fonte',
  'natureza', 'inicio', 'fim', 'observacao', 'versao_fonte', 'url_fonte'] as const;
const formasMunicipais = {
  codigo_ibge: z.enum(municipiosServico), tabela: tipoTabelaMunicipal, codigo: codigoMunicipal,
  descricao: z.string().min(1), lc116_codigo: z.string().regex(/^(?:\d{2}\.\d{2})?$/), aliquota,
  inicio: dataMunicipal, fim: dataMunicipal, versao_fonte: z.string().min(1), url_fonte: z.url(),
};
export const servicoMunicipal = {
  ...definir({ nome: 'servico_municipal', campos: [...camposMunicipais, 'situacao_fonte', 'base_calculo', 'periodo_apuracao'] as const,
    chave: r => `${r.codigo_ibge}+${r.tabela}+${r.codigo}+${r.inicio}`, formas: { ...formasMunicipais, situacao_fonte: z.enum(['', 'encerrado']) } }),
  arquivo: (r: { codigo_ibge: string }) => `servico-municipal-${r.codigo_ibge}.csv`,
  arquivos: municipiosServico.map(c => `servico-municipal-${c}.csv`),
  preservarVigenciaDeclarada: true,
};
export const servicoMunicipalRelacao = {
  ...definir({ nome: 'servico_municipal_relacao', campos: [...camposMunicipais, 'cnae_fonte', 'cnae', 'codigo_nacional', 'ctribnac', 'descricao_destino'] as const,
    chave: r => `${r.codigo_ibge}+${r.tabela}+${r.codigo}+${r.cnae_fonte}+${r.codigo_nacional || r.ctribnac}+${r.inicio}`,
    formas: { ...formasMunicipais, descricao: z.string(), cnae: z.string().regex(/^(?:\d{7})?$/), codigo_nacional: z.string().regex(/^(?:\d{2}\.\d{2}\.\d{2}\.\d{3})?$/), ctribnac: seisOpcional } }),
  arquivo: (r: { codigo_ibge: string; cnae_fonte?: string }) => `servico-municipal-relacao-${r.codigo_ibge}${r.codigo_ibge === '3550308' && r.cnae_fonte ? '-cnae' : ''}.csv`,
  arquivos: [...municipiosServico.map(c => `servico-municipal-relacao-${c}.csv`), 'servico-municipal-relacao-3550308-cnae.csv'],
  preservarVigenciaDeclarada: true,
};

export const cnae = { ...definir({
  nome: 'cnae',
  campos: ['codigo', 'codigo_formatado', 'nivel', 'pai', 'descricao', 'observacoes', 'atividades', 'versao_fonte', 'inicio_versao', 'url_fonte', 'url_ato'] as const,
  chave: r => r.codigo,
  formas: {
    codigo: z.string().regex(/^(?:[A-U]|\d{2}|\d{3}|\d{5}|\d{7})$/),
    codigo_formatado: z.string().min(1), nivel: z.enum(['secao', 'divisao', 'grupo', 'classe', 'subclasse']),
    pai: z.string().regex(/^(?:[A-U]|\d{2}|\d{3}|\d{5})?$/), descricao: z.string().min(1),
    versao_fonte: z.enum(['2.0', '2.3']), inicio_versao: z.union([z.iso.date(), z.literal('')]), url_fonte: z.url(), url_ato: z.url(),
  },
}), preservarVigenciaDeclarada: true };

const camposRisco = ['codigo', 'codigo_fonte', 'descricao', 'inicio', 'fim', 'versao_fonte', 'url_fonte', 'url_ato'] as const;
const formasRisco = { descricao: z.string().min(1), inicio: z.iso.date(), fim: z.union([z.iso.date(), z.literal('')]), url_fonte: z.url(), url_ato: z.url() };

/** Anexo V do RPS: alíquota percentual publicada por subclasse. */
export const cnaeRat = {
  ...definir({ nome: 'cnae_rat', campos: [...camposRisco, 'aliquota'] as const,
    chave: r => `${r.codigo}+${r.inicio}`, formas: { ...formasRisco, codigo: digitos(7, 7), codigo_fonte: z.string().regex(/^\d{4}-\d\/\d{2}$/), versao_fonte: z.enum(['2.0', '2.3']), aliquota: z.enum(['1', '2', '3']) } }),
  arquivo: (r: { inicio: string }) => r.inicio === '2010-01-01' ? 'cnae-rat-2010.csv' : 'cnae-rat.csv',
  arquivos: ['cnae-rat.csv', 'cnae-rat-2010.csv'], preservarVigenciaDeclarada: true,
};

/** Anexo I da NR-04: grau de risco publicado por classe. */
export const cnaeGrauRisco = {
  ...definir({ nome: 'cnae_grau_risco', campos: [...camposRisco, 'grau_risco'] as const,
    chave: r => `${r.codigo}+${r.inicio}`, formas: { ...formasRisco, codigo: digitos(5, 5), codigo_fonte: z.string().regex(/^\d{2}\.\d{2}-\d$/), versao_fonte: z.literal('2.0'), grau_risco: z.enum(['1', '2', '3', '4']) } }),
  preservarVigenciaDeclarada: true,
};

export const cbo = definir({
  nome: 'cbo',
  campos: ['codigo', 'codigo_formatado', 'nivel', 'pai', 'titulo', 'versao_fonte', 'url_fonte', 'url_ato'] as const,
  chave: r => r.codigo,
  formas: { codigo: z.string().regex(/^(?:\d{1,4}|\d{6})$/), codigo_formatado: z.string().min(1),
    nivel: z.enum(['grande-grupo', 'subgrupo-principal', 'subgrupo', 'familia', 'ocupacao']), pai: z.string().regex(/^\d{0,4}$/),
    titulo: z.string().min(1), versao_fonte: z.literal('2002'), url_fonte: z.url(), url_ato: z.url() },
});

/** Um mesmo título pode ser sinônimo de mais de uma ocupação oficial. */
export const cboSinonimo = definir({
  nome: 'cbo_sinonimo', campos: ['codigo', 'titulo', 'versao_fonte', 'url_fonte', 'url_ato'] as const,
  chave: r => `${r.codigo}+${encodeURIComponent(r.titulo)}`,
  formas: { codigo: digitos(6, 6), titulo: z.string().min(1), versao_fonte: z.literal('2002'), url_fonte: z.url(), url_ato: z.url() },
});

/** Edições da classificação CONCLA; a situação no CNPJ tem datas próprias. */
export const naturezaJuridica = {
  ...definir({ nome: 'natureza_juridica',
    campos: ['codigo', 'codigo_formatado', 'grupo', 'descricao_grupo', 'descricao', 'versao_fonte', 'url_fonte', 'url_ato',
      'data_transformacao_eireli', 'data_atualizacao_cnpj', 'url_situacao_cnpj'] as const,
    chave: r => `${r.codigo}+${r.versao_fonte}`,
    formas: { codigo: digitos(4, 4), codigo_formatado: z.string().regex(/^\d{3}-\d$/), grupo: z.enum(['1', '2', '3', '4', '5']),
      descricao_grupo: z.string().min(1), descricao: z.string().min(1), versao_fonte: z.enum(['2016', '2016-retificada', '2018', '2021']),
      url_fonte: z.url(), url_ato: z.url(), data_transformacao_eireli: z.union([z.iso.date(), z.literal('')]),
      data_atualizacao_cnpj: z.union([z.iso.date(), z.literal('')]), url_situacao_cnpj: z.union([z.url(), z.literal('')]) },
  }), preservarVigenciaDeclarada: true,
};

const estadoDocumentalNfe = z.enum(['publicada', 'tachada', 'parcialmente-tachada']);
const codigoCstat = digitos(3, 4);
const tipoEdicaoNfe = z.enum(['consolidacao', 'edicao-anterior', 'documento-primario']);
const camposOrigemNfe = ['edicao_fonte', 'tipo_edicao', 'pagina', 'secao', 'url_fonte', 'linhas_fonte', 'variante'] as const;

/** Uma ocorrência documental de regra, com modelo e situação exatamente indicados pelo MOC. */
export const nfeRegra = { ...definir({
  nome: 'nfe_regra',
  campos: [...camposOrigemNfe, 'codigo_regra', 'cstat', 'codigo_evento', 'modelo_evento_fonte', 'modelo_fonte', 'modelos', 'modelos_tachados', 'aplicacao', 'efeito', 'mensagem', 'regra', 'contexto', 'situacao_documental', 'trechos_tachados', 'notas_tecnicas', 'url_regra'] as const,
  chave: r => JSON.stringify([r.edicao_fonte, r.pagina, r.secao, r.codigo_regra, r.modelo_fonte, r.cstat, r.variante]),
  formas: { edicao_fonte: z.string().min(1), tipo_edicao: tipoEdicaoNfe, pagina: z.string().min(1), secao: z.string().min(1), url_fonte: z.url(), cstat: z.union([codigoCstat, z.literal('')]),
    codigo_evento: z.union([digitos(6, 6), z.literal('')]), modelos: z.enum(['', '55', '65', '55/65']), modelos_tachados: z.enum(['', '55', '65', '55/65']), regra: z.string().min(1),
    situacao_documental: estadoDocumentalNfe, url_regra: z.union([z.url(), z.literal('')]) },
}), arquivo: (r: { tipo_edicao?: string }) => r.tipo_edicao && r.tipo_edicao !== 'consolidacao' ? 'nfe_regra-nt.csv' : 'nfe_regra.csv',
  arquivos: ['nfe_regra.csv', 'nfe_regra-nt.csv'] };

/** Mensagens publicadas nas duas tabelas cStat. Redações distintas do mesmo código coexistem. */
export const nfeMensagem = { ...definir({
  nome: 'nfe_mensagem',
  campos: [...camposOrigemNfe, 'cstat', 'tipo', 'mensagem', 'situacao_documental', 'trechos_tachados', 'referencias'] as const,
  chave: r => JSON.stringify([r.edicao_fonte, r.tipo, r.cstat, r.variante]),
  formas: { edicao_fonte: z.string().min(1), tipo_edicao: tipoEdicaoNfe, pagina: z.string().min(1), secao: z.string().min(1), url_fonte: z.url(), cstat: codigoCstat,
    tipo: z.enum(['resultado', 'rejeicao']), mensagem: z.string().min(1), situacao_documental: estadoDocumentalNfe },
}), arquivo: (r: { tipo_edicao?: string }) => r.tipo_edicao && r.tipo_edicao !== 'consolidacao' ? 'nfe_mensagem-nt.csv' : 'nfe_mensagem.csv',
  arquivos: ['nfe_mensagem.csv', 'nfe_mensagem-nt.csv'] };

/** Cronogramas técnicos das NTs: datas e marcadores documentais, sem inferir vigência fiscal. */
export const nfeCronograma = definir({ nome: 'nfe_cronograma',
  campos: ['edicao_fonte', 'versao', 'pagina', 'tipo', 'codigo', 'acao', 'homologacao', 'producao', 'url_fonte'] as const,
  chave: r => JSON.stringify([r.edicao_fonte, r.versao, r.tipo, r.codigo, r.acao, r.homologacao, r.producao]),
  formas: { edicao_fonte: z.string().min(1), versao: z.string().min(1), pagina: z.string().regex(/^\d+(?:-\d+)?$/),
    tipo: z.enum(['regra', 'evento']), codigo: z.string().min(1), acao: z.string().min(1), homologacao: z.string().min(1), producao: z.string().min(1), url_fonte: z.url() },
});

const pacotesNfeXml = { 'PL_010i_v1.02':'nfe_campo_xml-010i.csv', 'PL_010c_NT2022_002v1.30':'nfe_campo_xml-010c.csv' } as const;
/** Ocorrência do schema, incluindo atributos, contextos de escolha e versões publicadas. */
export const nfeCampoXml = { ...definir({ nome: 'nfe_campo_xml',
  campos: ['pacote','publicacao','notas_tecnicas','ambiente','entrada','evento','versao_entrada','caminho','namespace_caminho','tag','namespace','natureza','min_ocorre','max_ocorre','compositores','tipo','tipo_base','restricoes','descricao','descricao_tipo','valor_padrao','valor_fixo','nillable','identidades','arquivo_declaracao','arquivo_tipo','url_fonte'] as const,
  chave: r => JSON.stringify([r.pacote,r.entrada,r.caminho,r.namespace,r.natureza,createHash('sha256').update(JSON.stringify([r.namespace_caminho,r.compositores])).digest('hex')]),
  formas: { pacote: z.enum(['PL_010i_v1.02','PL_010c_NT2022_002v1.30']), entrada: z.string().min(1), caminho: z.string().startsWith('/'), tag: z.string().min(1),
    natureza: z.enum(['elemento','atributo','curinga']), min_ocorre: z.string().regex(/^\d+$/), max_ocorre: z.string().regex(/^(?:\d+|unbounded)$/), url_fonte: z.url() },
}), arquivo: (r: { pacote?: string }) => pacotesNfeXml[z.enum(['PL_010i_v1.02','PL_010c_NT2022_002v1.30']).parse(r.pacote)],
  arquivos: Object.values(pacotesNfeXml) };

/** Identidades documentais do MOC; a relação com o XSD exige o caminho completo. */
export const nfeCampoLeiaute = definir({ nome: 'nfe_campo_leiaute',
  campos: ['edicao_fonte','secao','numero','id_campo','campo','descricao','ele','pai','tipo','ocorrencia','tamanho','observacao','contexto','caminho','tipo_ocorrencia','situacao_documental','trechos_tachados','linha_fonte','url_fonte'] as const,
  chave: r => JSON.stringify([r.edicao_fonte,r.secao,r.numero,r.id_campo,r.campo,r.linha_fonte]),
  formas: { edicao_fonte: z.string().min(1), campo: z.string().min(1), secao: z.string().min(1),
    tipo_ocorrencia: z.enum(['elemento','atributo','sequencia','restricao','referencia']), situacao_documental: estadoDocumentalNfe, url_fonte: z.url() },
});

const dominiosNfe = ['tpag','tband','cmun','anp','anp-moc','combustivel-mono-atual','combustivel-mono-historico','biocombustivel','gs1','veiculos','regimes','unidades','cenq','recopi','ncm-exportacao'] as const;
/** Domínios de apoio publicados pela NF-e, particionados para manter as coletas independentes. */
export const nfeDominio = { ...definir({ nome: 'nfe_dominio',
  campos: ['tabela','campo_xml','codigo','subcodigo','descricao','grupo','inicio','fim','edicao_fonte','linha_fonte','dados_fonte','url_fonte'] as const,
  chave: r => JSON.stringify([r.tabela,r.codigo,r.subcodigo,r.inicio,r.fim]),
  formas: { tabela:z.enum(dominiosNfe),codigo:z.string().min(1),inicio:z.union([z.iso.date(),z.literal('')]),fim:z.union([z.iso.date(),z.literal('')]),edicao_fonte:z.string().min(1),linha_fonte:z.string().min(1),url_fonte:z.url() },
}), arquivo: (r: { tabela?: string }) => `nfe_dominio-${z.enum(dominiosNfe).parse(r.tabela)}.csv`,
  arquivos: dominiosNfe.map(t => `nfe_dominio-${t}.csv`), preservarVigenciaDeclarada: true };

const origemCte = ['edicao_fonte','pagina','secao','linha_fonte','modelos','modelo_fonte','evento','situacao_documental','url_fonte'] as const;
const formasCte = { pagina:z.string().min(1), secao:z.string().min(1), linha_fonte:z.string().min(1),
  modelos:z.string().regex(/^(?:57|64|67|57\/64|57\/67|64\/67|57\/64\/67)?$/),
  cstat:z.union([codigoCstat,z.literal('')]), evento:z.string().regex(/^\d{0,6}$/),
  situacao_documental:z.enum(['publicada','tachada','parcialmente-tachada','revogada']), url_fonte:z.url() };
const chaveCte = (r: { pagina:string; secao:string; linha_fonte:string }) => JSON.stringify([r.pagina,r.secao,r.linha_fonte]);

export const cteRegra = definir({ nome:'cte_regra',
  campos:[...origemCte,'codigo_regra','regra','aplicacao','cstat','efeito','mensagem','contexto','trechos_tachados'] as const,
  chave:chaveCte, formas:{...formasCte,regra:z.string().min(1)} });
export const cteMensagem = definir({ nome:'cte_mensagem',
  campos:[...origemCte,'cstat','tipo','mensagem','codigo_regra'] as const,
  chave:r=>JSON.stringify([chaveCte(r),r.cstat]), formas:{...formasCte,cstat:codigoCstat,mensagem:z.string().min(1),tipo:z.enum(['regra','resultado','motivo'])} });
export const cteEvento = definir({ nome:'cte_evento',
  campos:[...origemCte,'titulo','schema_fonte','autor','meio','local_evento','exige_documento','contexto'] as const,
  chave:chaveCte, formas:{...formasCte,evento:digitos(6,6),titulo:z.string().min(1)} });
export const cteCampoLeiaute = definir({ nome:'cte_campo_leiaute',
  campos:[...origemCte,'numero','campo','nivel','pai','descricao','ele','tipo','ocorrencia','tamanho','dominio','expressao','observacao'] as const,
  chave:chaveCte, formas:{...formasCte,campo:z.string().min(1)} });
export const cteReferencia = definir({ nome:'cte_referencia',
  campos:[...origemCte,'tipo','codigo','descricao','dados_fonte'] as const,
  chave:chaveCte, formas:{...formasCte,tipo:z.string().min(1),codigo:z.string().min(1)} });

const pacotesCteXml = ['PL_CTe_400','NT2026.001-1.01c-corr2','NT2026.002-1.01-corr2','NT2026.004-1.02','NT2026.005-1.01'] as const;
export const cteCampoXml = { ...definir({ nome:'cte_campo_xml',
  campos:[...nfeCampoXml.campos,'modelos'] as const,
  chave:r=>JSON.stringify([r.pacote,r.entrada,r.caminho,r.namespace,r.natureza,createHash('sha256').update(JSON.stringify([r.namespace_caminho,r.compositores])).digest('hex')]),
  formas:{pacote:z.enum(pacotesCteXml),modelos:formasCte.modelos,entrada:z.string().min(1),caminho:z.string().startsWith('/'),tag:z.string().min(1),
    natureza:z.enum(['elemento','atributo','curinga']),min_ocorre:z.string().regex(/^\d+$/),max_ocorre:z.string().regex(/^(?:\d+|unbounded)$/),url_fonte:z.url()} }),
  arquivo:(r:{pacote?:string})=>`cte_campo_xml-${z.enum(pacotesCteXml).parse(r.pacote)}.csv`,
  arquivos:pacotesCteXml.map(p=>`cte_campo_xml-${p}.csv`) };

const documentosTransporte = z.enum(['mdfe','bpe','nf3e','nfcom','nfgas','nfag','dce','nfabi','nfse','nfsvia','nfse-abrasf']);
const origemDfe = ['documento','modelo','variante','edicao_fonte','tipo_edicao','pagina','secao','linha_fonte','evento','situacao_documental','url_fonte'] as const;
const formasDfe = { documento:documentosTransporte,modelo:z.enum(['58','63','66','62','76','75','99','77','']),variante:z.string(),tipo_edicao:z.enum(['consolidacao','documento-primario']),
  pagina:z.string().min(1),secao:z.string().min(1),linha_fonte:z.string().min(1),evento:z.string().regex(/^\d{0,6}$/),
  situacao_documental:z.enum(['publicada','tachada','parcialmente-tachada','revogada']),url_fonte:z.url() };
const chaveDfe = (r:{documento:string;edicao_fonte:string;pagina:string;secao:string;linha_fonte:string}) => JSON.stringify([r.documento,r.edicao_fonte,r.pagina,r.secao,r.linha_fonte]);
const codigoRetornoDfe=z.union([codigoCstat,z.string().regex(/^[EA]\d{1,5}$/)]);
const particaoDfe = (nome:string) => ({
  arquivo:(r:{documento?:string})=>`${nome}-${documentosTransporte.parse(r.documento)}.csv`,
  arquivos:documentosTransporte.options.map(d=>`${nome}-${d}.csv`),
});
export const dfeRegra = {...definir({nome:'dfe_regra',
  campos:[...origemDfe,'codigo_regra','cstat','cstat_fonte','regra','aplicacao','efeito','mensagem','contexto','trechos_tachados'] as const,
  chave:chaveDfe,formas:{...formasDfe,cstat:z.union([codigoRetornoDfe,z.literal('')]),regra:z.string().min(1)}}),...particaoDfe('dfe_regra')};
export const dfeMensagem = {...definir({nome:'dfe_mensagem',
  campos:[...origemDfe,'cstat','tipo','mensagem','codigo_regra'] as const,
  chave:r=>JSON.stringify([chaveDfe(r),r.cstat]),formas:{...formasDfe,cstat:codigoRetornoDfe,tipo:z.enum(['regra','resultado','motivo']),mensagem:z.string().min(1)}}),...particaoDfe('dfe_mensagem')};
export const dfeEvento = {...definir({nome:'dfe_evento',
  campos:[...origemDfe,'titulo','schema_fonte','autor','meio','local_evento','exige_documento','contexto'] as const,
  chave:r=>JSON.stringify([chaveDfe(r),r.evento]),formas:{...formasDfe,evento:digitos(6,6),titulo:z.string().min(1)}}),...particaoDfe('dfe_evento')};
export const dfeCampoLeiaute = {...definir({nome:'dfe_campo_leiaute',
  campos:[...origemDfe,'numero','campo','nivel','pai','descricao','ele','tipo','ocorrencia','tamanho','dominio','expressao','observacao'] as const,
  chave:chaveDfe,formas:{...formasDfe,campo:z.string().min(1)}}),...particaoDfe('dfe_campo_leiaute')};
export const dfeReferencia = {...definir({nome:'dfe_referencia',
  campos:[...origemDfe,'tipo','codigo','descricao','dados_fonte'] as const,
  chave:chaveDfe,formas:{...formasDfe,tipo:z.string().min(1),codigo:z.string().min(1)}}),...particaoDfe('dfe_referencia')};

const pacotesTransporte = ['mdfe-300b','mdfe-2023-002','mdfe-2024-001','mdfe-2024-002','mdfe-2025-001','mdfe-distribuicao','bpe-100b','bpe-2020-001','bpe-2020-002',
  'bpe-2021-001','bpe-2024-001','bpe-2025-001','bpe-2026-001','bpe-2026-002','bpe-2026-004','bpe-2026-005','bpe-2026-006',
  'nf3e-100a','nf3e-2023-001','nf3e-2024-001','nf3e-2025-001','nf3e-2026-001','nf3e-2026-002','nf3e-2026-004',
  'nfcom-2023-001','nfcom-2023-002','nfcom-2024-001','nfcom-2024-002','nfcom-2025-001','nfcom-2026-001','nfcom-2026-002','nfcom-2026-004','nfcom-2026-005',
  'nfgas-100e','nfgas-2026-001','nfgas-2026-002','nfgas-2026-004','nfag-100j','nfag-2026-001','nfag-2026-002','nfag-2026-004',
  'dce-100a','dce-2024-001','dce-distribuicao','nfabi-107','nfse-101','nfse-102','nfse-102-restrita','nfsvia-101','nfse-abrasf-204'] as const;
const pacoteTransporte = z.enum(pacotesTransporte);
const particaoXsdTransporte=(nome:string)=>({arquivo:(r:{pacote?:string})=>`${nome}-${pacoteTransporte.parse(r.pacote)}.csv`,arquivos:pacotesTransporte.map(p=>`${nome}-${p}.csv`)});
export const dfeCampoXml = {...definir({nome:'dfe_campo_xml',campos:[...nfeCampoXml.campos,'documento','modelo','variante'] as const,
  chave:r=>JSON.stringify([r.pacote,r.entrada,r.caminho,r.namespace,r.natureza,createHash('sha256').update(JSON.stringify([r.namespace_caminho,r.compositores])).digest('hex')]),
  formas:{pacote:pacoteTransporte,documento:documentosTransporte,modelo:formasDfe.modelo,variante:z.string(),entrada:z.string().min(1),
    caminho:z.string().startsWith('/'),tag:z.string().min(1),natureza:z.enum(['elemento','atributo','curinga']),
    min_ocorre:z.string().regex(/^\d+$/),max_ocorre:z.string().regex(/^(?:\d+|unbounded)$/),url_fonte:z.url()}}),...particaoXsdTransporte('dfe_campo_xml')};
export const dfeEntradaXml = {...definir({nome:'dfe_entrada_xml',
  campos:['documento','modelo','variante','pacote','publicacao','notas_tecnicas','entrada','evento','versao_entrada','estado','observacao','url_fonte'] as const,
  chave:r=>JSON.stringify([r.pacote,r.entrada]),formas:{documento:documentosTransporte,modelo:formasDfe.modelo,pacote:pacoteTransporte,entrada:z.string().min(1),
    estado:z.enum(['extraida','dependencia-ausente']),url_fonte:z.url()}}),...particaoXsdTransporte('dfe_entrada_xml')};

const tipoAtoDfe = z.enum(['sinief','nt']);
export const dfeAto = {...definir({nome:'dfe_ato',
  campos:['tipo','documento','identificacao','data_ato','publicacao','publicacao_fonte','assunto','url_fonte','url_indice'] as const,
  chave:r=>JSON.stringify([r.tipo,r.documento,r.identificacao,r.url_fonte]),
  formas:{tipo:tipoAtoDfe,documento:z.enum(['','nfe','nfce','cte','cte-os','gtve',...documentosTransporte.options]),
    identificacao:z.string().min(1),data_ato:z.union([z.iso.date(),z.literal('')]),
    publicacao:z.union([z.iso.date(),z.literal('')]),assunto:z.string().min(1),url_fonte:z.url(),url_indice:z.url()}}),
  arquivo:(r:{tipo?:string})=>`dfe_ato-${tipoAtoDfe.parse(r.tipo)}.csv`,arquivos:['dfe_ato-sinief.csv','dfe_ato-nt.csv']};

export const rtcErro = definir({nome:'rtc_erro',
  campos:['codigo','titulo','descricao','url_fonte'] as const,
  chave:r=>r.codigo,
  formas:{codigo:z.string().regex(/^(?:CAL|REG|VAL)-\d{3}$/),titulo:z.string().min(1),descricao:z.string().min(1),url_fonte:z.url()}});

const origemDere=['versao','pagina','url_fonte'] as const;
const versaoDere=z.string().regex(/^\d+\.\d+\.\d+$/);
const eventoDere=z.string().regex(/^D-\d{4}$/);
const origemDereFormas={versao:versaoDere,pagina:z.string().min(1),url_fonte:z.url()};
export const dereDocumento=definir({nome:'dere_documento',
  campos:['titulo','versao','tipo','ambiente','publicacao','paginas','sumario','sha256','url_fonte'] as const,
  chave:r=>r.url_fonte,formas:{titulo:z.string().min(1),sha256:z.string().regex(/^[a-f0-9]{64}$/),url_fonte:z.url()}});
export const dereEvento=definir({nome:'dere_evento',campos:[...origemDere,'evento','titulo','contexto'] as const,
  chave:r=>JSON.stringify([r.versao,r.evento]),formas:{...origemDereFormas,evento:eventoDere,titulo:z.string().min(1)}});
export const dereCampo=definir({nome:'dere_campo',campos:[...origemDere,'evento','numero','tag','pai','categoria','tipo','ocorrencia','tamanho','decimais','descricao','linha_fonte'] as const,
  chave:r=>JSON.stringify([r.versao,r.evento,r.numero]),formas:{...origemDereFormas,evento:eventoDere,numero:digitos(1,3),
    tag:z.string().min(1),categoria:z.enum(['G','E','A','CG','CE']),descricao:z.string().min(1)}});
export const dereCodtrib={...definir({nome:'dere_codtrib',
  campos:[...origemDere,'codigo','tipo_registro','titulo','descricao','dispositivo_legal','vigencia','situacao_versao','linha_fonte','url_apoio'] as const,
  chave:r=>JSON.stringify([r.versao,r.codigo]),formas:{versao:versaoDere,codigo:digitos(1,9),tipo_registro:z.enum(['codigo','agrupador']),
    titulo:z.string().min(1),url_fonte:z.url(),url_apoio:z.union([z.literal(''),z.url()])}}),preservarVigenciaDeclarada:true};
export const dereErro=definir({nome:'dere_erro',campos:[...origemDere,'codigo','mensagem'] as const,
  chave:r=>JSON.stringify([r.versao,r.codigo,r.url_fonte,r.pagina]),formas:{...origemDereFormas,codigo:z.string().regex(/^MS\d{4}$/),mensagem:z.string().min(1)}});
export const dereRegra=definir({nome:'dere_regra',campos:[...origemDere,'secao','nome','linha_fonte','conteudo','codigos'] as const,
  chave:r=>JSON.stringify([r.versao,r.url_fonte,r.pagina,r.linha_fonte,r.nome]),formas:{...origemDereFormas,nome:z.string().min(1),conteudo:z.string().min(1)}});
export const dereTabela=definir({nome:'dere_tabela',campos:[...origemDere,'tabela','titulo'] as const,
  chave:r=>JSON.stringify([r.versao,r.tabela]),formas:{...origemDereFormas,tabela:z.string().regex(/^\d+(?:\.\d+)?$/),titulo:z.string().min(1)}});
export const dereTabelaConteudo=definir({nome:'dere_tabela_conteudo',campos:[...origemDere,'tabela','conteudo'] as const,
  chave:r=>JSON.stringify([r.versao,r.tabela,r.pagina]),formas:{...origemDereFormas,tabela:z.string().regex(/^\d+(?:\.\d+)?$/),conteudo:z.string().min(1)}});
export const dereCorrespondencia=definir({nome:'dere_correspondencia',
  campos:['versao_anterior','versao_nova','codigo_anterior','titulo_anterior','situacao','numero_reaproveitado','providencia','codigo_novo','titulo_novo','orientacao','url_fonte'] as const,
  chave:r=>r.codigo_anterior,formas:{versao_anterior:versaoDere,versao_nova:versaoDere,codigo_anterior:digitos(9,9),
    codigo_novo:z.string().regex(/^(?:\d{9}(?:;\s*\d{9})*)?$/),url_fonte:z.url()}});
export const dereCampoXml=definir({nome:'dere_campo_xml',campos:[...nfeCampoXml.campos,'versao_documental'] as const,
  chave:r=>JSON.stringify([r.pacote,r.entrada,r.caminho,r.namespace,r.natureza,createHash('sha256').update(JSON.stringify([r.namespace_caminho,r.compositores])).digest('hex')]),
  formas:{pacote:z.string().min(1),entrada:z.string().min(1),tag:z.string().min(1),caminho:z.string().startsWith('/'),
    min_ocorre:digitos(1,9),max_ocorre:z.string().regex(/^(?:\d+|unbounded)$/),natureza:z.enum(['elemento','atributo','curinga']),url_fonte:z.url()}});
export const dereEntradaXml=definir({nome:'dere_entrada_xml',
  campos:['pacote','versao_documental','publicacao','ambiente','entrada','versao_entrada','evento','estado','observacao','url_fonte'] as const,
  chave:r=>JSON.stringify([r.pacote,r.entrada]),formas:{pacote:z.string().min(1),entrada:z.string().min(1),estado:z.literal('extraida'),url_fonte:z.url()}});
const versaoMatrizDere=z.union([versaoDere,z.literal('—'),z.literal('–'),z.literal('-')]);
export const dereVersaoXml=definir({nome:'dere_versao_xml',
  campos:[...origemDere,'data_indice','esquema','evento','producao','restrita','documentacao'] as const,
  chave:r=>JSON.stringify([r.data_indice,r.esquema]),formas:{...origemDereFormas,data_indice:z.iso.date(),esquema:z.string().min(1),
    evento:z.union([eventoDere,z.literal('')]),producao:versaoMatrizDere,restrita:versaoMatrizDere,documentacao:versaoMatrizDere}});

const origemEsocial=['edicao','tabela','url_fonte'] as const;
const formasEsocial={edicao:z.string().min(1),tabela:digitos(2,2),url_fonte:z.url()};
export const esocialEdicao=definir({nome:'esocial_edicao',
  campos:['edicao','versao','nota_tecnica','revisao','titulo_fonte','sha256','url_fonte'] as const,
  chave:r=>r.edicao,formas:{edicao:z.string().min(1),versao:z.string().min(1),nota_tecnica:z.string().regex(/^\d{2}\/\d{4}$/),
    revisao:z.union([z.literal(''),z.iso.date()]),titulo_fonte:z.string().min(1),sha256:z.string().regex(/^[a-f0-9]{64}$/),url_fonte:z.url()}});
export const esocialTabela=definir({nome:'esocial_tabela',
  campos:[...origemEsocial,'titulo','colunas','notas','quantidade_linhas'] as const,
  chave:r=>JSON.stringify([r.edicao,r.tabela]),formas:{...formasEsocial,titulo:z.string().min(1),quantidade_linhas:digitos(1,6)}});
export const esocialItem={...definir({nome:'esocial_item',
  campos:[...origemEsocial,'identidade','linha_fonte','tipo_registro','codigo','grupo','subgrupo','descricao','detalhe',
    'inicio_fonte','fim_fonte','criacao_fonte','extincao_fonte','aliquota_fonte','aliquota_percentual','dados_fonte'] as const,
  chave:r=>JSON.stringify([r.edicao,r.tabela,r.identidade]),formas:{...formasEsocial,identidade:z.string().min(1),linha_fonte:digitos(1,6),
    tipo_registro:z.enum(['codigo','grupo','relacao']),aliquota_percentual:aliquota, dados_fonte:z.string().min(1)}}),preservarVigenciaDeclarada:true};
export const esocialFpas=definir({nome:'esocial_fpas',
  campos:[...origemEsocial,'chave_linha','linha_fonte','codigo_fpas','atividade','escopo','base_calculo','terceiros','codigo_terceiros',
    'aliquota_fonte','aliquota_percentual','tipo_registro'] as const,
  chave:r=>r.chave_linha,formas:{...formasEsocial,chave_linha:z.string().min(1),linha_fonte:digitos(1,6),codigo_fpas:digitos(3,3),
    codigo_terceiros:digitos(4,4),aliquota_percentual:aliquota,tipo_registro:z.enum(['entidade','total','sem-entidade'])}});
export const esocialRelacao={...definir({nome:'esocial_relacao',
  campos:[...origemEsocial,'chave_linha','linha_fonte','tipo','codigo','tipo_relacionado','codigo_relacionado','classificacao_fonte',
    'categoria_fonte','origem_fonte','incidencia_fonte','condicao_fonte','resultado'] as const,
  chave:r=>JSON.stringify([r.chave_linha,r.tipo_relacionado,r.codigo_relacionado]),formas:{...formasEsocial,chave_linha:z.string().min(1),
    linha_fonte:digitos(1,6),tipo:z.enum(['categoria','lotacao','fpas','afastamento','desligamento','tipo-valor-fgts']),
    tipo_relacionado:z.enum(['lotacao','classificacao-tributaria','categoria']),resultado:z.enum(['','S','N'])}}),preservarVigenciaDeclarada:true};

export const efdUfs=z.enum(['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO','GENERICA']);
export const efdAjuste={...definir({nome:'efd_ajuste',
  campos:['uf','codigo','descricao','inicio_fonte','fim_fonte','versao','tabela_id','arquivo_fonte','url_fonte'] as const,
  chave:r=>JSON.stringify([r.uf,r.codigo,r.inicio_fonte,r.fim_fonte]),
  formas:{uf:efdUfs,codigo:z.string().regex(/^[A-Z]{2}\d{6}$/),descricao:z.string().min(1),url_fonte:z.url()}}),
  arquivo:(r:{uf?:string})=>`efd_ajuste-${efdUfs.parse(r.uf).toLowerCase()}.csv`,
  arquivos:efdUfs.options.map(uf=>`efd_ajuste-${uf.toLowerCase()}.csv`),preservarVigenciaDeclarada:true};
export const efdAjusteFonte=definir({nome:'efd_ajuste_fonte',
  campos:['uf','pacote','tabela_id','titulo','estado','versao','arquivo_fonte','sha256','quantidade','url_fonte'] as const,
  chave:r=>r.uf,formas:{uf:efdUfs,estado:z.enum(['obtido','sem-tabela']),url_fonte:z.url()}});
export const efdAjusteManual= {...definir({nome:'efd_ajuste_manual',
  campos:['uf','codigo','descricao','inicio','url_fonte'] as const,
  chave:r=>JSON.stringify([r.uf,r.codigo,r.inicio]),formas:{uf:z.literal('RR'),codigo:z.string().regex(/^RR\d{6}$/),descricao:z.string().min(1),inicio:z.iso.date(),url_fonte:z.url()}}),preservarVigenciaDeclarada:true};
export const reinfPublicacao=definir({nome:'reinf_publicacao',
  campos:['edicao','versao','tipo','arquivo_fonte','sha256','url_fonte'] as const,
  chave:r=>r.arquivo_fonte,formas:{sha256:z.string().regex(/^[a-f0-9]{64}$/),url_fonte:z.url()}});
export const reinfItem={...definir({nome:'reinf_item',
  campos:['edicao','tabela','codigo','descricao','grupo','codigo_receita','tributo','exterior','classificacao_85','periodo_apuracao',
    'inicio_fonte','fim_fonte','arquivo_fonte','aba','linha_fonte','dados_fonte','url_fonte'] as const,
  chave:r=>JSON.stringify([r.edicao,r.tabela,r.codigo,r.arquivo_fonte,r.aba,r.linha_fonte]),
  formas:{codigo:digitos(5,5),tabela:z.enum(['01','R-4010','R-4020','R-4040','R-4080']),
    descricao:z.string().min(1),url_fonte:z.url()}}),preservarVigenciaDeclarada:true};
export const reinfAlteracao=definir({nome:'reinf_alteracao',
  campos:['nota','tabela','codigo','campo','operacao','valor','vigencia_fonte','pagina','url_fonte'] as const,
  chave:r=>JSON.stringify([r.nota,r.tabela,r.codigo,r.campo,r.operacao,r.valor]),
  formas:{codigo:z.union([digitos(5,5),z.literal('')]),operacao:z.enum(['inclusao','exclusao']),url_fonte:z.url()}});

export const mitDocumento=definir({nome:'mit_documento',
  campos:['documento','tipo','titulo','versao','data_fonte','sha256','url_fonte'] as const,
  chave:r=>r.documento,formas:{documento:z.string().min(1),titulo:z.string().min(1),tipo:z.enum(['pdf','html']),sha256:z.string().regex(/^[a-f0-9]{64}$/),url_fonte:z.url()}});
export const mitLeiaute=definir({nome:'mit_leiaute',
  campos:['edicao','secao','ordem','pagina','campo','nivel','tipo','descricao','obrigatoriedade','retificacao','url_fonte'] as const,
  chave:r=>JSON.stringify([r.edicao,r.secao,r.ordem]),
  formas:{edicao:z.string().min(1),secao:z.string().min(1),ordem:digitos(1,4),campo:z.string().min(1),nivel:digitos(1,1),tipo:z.string().min(1),descricao:z.string().min(1),obrigatoriedade:z.string().min(1),url_fonte:z.url()}});
export const mitEsquemaCampo=definir({nome:'mit_esquema_campo',
  campos:['versao','caminho','campo','tipo','obrigatorio','restricoes','url_fonte'] as const,
  chave:r=>JSON.stringify([r.versao,r.caminho]),
  formas:{caminho:z.string().startsWith('$'),tipo:z.string().min(1),obrigatorio:z.enum(['sim','nao','']),url_fonte:z.url()}});
export const mitDominio=definir({nome:'mit_dominio',
  campos:['edicao','secao','campo','codigo','descricao','url_fonte'] as const,
  chave:r=>JSON.stringify([r.edicao,r.secao,r.campo,r.codigo]),
  formas:{codigo:z.string().regex(/^(?:\d+|true|false)$/),campo:z.string().min(1),descricao:z.string().min(1),url_fonte:z.url()}});
export const mitReferencia=definir({nome:'mit_referencia',
  campos:['tipo','titulo','descricao','url_fonte','url_indice'] as const,
  chave:r=>JSON.stringify([r.tipo,r.titulo,r.url_fonte]),
  formas:{tipo:z.enum(['ato','manual','indice','exemplo','nome-arquivo']),titulo:z.string().min(1),url_fonte:z.url(),url_indice:z.url()}});

// Aliquotas nominais por hipótese, sem presumir incidência ou benefício na operação.
const ufBrasil = z.enum(ufsBrasil);
const dataOpcional = z.union([z.iso.date(), z.literal('')]);
const operadorParametro = z.enum(['', '=', '>', '>=', '<', '<=']);
export const icmsInterestadual = {
  ...definir({
    nome: 'icms_interestadual',
    campos: ['origem', 'destino', 'regra', 'operacao', 'aliquota', 'inicio', 'url_fonte'] as const,
    chave: r => `${r.origem}+${r.destino}+${r.regra}+${r.inicio}`,
    formas: { origem: ufBrasil, destino: ufBrasil, regra: z.string().min(1), operacao: z.string().min(1),
      aliquota: z.string().regex(/^\d+(?:\.\d+)?$/), inicio: z.iso.date(), url_fonte: z.url() },
  }), preservarVigenciaDeclarada: true,
};
export const icmsInterestadualRegra = {
  ...definir({
    nome: 'icms_interestadual_regra',
    campos: ['codigo', 'grupo', 'tipo', 'operacao', 'descricao', 'condicao', 'valor', 'unidade', 'operador', 'inicio', 'url_fonte'] as const,
    chave: r => `${r.codigo}+${r.inicio}`,
    formas: { codigo: z.string().min(1), grupo: z.enum(['regional', 'importados', 'aereo', 'geral']),
      tipo: z.enum(['aliquota', 'criterio', 'excecao', 'jurisprudencia']), descricao: z.string().min(1),
      operador: operadorParametro, inicio: dataOpcional, url_fonte: z.url() },
  }), preservarVigenciaDeclarada: true,
};
export const difalParametro = {
  ...definir({
    nome: 'difal_parametro',
    campos: ['codigo', 'escopo', 'tipo', 'descricao', 'condicao', 'valor', 'unidade', 'operador', 'inicio', 'url_fonte'] as const,
    chave: r => `${r.codigo}+${r.inicio}`,
    formas: { codigo: z.string().min(1), escopo: z.enum(['contribuinte', 'nao-contribuinte', 'ambos']),
      tipo: z.enum(['responsabilidade','base','local','fato-gerador','fcp','beneficio','partilha','credito','recolhimento','excecao','jurisprudencia','vigencia','referencia']),
      descricao: z.string().min(1), operador: operadorParametro, inicio: dataOpcional, url_fonte: z.url() },
  }), preservarVigenciaDeclarada: true,
};

const camposIcmsInterno = ['uf','codigo','tipo','natureza','aliquota','unidade','operacao','descricao','condicao',
  'ncm_fonte','dispositivo','publicacao','inicio','fim','url_fonte'] as const;
const formasIcmsInterno = {
  uf: ufBrasil, codigo: z.string().min(1), tipo: z.enum(['modal','especifica','excecao']),
  natureza: z.enum(['percentual','isencao','regime']), aliquota: z.string().regex(/^(?:\d+(?:\.\d+)?)?$/),
  unidade: z.enum(['percentual','']), operacao: z.string().min(1), descricao: z.string().min(1),
  dispositivo: z.string().min(1), publicacao: dataOpcional, inicio: dataOpcional, fim: dataOpcional, url_fonte: z.url(),
};
export const icmsInterno = {
  ...definir({ nome: 'icms_interno', campos: camposIcmsInterno, chave: r => JSON.stringify([r.uf,r.codigo,r.inicio]), formas: formasIcmsInterno }),
  arquivo: (r: {uf?: string}) => `icms_interno-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos: ufsBrasil.map(uf => `icms_interno-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada: true,
};
export const icmsInternoManual = {
  ...definir({ nome: 'icms_interno_manual', campos: camposIcmsInterno, chave: r => JSON.stringify([r.uf,r.codigo,r.inicio]), formas: formasIcmsInterno }),
  arquivo: (r: {uf?: string}) => `icms_interno_manual-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos: ufsBrasil.map(uf => `icms_interno_manual-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada: true,
};
export const icmsInternoFonte = {
  ...definir({ nome: 'icms_interno_fonte', campos: ['uf','lei','url_fonte','ricms','url_ricms','url_sefaz','url_sintegra',
    'url_difal','documentos','cobertura','pendencias'] as const, chave: r => r.uf,
    formas: {uf: ufBrasil, url_fonte:z.url(), url_ricms:z.url(), url_sefaz:z.url(), url_sintegra:z.url(), url_difal:z.url(),
      cobertura:z.enum(['parcial','integral']), pendencias:z.string()} }),
  arquivo: (r: {uf?: string}) => `icms_interno_fonte-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos: ufsBrasil.map(uf => `icms_interno_fonte-${uf.toLowerCase()}.csv`),
};

const camposFcp = ['uf','codigo','fundo','modalidade','natureza','percentual','incorporado','descricao','condicao',
  'ncm_fonte','icms_codigo','icms_inicio','dispositivo','publicacao','inicio','fim','url_fonte'] as const;
const formasFcp = {
  uf: ufBrasil, codigo: z.string().min(1), fundo: z.string().min(1),
  modalidade: z.enum(['interna','st','difal','importacao','interestadual']),
  natureza: z.enum(['adicional','nao-incidencia']),
  percentual: z.string().regex(/^\d+(?:\.\d+)?$/), incorporado: z.enum(['sim','nao','nao-informado']),
  descricao: z.string().min(1), dispositivo: z.string().min(1), publicacao: dataOpcional,
  inicio: dataOpcional, fim: dataOpcional, icms_inicio: dataOpcional, url_fonte: z.url(),
};
export const fcp = {
  ...definir({nome:'fcp',campos:camposFcp,chave:r=>JSON.stringify([r.uf,r.codigo,r.modalidade,r.inicio]),formas:formasFcp}),
  arquivo:(r:{uf?:string})=>`fcp-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos:ufsBrasil.map(uf=>`fcp-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada:true,
};
export const fcpManual = {
  ...definir({nome:'fcp_manual',campos:camposFcp,chave:r=>JSON.stringify([r.uf,r.codigo,r.modalidade,r.inicio]),formas:formasFcp}),
  arquivo:(r:{uf?:string})=>`fcp_manual-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos:ufsBrasil.map(uf=>`fcp_manual-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada:true,
};
export const fcpPortal = definir({
  nome:'fcp_portal',
  campos:['uf','codigo','descricao','classificacao_fonte','aliquota_interna_fonte','fcp_fonte','estado','percentual','incorporado','observacao','data_atualizacao_fonte','url_fonte'] as const,
  chave:r=>JSON.stringify([r.uf,r.codigo]),
  formas:{uf:ufBrasil,codigo:z.string().min(1),descricao:z.string().min(1),
    estado:z.enum(['nao-informado','percentual','nao-aplica','texto']),percentual:z.string().regex(/^(?:\d+(?:\.\d+)?)?$/),
    incorporado:z.enum(['sim','nao','nao-informado']),url_fonte:z.url()},
});
export const fcpFonte = definir({
  nome:'fcp_fonte',
  campos:['uf','cobertura','linhas_portal','documentos','cbenef_estado','url_cbenef','pendencias','url_fonte'] as const,
  chave:r=>r.uf,
  formas:{uf:ufBrasil,cobertura:z.enum(['parcial','pendente']),linhas_portal:digitos(1,5),
    cbenef_estado:z.enum(['tabela-importada','tabela-bloqueada','codigo-especifico','sem-tabela-indicada']),
    url_cbenef:z.url(),url_fonte:z.url(),pendencias:z.string().min(1)},
});

const camposBeneficioEstadual = ['uf','codigo','tipo','descricao','condicao','ncm_fonte','icms_codigo','icms_inicio',
  'cbenef','csts','dispositivo','inicio','fim','url_fonte'] as const;
const formasBeneficioEstadual = {
  uf:ufBrasil,codigo:z.string().min(1),tipo:z.enum(['isencao','reducao-base','credito-presumido','regime']),
  descricao:z.string().min(1),icms_inicio:dataOpcional,csts:z.string().regex(/^(?:\d{2}(?:;\d{2})*)?$/),
  dispositivo:z.string().min(1),inicio:dataOpcional,fim:dataOpcional,url_fonte:z.url(),
};
export const beneficioEstadual = {
  ...definir({nome:'beneficio_estadual',campos:camposBeneficioEstadual,chave:r=>JSON.stringify([r.uf,r.codigo,r.inicio]),formas:formasBeneficioEstadual}),
  arquivo:(r:{uf?:string})=>`beneficio_estadual-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos:ufsBrasil.map(uf=>`beneficio_estadual-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada:true,
};
export const beneficioEstadualManual = {
  ...definir({nome:'beneficio_estadual_manual',campos:camposBeneficioEstadual,chave:r=>JSON.stringify([r.uf,r.codigo,r.inicio]),formas:formasBeneficioEstadual}),
  arquivo:(r:{uf?:string})=>`beneficio_estadual_manual-${ufBrasil.parse(r.uf).toLowerCase()}.csv`,
  arquivos:ufsBrasil.map(uf=>`beneficio_estadual_manual-${uf.toLowerCase()}.csv`), preservarVigenciaDeclarada:true,
};

/** Catálogo documental do regime de substituição tributária. */
export const stSegmento = definir({
  nome: 'st_segmento',
  campos: ['codigo','item','descricao','anexo','url_fonte'] as const,
  chave: r => r.codigo,
  formas: {codigo:digitos(2,2),item:digitos(2,2),descricao:z.string().min(1),url_fonte:z.url()},
});
export const stMercadoria = definir({
  nome:'st_mercadoria',
  campos:['codigo','anexo','ordem','tipo_lista','item','cest','segmento','ncm_fonte','descricao','estado_documental','nota_precedente','inicio','fim','colunas_fonte','url_fonte'] as const,
  chave:r=>r.codigo,
  formas:{codigo:z.string().min(1),ordem:digitos(1,6),cest:digitos(7,7),segmento:digitos(2,2),
    tipo_lista:z.enum(['segmento','escala']),estado_documental:z.enum(['lista-principal','redacao-anterior','revogado','indeterminado']),
    inicio:dataOpcional,fim:dataOpcional,url_fonte:z.url()},
});
export const stDispositivo = definir({
  nome:'st_dispositivo',
  campos:['codigo','anexo','ordem','tipo','referencia','texto','url_fonte'] as const,
  chave:r=>r.codigo,
  formas:{codigo:z.string().min(1),ordem:digitos(1,6),tipo:z.enum(['clausula','nota','anexo-complementar']),texto:z.string().min(1),url_fonte:z.url()},
});
export const stFonteUf = definir({
  nome:'st_fonte_uf',
  campos:['uf','situacao_pnst','url_pnst','situacao_mva','url_mva','url_fonte'] as const,
  chave:r=>r.uf,
  formas:{uf:ufBrasil,situacao_pnst:z.enum(['link-publicado','sem-envio']),situacao_mva:z.enum(['link-publicado','sem-envio']),
    url_pnst:z.union([z.url(),z.literal('')]),url_mva:z.union([z.url(),z.literal('')]),url_fonte:z.url()},
});
export const stPublicacao = definir({
  nome:'st_publicacao',
  campos:['uf','codigo','tipo','rotulo','contexto','versao','inicio_fonte','url_documento','url_fonte'] as const,
  chave:r=>JSON.stringify([r.uf,r.codigo]),
  formas:{uf:ufBrasil,codigo:z.string().min(1),tipo:z.enum(['planilha','referencia']),rotulo:z.string().min(1),
    inicio_fonte:dataOpcional,url_documento:z.url(),url_fonte:z.url()},
});
const tiposAtoSt = z.enum(['protocolo','convenio']);
const camposAtoSt = ['tipo','ano','numero','codigo','ementa','acao','ato_referenciado','origem','destino','url_fonte'] as const;
const formasAtoSt = {tipo:tiposAtoSt,ano:digitos(4,4),numero:digitos(1,4),codigo:z.string().min(1),ementa:z.string().min(1),
  acao:z.enum(['revogacao','alteracao','exclusao','adesao','prorrogacao','instituicao','outro']),
  origem:z.union([ufBrasil,z.literal('')]),destino:z.union([ufBrasil,z.literal('')]),url_fonte:z.url()};
export const stAtoIndice = {
  ...definir({nome:'st_ato_indice',campos:[...camposAtoSt,'url_indice'] as const,chave:r=>r.codigo,formas:{...formasAtoSt,url_indice:z.url()}}),
  arquivo:(r:{tipo?:string})=>'st_ato_indice-'+tiposAtoSt.parse(r.tipo)+'.csv',
  arquivos:['st_ato_indice-protocolo.csv','st_ato_indice-convenio.csv'],
};
export const stAtoDocumento = {
  ...definir({nome:'st_ato_documento',campos:[...camposAtoSt,'titulo','publicacao','efeitos_inicio','efeitos_fonte','preambulo','dispositivos','ufs_citadas','cest_citados','situacao_documental','revogacao_fonte','observacao_indice'] as const,
    chave:r=>r.codigo,formas:{...formasAtoSt,titulo:z.string().min(1),publicacao:dataOpcional,efeitos_inicio:dataOpcional,
      dispositivos:z.string().min(1),situacao_documental:z.enum(['texto-localizado','revogado','divergencia-ementa'])}}),
  arquivo:(r:{tipo?:string})=>'st_ato_documento-'+tiposAtoSt.parse(r.tipo)+'.csv',
  arquivos:['st_ato_documento-protocolo.csv','st_ato_documento-convenio.csv'],
};

const tipoFonteMva = z.enum(['pnst','combustivel','estadual']);
const camposFonteMva = ['uf','tipo_fonte','codigo','url_fonte','versao','inicio_fonte'] as const;
const formasFonteMva = {uf:ufBrasil,tipo_fonte:tipoFonteMva,codigo:z.string().min(1),url_fonte:z.url(),inicio_fonte:dataOpcional};
const particoesMva = (nome:string) => ({
  arquivo:(r:{uf?:string;tipo_fonte?:string})=>nome+'-'+tipoFonteMva.parse(r.tipo_fonte)+'-'+ufBrasil.parse(r.uf).toLowerCase()+'.csv',
  arquivos:ufsBrasil.flatMap(uf=>['pnst','combustivel','estadual'].map(t=>nome+'-'+t+'-'+uf.toLowerCase()+'.csv')),
});
/** Edições documentais, inclusive abas sem tabela reconhecível ou com exclusões expressas. */
export const stMvaDocumento = {
  ...definir({nome:'st_mva_documento',campos:[...camposFonteMva,'aba','titulo','uf_declarada','versao_indice','inicio_indice','situacao','cabecalho_fonte','notas_fonte'] as const,
    chave:r=>JSON.stringify([r.uf,r.tipo_fonte,r.codigo]),formas:{...formasFonteMva,inicio_indice:dataOpcional,situacao:z.enum(['tabela','referencia','exclusao','leiaute','nao-reconhecida'])}}),
  ...particoesMva('st_mva_documento'),
};
export const stMvaItem = {
  ...definir({nome:'st_mva_item',campos:[...camposFonteMva,'documento','aba','linha','item','cest','cest_fonte','cests','segmento','ncm_fonte','descricao','interna_fonte','acordos_fonte','condicao','colunas_fonte'] as const,
    chave:r=>JSON.stringify([r.uf,r.tipo_fonte,r.codigo]),formas:{...formasFonteMva,documento:z.string().min(1),linha:digitos(1,9),cest:z.union([digitos(7,7),z.literal('')]),segmento:z.union([digitos(2,2),z.literal('')])}}),
  ...particoesMva('st_mva_item'),
};
export const stMvaValor = {
  ...definir({nome:'st_mva_valor',campos:[...camposFonteMva,'item_codigo','cest','segmento','coluna','modalidade','aliquota_referencia','condicao','rotulo','valor_fonte','formato_fonte','valor','unidade','estado'] as const,
    chave:r=>JSON.stringify([r.uf,r.tipo_fonte,r.codigo]),formas:{...formasFonteMva,item_codigo:z.string().min(1),
      cest:z.union([digitos(7,7),z.literal('')]),segmento:z.union([digitos(2,2),z.literal('')]),modalidade:z.enum(['mva-original','mva-ajustada','mva-especifica','mva-informada','preco-final','pmpf','pauta','aliquota-interna']),
      unidade:z.enum(['percentual','BRL','']),estado:z.enum(['numerico','texto','sem-valor']),valor:z.string().regex(/^(?:-?\d+(?:\.\d+)?)?$/)}}),
  ...particoesMva('st_mva_valor'),
};
export const stMvaFonte = definir({nome:'st_mva_fonte',campos:['uf','url_pnst','url_combustivel','url_estadual','situacao_pnst','situacao_combustivel','situacao_estadual','pendencias'] as const,
  chave:r=>r.uf,formas:{uf:ufBrasil,url_pnst:z.union([z.url(),z.literal('')]),url_combustivel:z.url(),url_estadual:z.url(),pendencias:z.string().min(1)}});

/** Hipóteses transcritas dos atos estaduais, separadas das observações documentais. */
export const stMvaManual = {
  ...definir({nome:'st_mva_manual',
    campos:['uf','segmento','codigo','cest','ncm_fonte','descricao','origem','escopo','modalidade','aliquota_referencia','valor','unidade','condicao','url_fonte','dispositivo','inicio','fim'] as const,
    chave:r=>JSON.stringify([r.uf,r.codigo,r.inicio]),
    formas:{uf:ufBrasil,segmento:digitos(2,2),codigo:z.string().min(1),cest:z.union([digitos(7,7),z.literal('')]),
      descricao:z.string().min(1),escopo:z.string().min(1),modalidade:z.enum(['mva-original','mva-ajustada','mva-especifica','mva-informada','preco-final','pmpf','pauta','aliquota-interna']),
      aliquota_referencia:aliquota,valor:z.string().regex(/^-?\d+(?:\.\d+)?$/),unidade:z.enum(['percentual','BRL']),
      url_fonte:z.url({protocol:/^https?$/}),dispositivo:z.string().min(1),inicio:z.iso.date(),fim:dataOpcional}}),
  arquivo:(r:{uf?:string})=>'st_mva_manual-'+ufBrasil.parse(r.uf).toLowerCase()+'.csv',
  arquivos:ufsBrasil.map(uf=>'st_mva_manual-'+uf.toLowerCase()+'.csv'),
};

/** Catálogo nacional GNRE separado dos cadastros e capacidades por UF. */
export const gnreReceita = definir({ nome: 'gnre_receita', campos: ['codigo','descricao','url_fonte'] as const,
  chave: r => r.codigo, formas: { codigo: digitos(6,6), descricao: z.string().min(1), url_fonte: z.url() } });
export const gnreReceitaUf = definir({ nome: 'gnre_receita_uf', campos: ['uf','tipo_guia','codigo','descricao','url_fonte'] as const,
  chave: r => JSON.stringify([r.uf,r.tipo_guia,r.codigo,r.descricao]), formas: { uf: ufBrasil, tipo_guia: z.enum(['0','1','2']), codigo: digitos(6,6), descricao: z.string().min(1), url_fonte: z.url() } });
export const gnreUf = definir({ nome: 'gnre_uf', campos: ['uf','nome','situacao','mult_doc','mult_rec','pix','pix_receitas','url_fonte'] as const,
  chave: r => r.uf, formas: { uf: ufBrasil, situacao: z.enum(['disponivel','fora-portal']), mult_doc: z.enum(['sim','nao','']), mult_rec: z.enum(['sim','nao','']), pix: z.enum(['todas','parcial','nao-informado']), url_fonte: z.url() } });
export const gnreVersao = definir({ nome: 'gnre_versao', campos: ['uf','numero','resumo','inicio_uf','fim_uf','inicio_versao','fim_versao','habilitada','vigente','dados_fonte','url_fonte'] as const,
  chave: r => JSON.stringify([r.uf,r.numero,r.inicio_uf]), formas: { uf: ufBrasil, numero: z.string().min(1), inicio_uf: dataOpcional, fim_uf: dataOpcional, inicio_versao: dataOpcional, fim_versao: dataOpcional, habilitada: z.enum(['sim','nao','']), vigente: z.enum(['sim','nao','']), url_fonte: z.url() } });
export const gnreDominio = definir({ nome: 'gnre_dominio', campos: ['uf','tipo','receita','codigo','descricao','tipo_campo','obrigatorio','url_fonte'] as const,
  chave: r => JSON.stringify([r.uf,r.tipo,r.receita,r.codigo,r.descricao,r.tipo_campo,r.obrigatorio]), formas: { uf: z.union([ufBrasil,z.literal('')]), tipo: z.enum(['detalhamento','produto','documento','campo']), receita: z.union([digitos(6,6),z.literal('')]), codigo: digitos(1,20), descricao: z.string().min(1), url_fonte: z.url() } });
export const gnreTipoGuia = definir({ nome: 'gnre_tipo_guia', campos: ['codigo','descricao','condicao','url_fonte'] as const,
  chave: r => r.codigo, formas: { codigo: z.enum(['0','1','2']), descricao: z.string().min(1), condicao: z.string().min(1), url_fonte: z.url() } });
export const gnreConsulta = definir({ nome: 'gnre_consulta', campos: ['uf','tipo','tipo_guia','quantidade','registros_distintos','situacao','url_fonte'] as const,
  chave: r => JSON.stringify([r.uf,r.tipo,r.tipo_guia]), formas: { uf: z.union([ufBrasil,z.literal('')]), tipo: z.enum(['receita','detalhamento','produto','documento','campo']), tipo_guia: z.enum(['0','1','2','']), quantidade: digitos(1,9), registros_distintos: digitos(1,9), situacao: z.enum(['com-registros','sem-registros']), url_fonte: z.url() } });

/** SIEF: código de receita textual, redações e períodos expressos na consulta pública. */
export const darfReceita = definir({ nome: 'darf_receita', campos: ['codigo','codigo_fonte','nome','inicio','fim','url_fonte'] as const,
  chave: r => JSON.stringify([r.codigo,r.inicio,r.fim,r.nome]), formas: { codigo: digitos(4,4), codigo_fonte: digitos(1,4), nome: z.string().min(1), inicio: z.iso.date(), fim: dataOpcional, url_fonte: z.url() } });
export const darfFundamento = definir({ nome: 'darf_fundamento', campos: ['sequencial','numero','tipo_codigo','tipo','data','texto','orgaos','receitas_fonte','url_fonte'] as const,
  chave: r => r.sequencial, formas: { sequencial: digitos(1,12), tipo: z.string().min(1), data: dataOpcional, url_fonte: z.url() } });
export const darfReceitaFundamento = definir({ nome: 'darf_receita_fundamento', campos: ['receita_chave','codigo','sequencial','url_fonte'] as const,
  chave: r => JSON.stringify([r.receita_chave,r.sequencial]), formas: { receita_chave: z.string().min(1), codigo: digitos(4,4), sequencial: digitos(1,12), url_fonte: z.url() } });

/** Tabelas legais do Simples, incluindo cabeçalhos, notas e exceções de partilha. */
export const simplesAnexo = definir({ nome: 'simples_anexo', campos: ['anexo','tipo','titulo','inicio','fim','linhas','redacao','url_fonte'] as const,
  chave: r => JSON.stringify([r.anexo,r.tipo,r.inicio]), formas: { anexo: z.enum(['I','II','III','IV','V']), tipo: z.enum(['aliquotas','partilha']), titulo: z.string().min(1), inicio: z.iso.date(), fim: dataOpcional, linhas: z.string().min(1), url_fonte: z.url() } });
export const simplesSublimite = definir({ nome: 'simples_sublimite', campos: ['uf','valor','tributos','inicio','fim','url_fonte'] as const,
  chave: r => JSON.stringify([r.uf,r.tributos,r.inicio]), formas: { uf: ufBrasil, valor: z.string().regex(/^\d+\.\d{2}$/), tributos: z.string().min(1), inicio: z.iso.date(), fim: dataOpcional, url_fonte: z.url() } });

export const ibsCbsParametro = {
  ...definir({ nome: 'ibs_cbs_parametro', campos: ['codigo','tributo','esfera','natureza','descricao','valor','unidade','inicio','fim','dispositivo','texto_fonte','url_fonte'] as const,
    chave: r => JSON.stringify([r.codigo,r.inicio]), formas: {
      codigo:z.string().min(1), tributo:z.enum(['IBS','CBS','IBS/CBS','ICMS/ISS']), esfera:z.enum(['estadual','municipal','federal','nacional']),
      natureza:z.enum(['aliquota-nominal','aliquota-referencia','redutor','redutor-transicao','proporcao','dispensa','criterio','extincao']),
      descricao:z.string().min(1), valor:z.string().regex(/^(?:\d+(?:\.\d+)?|\d+\/\d+)?$/), unidade:z.enum(['','%','p.p.','proporção']),
      inicio:dataOpcional, fim:dataOpcional, dispositivo:z.string().min(1), texto_fonte:z.string().min(1), url_fonte:z.url(),
    } }), preservarVigenciaDeclarada:true,
};

/** Todas as tabelas, inclusive as ainda sem fonte (a base cria vazias para o site mostrar falta de dado). */
export const todas = [
  secao, ncm, tipi, tipiNota, tec, cest, cestNcm, monofasicoNcm, antidumping, antidumpingNcm, utrib, nesh,
  lessin, producaoNacional, regimeTarifario, dirbi, atributoDuimp, atributoDuimpNcm, correlacaoNcm, zfm,
  medicamento, registroMedicamento, cfop, cst, cstIbsCbs, cclasstrib, cindop, ccredpres, ccredpresTributo, lc214Relacao, lc214AnexoItem,
  isNcm, cstIs, cclassIs, isAnexo2027, cbenef, lc116, lc116Veto, nbs, nebs, ctribnac, ctribnacGrupo, nfseCorrelacao, nfseCorrelacaoRegra, municipio, nfseMunicipio, nfseAdesao, issqn, issqnManual, servicoMunicipal, servicoMunicipalRelacao, cnae, cnaeRat, cnaeGrauRisco, cbo, cboSinonimo, naturezaJuridica, nfeRegra, nfeMensagem, nfeCronograma, nfeCampoXml, nfeCampoLeiaute, nfeDominio,
  cteRegra, cteMensagem, cteEvento, cteCampoLeiaute, cteReferencia, cteCampoXml,
  dfeRegra, dfeMensagem, dfeEvento, dfeCampoLeiaute, dfeReferencia, dfeCampoXml,dfeEntradaXml,dfeAto,rtcErro,
  dereDocumento,dereEvento,dereCampo,dereCodtrib,dereErro,dereRegra,dereTabela,dereTabelaConteudo,dereCorrespondencia,dereCampoXml,dereEntradaXml,dereVersaoXml,
  esocialEdicao,esocialTabela,esocialItem,esocialFpas,esocialRelacao,
  efdAjuste,efdAjusteFonte,efdAjusteManual,reinfPublicacao,reinfItem,reinfAlteracao,
  mitDocumento,mitLeiaute,mitEsquemaCampo,mitDominio,mitReferencia,
  icmsInterestadual,icmsInterestadualRegra,difalParametro,icmsInterno,icmsInternoManual,icmsInternoFonte,
  fcp,fcpManual,fcpPortal,fcpFonte,beneficioEstadual,beneficioEstadualManual,
  stSegmento,stMercadoria,stDispositivo,stFonteUf,stPublicacao,stAtoIndice,stAtoDocumento,
  stMvaDocumento,stMvaItem,stMvaValor,stMvaFonte,stMvaManual,
  gnreReceita,gnreReceitaUf,gnreUf,gnreVersao,gnreDominio,gnreTipoGuia,gnreConsulta,
  darfReceita,darfFundamento,darfReceitaFundamento,simplesAnexo,simplesSublimite,ibsCbsParametro,
];
