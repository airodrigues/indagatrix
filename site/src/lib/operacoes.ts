import { GRUPOS_FICHAS, caminhoOperacao, sqlOperacoes, type GrupoOperacao } from '@indagatrix/base';
import { consultar, hoje, temFichaNcm } from './dados.ts';
import { aliquota, data, ncm } from './formato.ts';
import type { Celula, ItemLista } from './secoes.ts';

type Linha = Record<string, string>;
export const ROOTS: Record<string, { nome: string; descricao: string }> = {
  cfop: { nome: 'CFOP', descricao: 'Código Fiscal de Operações e Prestações.' },
  cst: { nome: 'CST e CSOSN', descricao: 'Códigos de situação tributária por sistema.' },
  cclasstrib: { nome: 'cClassTrib', descricao: 'Classificação tributária do IBS e da CBS.' },
  cindop: { nome: 'cIndOp', descricao: 'Indicadores da operação do IBS e da CBS na NFS-e.' },
  ccredpres: { nome: 'cCredPres', descricao: 'Códigos de crédito presumido do IBS e da CBS.' },
  reforma: { nome: 'Anexos da LC 214', descricao: 'Itens dos anexos legais e relações oficiais de classificação tributária.' },
  'imposto-seletivo': { nome: 'Imposto Seletivo 2027', descricao: 'Parâmetros legais, produtos, CST e classificações do Imposto Seletivo.' },
  cbenef: { nome: 'cBenef por UF', descricao: 'Códigos estaduais de benefício fiscal e correspondência com CST do ICMS.' },
  lc116: { nome: 'LC 116', descricao: 'Lista de serviços da Lei Complementar nº 116/2003, com redações e atos oficiais.' },
  nbs: { nome: 'NBS', descricao: 'Nomenclatura Brasileira de Serviços e notas explicativas oficiais.' },
  ctribnac: { nome: 'cTribNac', descricao: 'Códigos de tributação nacional da NFS-e.' },
  cnae: { nome: 'CNAE', descricao: 'Classificação Nacional de Atividades Econômicas, alíquotas RAT e graus de risco da NR-04.' },
  cbo: { nome: 'CBO', descricao: 'Classificação Brasileira de Ocupações, hierarquia e sinônimos oficiais.' },
  'natureza-juridica': { nome: 'Natureza jurídica', descricao: 'Tabela CONCLA de Naturezas Jurídicas e suas edições.' },
};

export const gruposDaRaiz = (raiz: string) => GRUPOS_FICHAS.filter(g => g.rota.split('/')[0] === raiz);
export const TAMANHO_LISTA = 200;
export const TAMANHO_TABELA = 60;
export const TAMANHO_VERSOES = 8;
export const FILTROS_SITUACAO = { vigentes: 'Vigentes ou observados', futuros: 'Futuros', encerrados: 'Encerrados', 'sem-vigencia': 'Sem vigência' } as const;
type FiltroSituacao = keyof typeof FILTROS_SITUACAO;

export function situacao(l: Linha): string {
  if (l.situacao_fonte === 'sem-vigencia' || (l.efetivo_fim && l.efetivo_fim < l.efetivo_inicio!)) return 'Sem vigência';
  if (l.efetivo_inicio! > hoje()) return 'Futuro';
  if (l.efetivo_fim && l.efetivo_fim < hoje()) return 'Encerrado';
  return l.vigencia_inicio ? 'Vigente' : 'Vigente por observação';
}

const ordemSituacao = (l: Linha) => ({ 'Vigente': 0, 'Vigente por observação': 0, Futuro: 1, Encerrado: 2, 'Sem vigência': 3 })[situacao(l)]!;
const ordemVersoes = (a: Linha, b: Linha) => ordemSituacao(a) - ordemSituacao(b) || b.efetivo_inicio!.localeCompare(a.efetivo_inicio!);
const ordemVersoesIsNcm = (a:Linha,b:Linha) => Number(!!a.visto_ate)-Number(!!b.visto_ate)||ordemVersoes(a,b);
const filtroDaLinha = (l: Linha): FiltroSituacao => ['vigentes', 'futuros', 'encerrados', 'sem-vigencia'][ordemSituacao(l)] as FiltroSituacao;
const estado = (l: Linha) => `${situacao(l)} · ${l.vigencia_inicio ? data(l.vigencia_inicio) : 'início não informado'}${l.vigencia_fim ? ` a ${data(l.vigencia_fim)}` : ''}`;
const consultaGrupo = (g: GrupoOperacao, codigo?: string) => codigo === undefined ? consultar<Linha>(sqlOperacoes(g)) : consultar<Linha>(sqlOperacoes(g, true), codigo.toLowerCase());

/** Mesma coleção e ordenação utilizadas na ficha específica, inclusive redações encerradas. */
export function registrosIsNcm(codigo:string):Linha[] {
  const grupo=GRUPOS_FICHAS.find(g=>g.tabela==='is_ncm')!;
  return consultaGrupo(grupo,codigo).sort(ordemVersoesIsNcm);
}

export function paginaIsNcm(linhas:Linha[],pagina=1) {
  return {linhas:linhas.slice((pagina-1)*TAMANHO_VERSOES,pagina*TAMANHO_VERSOES),paginas:Math.max(1,Math.ceil(linhas.length/TAMANHO_VERSOES))};
}

export function situacaoIsNcm(linha:Linha):string {
  return linha.visto_ate?'Observação encerrada':situacao(linha);
}

