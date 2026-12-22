import type { EstadoFonte } from '@indagatrix/nucleo';
import { cestsDoNcm, consultar, futuro, historico, prefixosDe, vigente, type Versao } from './dados.ts';
import { aliquotasIbsCbs } from './ibs-cbs.ts';

type L = Record<string, string>;
const um = <T>(t: string, ...p: string[]) => consultar<T>(t, ...p)[0];

export function fonteOu(id: string): EstadoFonte | undefined {
  return um<EstadoFonte>('SELECT * FROM fontes WHERE id = ?', id);
}

/** Seção do capítulo, só quando a fonte permite determinar (capitulo_fim preenchido). */
export function secaoDoCapitulo(cap: string): L | undefined {
  return um<L>("SELECT * FROM secao_vigente WHERE capitulo_inicio <= ? AND capitulo_fim <> '' AND capitulo_fim >= ? ORDER BY capitulo_inicio", cap, cap);
}

/** Tudo o que a ficha /ncm/<codigo> mostra, já consultado. */
export function dadosDaFicha(codigo: string) {
  const versoes = historico('ncm', codigo);
  const atual = vigente<L>('ncm', codigo);
  const proximo = futuro<L>('ncm', codigo);
  const ultima = atual ?? proximo ?? versoes.at(-1);
  const cap = codigo.slice(0, 2);
  const ps = prefixosDe(codigo);
  const emLista = (t: string) => `(${t.split(',').map(() => '?').join(',')})`;
  return {
    codigo,
    atual,
    proximo,
    ultima,
    versoes,
    secao: secaoDoCapitulo(cap),
    capitulo: vigente<L>('ncm', cap),
    posicao: vigente<L>('ncm', codigo.slice(0, 4)),
    tipi: consultar<Versao<L>>('SELECT * FROM tipi_vigente WHERE ncm = ? ORDER BY ex', codigo),
    tipiFuturo: futuro<L>('tipi', `${codigo}+`),
    tec: vigente<L>('tec', codigo),
    tecFuturo: futuro<L>('tec', codigo),
    tecHistorico: historico('tec', codigo),
    utrib: vigente<L>('utrib', codigo),
    cests: cestsDoNcm(codigo),
    monofasico: consultar<L>(`SELECT * FROM monofasico_ncm_vigente WHERE ncm_prefixo IN ${emLista(ps.join(','))} ORDER BY ncm_prefixo`, ...ps),
    antidumping: consultar<L>('SELECT a.* FROM antidumping_ncm_vigente r JOIN antidumping_vigente a ON a.id = r.id WHERE r.ncm = ? ORDER BY a.produto', codigo),
    lessin: consultar<L>('SELECT * FROM lessin_vigente WHERE ncm = ? ORDER BY ex', codigo),
    producao: consultar<{ n: number }>('SELECT count(*) AS n FROM producao_nacional_vigente WHERE ncm = ?', codigo)[0]?.n ?? 0,
    regime: consultar<L>(`SELECT * FROM regime_tarifario_vigente WHERE ncm IN ${emLista(ps.join(','))} ORDER BY anexo, efetivo_inicio`, ...ps),
    regimeFuturo: consultar<L>(`SELECT * FROM regime_tarifario_futuro WHERE ncm IN ${emLista(ps.join(','))} ORDER BY anexo, efetivo_inicio`, ...ps),
    zfm: vigente<L>('zfm', codigo),
    duimp: consultar<L>(
      'SELECT r.codigo, r.modalidade, r.obrigatorio, r.efetivo_inicio, a.nome, a.orgaos FROM atributo_duimp_ncm_vigente r LEFT JOIN atributo_duimp_vigente a ON a.codigo = r.codigo WHERE r.ncm = ? ORDER BY r.obrigatorio DESC, a.nome',
      codigo,
    ),
    nesh: vigente<L>('nesh', codigo.slice(0, 4)),
    reforma: consultar<L>(`SELECT DISTINCT r.cclasstrib, r.anexo, r.tipo_anexo, c.reducao_ibs, c.reducao_cbs FROM lc214_relacao_vigente r JOIN cclasstrib_vigente c ON c.codigo = r.cclasstrib AND c.inicio = r.inicio_classificacao WHERE r.tipo_codigo = 'NCM' AND r.codigo IN ${emLista(ps.join(','))} ORDER BY r.cclasstrib, r.anexo`, ...ps),
    aliquotasIbsCbs: aliquotasIbsCbs(),
    impostoSeletivo: consultar<{ n: number }>('SELECT count(*) AS n FROM is_ncm WHERE ncm = ?', codigo)[0]?.n ?? 0,
  };
}

export const FONTES_DA_FICHA = [
  'siscomex-ncm', 'camex-tec', 'rfb-tipi', 'manual-tipi', 'nfe-utrib', 'confaz-cest', 'manual-monofasico_ncm', 'mdic-antidumping', 'manual-antidumping_ncm',
  'gecex-lessin', 'secex-producao-nacional', 'gecex-regime-tarifario', 'manual-zfm', 'siscomex-atributos-duimp', 'manual-nesh',
  'svrs-cclasstrib', 'nfe-ncmis','ibs-cbs-parametros-legais',
];
