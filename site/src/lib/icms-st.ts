import { consultar } from './dados.ts';
import { cest as formatarCest, aliquota } from './formato.ts';

export const LIMITE_ST = 45;
export const UFS_ST = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
export type RegistroSt = {
  uf: string; tipo: string; cest: string; segmento: string; ncm: string; descricao: string;
  ato: string; dispositivo: string; url: string; versao: string; inicio: string; fim: string;
  visto: string; origem: string; escopo: string; condicao: string; modalidade: string;
  referencia: string; valor: string; unidade: string; estado: string; valor_fonte: string; rotulo: string;
};
type Selecao = 'cest' | 'uf';
const filtro = (tipo: Selecao, alias: string) => tipo === 'cest' ? `${alias}.cest = ?` : `${alias}.uf = ? AND ${alias}.cest = ''`;

// As datas declaradas nos documentos não são vigências legais das hipóteses.
export function registrosSt(tipo: Selecao, codigo: string): RegistroSt[] {
  const documentos = consultar<RegistroSt>(`SELECT i.uf, i.tipo_fonte AS tipo, i.cest, i.segmento,
      i.ncm_fonte AS ncm, i.descricao, i.ato, i.aba || CASE WHEN i.aba LIKE 'PDF p. %' THEN ' · posição ' ELSE ' · linha ' END || i.linha || CASE WHEN v.coluna <> '' THEN ' · campo ' || v.coluna ELSE '' END AS dispositivo,
      i.url_fonte AS url, i.versao, i.inicio_fonte AS inicio, '' AS fim, i.visto_em AS visto,
      i.acordos_fonte AS origem, i.interna_fonte AS escopo, i.condicao || CASE WHEN v.condicao <> '' AND v.condicao <> i.condicao THEN ' | ' || v.condicao ELSE '' END AS condicao,
      coalesce(v.modalidade, '') AS modalidade, coalesce(v.aliquota_referencia, '') AS referencia,
      coalesce(v.valor, '') AS valor, coalesce(v.unidade, '') AS unidade, coalesce(v.estado, 'sem-valor') AS estado,
      coalesce(v.valor_fonte, '') AS valor_fonte, coalesce(v.rotulo, '') AS rotulo
    FROM st_mva_item i LEFT JOIN st_mva_valor v ON v.uf = i.uf AND v.tipo_fonte = i.tipo_fonte AND v.item_codigo = i.codigo AND v.visto_ate = ''
    WHERE i.visto_ate = '' AND ${filtro(tipo, 'i')} ORDER BY i.uf, i.tipo_fonte, i.versao, i.codigo, cast(v.coluna AS integer), v.codigo`, codigo);
  const manuais = consultar<RegistroSt>(`SELECT m.uf, 'manual' AS tipo, m.cest, m.segmento, m.ncm_fonte AS ncm, m.descricao,
    m.ato, m.dispositivo, m.url_fonte AS url, '' AS versao, m.inicio, m.fim, m.visto_em AS visto, m.origem, m.escopo, m.condicao,
    m.modalidade, m.aliquota_referencia AS referencia, m.valor, m.unidade, 'numerico' AS estado, m.valor AS valor_fonte, '' AS rotulo
    FROM st_mva_manual m WHERE m.visto_ate = '' AND ${filtro(tipo, 'm')} ORDER BY m.uf, m.codigo, m.inicio`, codigo);
  return [...manuais, ...documentos];
}

export function valorSt(r: RegistroSt): string {
  if (r.estado === 'numerico') return r.unidade === 'percentual' ? aliquota(r.valor) : `R$ ${r.valor.replace('.', ',')}`;
  return r.estado === 'texto' && r.valor_fonte ? r.valor_fonte : 'Sem valor informado';
}

export function origemSt(texto: string): string {
  if (!texto.startsWith('[')) return texto;
  try {
    const itens: unknown = JSON.parse(texto);
    if (Array.isArray(itens) && itens.every(x => typeof x === 'string')) return itens.join(' · ');
  } catch { /* A publicação pode conter texto literal. */ }
  return texto;
}

export function segmentosSt() {
  return consultar<{ codigo: string; descricao: string; anexo: string; url_fonte: string }>("SELECT codigo, descricao, anexo, url_fonte FROM st_segmento WHERE visto_ate = '' ORDER BY codigo");
}

