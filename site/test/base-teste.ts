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
  ]);
  csv('tec', ['ncm', 'aliquota_ii', 'bit_bk', 'aliquota_aplicada', 'fundamento'], [
    { ...ctl('22021000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I' }), ncm: '22021000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 272/2021, Anexo I', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', aliquota_ii: '20', bit_bk: '', aliquota_aplicada: '18', fundamento: '' },
    { ...ctl('22030000', { fonte: 'camex-tec', ato: 'Resolução Gecex nº 999/2026', vigencia_inicio: '2027-01-01' }), ncm: '22030000', aliquota_ii: '16', bit_bk: '', aliquota_aplicada: '', fundamento: '' },
  ]);
  csv('tipi', ['ncm', 'ex', 'aliquota', 'descricao_ex'], [
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19', visto_em: '2026-12-01' }), ncm: '22030000', ex: '', aliquota: '3.9', descricao_ex: '' },
    { ...ctl('22030000+', { fonte: 'manual-tipi', vigencia_inicio: '2027-01-01', ato: 'Decreto de teste' }), ncm: '22030000', ex: '', aliquota: '5', descricao_ex: '' },
  ]);
  csv('cest', ['codigo', 'segmento', 'item', 'descricao', 'anexo'], [
    { ...ctl('0301000', { fonte: 'confaz-cest', ato: 'Convênio ICMS 142/2018' }), codigo: '0301000', segmento: '03', item: '10.0', descricao: 'Refrigerante em vidro', anexo: 'IV' },
    { ...ctl('0302100', { fonte: 'confaz-cest', ato: 'Convênio ICMS 142/2018' }), codigo: '0302100', segmento: '03', item: '21.0', descricao: 'Cerveja', anexo: 'IV' },
  ]);
  csv('cest_ncm', ['cest', 'ncm_prefixo'], [
    { ...ctl('0301000+2202', { fonte: 'confaz-cest' }), cest: '0301000', ncm_prefixo: '2202' },
    { ...ctl('0301000+22021000', { fonte: 'confaz-cest' }), cest: '0301000', ncm_prefixo: '22021000' },
    { ...ctl('0302100+22030000', { fonte: 'confaz-cest' }), cest: '0302100', ncm_prefixo: '22030000' },
  ]);
  csv('utrib', ['ncm', 'unidade', 'descricao_unidade'], [{ ...ctl('22030000', { fonte: 'nfe-utrib', vigencia_inicio: '2026-10-01' }), ncm: '22030000', unidade: 'LT', descricao_unidade: 'Litro' }]);
  const f = (id: string, nome: string, situacao: EstadoFonte['situacao'] = 'ok'): EstadoFonte => ({ id, nome, orgao: 'Órgão', url: `https://exemplo.gov.br/${id}`, formato: 'x', ultimo_hash: 'h', ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao, registros: 1 });
  gravarFontes(dados, {
    'siscomex-ncm': f('siscomex-ncm', 'Nomenclatura Comum do Mercosul'), 'camex-tec': f('camex-tec', 'Tarifa Externa Comum'), 'confaz-cest': f('confaz-cest', 'CEST'),
    'nfe-utrib': f('nfe-utrib', 'uTrib'), 'manual-tipi': f('manual-tipi', 'Planilha mantida pelo Indagatrix'),
  });
  mkdirSync(join(dados, '_atualizacoes'));
  writeFileSync(join(dados, '_atualizacoes', '2026-12-19.json'), JSON.stringify({ data: '2026-12-19', fontes: ['siscomex-ncm'], diffs: [{ tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: [], reabertos: [] }] }));
  gerarBase({ dadosDir: dados, saida: BASE_TESTE, hoje: '2026-12-19', tabelas: todas });
  return BASE_TESTE;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) console.log(gerarBaseTeste());
