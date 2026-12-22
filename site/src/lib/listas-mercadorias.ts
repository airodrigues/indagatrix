import { consultar } from './dados.ts';
import { LINHAS_LISTA, paginasDe } from './paginacao.ts';

function paginaLista<T>(base: string, itens: T[]) {
  return paginasDe(base, itens.length, LINHAS_LISTA).map(r => ({
    ...r,
    itens: itens.slice((r.pagina - 1) * LINHAS_LISTA, r.pagina * LINHAS_LISTA),
  }));
}

export function rotasCapitulosNcm() {
  return consultar<{ codigo: string }>('SELECT DISTINCT codigo FROM ncm WHERE length(codigo) = 2 ORDER BY codigo').flatMap(r => {
    const itens = consultar<{ codigo: string; descricao: string }>("SELECT codigo, descricao FROM ncm_vigente WHERE codigo LIKE ? || '%' AND length(codigo) IN (4, 8) ORDER BY codigo", r.codigo);
    return paginaLista(`/ncm/capitulo/${r.codigo}`, itens).map(p => ({ ...p, codigo: r.codigo }));
  });
}

export function rotasAliquotasTec() {
  return consultar<{ a: string }>('SELECT DISTINCT aliquota_ii AS a FROM tec_vigente').flatMap(x => {
    const itens = consultar<{ ncm: string; descricao: string }>('SELECT t.ncm, n.descricao FROM tec_vigente t LEFT JOIN ncm_vigente n ON n.codigo = t.ncm WHERE t.aliquota_ii = ? ORDER BY t.ncm', x.a);
    return paginaLista(`/tec/aliquota/${x.a}`, itens).map(p => ({ ...p, codigo: x.a }));
  });
}

export function rotasAliquotasTipi() {
  return consultar<{ a: string }>('SELECT DISTINCT aliquota AS a FROM tipi_vigente').flatMap(x => {
    const itens = consultar<{ ncm: string; ex: string; descricao: string; fonte: string }>("SELECT t.ncm, t.ex, t.fonte, coalesce(nullif(t.descricao, ''), nullif(t.descricao_ex, ''), n.descricao, '') AS descricao FROM tipi_vigente t LEFT JOIN ncm_vigente n ON n.codigo = t.ncm WHERE t.aliquota = ? ORDER BY t.ncm, t.ex", x.a);
    return paginaLista(`/tipi/aliquota/${x.a}`, itens).map(p => ({ ...p, codigo: x.a }));
  });
}