export function listaGrupo(g: GrupoOperacao): (ItemLista & { filtro: FiltroSituacao })[] {
  const porCodigo = Map.groupBy(consultaGrupo(g), l => l.codigo_rota!);
  return [...porCodigo].map(([codigo, ls]) => {
    const l = ls.sort(g.tabela==='is_ncm'?ordemVersoesIsNcm:ordemVersoes)[0]!;
    const descricao = l.descricao_rota || 'Descrição não informada';
    return { codigo, rotulo: codigo, href: caminhoOperacao(g, codigo), descricao: `${g.tabela==='is_ncm'?situacaoIsNcm(l):situacao(l)} — ${descricao}`, filtro: g.tabela==='is_ncm'&&l.visto_ate?'encerrados':filtroDaLinha(l) };
  }).sort((a, b) => a.codigo.localeCompare(b.codigo, 'pt-BR', { numeric: true }));
}

export function resumoRaiz(raiz: string) {
  return gruposDaRaiz(raiz).map(g => ({ g, total: consultar<{ n: number }>(`SELECT count(DISTINCT ${g.codigo}) AS n FROM ${g.tabela}${g.filtro ? ` WHERE ${g.filtro}` : ''}`)[0]!.n }));
}

export type Campo = [rotulo: string, valor: Celula[]];
export interface TabelaOperacao { titulo: string; cabecalho: string[]; linhas: Celula[][] }
export interface VersaoOperacao { estado: string; campos: Campo[]; registro: Linha }
export interface FichaOperacao { titulo: string; codigo: string; descricao: string; versoes: VersaoOperacao[]; tabelas: TabelaOperacao[]; fontes: string[]; registro: Linha }

const textos = (v: Celula | Celula[]): Celula[] => Array.isArray(v) ? v : [v];
const campo = (rotulo: string, valor: Celula | Celula[]): Campo => [rotulo, textos(valor)];
const vazio = (s?: string) => s || 'Não informado';
const percentual = (s?: string) => s ? aliquota(s) : 'Não informado';
const indicador = (s?: string) => ({ sim: 'Sim', nao: 'Não', SIM: 'Sim', NÃO: 'Não', S: 'Sim', N: 'Não', '1': 'Sim', '0': 'Não' })[s ?? ''] ?? vazio(s);
const linkExterno = (url?: string): Celula => url && /^https?:\/\//i.test(url) ? { href: url, texto: 'Consultar documento oficial', externo: true } : vazio(url);
const linkNcm = (codigo: string): Celula => temFichaNcm(codigo) ? { href: `/ncm/${codigo}`, texto: ncm(codigo), codigo: true } : /^\d{2,8}$/.test(codigo) ? ncm(codigo) : codigo;
const romano = (n: string) => ['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII'][Number(n)] ?? '';

export function linkFicha(rota: string, codigo: string, nome = codigo): Celula {
  const g = GRUPOS_FICHAS.find(x => x.rota === rota);
  if (!g || !codigo || !consultar(`SELECT 1 FROM ${g.tabela} WHERE ${g.filtro ? `${g.filtro} AND ` : ''}lower(${g.codigo}) = ? LIMIT 1`, codigo.toLowerCase()).length) return nome;
  return { href: caminhoOperacao(g, codigo), texto: nome, codigo: true };
}

const linkLc116 = (codigo: string) => linkFicha('lc116', codigo.replace(/^0/, '').replace('.', '-'), codigo);
const linkNbs = (codigo: string) => !codigo ? 'Não informado' : /^1\d{2}$/.test(codigo) ? linkFicha('nbs/capitulo', codigo.slice(1), codigo) : linkFicha('nbs', codigo);
const linkCnae = (codigo: string) => linkFicha(codigo.length === 2 ? 'cnae/divisao' : 'cnae', codigo);

export const linkAnexo = (l: Linha): Celula => l.tipo_anexo === 'legal'
  ? linkFicha('reforma/anexo', romano(l.anexo!), `Anexo ${romano(l.anexo!) || l.anexo}`)
  : linkFicha('reforma/relacao', l.anexo!, `Anexo técnico ${l.anexo}`);