// Inclui códigos históricos e referências estaduais ausentes do catálogo vigente.
export function cestsSt(uf = '', segmento = '') {
  return consultar<{ codigo: string; segmento: string; descricao: string; catalogado: number }>(`WITH codigos AS (
    SELECT codigo FROM cest UNION SELECT cest FROM st_mva_item WHERE cest <> '' AND visto_ate = '' UNION SELECT cest FROM st_mva_manual WHERE cest <> '' AND visto_ate = '')
    SELECT c.codigo, substr(c.codigo, 1, 2) AS segmento,
      coalesce((SELECT descricao FROM cest_vigente WHERE codigo = c.codigo LIMIT 1), (SELECT descricao FROM cest WHERE codigo = c.codigo ORDER BY visto_em DESC LIMIT 1), '') AS descricao,
      EXISTS(SELECT 1 FROM cest WHERE codigo = c.codigo) AS catalogado FROM codigos c
      WHERE (? = '' OR substr(c.codigo, 1, 2) = ?) AND (? = '' OR EXISTS(SELECT 1 FROM st_mva_item i WHERE i.cest = c.codigo AND i.uf = ? AND i.visto_ate = '') OR EXISTS(SELECT 1 FROM st_mva_manual m WHERE m.cest = c.codigo AND m.uf = ? AND m.visto_ate = '')) ORDER BY c.codigo`, segmento, segmento, uf, uf, uf);
}

export function fontesSt(uf: string) {
  return consultar<{ uf: string; url_pnst: string; url_combustivel: string; url_estadual: string; situacao_pnst: string; situacao_combustivel: string; situacao_estadual: string; pendencias: string }>("SELECT * FROM st_mva_fonte WHERE uf = ? AND visto_ate = ''", uf)[0];
}

export function documentosSt(uf: string) {
  return consultar<{ titulo: string; url_fonte: string; versao: string; inicio_fonte: string; situacao: string }>("SELECT DISTINCT titulo, url_fonte, versao, inicio_fonte, situacao FROM st_mva_documento WHERE uf = ? AND tipo_fonte = 'estadual' AND visto_ate = '' ORDER BY titulo, url_fonte", uf);
}

export function matrizSt(uf: string) {
  return consultar<{ segmento: string; total: number; cests: number }>(`SELECT segmento, count(*) AS total, count(DISTINCT nullif(cest, '')) AS cests FROM (
      SELECT segmento, cest FROM st_mva_item WHERE uf = ? AND visto_ate = '' UNION ALL SELECT segmento, cest FROM st_mva_manual WHERE uf = ? AND visto_ate = '') GROUP BY segmento`, uf, uf);
}

export type RotaSt = { caminho: string; tipo: 'inicio' | 'mva' | 'segmento' | 'uf-segmento' | Selecao; codigo: string; uf?: string; pagina: number; paginas: number };
export function rotasSt(): RotaSt[] {
  const rotas: RotaSt[] = [];
  const adicionar = (base: string, tipo: RotaSt['tipo'], codigo = '', total = 1, uf?: string) => {
    const paginas = Math.max(1, Math.ceil(total / LIMITE_ST));
    for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ caminho: pagina === 1 ? base : `${base}/pagina/${pagina}`, tipo, codigo, uf, pagina, paginas });
  };
  adicionar('/icms-st/', 'inicio');
  adicionar('/icms-st/mva/', 'mva');
  const codigos = cestsSt();
  for (const s of segmentosSt()) adicionar(`/icms-st/segmento/${s.codigo}`, 'segmento', s.codigo, codigos.filter(c => c.segmento === s.codigo).length);
  const porCest = new Map<string, number>();
  const porUf = new Map<string, number>();
  const contagens = consultar<{ cest: string; uf: string; total: number }>(`SELECT cest, uf, sum(total) AS total FROM (
    SELECT i.cest, i.uf, count(*) AS total FROM st_mva_item i LEFT JOIN st_mva_valor v ON v.uf = i.uf AND v.tipo_fonte = i.tipo_fonte AND v.item_codigo = i.codigo AND v.visto_ate = '' WHERE i.visto_ate = '' GROUP BY i.cest, i.uf
    UNION ALL SELECT cest, uf, count(*) FROM st_mva_manual WHERE visto_ate = '' GROUP BY cest, uf) GROUP BY cest, uf`);
  for (const c of contagens) {
    if (c.cest) porCest.set(c.cest, (porCest.get(c.cest) ?? 0) + c.total);
    else porUf.set(c.uf, c.total);
  }
  for (const c of codigos) adicionar(`/icms-st/mva/${c.codigo}`, 'cest', c.codigo, porCest.get(c.codigo));
  for (const uf of UFS_ST) {
    adicionar(`/icms-st/mva/uf/${uf.toLowerCase()}`, 'uf', uf, porUf.get(uf));
    const pares = contagens.filter(c => c.uf === uf && c.cest);
    for (const s of segmentosSt()) {
      const total = pares.filter(c => c.cest.startsWith(s.codigo)).length;
      if (total) adicionar(`/icms-st/mva/uf/${uf.toLowerCase()}/segmento/${s.codigo}`, 'uf-segmento', s.codigo, total, uf);
    }
  }
  return rotas;
}

export const tituloCestSt = (codigo: string) => `ICMS-ST e MVA — CEST ${formatarCest(codigo)}`;
