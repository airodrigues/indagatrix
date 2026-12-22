import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarBase } from '@indagatrix/base';
import { CAMPOS_CONTROLE, escreverCsv, gravarFontes, type EstadoFonte } from '@indagatrix/nucleo';
import { todas } from '@indagatrix/tabelas';

/** Base SQLite pequena para os testes do site: inclui vigência futura (TEC 2027), CEST por prefixo e um NCM extinto. */
export const DIR_TESTE = join(dirname(fileURLToPath(import.meta.url)), '..', '.teste');
export const BASE_TESTE = join(DIR_TESTE, 'indagatrix.sqlite');

const ctl = (chave: string, extra: Partial<Record<(typeof CAMPOS_CONTROLE)[number], string>> = {}) => ({
  chave, vigencia_inicio: '', vigencia_fim: '', ato: '', visto_em: '2026-12-19', visto_ate: '', fonte: 'f', ...extra,
});

export function gerarBaseTeste(): string {
  rmSync(DIR_TESTE, { recursive: true, force: true });
  const dados = join(DIR_TESTE, 'dados');
  mkdirSync(dados, { recursive: true });
  const csv = (t: string, campos: string[], linhas: Record<string, string>[]) => escreverCsv(join(dados, `${t}.csv`), [...CAMPOS_CONTROLE, ...campos], linhas);
  csv('secao', ['numero', 'descricao', 'capitulo_inicio', 'capitulo_fim'], [
    { ...ctl('IV', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I' }), numero: 'IV', descricao: 'PRODUTOS DAS INDÚSTRIAS ALIMENTARES', capitulo_inicio: '16', capitulo_fim: '24' },
  ]);
  const n = (codigo: string, descricao: string, nivel: string, extra = {}) => ({ ...ctl(codigo, { fonte: 'siscomex-ncm', vigencia_inicio: '2022-04-01', ato: 'Res Gecex 272/2021', ...extra }), codigo, descricao, nivel });
  csv('ncm', ['codigo', 'descricao', 'nivel'], [
    n('22', 'Bebidas, líquidos alcoólicos e vinagres.', 'capitulo'),
    n('2202', 'Águas adicionadas de açúcar.', 'posicao'),
    n('22021000', 'Águas, incluindo as águas minerais.', 'subitem'),
    n('22029900', 'Outras', 'subitem'),
    n('22030000', 'Cervejas de malte.', 'subitem'),
    n('01022110', 'Bovinos de teste', 'subitem'),
    n('22049999', 'Código de teste extinto', 'subitem', { visto_ate: '2026-12-10' }),
    n('22050000', 'Código de teste futuro', 'subitem', { vigencia_inicio: '2027-01-01' }),
  ]);
  csv('tec', ['ncm', 'aliquota_ii', 'bit_bk', 'aliquota_aplicada', 'fundamento'], [
    { ...ctl('22021000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I' }), ncm: '22021000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '18', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 999/2026', vigencia_inicio: '2027-01-01' }), ncm: '22030000', aliquota_ii: '16', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
    { ...ctl('22050000', { fonte: 'camex-tec', vigencia_inicio: '2027-01-01' }), ncm: '22050000', aliquota_ii: '12', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
  ]);
  csv('tipi', ['ncm', 'ex', 'aliquota', 'descricao_ex', 'descricao'], [
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', ex: '', aliquota: '3.9', descricao_ex: '' },
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_inicio: '2027-01-01', ato: 'Decreto de teste' }), ncm: '22030000', ex: '', aliquota: '5', descricao_ex: '' },
    { ...ctl('22021000+', { fonte: 'rfb-tipi', ato: 'Ato de teste' }), ncm: '22021000', ex: '', aliquota: 'NT', descricao: 'Águas — descrição de teste', descricao_ex: '' },
    { ...ctl('22021000+01', { fonte: 'rfb-tipi', ato: 'Ato de teste' }), ncm: '22021000', ex: '01', aliquota: '0', descricao: 'Ex 01 - Exceção de teste', descricao_ex: 'Exceção de teste' },
    { ...ctl('22021000+02', { fonte: 'rfb-tipi', ato: 'Ato de teste' }), ncm: '22021000', ex: '02', aliquota: '6.75', descricao: 'Ex 02 - Outra exceção de teste', descricao_ex: 'Outra exceção de teste' },
  ]);
  csv('cest', ['codigo', 'segmento', 'item', 'descricao', 'anexo'], [
    { ...ctl('0301000', { fonte: 'confaz-cest', ato: 'Convênio ICMS 142/2018' }), codigo: '0301000', segmento: '03', item: '10.0', descricao: 'Refrigerante em vidro', anexo: 'IV' },
    { ...ctl('0302100', { fonte: 'confaz-cest', ato: 'Convênio ICMS 142/2018' }), codigo: '0302100', segmento: '03', item: '21.0', descricao: 'Cerveja', anexo: 'IV' },
    { ...ctl('9900001', { fonte: 'confaz-cest', vigencia_inicio: '2026-01-01', vigencia_fim: '2026-12-10' }), codigo: '9900001', segmento: '99', item: '0.1', descricao: 'CEST de teste extinto', anexo: 'IV' },
  ]);
  csv('cest_ncm', ['cest', 'ncm_prefixo'], [
    { ...ctl('0301000+2202', { fonte: 'confaz-cest' }), cest: '0301000', ncm_prefixo: '2202' },
    { ...ctl('0301000+22021000', { fonte: 'confaz-cest' }), cest: '0301000', ncm_prefixo: '22021000' },
    { ...ctl('0302100+22030000', { fonte: 'confaz-cest' }), cest: '0302100', ncm_prefixo: '22030000' },
    { ...ctl('0302100+99999999', { fonte: 'confaz-cest' }), cest: '0302100', ncm_prefixo: '99999999' },
  ]);
  csv('utrib', ['ncm', 'unidade', 'descricao_unidade'], [{ ...ctl('22030000', { fonte: 'nfe-utrib', vigencia_inicio: '2026-10-01' }), ncm: '22030000', unidade: 'LT', descricao_unidade: 'Litro' }]);
  csv('lessin', ['ncm', 'ex', 'descricao', 'codigo_lessin', 'aliquota_ii', 'quota', 'unidade_quota', 'fundamento'], [
    { ...ctl('22030000+001+S', { fonte: 'gecex-lessin', ato: 'Res. Gecex 391/2022', vigencia_inicio: '2022-09-01' }), ncm: '22030000', ex: '001', descricao: 'Item de teste', codigo_lessin: 'S', aliquota_ii: '0', quota: '', unidade_quota: '', fundamento: 'Res. Gecex 272/2021 - Anexo II (TEB)' },
  ]);
  csv('producao_nacional', ['ncm', 'descricao', 'fabricante', 'marca', 'modelo', 'fabricante_nacional', 'consulta_publica'], [
    { ...ctl('22030000+M1+27/20', { fonte: 'secex-producao-nacional' }), ncm: '22030000', descricao: 'Mercadoria de teste', fabricante: 'Fab', marca: 'Marca', modelo: 'M1', fabricante_nacional: 'sim', consulta_publica: '27/20' },
    { ...ctl('99999999+M2+27/20', { fonte: 'secex-producao-nacional' }), ncm: '99999999', descricao: 'Referência sem ficha NCM', fabricante: 'Fab', marca: 'Marca', modelo: 'M2', fabricante_nacional: 'sim', consulta_publica: '27/20' },
  ]);
  csv('regime_tarifario', ['anexo', 'ncm', 'ex', 'descricao', 'aliquota', 'quota', 'unidade_quota', 'inicio'], [
    { ...ctl('IV+22030000++2026-01-21+x', { fonte: 'gecex-regime-tarifario', ato: 'Resolução Gecex nº 846', vigencia_inicio: '2026-01-21', vigencia_fim: '2027-01-20' }), anexo: 'IV', ncm: '22030000', ex: '', descricao: 'Teste', aliquota: '0', quota: '100', unidade_quota: 'Toneladas', inicio: '2026-01-21' },
    ...Array.from({ length: 101 }, (_, i) => {
      const ex = String(i + 1).padStart(3, '0');
      return { ...ctl('VI+22030000+' + ex, { fonte: 'gecex-regime-tarifario' }), anexo: 'VI', ncm: '22030000', ex, descricao: 'Item ' + ex, aliquota: '0', quota: '', unidade_quota: '', inicio: '' };
    }),
  ]);
  csv('atributo_duimp', ['codigo', 'nome', 'forma_preenchimento', 'orgaos'], [{ ...ctl('ATT_1', { fonte: 'siscomex-atributos-duimp', vigencia_inicio: '2023-11-06' }), codigo: 'ATT_1', nome: 'Atributo de teste', forma_preenchimento: 'TEXTO', orgaos: 'MAPA' }]);
  csv('atributo_duimp_ncm', ['ncm', 'codigo', 'modalidade', 'obrigatorio'], [{ ...ctl('22030000+ATT_1+Importação', { fonte: 'siscomex-atributos-duimp' }), ncm: '22030000', codigo: 'ATT_1', modalidade: 'Importação', obrigatorio: 'sim' }]);
  csv('correlacao_ncm', ['ncm_novo', 'ncm_antigo', 'parcial', 'observacao'], [{ ...ctl('22030000+22030000', { fonte: 'gecex-correlacao', vigencia_inicio: '2022-04-01' }), ncm_novo: '22030000', ncm_antigo: '22030000', parcial: 'nao', observacao: '' }]);
  csv('antidumping', ['id', 'produto', 'paises', 'direito', 'prazo'], [{ ...ctl('acido-citrico', { fonte: 'mdic-antidumping' }), id: 'acido-citrico', produto: 'Ácido cítrico', paises: 'China', direito: 'Direito Antidumping Definitivo', prazo: '18/10/2028' }]);
  csv('monofasico_ncm', ['ncm_prefixo', 'regime', 'lei', 'artigo'], [
    { ...ctl('2202+Regime de teste', { fonte: 'manual-monofasico_ncm', ato: 'Ato de teste' }), ncm_prefixo: '2202', regime: 'Regime de teste', lei: 'Lei de teste', artigo: '1º' },
  ]);
  csv('zfm', ['ncm', 'tratamento'], [
    { ...ctl('22021000', { fonte: 'manual-zfm', ato: 'Ato de teste' }), ncm: '22021000', tratamento: 'Tratamento de teste' },
  ]);
  csv('medicamento', ['ggrem', 'ean', 'registro', 'produto', 'apresentacao', 'substancia', 'laboratorio', 'tipo', 'regime_preco', 'pmc_0', 'pmc_17', 'pmc_18', 'pmc_20', 'nota_pmc', 'lista_pis_cofins', 'tarja'], [
    { ...ctl('538912020009303', { fonte: 'anvisa-cmed' }), ggrem: '538912020009303', ean: '7891106000956', registro: '1705600230032', produto: 'BAYCUTEN N', apresentacao: '10 MG/G CREM', substancia: 'X', laboratorio: 'L', tipo: 'Novo', regime_preco: 'Regulado', pmc_0: '41.22', pmc_17: '49.66', pmc_18: '50.28', pmc_20: '51.53', nota_pmc: '', lista_pis_cofins: 'Negativa', tarja: '-' },
  ]);
  const op = (arquivo: string, tabela: string, linhas: Record<string, string>[]) => csv(arquivo, [...todas.find(d => d.nome === tabela)!.campos], linhas);
  op('icms_interno-sp', 'icms_interno', [
    { ...ctl('modal-atual', { ato: 'Lei de teste' }), uf: 'SP', codigo: 'modal', tipo: 'modal', natureza: 'percentual', aliquota: '0', unidade: 'percentual', descricao: 'Hipótese estadual de teste', inicio: '2026-01-01', url_fonte: 'https://legislacao.fazenda.sp.gov.br/teste' },
    { ...ctl('modal-anterior', { ato: 'Lei anterior de teste', visto_ate: '2026-01-01' }), uf: 'SP', codigo: 'modal', tipo: 'modal', natureza: 'percentual', aliquota: '18', unidade: 'percentual', descricao: 'Hipótese histórica estadual', inicio: '2025-01-01', fim: '2025-12-31', url_fonte: 'https://legislacao.fazenda.sp.gov.br/teste' },
    { ...ctl('produto-sp', { ato:'Lei de teste produto', vigencia_inicio:'2026-01-01'}), uf:'SP', codigo:'produto', tipo:'especifica', natureza:'percentual', aliquota:'12', unidade:'percentual', descricao:'Hipótese específica de teste', condicao:'Condição de teste', ncm_fonte:'2203.00.00', inicio:'2026-01-01', url_fonte:'https://legislacao.fazenda.sp.gov.br/teste' },
  ]);
  op('fcp-mg', 'fcp', [{ ...ctl('fcp-mg', { ato:'Ato de teste FCP', vigencia_inicio:'2027-01-01'}), uf:'MG', codigo:'produto', fundo:'FCP', modalidade:'interna', natureza:'adicional', percentual:'2', incorporado:'nao', descricao:'Hipótese FCP de teste', condicao:'Condição de teste', ncm_fonte:'2203.00.00', inicio:'2027-01-01', url_fonte:'https://www.fazenda.mg.gov.br/teste' }]);
  op('simples_anexo','simples_anexo',[{ ...ctl('simples-i',{ato:'Ato de teste Simples'}), anexo:'I', tipo:'aliquotas', titulo:'Faixa de teste', inicio:'2026-01-01', fim:'2026-12-31', linhas:JSON.stringify([
    [{texto:'Faixa',colspan:1,rowspan:1},{texto:'Alíquota',colspan:1,rowspan:1}],
    [{texto:'Primeira faixa',colspan:1,rowspan:1},{texto:'4%',colspan:1,rowspan:1}],
  ]), url_fonte:'https://www.camara.leg.br/teste' }]);
  op('ibs_cbs_parametro','ibs_cbs_parametro',[{ ...ctl('ibs-teste',{ato:'Ato de teste IBS',vigencia_inicio:'2027-01-01'}),codigo:'ibs-teste',tributo:'IBS',esfera:'estadual',natureza:'aliquota-nominal',descricao:'Parâmetro de teste',valor:'0',unidade:'%',inicio:'2027-01-01',dispositivo:'Artigo de teste',texto_fonte:'Condição de teste',url_fonte:'https://www.camara.leg.br/teste' }]);
  const antigoDarf = JSON.stringify(['0013','2001-01-01','2005-01-06','Taxa antiga de teste']);
  const atualDarf = JSON.stringify(['0013','2005-01-07','','Tributo específico de teste']);
  op('darf_receita', 'darf_receita', [
    { ...ctl(antigoDarf, { vigencia_inicio:'2001-01-01',vigencia_fim:'2005-01-06' }), codigo:'0013',codigo_fonte:'13',nome:'Taxa antiga de teste',inicio:'2001-01-01',fim:'2005-01-06',url_fonte:'https://siefreceitas.receita.economia.gov.br/api/receitas' },
    { ...ctl(atualDarf, { vigencia_inicio:'2005-01-07' }), codigo:'0013',codigo_fonte:'13',nome:'Tributo específico de teste',inicio:'2005-01-07',fim:'',url_fonte:'https://siefreceitas.receita.economia.gov.br/api/receitas' },
  ]);
  op('darf_fundamento','darf_fundamento',[{ ...ctl('10'),sequencial:'10',numero:'7',tipo_codigo:'8',tipo:'ATO DECLARATÓRIO EXECUTIVO',data:'2005-01-06',orgaos:'[{"codigo":"21501","nome":"CODAC"}]',url_fonte:'https://siefreceitas.receita.economia.gov.br/api/receitas' }]);
  op('darf_receita_fundamento','darf_receita_fundamento',[{ ...ctl('darf-relacao',{vigencia_inicio:'2005-01-07'}),receita_chave:atualDarf,codigo:'0013',sequencial:'10',url_fonte:'https://siefreceitas.receita.economia.gov.br/api/receitas' }]);
  op('gnre_receita', 'gnre_receita', [{ ...ctl('100056'), codigo: '100056', descricao: 'ICMS Importação', url_fonte: 'https://www.gnre.pe.gov.br/' }]);
  op('gnre_receita_uf', 'gnre_receita_uf', [
    { ...ctl('gnre-pe-0'), uf: 'PE', tipo_guia: '0', codigo: '100056', descricao: 'ICMS Importação', url_fonte: 'https://www.gnre.pe.gov.br/' },
    { ...ctl('gnre-pe-1'), uf: 'PE', tipo_guia: '1', codigo: '100056', descricao: 'ICMS Importação', url_fonte: 'https://www.gnre.pe.gov.br/' },
    { ...ctl('gnre-pe-courier'), uf: 'PE', tipo_guia: '1', codigo: '100056', descricao: 'ICMS Importação (Courier)', url_fonte: 'https://www.gnre.pe.gov.br/' },
    { ...ctl('gnre-ce-2'), uf: 'CE', tipo_guia: '2', codigo: '100056', descricao: 'ICMS Importação', url_fonte: 'https://www.gnre.pe.gov.br/' },
  ]);
  op('gnre_uf', 'gnre_uf', [{ ...ctl('PE'), uf: 'PE', nome: 'Pernambuco', situacao: 'disponivel', mult_doc: 'sim', mult_rec: 'nao', pix: 'parcial', pix_receitas: '10005-6,', url_fonte: 'https://www.gnre.pe.gov.br/' }, { ...ctl('ES'), uf: 'ES', situacao: 'fora-portal', pix: 'nao-informado', url_fonte: 'https://www.gnre.pe.gov.br/' }, { ...ctl('CE'), uf: 'CE', nome: 'Ceará', situacao: 'disponivel', mult_doc: 'nao', mult_rec: 'nao', pix: 'nao-informado', url_fonte: 'https://www.gnre.pe.gov.br/' }]);
  op('gnre_dominio', 'gnre_dominio', [{ ...ctl('gnre-produto-pe'), uf: 'PE', tipo: 'produto', receita: '100056', codigo: '01', descricao: 'Produto de teste', url_fonte: 'https://www.gnre.pe.gov.br/' }]);
  op('gnre_consulta', 'gnre_consulta', [{ ...ctl('gnre-consulta-pe'), uf: 'PE', tipo: 'produto', quantidade: '1', registros_distintos: '1', situacao: 'com-registros', url_fonte: 'https://www.gnre.pe.gov.br/' }, { ...ctl('gnre-consulta-ce'), uf: 'CE', tipo: 'receita', tipo_guia: '2', quantidade: '1', registros_distintos: '1', situacao: 'com-registros', url_fonte: 'https://www.gnre.pe.gov.br/' }]);
  op('st_segmento', 'st_segmento', [{ ...ctl('03'), codigo: '03', item: '03', descricao: 'Bebidas', anexo: 'IV', url_fonte: 'https://www.confaz.fazenda.gov.br/' }]);
  const docSt = { uf: 'SP', tipo_fonte: 'pnst', url_fonte: 'https://www.confaz.fazenda.gov.br/teste', versao: '0001', inicio_fonte: '2020-01-01' };
  op('st_mva_item-pnst-sp', 'st_mva_item', [
    { ...ctl('item1'), ...docSt, codigo: 'item1', documento: 'doc1', cest: '0302100', segmento: '03', ncm_fonte: '2203', descricao: 'Cerveja', condicao: 'Condição documental' },
    { ...ctl('item2'), ...docSt, codigo: 'item2', documento: 'doc1', cest: '', descricao: 'Referência coletiva' },
  ]);
  op('st_mva_valor-pnst-sp', 'st_mva_valor', [
    { ...ctl('v1'), ...docSt, codigo: 'v1', item_codigo: 'item1', cest: '0302100', segmento: '03', modalidade: 'mva-original', valor: '0', unidade: 'percentual', estado: 'numerico' },
    { ...ctl('v2'), ...docSt, codigo: 'v2', item_codigo: 'item1', cest: '0302100', segmento: '03', modalidade: 'mva-ajustada', valor_fonte: '-', estado: 'sem-valor' },
  ]);
  op('st_mva_manual-sp', 'st_mva_manual', [{ ...ctl('manual1', { ato: 'Ato de teste', vigencia_inicio: '2020-01-01', vigencia_fim: '2020-12-31' }), uf: 'SP', segmento: '03', codigo: 'manual1', cest: '0302100', descricao: 'Hipótese histórica', modalidade: 'mva-original', valor: '12', unidade: 'percentual', inicio: '2020-01-01', fim: '2020-12-31', dispositivo: 'Anexo', url_fonte: 'https://legislacao.fazenda.sp.gov.br/teste' }]);
  op('cfop', 'cfop', [
    { ...ctl('5100+2024-06-01', { fonte: 'confaz-cfop', vigencia_inicio: '2024-06-01' }), codigo: '5100', nivel: 'subgrupo', descricao: 'Vendas de teste', inicio: '2024-06-01' },
    { ...ctl('5102+2024-06-01', { fonte: 'confaz-cfop', vigencia_inicio: '2024-06-01' }), codigo: '5102', pai: '5100', nivel: 'operacao', descricao: 'Venda de mercadoria de teste', inicio: '2024-06-01' },
  ]);
  op('cst-icms', 'cst', [{ ...ctl('icms+tributacao+40+2024-01-01', { fonte: 'confaz-cst', vigencia_inicio: '2024-01-01' }), sistema: 'icms', tabela: 'tributacao', codigo: '40', descricao: 'Isenta', inicio: '2024-01-01' }]);
  op('cst-ibs-cbs', 'cst', [{ ...ctl('ibs-cbs+situacao+000+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), sistema: 'ibs-cbs', tabela: 'situacao', codigo: '000', descricao: 'Tributação integral', inicio: '2025-05-01' }]);
  op('cst_ibs_cbs', 'cst_ibs_cbs', [{ ...ctl('000+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), codigo: '000', inicio: '2025-05-01', inicio_fonte: '2025-05-01', ind_exige_trib: 'sim' }]);
  op('cclasstrib', 'cclasstrib', [{ ...ctl('000001+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), codigo: '000001', cst: '000', inicio: '2025-05-01', descricao: 'Classificação de teste', reducao_ibs: '0', reducao_cbs: '0', ind_nfe: 'sim' },
    ...['200052','820007'].map(codigo => ({ ...ctl(`${codigo}+2025-05-01`, { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), codigo, cst: '000', inicio: '2025-05-01', descricao: 'Classificação com duas tabelas de teste', reducao_ibs: '0', reducao_cbs: '0', ind_nfe: 'sim' })),
  ]);
  op('cindop', 'cindop', [{ ...ctl('010101', { fonte: 'nfse-cindop' }), codigo: '010101', tipo_operacao: 'Serviço de teste', caracteristica_fornecimento: 'Fornecimento', local_fornecimento: 'Local', dispositivo_legal: 'Art. 11', ind_nfse: 'sim' }]);
  op('ccredpres', 'ccredpres', [{ ...ctl('1', { fonte: 'svrs-ccredpres' }), codigo: '1', descricao: 'Crédito de teste', apropria_dfe: 'nao' }]);
  op('ccredpres_tributo', 'ccredpres_tributo', [{ ...ctl('1+ibs', { fonte: 'svrs-ccredpres', vigencia_inicio: '2027-01-01' }), codigo: '1', tributo: 'ibs', aplicavel: 'sim', inicio_fonte: '01/01/2027' }]);
  op('lc214_anexo_item', 'lc214_anexo_item', Array.from({ length: 61 }, (_, i) => ({ ...ctl(`I+${i + 1}`, { fonte: 'camara-lc214-anexos' }), anexo: 'I', item: String(i + 1), titulo_anexo: 'Anexo legal de teste', descricao: i === 0 ? 'Cervejas de teste' : `Item legal ${i + 1}`, tipo_codigo_fonte: 'NCM', codigos_fonte: '22030000' })));
  op('lc214_relacao', 'lc214_relacao', [
    { ...ctl('000001+1+22030000', { fonte: 'svrs-cclasstrib' }), cclasstrib: '000001', inicio_classificacao: '2025-05-01', anexo: '1', tipo_anexo: 'legal', tipo_codigo: 'NCM', codigo: '22030000', descricao_anexo: 'Anexo legal de teste', descricao_item: 'Cerveja', permissao: 'PERMITIDO', condicao: 'Condição de teste' },
    { ...ctl('000001+1+99999999', { fonte: 'svrs-cclasstrib' }), cclasstrib: '000001', inicio_classificacao: '2025-05-01', anexo: '1', tipo_anexo: 'legal', tipo_codigo: 'NCM', codigo: '99999999', descricao_anexo: 'Anexo legal de teste', descricao_item: 'Código ausente', permissao: 'VEDADO' },
    { ...ctl('000001+1+101011100', { fonte: 'svrs-cclasstrib' }), cclasstrib: '000001', inicio_classificacao: '2025-05-01', anexo: '1', tipo_anexo: 'legal', tipo_codigo: 'NBS', codigo: '101011100', descricao_anexo: 'Anexo legal de teste', descricao_item: 'Serviço de teste', permissao: 'PERMITIDO' },
    ...[ ['200052',50], ['820007',87] ].flatMap(([cclasstrib, n]) => Array.from({ length: Number(n) }, (_, i) => ({ ...ctl(`${cclasstrib}+90111+${i}`, { fonte: 'svrs-cclasstrib' }), cclasstrib: String(cclasstrib), inicio_classificacao: '2025-05-01', anexo: '90111', tipo_anexo: 'tecnico-lc214', tipo_codigo: 'NBS', codigo: '101011100', descricao_anexo: 'Anexo técnico de teste', descricao_item: `Relação SVRS ${i+1}`, permissao: 'PERMITIDO' }))),
  ]);
  op('is_ncm', 'is_ncm', [
    { ...ctl('22030000++2027-02-02', { fonte: 'nfe-ncmis', vigencia_inicio: '2027-02-02' }), ncm: '22030000', descricao: 'Produto IS de teste', linha_anexo: 'IV-1', aliquota_ad_valorem: '0', inicio: '2027-02-02' },
    { ...ctl('22030000+01+2027-02-02', { fonte: 'nfe-ncmis', vigencia_inicio: '2027-02-02', vigencia_fim:'2027-12-31', ato:'Lei nº 15.588/2026, Anexo IV' }), ncm:'22030000', ex_tipi:'01', descricao:'Destaque específico de teste', linha_anexo:'IV-1', aliquota_especifica:'3.5', unidade_tributavel:'20UN', regra_aliquota:'Critério variável de teste', regra_base_calculo:'VR-TESTE', fator_importacao:'1.45', inicio:'2027-02-02', url_fonte:'https://exemplo.gov.br/ncmis' },
    ...Array.from({length:6},(_,i)=>{
      const ex=String(i+2).padStart(2,'0');
      return {...ctl(`22030000+${ex}+2027-02-02`,{fonte:'nfe-ncmis',vigencia_inicio:'2027-02-02'}),ncm:'22030000',ex_tipi:ex,descricao:`Destaque de teste ${ex}`,linha_anexo:'IV-1',aliquota_ad_valorem:'4.2',inicio:'2027-02-02'};
    }),
    {...ctl('22030000++2027-02-02',{fonte:'nfe-ncmis',vigencia_inicio:'2027-02-02',visto_em:'2026-12-18',visto_ate:'2026-12-19'}),ncm:'22030000',descricao:'Redação anterior de teste',linha_anexo:'IV-1',aliquota_ad_valorem:'5',inicio:'2027-02-02'},
    { ...ctl('26011100++2027-02-02', { fonte: 'nfe-ncmis', vigencia_inicio: '2027-02-02', ato: 'Lei nº 15.588/2026, art. 22, III, a, 3' }), ncm: '26011100', descricao: 'Mineral de teste', linha_anexo: 'MIN', aliquota_ad_valorem: '0', inicio: '2027-02-02' },
  ]);
  op('cst_is', 'cst_is', [{ ...ctl('000+2027-02-02', { fonte: 'nfe-cclasstribis', vigencia_inicio: '2027-02-02' }), codigo: '000', descricao: 'Tributação integral IS', inicio: '2027-02-02', ind_gis: '1' }]);
  op('cclass_is', 'cclass_is', [{ ...ctl('000001+2027-02-02', { fonte: 'nfe-cclasstribis', vigencia_inicio: '2027-02-02' }), codigo: '000001', cst: '000', descricao: 'Classificação IS de teste', nome: 'IS teste', inicio: '2027-02-02', ncm_aplicavel: '22030000', tipo_aliquota: 'Do produto' }]);
  op('is_anexo_2027', 'is_anexo_2027', [{ ...ctl('IV++1', { fonte: 'camara-is-2027', vigencia_inicio: '2027-02-02' }), anexo: 'IV', linha: '1', descricao: 'Produto de teste', tipo_regra: 'aliquota', aliquota_ad_valorem: '0' }]);
  op('cbenef-sp', 'cbenef', [
    { ...ctl('SP+codigo+SP010010+2026-01-01', { fonte: 'sefaz-sp-cbenef', vigencia_inicio: '2026-01-01' }), uf: 'SP', codigo: 'SP010010', tipo_registro: 'codigo', descricao: 'Benefício de teste', inicio: '2026-01-01', csts: '40', cst_indicadores: '{"40":"SIM","41":""}', url_fonte: 'https://exemplo.gov.br/cbenef' },
    { ...ctl('SP+sem-preenchimento++', { fonte: 'sefaz-sp-cbenef' }), uf: 'SP', tipo_registro: 'sem-preenchimento', descricao: 'Sem preenchimento do cBenef', csts: '00', cst_indicadores: '{"00":"SIM"}' },
  ]);
  op('lc116', 'lc116', [
    { ...ctl('01+2003-08-01', { fonte: 'camara-lc116', vigencia_inicio: '2003-08-01' }), codigo: '01', codigo_fonte: '1', nivel: 'item', descricao: 'Serviços de informática' },
    { ...ctl('01.01+2003-08-01', { fonte: 'camara-lc116', vigencia_inicio: '2003-08-01' }), codigo: '01.01', codigo_fonte: '1.01', nivel: 'subitem', pai: '01', descricao: 'Análise de sistemas' },
  ]);
  op('nbs', 'nbs', [
    { ...ctl('101+2019-01-01', { fonte: 'mdic-nbs', vigencia_inicio: '2019-01-01' }), codigo: '101', codigo_fonte: '1.01', nivel: 'capitulo', tipo_registro: 'hierarquia', descricao: 'Serviços de construção' },
    { ...ctl('101011100+2019-01-01', { fonte: 'mdic-nbs', vigencia_inicio: '2019-01-01' }), codigo: '101011100', codigo_fonte: '1.0101.11.00', nivel: 'subposicao2', tipo_registro: 'servico', pai: '101', descricao: 'Construção de edificações' },
  ]);
  op('nebs', 'nebs', [
    { ...ctl('codigo+101011100', { fonte: 'rfb-nebs-manual' }), codigo: '101011100', escopo: 'codigo', texto: 'Nota oficial de teste', url_fonte: 'https://exemplo.gov.br/nebs' },
    { ...ctl('geral+RGS', { fonte: 'rfb-nebs-manual' }), codigo: 'RGS', codigo_fonte: 'RGS', escopo: 'geral', texto: 'Regra geral de teste', pagina_inicio: '5', pagina_fim: '9', url_fonte: 'https://exemplo.gov.br/nebs' },
    { ...ctl('secao+I', { fonte: 'rfb-nebs-manual' }), codigo: 'I', codigo_fonte: 'Seção I', escopo: 'secao', texto: 'Nota de seção de teste', pagina_inicio: '10', pagina_fim: '10', url_fonte: 'https://exemplo.gov.br/nebs' },
  ]);
  op('ctribnac', 'ctribnac', [{ ...ctl('010101', { fonte: 'nfse-ctribnac' }), codigo: '010101', codigo_fonte: '10101', pai: '01.01', lc116_codigo: '01.01', tipo_registro: 'servico', descricao: 'Análise de sistemas' }]);
  op('ctribnac_grupo', 'ctribnac_grupo', [{ ...ctl('01.01', { fonte: 'nfse-ctribnac' }), codigo: '01.01', nivel: 'subitem', lc116_codigo: '01.01', descricao: 'Análise de sistemas' }]);
  op('nfse_correlacao', 'nfse_correlacao', [
    { ...ctl('relacao1', { fonte: 'nfse-correlacao' }), item_fonte: '01.01', lc116_codigo: '01.01', nbs: '101011100', cindop: '010101', cclasstrib: '000001', descricao_item: 'Análise de sistemas', url_fonte: 'https://exemplo.gov.br/anexo-viii' },
    { ...ctl('relacao2', { fonte: 'nfse-correlacao' }), item_fonte: '01.01', lc116_codigo: '01.01', nbs: '999999999', cindop: '999999', cclasstrib: '999999' },
    { ...ctl('relacao-antiga', { fonte: 'nfse-correlacao', visto_em: '2025-01-01', visto_ate: '2025-06-01' }), item_fonte: '01.01', lc116_codigo: '01.01', cclasstrib: '000001', nbs: '101011100', cindop: '010101', versao_fonte: '0.01', url_fonte: 'https://exemplo.gov.br/anexo-viii-antigo' },
    ...[ ['200052',71], ['820007',78] ].flatMap(([cclasstrib, n]) => Array.from({ length: Number(n) }, (_, i) => ({ ...ctl(`${cclasstrib}+nfse+${i}`, { fonte: 'nfse-correlacao' }), item_fonte: '01.01', lc116_codigo: '01.01', nbs: '101011100', cindop: '010101', cclasstrib: String(cclasstrib), descricao_item: `Relação NFS-e ${i+1}`, url_fonte: 'https://exemplo.gov.br/anexo-viii' }))),
  ]);
  op('nfse_correlacao_regra', 'nfse_correlacao_regra', [{ ...ctl('nao+sim+010101', { fonte: 'nfse-correlacao' }), onerosa: 'nao', adquirente_exterior: 'sim', cindop: '010101', titulo: 'Regra documental de teste', versao_fonte: '1.00', url_fonte: 'https://exemplo.gov.br/anexo-viii' }]);
  op('cbo', 'cbo', [
    { ...ctl('0', { fonte: 'mte-cbo' }), codigo: '0', codigo_formatado: '0', nivel: 'grande-grupo', titulo: 'Forças armadas' },
    { ...ctl('010105', { fonte: 'mte-cbo' }), codigo: '010105', codigo_formatado: '0101-05', nivel: 'ocupacao', pai: '0', titulo: 'Oficial general da aeronáutica' },
  ]);
  op('cbo_sinonimo', 'cbo_sinonimo', [{ ...ctl('010105+Brigadeiro', { fonte: 'mte-cbo' }), codigo: '010105', titulo: 'Brigadeiro' }]);
  op('cnae', 'cnae', [
    { ...ctl('01', { fonte: 'ibge-cnae' }), codigo: '01', codigo_formatado: '01', nivel: 'divisao', descricao: 'Agricultura' },
    { ...ctl('01113', { fonte: 'ibge-cnae' }), codigo: '01113', codigo_formatado: '01.11-3', nivel: 'classe', pai: '01', descricao: 'Cultivo de cereais' },
    { ...ctl('0111301', { fonte: 'ibge-cnae' }), codigo: '0111301', codigo_formatado: '0111-3/01', nivel: 'subclasse', pai: '01113', descricao: 'Cultivo de arroz', atividades: '["Arroz em casca"]' },
  ]);
  op('cnae-rat', 'cnae_rat', [{ ...ctl('0111301+2020-07-01', { fonte: 'camara-rat', vigencia_inicio: '2020-07-01' }), codigo: '0111301', aliquota: '3', inicio: '2020-07-01' }]);
  op('cnae_grau_risco', 'cnae_grau_risco', [{ ...ctl('01113+2022-11-09', { fonte: 'manual-cnae-nr04', vigencia_inicio: '2022-11-09' }), codigo: '01113', grau_risco: '3', inicio: '2022-11-09', descricao: 'Cultivo de cereais' }]);
  op('natureza_juridica', 'natureza_juridica', [{ ...ctl('2305+2021', { fonte: 'manual-natureza-juridica', vigencia_inicio: '2021-11-17' }), codigo: '2305', codigo_formatado: '230-5', grupo: '2', descricao_grupo: 'Entidades Empresariais', descricao: 'Empresa Individual de Responsabilidade Limitada', versao_fonte: '2021', data_transformacao_eireli: '2021-08-27', data_atualizacao_cnpj: '2022-12-10', url_situacao_cnpj: 'https://exemplo.gov.br/drei' }]);
  const localidades = [
    ['1100015', 'Alta Floresta D\'Oeste', 'RO', 'Rondônia', 'alta-floresta-d-oeste'],
    ['2400208', 'Assu', 'RN', 'Rio Grande do Norte', 'assu'],
    ['3550308', 'São Paulo', 'SP', 'São Paulo', 'sao-paulo'],
    ['3304557', 'Rio de Janeiro', 'RJ', 'Rio de Janeiro', 'rio-de-janeiro'],
    ['3106200', 'Belo Horizonte', 'MG', 'Minas Gerais', 'belo-horizonte'],
    ['2927408', 'Salvador', 'BA', 'Bahia', 'salvador'],
  ];
  op('municipio', 'municipio', localidades.map(([codigo_ibge, nome, uf, nome_uf, slug]) => ({ ...ctl(codigo_ibge!, { fonte: 'ibge-municipios' }), codigo_ibge: codigo_ibge!, nome: nome!, uf: uf!, nome_uf: nome_uf!, codigo_uf: codigo_ibge!.slice(0, 2), slug: slug!, chave_indice: `${uf!.toLowerCase()}/${slug}`, url_fonte: 'https://exemplo.gov.br/ibge' })));
  op('nfse_adesao', 'nfse_adesao', localidades.map(([codigo_ibge, nome, uf]) => ({ ...ctl(codigo_ibge!, { fonte: 'nfse-adesao' }), codigo_ibge: codigo_ibge!, nome_fonte: nome!, uf_fonte: uf!, status_convenio: 'Conveniado Ativo', aderente_ambiente_nacional: 'sim', aderente_emissor_nacional: 'nao', data_fonte: '2026-11-24', url_fonte: 'https://exemplo.gov.br/adesao' })));
  const linhaIss = (codigo_servico: string, inicio: string, aliquota: string, fim = '', situacao_fonte = 'normal') => ({ ...ctl(`1100015+${codigo_servico}+${inicio}`, { fonte: 'nfse-iss-ro', vigencia_inicio: inicio.slice(0, 10), vigencia_fim: fim.slice(0, 10) }), codigo_ibge: '1100015', uf: 'RO', nome_municipio: 'Alta Floresta D\'Oeste', codigo_servico, incidencia: codigo_servico, ctribnac: '010101', aliquota, aliquota_fonte: aliquota, dt_ini: inicio, dt_fim: fim, situacao_fonte });
  op('issqn-ro', 'issqn', [
    ...Array.from({ length: 64 }, (_, i) => linhaIss(`01.01.01.${String(i).padStart(3, '0')}`, '2026-01-01T00:00:00', i === 0 ? '' : '5')),
    linhaIss('01.01.01.001', '2026-02-01T00:00:00', '2'),
    linhaIss('01.01.01.001', '2025-01-01T00:00:00', '3', '2025-12-31T00:00:00'),
    linhaIss('01.01.01.002', '2027-01-01T00:00:00', '4'),
    linhaIss('01.01.01.003', '2026-08-01T00:00:00', '4', '2026-07-01T00:00:00', 'intervalo-invertido'),
  ]);
  op('issqn_manual', 'issqn_manual', ['1100015','2400208'].map(codigo_ibge => ({ ...ctl(`${codigo_ibge}+teste`, { fonte: 'manual-issqn_manual', vigencia_inicio: '2026-01-01', ato: 'Ato municipal de teste' }), codigo_ibge, uf: codigo_ibge.startsWith('11') ? 'RO' : 'RN', codigo_servico: '01.01.01.000', incidencia: '01.01.01.000', ctribnac: '010101', aliquota: '2', inicio: '2026-01-01', descricao: 'Alíquota manual de teste', referencia_fonte: 'https://exemplo.gov.br/ato' })));
  op('servico-municipal-3550308', 'servico_municipal', [{ ...ctl('3550308+prestado+01015+', { fonte: 'manual-servico-municipal-3550308', ato: 'IN de teste' }), codigo_ibge: '3550308', tabela: 'prestado', codigo: '01015', descricao: 'Obras hidráulicas', lc116_codigo: '01.01', aliquota: '5', url_fonte: 'https://exemplo.gov.br/sp' }]);
  op('servico-municipal-3106200', 'servico_municipal', [{ ...ctl('3106200+ctiss+0101-0/01-88+', { fonte: 'manual-servico-municipal-3106200', ato: 'Portaria de teste' }), codigo_ibge: '3106200', tabela: 'ctiss', codigo: '0101-0/01-88', descricao: 'Análise de sistemas', lc116_codigo: '01.01', aliquota: '2.5', url_fonte: 'https://exemplo.gov.br/bh' }]);
  op('servico-municipal-relacao-3550308', 'servico_municipal_relacao', [{ ...ctl('3550308+prestado+01015++010101+', { fonte: 'manual-servico-municipal-relacao-3550308' }), codigo_ibge: '3550308', tabela: 'prestado', codigo: '01015', ctribnac: '010101', codigo_nacional: '01.01.01.000', descricao_destino: 'Análise de sistemas', url_fonte: 'https://exemplo.gov.br/sp' }]);
  op('servico-municipal-relacao-3106200', 'servico_municipal_relacao', [{ ...ctl('3106200+ctiss+0101-0/01-88+6201-5/01-00', { fonte: 'manual-servico-municipal-relacao-3106200' }), codigo_ibge: '3106200', tabela: 'ctiss', codigo: '0101-0/01-88', cnae_fonte: '6201-5/01-00', descricao_destino: 'Desenvolvimento de programas', url_fonte: 'https://exemplo.gov.br/bh' }]);
  const f = (id: string, nome: string, situacao: EstadoFonte['situacao'] = 'ok'): EstadoFonte => ({ id, nome, orgao: 'Órgão', url: `https://exemplo.gov.br/${id}`, formato: 'x', ultimo_hash: 'h', ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao, registros: 1 });
  gravarFontes(dados, {
    'siscomex-ncm': f('siscomex-ncm', 'Nomenclatura Comum do Mercosul'), 'camex-tec': f('camex-tec', 'Tarifa Externa Comum'), 'confaz-cest': f('confaz-cest', 'CEST'),
    'nfe-utrib': f('nfe-utrib', 'uTrib'), 'manual-tipi': f('manual-tipi', 'Planilha mantida pelo Indagatrix'),
    'rfb-tipi': f('rfb-tipi', 'TIPI — Receita Federal'),
    'gecex-lessin': f('gecex-lessin', 'LESSIN'), 'secex-producao-nacional': f('secex-producao-nacional', 'Produção nacional'), 'gecex-regime-tarifario': f('gecex-regime-tarifario', 'Regimes'),
    'siscomex-atributos-duimp': f('siscomex-atributos-duimp', 'Atributos'), 'gecex-correlacao': f('gecex-correlacao', 'Correlação'), 'mdic-antidumping': { ...f('mdic-antidumping', 'Defesa comercial', 'falhou'), mensagem: 'falha ao baixar: HTTP 503' }, 'anvisa-cmed': f('anvisa-cmed', 'CMED'),
    'manual-monofasico_ncm': f('manual-monofasico_ncm', 'Planilha manual de teste'), 'manual-zfm': f('manual-zfm', 'Planilha manual de teste'),
    'nfse-iss-sp': f('nfse-iss-sp', 'ISS SP de teste', 'falhou'),
    ...Object.fromEntries(['confaz-cfop','confaz-cst','svrs-cclasstrib','nfse-cindop','svrs-ccredpres','camara-lc214-anexos','nfe-ncmis','nfe-cclasstribis','camara-is-2027','sefaz-sp-cbenef','camara-lc116','mdic-nbs','rfb-nebs-manual','nfse-ctribnac','nfse-correlacao','mte-cbo','ibge-cnae','camara-rat','manual-cnae-nr04','manual-natureza-juridica','ibge-municipios','nfse-adesao','nfse-iss-ro','manual-issqn_manual','manual-servico-municipal-3550308','manual-servico-municipal-3106200','manual-servico-municipal-relacao-3550308','manual-servico-municipal-relacao-3106200'].map(id => [id, f(id, id)])),
  });
  // Coleções documentais de teste: códigos iguais, condições diferentes e caminhos homônimos.
  op('nfe_mensagem','nfe_mensagem',[
    {...ctl('539-mensagem',{fonte:'nfe-moc'}),cstat:'539',mensagem:'Duplicidade de documento de teste',situacao_documental:'publicada',tipo_edicao:'consolidacao',edicao_fonte:'MOC teste',url_fonte:'https://exemplo.gov.br/moc'},
  ]);
  op('nfe_regra','nfe_regra',[
    {...ctl('539-regra',{fonte:'nfe-moc'}),cstat:'539',codigo_regra:'TESTE01',mensagem:'Duplicidade de documento de teste',regra:'Condição fiscal oficial de teste. CFOP 5102, 6102.',modelos:'55/65',situacao_documental:'publicada',tipo_edicao:'documento-primario',edicao_fonte:'NT teste',url_fonte:'https://exemplo.gov.br/nt'},
  ]);
  op('dfe_mensagem-nfse','dfe_mensagem',[
    {...ctl('E0123-mensagem',{fonte:'nfse-documentacao'}),documento:'nfse',cstat:'E0123',mensagem:'Erro de envio de teste',situacao_documental:'publicada',url_fonte:'https://exemplo.gov.br/nfse'},
  ]);
  op('dfe_campo_xml-nfse-102','dfe_campo_xml',[
    {...ctl('cnpj-emit',{fonte:'nfse-xsd'}),documento:'nfse',tag:'CNPJ',caminho:'/NFSe/emit/CNPJ',natureza:'elemento',descricao:'Emitente fictício',url_fonte:'https://exemplo.gov.br/schema'},
    {...ctl('cnpj-dest',{fonte:'nfse-xsd'}),documento:'nfse',tag:'CNPJ',caminho:'/NFSe/dest/CNPJ',natureza:'elemento',descricao:'Destinatário fictício',url_fonte:'https://exemplo.gov.br/schema'},
  ]);
  op('efd_ajuste-ac','efd_ajuste',[{...ctl('AC000001',{fonte:'sped-efd-ajustes'}),uf:'AC',codigo:'AC000001',descricao:'Crédito de teste',inicio_fonte:'01012026',url_fonte:'https://exemplo.gov.br/sped'}]);
  mkdirSync(join(dados, '_atualizacoes'));
  writeFileSync(join(dados, '_atualizacoes', '2026-12-19.json'), JSON.stringify({ data: '2026-12-19', fontes: ['siscomex-ncm'], diffs: [{ tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: [], reabertos: [] }, ...Array.from({ length: 105 }, (_, i) => ({ tabela: `z_teste_${String(i).padStart(3, '0')}`, incluidos: ['teste'], alterados: [], excluidos: [], reabertos: [] }))] }));
  gerarBase({ dadosDir: dados, saida: BASE_TESTE, hoje: '2026-12-19', tabelas: todas });
  return BASE_TESTE;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(gerarBaseTeste());