const CAMPOS: Record<string, Record<string, string>> = {
  lc116: { nivel: 'Nível', codigo_fonte: 'Código publicado', descricao_consolidada: 'Redação compilada', nota: 'Nota', ato_fim: 'Ato de encerramento' },
  nbs: { codigo_fonte: 'Código publicado', nivel: 'Nível', tipo_registro: 'Tipo de registro', secao: 'Seção', situacao: 'Situação na fonte' },
  ctribnac: { codigo_fonte: 'Código na fonte', tipo_registro: 'Tipo de registro', item: 'Item', subitem: 'Subitem', desdobro_nacional: 'Desdobramento nacional', data_fonte: 'Data da fonte' },
  ctribnac_grupo: { nivel: 'Nível', tipo_registro: 'Tipo de registro', data_fonte: 'Data da fonte' },
  cnae: { codigo_formatado: 'Código publicado', nivel: 'Nível', inicio_versao: 'Início da edição' },
  cbo: { codigo_formatado: 'Código publicado', nivel: 'Nível' },
  natureza_juridica: { codigo_formatado: 'Código publicado', grupo: 'Grupo', descricao_grupo: 'Denominação do grupo' },
  cfop: { nivel: 'Nível', texto: 'Texto oficial', nota: 'Nota' },
  cst: { tabela: 'Tabela', texto: 'Texto oficial', nota: 'Nota' },
  cst_ibs_cbs: { ind_exige_trib: 'Exige tributação', ind_monofasica: 'Monofásica', ind_reducao_aliq: 'Redução de alíquota', ind_diferimento: 'Diferimento', ind_reducao_bc: 'Redução de base de cálculo', ind_transferencia_cred: 'Transferência de crédito', ind_cred_pres_ibs_zfm: 'Crédito presumido IBS ZFM', ind_ajuste_compet: 'Ajuste de competência' },
  cclasstrib: { descricao_reduzida: 'Descrição reduzida', reducao_ibs: 'Redução IBS', reducao_cbs: 'Redução CBS', tipo_aliquota: 'Tipo de alíquota (código)', tipo_receita_bruta_sn: 'Tipo de receita bruta do Simples (código)', tipo_doacao: 'Tipo de doação (código)', texto_reg_ibs: 'Regulamento IBS', texto_reg_cbs: 'Regulamento CBS', ind_trib_regular: 'Tributação regular', ind_permite_cred_pres: 'Permite crédito presumido', ind_mono_retem: 'Monofásica com retenção', ind_mono_ret: 'Monofásica retida anteriormente', ind_mono_dif: 'Monofásica com diferimento', ind_mono_val: 'Monofásica', ind_estorno_cred: 'Estorno de crédito', ind_pbio_diferenca: 'Pbio diferença', possui_ind_dfe: 'Possui indicador DF-e' },
  cindop: { tipo_operacao: 'Tipo de operação', caracteristica_fornecimento: 'Característica do fornecimento', local_fornecimento: 'Local do fornecimento', dispositivo_legal: 'Dispositivo legal', observacao: 'Observação', local_incidencia_ibs_nfse: 'Local de incidência IBS na NFS-e' },
  ccredpres: { apropria_dfe: 'Apropriação no DF-e', apropria_evento: 'Apropriação por evento', deduz_cred_pres: 'Deduz crédito presumido', declaracao_pagamento: 'Declaração de pagamento' },
  cbenef: { beneficio: 'Benefício', tributo: 'Tributo', base_legal: 'Base legal', descricao_nfa: 'Descrição NFA-e', simples_nacional: 'Aplica ao Simples Nacional', observacao: 'Observação', nota_vigencia: 'Nota de vigência', situacao_fonte: 'Situação informada' },
  is_ncm: { ex_tipi: 'Ex TIPI', linha_anexo: 'Linha ou referência NCMIS', aliquota_ad_valorem: 'Alíquota ad valorem', regra_aliquota: 'Regra da alíquota', aliquota_especifica: 'Alíquota específica', unidade_tributavel: 'Unidade tributável', fator_importacao: 'Fator de importação', regra_base_calculo: 'Regra da base de cálculo', ind_ad_rem: 'Indicador ad rem', ind_q_trib: 'Indicador quantidade tributável', ind_inf_alcool: 'Indicador teor alcoólico' },
  cst_is: { ind_gis: 'Grupo IS', ind_gred: 'Grupo redução' },
  cclass_is: { nome: 'Nome', texto_lc214: 'Texto LC 214', ref_lc214: 'Referência LC 214', texto_lei15588: 'Texto Lei 15.588', ref_lei15588: 'Referência Lei 15.588', outras_normas: 'Outras normas', tipo_aliquota: 'Tipo de alíquota', aliquota_ad_valorem: 'Alíquota ad valorem', percentual_reducao: 'Percentual de redução', regra_reducao: 'Regra de redução', regra_reducao_fonte: 'Regra original da fonte', tipo_regra_reducao: 'Tipo da regra original', ind_trib_regular: 'Tributação regular', regra_base_calculo: 'Regra da base de cálculo' },
};
const PERCENTUAIS = new Set(['reducao_ibs', 'reducao_cbs', 'aliquota_ad_valorem', 'percentual_reducao']);
const DOCUMENTOS: Record<string, string> = { ind_nfe: 'NF-e', ind_nfce: 'NFC-e', ind_cte: 'CT-e', ind_cte_os: 'CT-e OS', ind_bpe: 'BP-e', ind_nf3e: 'NF3e', ind_nfcom: 'NFCom', ind_nfse: 'NFS-e', ind_bpe_tm: 'BP-e TM', ind_bpe_ta: 'BP-e TA', ind_nfag: 'NFAg', ind_nfse_via: 'NFS-e Via', ind_nfe_abi: 'NF-e ABI', ind_nfgas: 'NFGas', ind_dere: 'DeRE', ind_dir: 'DIR', ind_duimp: 'Duimp' };

function camposFonte(l: Linha, tabela: string): Campo[] {
  const campos = Object.entries(CAMPOS[tabela] ?? {}).map(([k, rotulo]) => campo(rotulo, PERCENTUAIS.has(k) ? percentual(l[k]) : k.startsWith('ind_') || ['possui_ind_dfe','apropria_dfe','apropria_evento','deduz_cred_pres','declaracao_pagamento','simples_nacional'].includes(k) ? indicador(l[k]) : vazio(l[k])));
  for (const [k, rotulo] of Object.entries(DOCUMENTOS)) if (Object.hasOwn(l, k)) campos.push(campo(rotulo, indicador(l[k])));
  if (Object.hasOwn(l, 'inicio_fonte')) campos.push(campo('Início informado na fonte', vazio(l.inicio_fonte)), campo('Fim informado na fonte', vazio(l.fim_fonte)));
  for (const [k, rotulo] of [['publicacao_fonte','Publicação na fonte'], ['inclusao_fonte','Inclusão na fonte'], ['atualizacao_fonte','Atualização na fonte'], ['versao_fonte','Versão da fonte']]) if (k && l[k]) campos.push(campo(rotulo!, l[k]!));
  if (l.url_legislacao) campos.push(campo('Legislação', linkExterno(l.url_legislacao)));
  return campos;
}

