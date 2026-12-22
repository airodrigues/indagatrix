import type { DatabaseSync } from 'node:sqlite';

export const UFS_ICMS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
export const nomesUfsIcms = (db: DatabaseSync) => new Map(
  (db.prepare('SELECT DISTINCT uf, nome_uf FROM municipio_vigente ORDER BY uf').all() as {uf:string;nome_uf:string}[]).map(l => [l.uf, l.nome_uf]),
);
export const LIMITE_ICMS = 60;
export const GRUPOS_ICMS = {
  interno: 'ICMS interno',
  interestadual: 'ICMS interestadual',
  fcp: 'FCP — Fundo de Combate à Pobreza',
  beneficios: 'Benefícios estaduais de ICMS',
  portal: 'FCP — observações do Portal DIFAL',
  difal: 'DIFAL e regras interestaduais',
} as const;
export type GrupoIcms = keyof typeof GRUPOS_ICMS;
export type RegistroIcms = {
  categoria: string; descricao: string; condicao: string; valor: string; unidade: string;
  natureza: string; referencia: string; inicio: string; fim: string; ato: string;
  url_fonte: string; visto_em: string; visto_ate: string;
  cbenef: string; csts: string; data_fonte: string;
};
const consultas: Record<GrupoIcms, string> = {
  interno: ['icms_interno', 'icms_interno_manual'].map(t =>
    `SELECT tipo categoria, descricao, condicao, aliquota valor, unidade, natureza, ncm_fonte referencia, inicio, fim, ato, url_fonte, visto_em, visto_ate, '' cbenef, '' csts, publicacao data_fonte FROM ${t} WHERE uf = ?`).join(' UNION ALL '),
  interestadual: `SELECT regra categoria, operacao descricao, '' condicao, aliquota valor, 'percentual' unidade, '' natureza, destino referencia, inicio, vigencia_fim fim, ato, url_fonte, visto_em, visto_ate, '' cbenef, '' csts, '' data_fonte FROM icms_interestadual WHERE origem = ?`,
  fcp: ['fcp', 'fcp_manual'].map(t =>
    `SELECT modalidade categoria, descricao, condicao, percentual valor, 'percentual' unidade, natureza || ' · incorporado: ' || incorporado natureza, ncm_fonte referencia, inicio, fim, ato, url_fonte, visto_em, visto_ate, '' cbenef, '' csts, publicacao data_fonte FROM ${t} WHERE uf = ?`).join(' UNION ALL '),
  beneficios: ['beneficio_estadual', 'beneficio_estadual_manual'].map(t =>
    `SELECT tipo categoria, descricao, condicao, '' valor, '' unidade, '' natureza, ncm_fonte referencia, inicio, fim, ato, url_fonte, visto_em, visto_ate, cbenef, csts, '' data_fonte FROM ${t} WHERE uf = ?`).join(' UNION ALL '),
  portal: `SELECT estado categoria, descricao, observacao condicao, fcp_fonte valor, '' unidade, 'ICMS informado: ' || aliquota_interna_fonte natureza, classificacao_fonte referencia, '' inicio, '' fim, '' ato, url_fonte, visto_em, visto_ate, '' cbenef, '' csts, data_atualizacao_fonte data_fonte FROM fcp_portal WHERE uf = ?`,
  difal: ['icms_interestadual_regra', 'difal_parametro'].map(t =>
    `SELECT tipo categoria, descricao, condicao, valor, unidade, operador natureza, '' referencia, inicio, vigencia_fim fim, ato, url_fonte, visto_em, visto_ate, '' cbenef, '' csts, '' data_fonte FROM ${t}`).join(' UNION ALL '),
};

export function registrosIcms(db: DatabaseSync, grupo: GrupoIcms, uf = ''): RegistroIcms[] {
  const sql = consultas[grupo];
  return db.prepare(sql + ' ORDER BY categoria, referencia, descricao, inicio, fim, ato, visto_em, visto_ate, url_fonte, valor, condicao')
    .all(...Array.from(sql.matchAll(/\?/g), () => uf)) as unknown as RegistroIcms[];
}

export type RotaIcms = { caminho: string; tipo: GrupoIcms | 'inicio'; uf: string; pagina: number; paginas: number; titulo: string };
export function rotasIcms(db: DatabaseSync): RotaIcms[] {
  const nomes = nomesUfsIcms(db);
  const rotas: RotaIcms[] = [{ caminho: '/icms/', tipo: 'inicio', uf: '', pagina: 1, paginas: 1, titulo: 'ICMS — alíquotas e legislação estadual' }];
  const adicionar = (tipo: GrupoIcms, uf: string, caminho: string) => {
    const paginas = Math.max(1, Math.ceil(registrosIcms(db, tipo, uf).length / LIMITE_ICMS));
    const titulo = GRUPOS_ICMS[tipo] + (uf ? ` — ${nomes.has(uf) ? nomes.get(uf) + ' (' + uf + ')' : uf}` : '');
    for (let pagina = 1; pagina <= paginas; pagina++) {
      rotas.push({ caminho: pagina === 1 ? caminho : `${caminho}/pagina/${pagina}`, tipo, uf, pagina, paginas, titulo });
    }
  };
  adicionar('difal', '', '/icms/difal');
  for (const uf of UFS_ICMS) {
    const caminho = `/icms/${uf.toLowerCase()}`;
    adicionar('interno', uf, caminho);
    for (const tipo of ['interestadual', 'fcp', 'beneficios', 'portal'] as const) adicionar(tipo, uf, `${caminho}/${tipo}`);
  }
  return rotas;
}
