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
    n('22049999', 'Código de teste extinto', 'subitem', { visto_ate: '2026-12-10' }),
    n('22050000', 'Código de teste futuro', 'subitem', { vigencia_inicio: '2027-01-01' }),
  ]);
  csv('tec', ['ncm', 'aliquota_ii', 'bit_bk', 'aliquota_aplicada', 'fundamento'], [
    { ...ctl('22021000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I' }), ncm: '22021000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '18', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 999/2026', vigencia_inicio: '2027-01-01' }), ncm: '22030000', aliquota_ii: '16', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
    { ...ctl('22050000', { fonte: 'camex-tec', vigencia_inicio: '2027-01-01' }), ncm: '22050000', aliquota_ii: '12', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
  ]);
  csv('tipi', ['ncm', 'ex', 'aliquota', 'descricao_ex'], [
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', ex: '', aliquota: '3.9', descricao_ex: '' },
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_inicio: '2027-01-01', ato: 'Decreto de teste' }), ncm: '22030000', ex: '', aliquota: '5', descricao_ex: '' },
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
  op('cfop', 'cfop', [
    { ...ctl('5100+2024-06-01', { fonte: 'confaz-cfop', vigencia_inicio: '2024-06-01' }), codigo: '5100', nivel: 'subgrupo', descricao: 'Vendas de teste', inicio: '2024-06-01' },
    { ...ctl('5102+2024-06-01', { fonte: 'confaz-cfop', vigencia_inicio: '2024-06-01' }), codigo: '5102', pai: '5100', nivel: 'operacao', descricao: 'Venda de mercadoria de teste', inicio: '2024-06-01' },
  ]);
  op('cst-icms', 'cst', [{ ...ctl('icms+tributacao+40+2024-01-01', { fonte: 'confaz-cst', vigencia_inicio: '2024-01-01' }), sistema: 'icms', tabela: 'tributacao', codigo: '40', descricao: 'Isenta', inicio: '2024-01-01' }]);
  op('cst-ibs-cbs', 'cst', [{ ...ctl('ibs-cbs+situacao+000+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), sistema: 'ibs-cbs', tabela: 'situacao', codigo: '000', descricao: 'Tributação integral', inicio: '2025-05-01' }]);
  op('cst_ibs_cbs', 'cst_ibs_cbs', [{ ...ctl('000+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), codigo: '000', inicio: '2025-05-01', inicio_fonte: '2025-05-01', ind_exige_trib: 'sim' }]);
  op('cclasstrib', 'cclasstrib', [{ ...ctl('000001+2025-05-01', { fonte: 'svrs-cclasstrib', vigencia_inicio: '2025-05-01' }), codigo: '000001', cst: '000', inicio: '2025-05-01', descricao: 'Classificação de teste', reducao_ibs: '0', reducao_cbs: '0', ind_nfe: 'sim' }]);
  op('cindop', 'cindop', [{ ...ctl('010101', { fonte: 'nfse-cindop' }), codigo: '010101', tipo_operacao: 'Serviço de teste', caracteristica_fornecimento: 'Fornecimento', local_fornecimento: 'Local', dispositivo_legal: 'Art. 11', ind_nfse: 'sim' }]);
  op('ccredpres', 'ccredpres', [{ ...ctl('1', { fonte: 'svrs-ccredpres' }), codigo: '1', descricao: 'Crédito de teste', apropria_dfe: 'nao' }]);
  op('ccredpres_tributo', 'ccredpres_tributo', [{ ...ctl('1+ibs', { fonte: 'svrs-ccredpres', vigencia_inicio: '2027-01-01' }), codigo: '1', tributo: 'ibs', aplicavel: 'sim', inicio_fonte: '01/01/2027' }]);
  op('lc214_anexo_item', 'lc214_anexo_item', Array.from({ length: 61 }, (_, i) => ({ ...ctl(`I+${i + 1}`, { fonte: 'camara-lc214-anexos' }), anexo: 'I', item: String(i + 1), titulo_anexo: 'Anexo legal de teste', descricao: i === 0 ? 'Cervejas de teste' : `Item legal ${i + 1}`, tipo_codigo_fonte: 'NCM', codigos_fonte: '22030000' })));
  op('lc214_relacao', 'lc214_relacao', [
    { ...ctl('000001+1+22030000', { fonte: 'svrs-cclasstrib' }), cclasstrib: '000001', inicio_classificacao: '2025-05-01', anexo: '1', tipo_anexo: 'legal', tipo_codigo: 'NCM', codigo: '22030000', descricao_anexo: 'Anexo legal de teste', descricao_item: 'Cerveja', permissao: 'PERMITIDO', condicao: 'Condição de teste' },
    { ...ctl('000001+1+99999999', { fonte: 'svrs-cclasstrib' }), cclasstrib: '000001', inicio_classificacao: '2025-05-01', anexo: '1', tipo_anexo: 'legal', tipo_codigo: 'NCM', codigo: '99999999', descricao_anexo: 'Anexo legal de teste', descricao_item: 'Código ausente', permissao: 'VEDADO' },
  ]);
  op('is_ncm', 'is_ncm', [
    { ...ctl('22030000++2027-02-02', { fonte: 'nfe-ncmis', vigencia_inicio: '2027-02-02' }), ncm: '22030000', descricao: 'Produto IS de teste', linha_anexo: 'IV-1', aliquota_ad_valorem: '0', inicio: '2027-02-02' },
    { ...ctl('26011100++2027-02-02', { fonte: 'nfe-ncmis', vigencia_inicio: '2027-02-02', ato: 'Lei nº 15.588/2026, art. 22, III, a, 3' }), ncm: '26011100', descricao: 'Mineral de teste', linha_anexo: 'MIN', aliquota_ad_valorem: '0', inicio: '2027-02-02' },
  ]);
  op('cst_is', 'cst_is', [{ ...ctl('000+2027-02-02', { fonte: 'nfe-cclasstribis', vigencia_inicio: '2027-02-02' }), codigo: '000', descricao: 'Tributação integral IS', inicio: '2027-02-02', ind_gis: '1' }]);
  op('cclass_is', 'cclass_is', [{ ...ctl('000001+2027-02-02', { fonte: 'nfe-cclasstribis', vigencia_inicio: '2027-02-02' }), codigo: '000001', cst: '000', descricao: 'Classificação IS de teste', nome: 'IS teste', inicio: '2027-02-02', ncm_aplicavel: '22030000', tipo_aliquota: 'Do produto' }]);
  op('is_anexo_2027', 'is_anexo_2027', [{ ...ctl('IV++1', { fonte: 'camara-is-2027', vigencia_inicio: '2027-02-02' }), anexo: 'IV', linha: '1', descricao: 'Produto de teste', tipo_regra: 'aliquota', aliquota_ad_valorem: '0' }]);
  op('cbenef-sp', 'cbenef', [
    { ...ctl('SP+codigo+SP010010+2026-01-01', { fonte: 'sefaz-sp-cbenef', vigencia_inicio: '2026-01-01' }), uf: 'SP', codigo: 'SP010010', tipo_registro: 'codigo', descricao: 'Benefício de teste', inicio: '2026-01-01', csts: '40', cst_indicadores: '{"40":"SIM","41":""}', url_fonte: 'https://exemplo.gov.br/cbenef' },
    { ...ctl('SP+sem-preenchimento++', { fonte: 'sefaz-sp-cbenef' }), uf: 'SP', tipo_registro: 'sem-preenchimento', descricao: 'Sem preenchimento do cBenef', csts: '00', cst_indicadores: '{"00":"SIM"}' },
  ]);
  const f = (id: string, nome: string, situacao: EstadoFonte['situacao'] = 'ok'): EstadoFonte => ({ id, nome, orgao: 'Órgão', url: `https://exemplo.gov.br/${id}`, formato: 'x', ultimo_hash: 'h', ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao, registros: 1 });
  gravarFontes(dados, {
    'siscomex-ncm': f('siscomex-ncm', 'Nomenclatura Comum do Mercosul'), 'camex-tec': f('camex-tec', 'Tarifa Externa Comum'), 'confaz-cest': f('confaz-cest', 'CEST'),
    'nfe-utrib': f('nfe-utrib', 'uTrib'), 'manual-tipi': f('manual-tipi', 'Planilha mantida pelo Indagatrix'),
    'gecex-lessin': f('gecex-lessin', 'LESSIN'), 'secex-producao-nacional': f('secex-producao-nacional', 'Produção nacional'), 'gecex-regime-tarifario': f('gecex-regime-tarifario', 'Regimes'),
    'siscomex-atributos-duimp': f('siscomex-atributos-duimp', 'Atributos'), 'gecex-correlacao': f('gecex-correlacao', 'Correlação'), 'mdic-antidumping': { ...f('mdic-antidumping', 'Defesa comercial', 'falhou'), mensagem: 'falha ao baixar: HTTP 503' }, 'anvisa-cmed': f('anvisa-cmed', 'CMED'),
    'manual-monofasico_ncm': f('manual-monofasico_ncm', 'Planilha manual de teste'), 'manual-zfm': f('manual-zfm', 'Planilha manual de teste'),
    ...Object.fromEntries(['confaz-cfop','confaz-cst','svrs-cclasstrib','nfse-cindop','svrs-ccredpres','camara-lc214-anexos','nfe-ncmis','nfe-cclasstribis','camara-is-2027','sefaz-sp-cbenef'].map(id => [id, f(id, id)])),
  });
  mkdirSync(join(dados, '_atualizacoes'));
  writeFileSync(join(dados, '_atualizacoes', '2026-12-19.json'), JSON.stringify({ data: '2026-12-19', fontes: ['siscomex-ncm'], diffs: [{ tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: [], reabertos: [] }] }));
  gerarBase({ dadosDir: dados, saida: BASE_TESTE, hoje: '2026-12-19', tabelas: todas });
  return BASE_TESTE;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(gerarBaseTeste());