function versao(g: GrupoOperacao, l: Linha): VersaoOperacao {
  const campos: Campo[] = [campo('Descrição oficial', vazio(l.descricao ?? l.descricao_rota))];
  if (l.pai && g.tabela === 'lc116') campos.push(campo('Item superior', linkLc116(l.pai)));
  if (l.pai && g.tabela === 'nbs') campos.push(campo('Código superior', linkNbs(l.pai)));
  if (['ctribnac', 'ctribnac_grupo'].includes(g.tabela)) {
    if (l.pai) campos.push(campo('Grupo superior', linkFicha('ctribnac/grupo', l.pai)));
    if (l.lc116_codigo) campos.push(campo('Item LC 116', linkLc116(l.lc116_codigo)));
  }
  if (l.pai && g.tabela === 'cnae') campos.push(campo('Código superior', linkCnae(l.pai)));
  if (l.pai && g.tabela === 'cbo') campos.push(campo('Código superior', linkFicha('cbo', l.pai)));
  if (l.url_ato) campos.push(campo('Ato oficial', linkExterno(l.url_ato)));
  if (l.url_fim) campos.push(campo('Ato de encerramento', linkExterno(l.url_fim)));
  if (g.tabela === 'natureza_juridica' && l.data_atualizacao_cnpj) {
    campos.push(campo('Situação no CNPJ', 'Natureza jurídica de EIRELI desativada'), campo('Data da transformação legal de EIRELI', data(l.data_transformacao_eireli!)), campo('Data da atualização cadastral no CNPJ', data(l.data_atualizacao_cnpj)), campo('Fonte da situação cadastral', linkExterno(l.url_situacao_cnpj)));
  }
  if (g.tabela === 'cfop' && l.pai) campos.push(campo('Código superior', linkFicha('cfop', l.pai)));
  if (g.tabela === 'cst' && l.sistema === 'icms' && l.tabela === 'composto') campos.push(campo('Origem da mercadoria', linkFicha('cst/icms', l.origem!)), campo('Tributação do ICMS', linkFicha('cst/icms', l.tributacao!)));
  if (g.tabela === 'cclasstrib') {
    campos.push(campo('CST IBS/CBS', linkFicha('cst/ibs-cbs', l.cst!)));
    if (l.nro_anexo) campos.push(campo('Identificador de anexo informado', romano(l.nro_anexo) ? linkFicha('reforma/anexo', romano(l.nro_anexo), `Anexo ${romano(l.nro_anexo)} (${l.nro_anexo})`) : linkFicha('reforma/relacao', l.nro_anexo)));
  }
  if (g.tabela === 'cclass_is') {
    campos.push(campo('CST IS', linkFicha('imposto-seletivo/cst', l.cst!)));
    campos.push(campo('NCM aplicável', l.ncm_aplicavel ? l.ncm_aplicavel.split('; ').map(linkNcm) : 'Não informado'));
    for(const m of l.ref_lei15588?.matchAll(/\bAnexo (I|II|III|IV|V|VI)\b/g)??[]){
      campos.push(campo('Anexo legal',linkFicha('imposto-seletivo/anexo',m[1]!,`Anexo ${m[1]}`)));
    }
    if(l.codigo==='200013'&&l.tipo_regra_reducao==='data'){
      campos.push(campo('Referência técnica da regra de redução',{href:'https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=7%2FpL4JcNqWM%3D#page=5',texto:'IT 2026.004 v1.00 — regra dos códigos 200013, 200014 e 200015',externo:true}));
    }
  }
  if (g.tabela === 'is_ncm') {
    campos.push(campo('NCM', linkNcm(l.ncm!)));
    const anexo = l.linha_anexo?.match(/^(IV|V)-\d+$/)?.[1];
    if (anexo) campos.push(campo('Anexo legal', linkFicha('imposto-seletivo/anexo', anexo, `Anexo ${anexo}`)));
  }
  if (g.tabela === 'cbenef') {
    const indicadores = JSON.parse(l.cst_indicadores || '{}') as Record<string, string>;
    campos.push(campo('CST ICMS com indicação afirmativa', l.csts ? l.csts.split(';').map(c => linkFicha('cst/icms', c)) : 'Nenhum indicador afirmativo publicado'));
    campos.push(campo('Indicadores CST publicados', Object.entries(indicadores).sort(([a],[b]) => a.localeCompare(b)).map(([c, v]) => `${c}: ${v || 'vazio'}`)));
  }
  campos.push(...camposFonte(l, g.tabela));
  if (g.tabela === 'cst' && l.sistema === 'ibs-cbs') {
    for (const d of consultar<Linha>('SELECT * FROM cst_ibs_cbs WHERE codigo = ? AND inicio = ? ORDER BY visto_em DESC, visto_ate ASC LIMIT 1', l.codigo!, l.inicio!)) campos.push(...camposFonte(d, 'cst_ibs_cbs'));
  }
  return { estado: g.tabela==='is_ncm'?`${situacaoIsNcm(l)} · ${l.vigencia_inicio?data(l.vigencia_inicio):'início não informado'}${l.vigencia_fim?` a ${data(l.vigencia_fim)}`:''}`:estado(l), campos, registro: l };
}

