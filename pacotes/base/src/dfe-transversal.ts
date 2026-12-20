import type { DatabaseSync } from 'node:sqlite';
import { lit } from './esquema.ts';

/** Grupos expressos nos esquemas RTC, inclusive vinculação do pagamento. */
const gruposRtc = [
  'IBSCBS', 'ibscbs', 'IBSCBSTot', 'gIBSCBS', 'gIBSCBSMono', 'gIBSCBSTransic',
  'gIBS', 'gCBS', 'gIBSUF', 'gIBSMun', 'gIBSUFTot', 'gIBSMunTot', 'gTribSN',
  'gIBSSN', 'gCBSSN', 'IS', 'ISTot', 'gCompraGov', 'gPagAntecipado', 'gPgtoVinc',
  'evTribSN', 'evCancTribSN',
];

export function criarReferenciasTransversais(db: DatabaseSync, tabelas: Set<string>): void {
  const mensagens = ([
    ['nfe_mensagem', "'nfe'", "''", "''", "''"],
    ['nfe_regra', "'nfe'", 'modelos', 'codigo_regra', 'codigo_evento'],
    ['cte_mensagem', "'cte'", 'modelos', 'codigo_regra', 'evento'],
    ['cte_regra', "'cte'", 'modelos', 'codigo_regra', 'evento'],
    ['dfe_mensagem', 'documento', 'modelo', 'codigo_regra', 'evento'],
    ['dfe_regra', 'documento', 'modelo', 'codigo_regra', 'evento'],
  ] as const).filter(([tabela]) => tabelas.has(tabela));
  if (mensagens.length) {
    const consultas = mensagens.map(([tabela, documento, modelos, regra, evento]) => `
      SELECT cstat, ${documento} AS documento, ${modelos} AS modelos,
        ${tabela.startsWith('cte_') ? "''" : 'variante'} AS variante,
        ${tabela === 'nfe_mensagem' ? "''" : tabela.startsWith('dfe_') ? 'modelo' : 'modelo_fonte'} AS modelo_fonte,
        ${tabela === 'nfe_regra' ? 'modelos_tachados' : "''"} AS modelos_tachados,
        mensagem, ${regra} AS codigo_regra, ${evento} AS evento, edicao_fonte,
        ${tabela.startsWith('cte_') ? "''" : 'tipo_edicao'} AS tipo_edicao,
        pagina, secao, ${tabela.startsWith('nfe_') ? 'linhas_fonte' : 'linha_fonte'} AS linha_fonte,
        situacao_documental, url_fonte, ${lit(tabela)} AS tabela_origem,
        chave AS chave_origem, visto_em, visto_ate
      FROM ${tabela}
      WHERE length(cstat) IN (3,4) AND cstat NOT GLOB '*[^0-9]*'
        ${tabela.startsWith('dfe_') ? "AND documento NOT IN ('nfse','nfsvia','nfse-abrasf')" : ''}
    `);
    db.exec(`CREATE VIEW dfe_cstat_referencia AS ${consultas.join(' UNION ALL ')};
      CREATE VIEW dfe_cstat AS SELECT DISTINCT cstat FROM dfe_cstat_referencia;`);
  }

  const esquemas = ([
    ['nfe_campo_xml', "'nfe'", "''", "''"],
    ['cte_campo_xml', "'cte'", 'modelos', "''"],
    ['dfe_campo_xml', 'documento', 'modelo', 'variante'],
  ] as const).filter(([tabela]) => tabelas.has(tabela));
  if (esquemas.length) {
    const caminhoRtc = gruposRtc.map(grupo => `instr(caminho || '/', ${lit('/' + grupo + '/')}) > 0`).join(' OR ');
    const consultas = esquemas.map(([tabela, documento, modelos, variante]) => `
      SELECT tag, caminho, ${documento} AS documento, ${modelos} AS modelos,
        ${variante} AS variante, pacote, publicacao, notas_tecnicas, entrada, evento,
        natureza, namespace, namespace_caminho, arquivo_declaracao, descricao, descricao_tipo,
        url_fonte, ${lit(tabela)} AS tabela_origem,
        chave AS chave_origem, visto_em, visto_ate
      FROM ${tabela} WHERE natureza = 'elemento' AND (${caminhoRtc}
        OR tag IN ('cClassTrib','cClassTribIS','CSTIS','cIndOp','indDoacao','indTransicao408','verCalcIBSCBS')
        OR tag GLOB '*IBSCBS*')
    `);
    db.exec(`CREATE VIEW rtc_tag_referencia AS ${consultas.join(' UNION ALL ')};
      CREATE VIEW rtc_tag AS SELECT DISTINCT tag FROM rtc_tag_referencia;`);
  }
}
