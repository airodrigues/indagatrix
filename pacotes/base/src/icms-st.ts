import type { DatabaseSync, SQLInputValue } from 'node:sqlite';
import { UFS_ICMS as UFS_ST } from './icms.ts';
export const LIMITE_ST = 45;
function consultar<T>(db: DatabaseSync, sql: string,...p: SQLInputValue[]): T[] { return db.prepare(sql).all(...p) as T[]; }

export function segmentosStBase(db: DatabaseSync) {
  return consultar<{ codigo: string; descricao: string; anexo: string; url_fonte: string }>(db, "SELECT codigo, descricao, anexo, url_fonte FROM st_segmento WHERE visto_ate = '' ORDER BY codigo");
}

// Inclui códigos históricos e referências estaduais ausentes do catálogo vigente.
export function cestsStBase(db: DatabaseSync, uf = '', segmento = '') {
  return consultar<{ codigo: string; segmento: string; descricao: string; catalogado: number }>(db, `WITH codigos AS (
    SELECT codigo FROM cest UNION SELECT cest FROM st_mva_item WHERE cest <> '' AND visto_ate = '' UNION SELECT cest FROM st_mva_manual WHERE cest <> '' AND visto_ate = '')
    SELECT c.codigo, substr(c.codigo, 1, 2) AS segmento,
      coalesce((SELECT descricao FROM cest_vigente WHERE codigo = c.codigo LIMIT 1), (SELECT descricao FROM cest WHERE codigo = c.codigo ORDER BY visto_em DESC LIMIT 1), '') AS descricao,
      EXISTS(SELECT 1 FROM cest WHERE codigo = c.codigo) AS catalogado FROM codigos c
      WHERE (? = '' OR substr(c.codigo, 1, 2) = ?) AND (? = '' OR EXISTS(SELECT 1 FROM st_mva_item i WHERE i.cest = c.codigo AND i.uf = ? AND i.visto_ate = '') OR EXISTS(SELECT 1 FROM st_mva_manual m WHERE m.cest = c.codigo AND m.uf = ? AND m.visto_ate = '')) ORDER BY c.codigo`, segmento, segmento, uf, uf, uf);
}

export type RotaSt = { caminho: string; tipo: 'inicio' | 'mva' | 'segmento' | 'uf-segmento' | 'cest' | 'uf'; codigo: string; uf?: string; pagina: number; paginas: number };
export function rotasStBase(db: DatabaseSync): RotaSt[] {
  const rotas: RotaSt[] = [];
  const adicionar = (base: string, tipo: RotaSt['tipo'], codigo = '', total = 1, uf?: string) => {
    const paginas = Math.max(1, Math.ceil(total / LIMITE_ST));
    for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ caminho: pagina === 1 ? base : `${base}/pagina/${pagina}`, tipo, codigo, uf, pagina, paginas });
  };
  adicionar('/icms-st/', 'inicio');
  adicionar('/icms-st/mva/', 'mva');
  const codigos = cestsStBase(db);
  for (const s of segmentosStBase(db)) adicionar(`/icms-st/segmento/${s.codigo}`, 'segmento', s.codigo, codigos.filter(c => c.segmento === s.codigo).length);
  const porCest = new Map<string, number>();
  const porUf = new Map<string, number>();
  const contagens = consultar<{ cest: string; uf: string; total: number }>(db, `SELECT cest, uf, sum(total) AS total FROM (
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
    for (const s of segmentosStBase(db)) {
      const total = pares.filter(c => c.cest.startsWith(s.codigo)).length;
      if (total) adicionar(`/icms-st/mva/uf/${uf.toLowerCase()}/segmento/${s.codigo}`, 'uf-segmento', s.codigo, total, uf);
    }
  }
  return rotas;
}