function tabelaRelacoes(linhas: Linha[]): TabelaOperacao {
  return { titulo: 'Relações oficiais da SVRS', cabecalho: ['Classificação', 'Anexo', 'Código', 'Descrição', 'Permissão', 'Condição, exceção e observação', 'Vigência e fundamento'], linhas: linhas.map(l => [
    linkFicha('cclasstrib', l.cclasstrib!), linkAnexo(l), l.tipo_codigo === 'NCM' ? linkNcm(l.codigo!) : l.tipo_codigo === 'NBS' && /^\d{9}$/.test(l.codigo!) ? linkNbs(l.codigo!) : l.codigo!, `${l.descricao_item || 'Não informada'} (${l.tipo_codigo})${l.item_lei ? ` — item legal ${l.item_lei}` : ''}${l.artigo_anexo ? ` — art. ${l.artigo_anexo}` : ''}`, vazio(l.permissao),
    [l.condicao && `Condição: ${l.condicao}`, l.excecao && `Exceção: ${l.excecao}`, l.observacao && `Observação: ${l.observacao}`].filter(Boolean).join('\n') || 'Não informado', `${estado(l)}\n${l.ato || ''}`,
  ]) };
}

const observacaoRelacao = (l: Linha) => l.visto_ate
  ? `Observação encerrada · ${data(l.visto_em!)} a ${data(l.visto_ate)}`
  : `Observação aberta · ${data(l.visto_em!)}`;

function relacoesServicos(selecao: 'lc116_codigo' | 'nbs' | 'ctribnac_codigo' | 'cindop' | 'cclasstrib', codigo: string): TabelaOperacao | undefined {
  const registros = consultar<Linha>(`SELECT * FROM nfse_correlacao WHERE ${selecao} = ? ORDER BY item_fonte, nbs, cindop, cclasstrib, chave`, codigo);
  if (!registros.length) return undefined;
  return { titulo: 'Correlações oficiais — Anexo VIII da NFS-e', cabecalho: ['Item LC 116 / código técnico', 'cTribNac', 'NBS', 'cIndOp', 'cClassTrib', 'Atividade do Simples Nacional', 'Local de incidência IBS', 'Versão e fonte', 'Observação da relação'], linhas: registros.map(l => [
    l.lc116_codigo ? linkLc116(l.lc116_codigo) : vazio(l.item_fonte), linkFicha('ctribnac', l.ctribnac_codigo!, vazio(l.ctribnac_codigo)), linkNbs(l.nbs!), linkFicha('cindop', l.cindop!, vazio(l.cindop)), linkFicha('cclasstrib', l.cclasstrib!, vazio(l.cclasstrib)), [l.atividade_sn_fonte, l.descricao_atividade_sn].filter(Boolean).join(' — ') || 'Não informado', vazio(l.local_incidencia_ibs), l.url_fonte ? { href: l.url_fonte, texto: l.versao_fonte || 'Anexo VIII', externo: true } : vazio(l.versao_fonte), observacaoRelacao(l),
  ]) };
}

function regrasNfse(codigo?: string): TabelaOperacao | undefined {
  const registros = codigo
    ? consultar<Linha>('SELECT * FROM nfse_correlacao_regra WHERE cindop = ? ORDER BY onerosa, adquirente_exterior, chave, visto_em', codigo)
    : consultar<Linha>('SELECT * FROM nfse_correlacao_regra ORDER BY onerosa, adquirente_exterior, cindop, chave, visto_em');
  if (!registros.length) return undefined;
  return { titulo: 'Regras publicadas — Anexo VIII da NFS-e', cabecalho: ['Regra publicada', 'Operação onerosa', 'Adquirente no exterior', 'cIndOp', 'Versão e fonte', 'Observação da relação'], linhas: registros.map(l => [
    vazio(l.titulo), indicador(l.onerosa), indicador(l.adquirente_exterior), linkFicha('cindop', l.cindop!), l.url_fonte ? { href: l.url_fonte, texto: l.versao_fonte || 'Anexo VIII', externo: true } : vazio(l.versao_fonte), observacaoRelacao(l),
  ]) };
}

/** Documentos cujo escopo é o catálogo, sem vínculo automático a um serviço. */
export function documentosRaiz(raiz: string): TabelaOperacao[] {
  if (raiz === 'cindop') {
    const regras = regrasNfse();
    return regras ? [regras] : [];
  }
  if (raiz !== 'nbs') return [];
  const notas = consultar<Linha>("SELECT * FROM nebs_vigente WHERE escopo IN ('geral', 'secao') ORDER BY escopo, codigo");
  return notas.length ? [{ titulo: 'Notas de seção e regras gerais da NBS', cabecalho: ['Escopo publicado', 'Texto oficial', 'Páginas', 'Ato', 'Fonte'], linhas: notas.map(l => [
    l.codigo_fonte || l.codigo!, l.texto!, `${l.pagina_inicio}–${l.pagina_fim}`, vazio(l.ato), linkExterno(l.url_fonte),
  ]) }] : [];
}

function tabelasServicos(g: GrupoOperacao, ls: Linha[]): TabelaOperacao[] {
  const r = ls[0]!;
  const tabelas: TabelaOperacao[] = [];
  const filhos = (t: string, codigo: string, ligar: (c: string) => Celula, coluna = 'descricao') => {
    const linhas = consultar<Linha>(`SELECT DISTINCT codigo, ${coluna} AS descricao FROM ${t}_vigente WHERE pai = ? ORDER BY codigo`, codigo);
    if (linhas.length) tabelas.push({ titulo: 'Códigos subordinados', cabecalho: ['Código', 'Denominação'], linhas: linhas.map(l => [ligar(l.codigo!), l.descricao!]) });
  };
  if (g.tabela === 'lc116') {
    filhos('lc116', r.codigo!, linkLc116);
    const vetos = consultar<Linha>('SELECT * FROM lc116_veto WHERE pai = ? ORDER BY codigo', r.codigo!);
    if (vetos.length) tabelas.push({ titulo: 'Vetos documentados', cabecalho: ['Código', 'Marcador', 'Proposta', 'Fonte'], linhas: vetos.map(l => [l.codigo!, l.marcador!, l.descricao_proposta!, linkExterno(l.url_fonte)]) });
    const nacionais = consultar<Linha>('SELECT codigo, descricao FROM ctribnac_vigente WHERE lc116_codigo = ? ORDER BY codigo', r.codigo!);
    if (nacionais.length) tabelas.push({ titulo: 'Códigos nacionais da NFS-e', cabecalho: ['cTribNac', 'Descrição'], linhas: nacionais.map(l => [linkFicha('ctribnac', l.codigo!), l.descricao!]) });
  }
  if (g.tabela === 'nbs') {
    filhos('nbs', r.codigo!, linkNbs);
    const notas = consultar<Linha>("SELECT * FROM nebs_vigente WHERE codigo = ? AND escopo = 'codigo' ORDER BY chave", r.codigo!);
    if (notas.length) tabelas.push({ titulo: 'Notas explicativas da NBS', cabecalho: ['Texto oficial', 'Ato', 'Fonte'], linhas: notas.map(l => [l.texto!, l.ato!, linkExterno(l.url_fonte)]) });
    const relacoes = consultar<Linha>("SELECT * FROM lc214_relacao WHERE tipo_codigo = 'NBS' AND codigo = ? ORDER BY cclasstrib, anexo, chave", r.codigo!);
    if (relacoes.length) tabelas.push(tabelaRelacoes(relacoes));
  }
  if (g.tabela === 'ctribnac_grupo') {
    filhos('ctribnac_grupo', r.codigo!, c => linkFicha('ctribnac/grupo', c));
    filhos('ctribnac', r.codigo!, c => linkFicha('ctribnac', c));
  }
  if (g.tabela === 'cbo') {
    filhos('cbo', r.codigo!, c => linkFicha('cbo', c), 'titulo');
    const sinonimos = consultar<Linha>('SELECT * FROM cbo_sinonimo_vigente WHERE codigo = ? ORDER BY titulo', r.codigo!);
    if (sinonimos.length) tabelas.push({ titulo: 'Sinônimos oficiais', cabecalho: ['Título', 'Fonte'], linhas: sinonimos.map(l => [l.titulo!, linkExterno(l.url_fonte)]) });
  }
  if (g.tabela === 'cnae') {
    filhos('cnae', r.codigo!, linkCnae);
    for (const [campo, titulo] of [['observacoes', 'Notas explicativas'], ['atividades', 'Descritores oficiais']] as const) {
      const textos = JSON.parse(r[campo] || '[]') as string[];
      if (textos.length) tabelas.push({ titulo, cabecalho: ['Texto oficial'], linhas: textos.map(t => [t]) });
    }
    const rat = consultar<Linha>('SELECT * FROM cnae_rat WHERE codigo = ? ORDER BY efetivo_inicio DESC', r.codigo!);
    if (rat.length) tabelas.push({ titulo: 'Alíquotas RAT publicadas', cabecalho: ['Subclasse', 'Alíquota', 'Vigência', 'Ato', 'Fonte'], linhas: rat.map(l => [l.codigo_fonte || l.codigo!, percentual(l.aliquota), estado(l), vazio(l.ato), linkExterno(l.url_fonte)]) });
    const classe = r.nivel === 'subclasse' ? r.pai! : r.nivel === 'classe' ? r.codigo! : '';
    const graus = classe ? consultar<Linha>('SELECT * FROM cnae_grau_risco WHERE codigo = ? ORDER BY efetivo_inicio DESC', classe) : [];
    if (graus.length) tabelas.push({ titulo: 'Grau de risco NR-04 da classe', cabecalho: ['Classe', 'Grau', 'Vigência', 'Ato', 'Fonte'], linhas: graus.map(l => [linkCnae(l.codigo!), linkFicha('cnae/grau-de-risco', l.grau_risco!), estado(l), vazio(l.ato), linkExterno(l.url_fonte)]) });
  }
  if (g.tabela === 'cnae_grau_risco') tabelas.push({ titulo: 'Classes da NR-04', cabecalho: ['Classe', 'Descrição', 'Grau', 'Vigência', 'Fonte'], linhas: ls.map(l => [linkCnae(l.codigo!), l.descricao!, l.grau_risco!, estado(l), linkExterno(l.url_fonte)]) });
  const camposRelacao: Record<string, 'lc116_codigo' | 'nbs' | 'ctribnac_codigo' | 'cindop' | 'cclasstrib'> = { lc116: 'lc116_codigo', nbs: 'nbs', ctribnac: 'ctribnac_codigo', cindop: 'cindop', cclasstrib: 'cclasstrib' };
  const campoRelacao = camposRelacao[g.tabela];
  if (campoRelacao) {
    const relacoes = relacoesServicos(campoRelacao, r.codigo!);
    if (relacoes) tabelas.push(relacoes);
  }
  if (g.tabela === 'cindop') {
    const regras = regrasNfse(r.codigo!);
    if (regras) tabelas.push(regras);
  }
  return tabelas;
}

function tabelasFicha(g: GrupoOperacao, codigo: string, ls: Linha[]): TabelaOperacao[] {
  const tabelas: TabelaOperacao[] = tabelasServicos(g, ls);
  if (g.tabela === 'cfop') {
    const filhos = consultar<Linha>('SELECT DISTINCT codigo, descricao FROM cfop_vigente WHERE pai = ? ORDER BY codigo', codigo);
    if (filhos.length) tabelas.push({ titulo: 'Códigos subordinados', cabecalho: ['CFOP', 'Descrição'], linhas: filhos.map(l => [linkFicha('cfop', l.codigo!), l.descricao!]) });
  }
  if (g.rota === 'cst/ibs-cbs') {
    const classes = consultar<Linha>('SELECT DISTINCT codigo, descricao FROM cclasstrib WHERE cst = ? ORDER BY codigo', codigo);
    if (classes.length) tabelas.push({ titulo: 'Classificações tributárias', cabecalho: ['cClassTrib', 'Descrição'], linhas: classes.map(l => [linkFicha('cclasstrib', l.codigo!), l.descricao!]) });
  }
  if (g.rota === 'cst/icms' && codigo.length === 2) {
    const beneficios = consultar<Linha>("SELECT * FROM cbenef WHERE tipo_registro = 'codigo' AND (';' || csts || ';') LIKE ? ORDER BY uf, codigo, efetivo_inicio DESC", `%;${codigo};%`);
    if (beneficios.length) tabelas.push({ titulo: 'Códigos de benefício com CST afirmativo na fonte', cabecalho: ['UF', 'cBenef', 'Descrição', 'Vigência'], linhas: beneficios.map(l => [l.uf!, linkFicha(`cbenef/${l.uf!.toLowerCase()}`, l.codigo!), l.descricao!, estado(l)]) });
  }
  if (g.tabela === 'cclasstrib') {
    const relacoes = consultar<Linha>('SELECT * FROM lc214_relacao WHERE cclasstrib = ? ORDER BY anexo, tipo_codigo, codigo, inicio_classificacao, chave', codigo);
    if (relacoes.length) tabelas.push(tabelaRelacoes(relacoes));
  }
  if (g.tabela === 'ccredpres') {
    const detalhes = consultar<Linha>('SELECT * FROM ccredpres_tributo WHERE codigo = ? ORDER BY tributo, efetivo_inicio DESC', codigo);
    if (detalhes.length) tabelas.push({ titulo: 'Aplicabilidade por tributo', cabecalho: ['Tributo', 'Aplicável', 'Início na fonte', 'Fim na fonte', 'Situação', 'Ato'], linhas: detalhes.map(l => [l.tributo!.toUpperCase(), indicador(l.aplicavel), vazio(l.inicio_fonte), vazio(l.fim_fonte), l.aplicavel === 'nao' ? 'Não aplicável' : l.vigencia_inicio ? situacao(l) : 'Início não informado', vazio(l.ato)]) });
  }
  if (g.tabela === 'lc214_anexo_item') {
    tabelas.push({ titulo: 'Itens do anexo legal', cabecalho: ['Item', 'Descrição oficial', 'Códigos indicados', 'Vigência e ato'], linhas: [...ls].sort((a,b) => a.item!.localeCompare(b.item!, 'pt-BR', {numeric:true})).map(l => [l.item!, l.descricao!, [l.tipo_codigo_fonte, l.codigos_fonte].filter(Boolean).join(' '), `${estado(l)}\n${l.ato}`]) });
    const relacoes = consultar<Linha>("SELECT * FROM lc214_relacao WHERE tipo_anexo = 'legal' AND anexo = ? ORDER BY tipo_codigo, codigo, cclasstrib, chave", String(['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII'].indexOf(codigo.toUpperCase())));
    if (relacoes.length) tabelas.push(tabelaRelacoes(relacoes));
  }
  if (g.tabela === 'lc214_relacao') tabelas.push(tabelaRelacoes(ls));
  if (g.tabela === 'is_anexo_2027') tabelas.push({ titulo: 'Parâmetros legais', cabecalho: ['Linha / critério', 'Descrição / tipo de regra', 'Alíquotas e valores', 'Condições e ajustes', 'Vigência e ato'], linhas: ls.map(l => [
    [l.linha, l.criterio && `Critério ${l.criterio}`, l.descricao_criterio].filter(Boolean).join('\n'), `${l.descricao}\n${l.tipo_regra}`, [l.aliquota_inicial && `Inicial: ${percentual(l.aliquota_inicial)}`, l.aliquota_ad_valorem && `Ad valorem: ${percentual(l.aliquota_ad_valorem)}`, l.aliquota_especifica && `Específica: ${l.aliquota_especifica} ${l.unidade_especifica}`, l.percentual_reducao && `Redução: ${percentual(l.percentual_reducao)}`].filter(Boolean).join('\n') || 'Não informado', [l.regra_inicial, l.regra_aliquota, l.fator_conversao && `Fator: ${l.fator_conversao}`, l.ajuste_pp && `Ajuste (p.p.): ${l.ajuste_pp}`].filter(Boolean).join('\n'), `${estado(l)}\n${l.ato}`,
  ]) });
  if (g.tabela === 'cst_is') {
    const classes = consultar<Linha>('SELECT DISTINCT codigo, descricao FROM cclass_is WHERE cst = ? ORDER BY codigo', codigo);
    if (classes.length) tabelas.push({ titulo: 'Classificações do IS', cabecalho: ['cClassTribIS', 'Descrição'], linhas: classes.map(l => [linkFicha('imposto-seletivo/cclass', l.codigo!), l.descricao!]) });
  }
  return tabelas;
}

export function fichaOperacao(g: GrupoOperacao, codigo: string, linhas = consultaGrupo(g, codigo)): FichaOperacao {
  const ls = [...linhas].sort(g.tabela==='is_ncm'?ordemVersoesIsNcm:ordemVersoes);
  const registro = ls[0]!;
  const descricao = registro.descricao_rota || 'Descrição não informada';
  const tabular = ['lc214_anexo_item', 'lc214_relacao', 'is_anexo_2027', 'cnae_grau_risco'].includes(g.tabela);
  const tabelas = tabelasFicha(g, codigo, ls);
  const fontes = [...new Set([...ls.map(l => l.fonte!),
    ...(tabelas.some(t => t.titulo === 'Relações oficiais da SVRS') ? ['svrs-cclasstrib'] : []),
    ...(tabelas.some(t => t.titulo.endsWith('Anexo VIII da NFS-e')) ? ['nfse-correlacao'] : []),
    ...(tabelas.some(t => t.titulo === 'Notas explicativas da NBS') ? ['rfb-nebs-manual'] : []),
  ])];
  return { codigo: registro.codigo_rota!, titulo: `${g.nome} ${registro.codigo_rota}`, descricao, registro,
    versoes: tabular ? [] : ls.map(l => versao(g, l)), tabelas, fontes };
}

/** Divide a paginação de tabelas que aparecem juntas, preservando o limite individual das fichas simples. */
export function limiteLinhasDaFicha(f: FichaOperacao): number {
  let limite = TAMANHO_TABELA;
  while (limite > 1 && f.tabelas.reduce((n, t) => n + Math.min(limite, t.linhas.length), 0) > 72) limite--;
  return limite;
}
export function paginasFicha(f: FichaOperacao): number {
  const limite = limiteLinhasDaFicha(f);
  return Math.max(1, Math.ceil(f.versoes.length / TAMANHO_VERSOES), ...f.tabelas.map(t => Math.ceil(t.linhas.length / limite)));
}
export interface RotaOperacao { raiz: string; grupo?: GrupoOperacao; codigo?: string; filtro?: FiltroSituacao; pagina: number; paginas: number; caminho: string }

/** Mesma enumeração para o Astro e o sitemap, inclusive as páginas de continuação. */
export function rotasOperacao(raiz: string): RotaOperacao[] {
  const grupos = gruposDaRaiz(raiz);
  const rotas: RotaOperacao[] = [];
  if (!grupos.some(g => g.rota === raiz)) rotas.push({ raiz, pagina: 1, paginas: 1, caminho: `/${raiz}/` });
  for (const g of grupos) {
    const linhas = Map.groupBy(consultaGrupo(g), l => l.codigo_rota!);
    const paginas = Math.max(1, Math.ceil(linhas.size / TAMANHO_LISTA));
    for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ raiz, grupo: g, pagina, paginas, caminho: `/${g.rota}/${pagina === 1 ? '' : `pagina/${pagina}`}` });
    const filtros = Map.groupBy([...linhas.values()].map(ls => ls.sort(g.tabela==='is_ncm'?ordemVersoesIsNcm:ordemVersoes)[0]!), l=>g.tabela==='is_ncm'&&l.visto_ate?'encerrados':filtroDaLinha(l));
    for (const [filtro, itens] of filtros) {
      const n = Math.ceil(itens.length / TAMANHO_LISTA);
      for (let pagina = 1; pagina <= n; pagina++) rotas.push({ raiz, grupo: g, filtro, pagina, paginas: n, caminho: `/${g.rota}/situacao/${filtro}${pagina === 1 ? '' : `/pagina/${pagina}`}` });
    }
    for (const [codigo, ls] of linhas) {
      const n = paginasFicha(fichaOperacao(g, codigo, ls));
      const base = caminhoOperacao(g, codigo);
      for (let pagina = 1; pagina <= n; pagina++) rotas.push({ raiz, grupo: g, codigo, pagina, paginas: n, caminho: `${base}${pagina === 1 ? '' : `/pagina/${pagina}`}` });
    }
  }
  return rotas;
}

export function caminhosAstro(raiz: string) {
  return rotasOperacao(raiz).map(r => ({ params: { rota: r.caminho.slice(raiz.length + 2).replace(/\/$/, '') || undefined }, props: { r } }));
}
