import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { efetivo, lerCsv, lerFontes, type Controle, type Data, type DefinicaoTabela, type Diff } from '@indagatrix/nucleo';
import { colunasVersionadas, ddlVersionada, DDL_GERAL, id, lit } from './esquema.ts';
import { criarReferenciasTransversais } from './dfe-transversal.ts';

export interface OpcoesBase {
  dadosDir: string;
  saida: string;
  hoje: Data;
  tabelas: DefinicaoTabela<any>[];
}

function inserir(db: DatabaseSync, tabela: string, colunas: string[], linhas: Record<string, unknown>[]): void {
  if (!linhas.length) return;
  const st = db.prepare(`INSERT INTO ${id(tabela)} (${colunas.map(id).join(', ')}) VALUES (${colunas.map(() => '?').join(', ')})`);
  for (const l of linhas) st.run(...colunas.map((c) => (l[c] ?? '') as string | number));
}

/** Gera o SQLite do zero a partir de dados/ (spec 5.2, plano Tarefa 6). */
export function gerarBase(o: OpcoesBase): void {
  mkdirSync(dirname(o.saida), { recursive: true });
  rmSync(o.saida, { force: true });
  const db = new DatabaseSync(o.saida);
  try {
    db.exec('PRAGMA journal_mode = OFF; PRAGMA synchronous = OFF;');
    db.exec('BEGIN');
    for (const sql of DDL_GERAL) db.exec(sql);
    inserir(db, 'meta', ['chave', 'valor'], [{ chave: 'hoje', valor: o.hoje }]);

    const vistas = new Set<string>();
    for (const def of o.tabelas) {
      if (vistas.has(def.nome)) continue;
      vistas.add(def.nome);
      for (const sql of ddlVersionada(def, o.hoje)) db.exec(sql);
      const arquivos = def.arquivos ?? [def.arquivo({})];
      for (const arquivo of arquivos) {
        const linhas = lerCsv(join(o.dadosDir, arquivo)).map((r) => {
          const e = efetivo(r as Controle);
          return { ...r, efetivo_inicio: e.inicio, efetivo_fim: e.fim };
        });
        inserir(db, def.nome, colunasVersionadas(def), linhas);
      }
    }
    if (['lc214_relacao', 'cclasstrib', 'ncm'].every((t) => vistas.has(t))) {
      db.exec('CREATE INDEX lc214_relacao_codigo ON lc214_relacao (tipo_codigo, codigo); CREATE INDEX lc214_relacao_classificacao ON lc214_relacao (cclasstrib);');
      // A relação oficial é candidata a consulta; permissões, vedações e condições continuam na linha.
      db.exec(`CREATE VIEW lc214_relacao_ncm_vigente AS
        SELECT r.*, n.codigo AS ncm
        FROM lc214_relacao_vigente r
        JOIN cclasstrib_vigente c ON c.codigo = r.cclasstrib AND c.inicio = r.inicio_classificacao
        JOIN ncm_vigente n ON length(n.codigo) = 8 AND n.codigo LIKE r.codigo || '%'
        WHERE r.tipo_codigo = 'NCM'`);
    }
    if (vistas.has('tipi')) db.exec('CREATE INDEX tipi_ncm ON tipi (ncm); CREATE INDEX tipi_aliquota ON tipi (aliquota);');
    if (vistas.has('icms_interestadual')) db.exec('CREATE INDEX icms_interestadual_par ON icms_interestadual (origem, destino, regra);');
    if (vistas.has('icms_interno')) db.exec('CREATE INDEX icms_interno_uf_tipo ON icms_interno (uf, tipo);');
    if (vistas.has('st_mva_item')) db.exec('CREATE INDEX st_mva_item_cest ON st_mva_item (cest); CREATE INDEX st_mva_item_uf ON st_mva_item (uf, cest); CREATE INDEX st_mva_valor_item ON st_mva_valor (uf, tipo_fonte, item_codigo, visto_ate); CREATE INDEX st_mva_manual_cest ON st_mva_manual (cest);');
    if (['lc214_relacao', 'cclasstrib', 'nbs'].every((t) => vistas.has(t))) {
      // A NBS deve corresponder à identidade completa publicada, inclusive a forma pontuada.
      db.exec(`CREATE VIEW lc214_relacao_nbs_vigente AS
        SELECT r.*, n.codigo AS nbs
        FROM lc214_relacao_vigente r
        JOIN cclasstrib_vigente c ON c.codigo = r.cclasstrib AND c.inicio = r.inicio_classificacao
        JOIN nbs_vigente n ON n.tipo_registro = 'servico' AND length(n.codigo) = 9
          AND (r.codigo = n.codigo OR r.codigo = n.codigo_fonte)
        WHERE r.tipo_codigo = 'NBS'`);
    }
    if (['nfse_correlacao', 'lc116', 'ctribnac', 'nbs', 'cindop', 'cclasstrib'].every(t => vistas.has(t))) {
      // A existência de um destino permite a referência documental, sem deduzir aplicabilidade.
      db.exec(`CREATE VIEW nfse_correlacao_destinos_vigentes AS
        SELECT r.*,
          CASE WHEN r.lc116_codigo <> '' AND EXISTS (SELECT 1 FROM lc116_vigente l WHERE l.codigo = r.lc116_codigo) THEN r.lc116_codigo ELSE '' END AS lc116_destino,
          CASE WHEN r.ctribnac_codigo <> '' AND EXISTS (SELECT 1 FROM ctribnac_vigente t WHERE t.codigo = r.ctribnac_codigo) THEN r.ctribnac_codigo ELSE '' END AS ctribnac_destino,
          CASE WHEN r.nbs <> '' AND EXISTS (SELECT 1 FROM nbs_vigente n WHERE n.codigo = r.nbs AND n.tipo_registro = 'servico') THEN r.nbs ELSE '' END AS nbs_destino,
          CASE WHEN r.cindop <> '' AND EXISTS (SELECT 1 FROM cindop_vigente i WHERE i.codigo = r.cindop) THEN r.cindop ELSE '' END AS cindop_destino,
          CASE WHEN r.cclasstrib <> '' AND EXISTS (SELECT 1 FROM cclasstrib_vigente c WHERE c.codigo = r.cclasstrib) THEN r.cclasstrib ELSE '' END AS cclasstrib_destino
        FROM nfse_correlacao_vigente r`);
    }
    if (vistas.has('municipio')) {
      db.exec(`CREATE INDEX municipio_indice ON municipio (chave_indice);
        CREATE VIEW municipio_uf_vigente AS
        SELECT uf, codigo_uf, nome_uf, lower(uf) AS chave_indice, count(*) AS municipios
        FROM municipio_vigente GROUP BY uf, codigo_uf, nome_uf`);
    }
    if (['municipio', 'nfse_municipio', 'nfse_adesao'].every(t => vistas.has(t))) {
      db.exec(`CREATE INDEX nfse_adesao_codigo_ibge ON nfse_adesao (codigo_ibge);
        CREATE VIEW municipio_adesao_vigente AS
        SELECT m.*,
          coalesce(n.codigo_ibge, '') AS codigo_anexo_a,
          coalesce(n.nome_fonte, '') AS nome_anexo_a,
          coalesce(n.uf_fonte, '') AS uf_anexo_a,
          coalesce(n.url_fonte, '') AS url_anexo_a,
          coalesce(a.codigo_ibge, '') AS codigo_adesao,
          coalesce(a.nome_fonte, '') AS nome_adesao,
          coalesce(a.metodo_vinculo, '') AS metodo_vinculo,
          coalesce(a.status_convenio, '') AS status_convenio,
          coalesce(a.aderente_ambiente_nacional, '') AS aderente_ambiente_nacional,
          coalesce(a.aderente_emissor_nacional, '') AS aderente_emissor_nacional,
          coalesce(a.aderente_man, '') AS aderente_man,
          coalesce(a.ativo_na_base, '') AS ativo_na_base,
          coalesce(a.ativo_ultimo_periodo, '') AS ativo_ultimo_periodo,
          coalesce(a.situacao, '') AS situacao,
          coalesce(a.publicacao_convenio, '') AS publicacao_convenio,
          coalesce(a.inicio_vigencia_convenio, '') AS inicio_vigencia_convenio,
          coalesce(a.data_fonte, '') AS data_fonte_adesao,
          coalesce(a.url_fonte, '') AS url_fonte_adesao
        FROM municipio_vigente m
        LEFT JOIN nfse_municipio_vigente n ON n.codigo_ibge = m.codigo_ibge
        LEFT JOIN nfse_adesao_vigente a ON a.codigo_ibge = m.codigo_ibge`);
    }
    if (vistas.has('is_ncm')) db.exec('CREATE INDEX is_ncm_codigo ON is_ncm (ncm)');
    if (vistas.has('issqn')) {
      const dia = lit(o.hoje);
      db.exec(`CREATE INDEX issqn_municipio_servico ON issqn (codigo_ibge, codigo_servico, incidencia);
        DROP VIEW issqn_vigente; DROP VIEW issqn_futuro;
        CREATE VIEW issqn_vigente AS SELECT * FROM issqn WHERE visto_ate = '' AND situacao_fonte = 'normal' AND efetivo_inicio <= ${dia} AND (efetivo_fim = '' OR efetivo_fim >= ${dia});
        CREATE VIEW issqn_futuro AS SELECT * FROM issqn WHERE visto_ate = '' AND situacao_fonte = 'normal' AND efetivo_inicio > ${dia} AND (efetivo_fim = '' OR efetivo_fim >= efetivo_inicio);
        CREATE VIEW issqn_conflitos_vigentes AS SELECT codigo_ibge, codigo_servico, incidencia, count(*) AS redacoes,
          count(DISTINCT nullif(aliquota,'')) AS aliquotas_distintas, sum(aliquota = '') AS sem_aliquota
          FROM issqn_vigente GROUP BY codigo_ibge, codigo_servico, incidencia HAVING count(*) > 1;`);
    }
    if (vistas.has('issqn') && vistas.has('issqn_manual')) {
      db.exec(`CREATE INDEX issqn_manual_municipio ON issqn_manual (codigo_ibge);
        CREATE VIEW issqn_manual_disponivel AS SELECT m.* FROM issqn_manual m WHERE m.visto_ate = '' AND NOT EXISTS (SELECT 1 FROM issqn n WHERE n.codigo_ibge = m.codigo_ibge AND n.visto_ate = '');
        DROP VIEW issqn_manual_vigente; DROP VIEW issqn_manual_futuro;
        CREATE VIEW issqn_manual_vigente AS SELECT * FROM issqn_manual_disponivel WHERE efetivo_inicio <= ${lit(o.hoje)} AND (efetivo_fim = '' OR efetivo_fim >= ${lit(o.hoje)});
        CREATE VIEW issqn_manual_futuro AS SELECT * FROM issqn_manual_disponivel WHERE efetivo_inicio > ${lit(o.hoje)} AND (efetivo_fim = '' OR efetivo_fim >= efetivo_inicio);`);
    }
    if (vistas.has('issqn') && vistas.has('municipio')) {
      db.exec(`CREATE VIEW municipio_iss_cobertura AS SELECT m.*, CASE WHEN EXISTS (SELECT 1 FROM issqn n WHERE n.codigo_ibge = m.codigo_ibge AND n.visto_ate = '') THEN 'sim' ELSE 'nao' END AS fonte_nacional FROM municipio_vigente m;`);
    }
    if (vistas.has('servico_municipal')) {
      const dia = lit(o.hoje);
      db.exec(`CREATE INDEX servico_municipal_codigo ON servico_municipal (codigo_ibge, tabela, codigo);
        DROP VIEW servico_municipal_vigente; DROP VIEW servico_municipal_futuro;
        CREATE VIEW servico_municipal_vigente AS SELECT * FROM servico_municipal WHERE visto_ate = '' AND situacao_fonte <> 'encerrado' AND efetivo_inicio <= ${dia} AND (efetivo_fim = '' OR efetivo_fim >= ${dia});
        CREATE VIEW servico_municipal_futuro AS SELECT * FROM servico_municipal WHERE visto_ate = '' AND situacao_fonte <> 'encerrado' AND efetivo_inicio > ${dia} AND (efetivo_fim = '' OR efetivo_fim >= efetivo_inicio);`);
    }
    if (vistas.has('servico_municipal_relacao')) {
      db.exec('CREATE INDEX servico_municipal_relacao_codigo ON servico_municipal_relacao (codigo_ibge, tabela, codigo)');
    }
    if (['cnae', 'cnae_rat', 'cnae_grau_risco'].every(t => vistas.has(t))) {
      db.exec(`CREATE VIEW cnae_riscos_vigentes AS
        SELECT c.codigo, c.nivel, c.pai,
          coalesce(r.codigo, '') AS rat_codigo, coalesce(r.aliquota, '') AS rat_aliquota,
          coalesce(r.inicio, '') AS rat_inicio, coalesce(r.url_fonte, '') AS rat_url_fonte, coalesce(r.url_ato, '') AS rat_url_ato,
          coalesce(g.codigo, '') AS nr04_codigo, coalesce(g.grau_risco, '') AS nr04_grau,
          coalesce(g.inicio, '') AS nr04_inicio, coalesce(g.url_fonte, '') AS nr04_url_fonte, coalesce(g.url_ato, '') AS nr04_url_ato
        FROM cnae_vigente c
        LEFT JOIN cnae_rat_vigente r ON c.nivel = 'subclasse' AND r.codigo = c.codigo
        LEFT JOIN cnae_vigente p ON c.nivel = 'subclasse' AND p.nivel = 'classe' AND p.codigo = c.pai
        LEFT JOIN cnae_grau_risco_vigente g ON g.codigo = CASE WHEN c.nivel = 'classe' THEN c.codigo ELSE p.codigo END
        WHERE c.nivel IN ('classe', 'subclasse');`);
    }
    if (vistas.has('cbo')) db.exec('CREATE INDEX cbo_pai ON cbo (pai)');
    if (vistas.has('cbo_sinonimo')) db.exec('CREATE INDEX cbo_sinonimo_codigo ON cbo_sinonimo (codigo)');
    if (vistas.has('nfe_regra')) db.exec('CREATE INDEX nfe_regra_cstat ON nfe_regra (cstat, tipo_edicao)');
    if (vistas.has('nfe_mensagem')) db.exec('CREATE INDEX nfe_mensagem_cstat ON nfe_mensagem (cstat, tipo_edicao)');
    if (vistas.has('nfe_cronograma')) db.exec('CREATE INDEX nfe_cronograma_codigo ON nfe_cronograma (tipo, codigo)');
    if (vistas.has('nfe_campo_xml')) db.exec('CREATE INDEX nfe_campo_xml_tag ON nfe_campo_xml (tag); CREATE INDEX nfe_campo_xml_caminho ON nfe_campo_xml (caminho, natureza); CREATE INDEX nfe_campo_xml_evento ON nfe_campo_xml (evento);');
    if (vistas.has('nfe_campo_leiaute')) db.exec('CREATE INDEX nfe_campo_leiaute_campo ON nfe_campo_leiaute (campo); CREATE INDEX nfe_campo_leiaute_caminho ON nfe_campo_leiaute (caminho, tipo_ocorrencia);');
    if (vistas.has('nfe_campo_xml') && vistas.has('nfe_campo_leiaute')) db.exec(`CREATE VIEW nfe_campo_leiaute_xsd AS
      SELECT m.chave AS chave_leiaute, x.chave AS chave_xsd, m.id_campo, m.campo, m.caminho, m.edicao_fonte, x.pacote, x.entrada
      FROM nfe_campo_leiaute_vigente m JOIN nfe_campo_xml_vigente x
        ON x.caminho=m.caminho AND x.natureza=m.tipo_ocorrencia AND x.evento='' AND x.tag=m.campo
      WHERE m.caminho<>'' AND m.tipo_ocorrencia IN ('elemento','atributo')`);
    if (vistas.has('nfe_campo_xml') && vistas.has('nfe_cronograma')) db.exec(`CREATE VIEW nfe_campo_evento_cronograma AS
      SELECT x.chave AS chave_xsd, x.evento, c.* FROM nfe_campo_xml_vigente x
      JOIN nfe_cronograma_vigente c ON c.tipo='evento' AND c.codigo=x.evento WHERE x.evento<>''`);
    if (vistas.has('nfe_dominio')) db.exec('CREATE INDEX nfe_dominio_codigo ON nfe_dominio (tabela,codigo,subcodigo)');
    if (vistas.has('cte_regra')) db.exec('CREATE INDEX cte_regra_cstat ON cte_regra (cstat,modelos); CREATE INDEX cte_regra_evento ON cte_regra (evento)');
    if (vistas.has('cte_mensagem')) db.exec('CREATE INDEX cte_mensagem_cstat ON cte_mensagem (cstat,modelos)');
    if (vistas.has('cte_campo_xml')) db.exec('CREATE INDEX cte_campo_xml_tag ON cte_campo_xml (tag,modelos); CREATE INDEX cte_campo_xml_evento ON cte_campo_xml (evento)');
    if (vistas.has('cte_campo_leiaute')) db.exec('CREATE INDEX cte_campo_leiaute_campo ON cte_campo_leiaute (campo,modelos)');
    if (vistas.has('cte_evento')) db.exec('CREATE INDEX cte_evento_codigo ON cte_evento (evento)');
    if (vistas.has('dfe_regra')) db.exec('CREATE INDEX dfe_regra_cstat ON dfe_regra (documento,cstat,variante); CREATE INDEX dfe_regra_evento ON dfe_regra (documento,evento)');
    if (vistas.has('dfe_mensagem')) db.exec('CREATE INDEX dfe_mensagem_cstat ON dfe_mensagem (documento,cstat,variante)');
    if (vistas.has('dfe_campo_xml')) db.exec('CREATE INDEX dfe_campo_xml_tag ON dfe_campo_xml (documento,tag,variante); CREATE INDEX dfe_campo_xml_evento ON dfe_campo_xml (documento,evento)');
    if (vistas.has('dfe_campo_leiaute')) db.exec('CREATE INDEX dfe_campo_leiaute_tag ON dfe_campo_leiaute (documento,campo,variante)');
    if (vistas.has('dfe_evento')) db.exec('CREATE INDEX dfe_evento_codigo ON dfe_evento (documento,evento)');
    if (vistas.has('dfe_entrada_xml')) db.exec('CREATE INDEX dfe_entrada_xml_estado ON dfe_entrada_xml (documento,estado)');
    if (vistas.has('dfe_ato')) db.exec('CREATE INDEX dfe_ato_documento ON dfe_ato (documento,tipo,publicacao)');
    if (vistas.has('rtc_erro')) db.exec('CREATE INDEX rtc_erro_codigo ON rtc_erro (codigo)');
    if (vistas.has('dere_campo')) db.exec('CREATE INDEX dere_campo_tag ON dere_campo (tag,versao,evento)');
    if (vistas.has('dere_codtrib')) db.exec('CREATE INDEX dere_codtrib_codigo ON dere_codtrib (codigo,versao)');
    if (vistas.has('dere_erro')) db.exec('CREATE INDEX dere_erro_codigo ON dere_erro (codigo,versao)');
    if (vistas.has('dere_evento')) db.exec('CREATE INDEX dere_evento_codigo ON dere_evento (evento,versao)');
    if (vistas.has('dere_tabela')) db.exec('CREATE INDEX dere_tabela_codigo ON dere_tabela (tabela,versao)');
    if (vistas.has('dere_campo_xml')) db.exec('CREATE INDEX dere_campo_xml_tag ON dere_campo_xml (tag,pacote)');
    if (vistas.has('dere_versao_xml')) db.exec('CREATE INDEX dere_versao_xml_data ON dere_versao_xml (data_indice,esquema)');
    if (vistas.has('esocial_tabela')) db.exec('CREATE INDEX esocial_tabela_codigo ON esocial_tabela (tabela,edicao)');
    if (vistas.has('esocial_item')) db.exec('CREATE INDEX esocial_item_codigo ON esocial_item (tabela,codigo,edicao)');
    if (vistas.has('esocial_fpas')) db.exec('CREATE INDEX esocial_fpas_codigo ON esocial_fpas (codigo_fpas,edicao)');
    if (vistas.has('esocial_relacao')) db.exec('CREATE INDEX esocial_relacao_codigo ON esocial_relacao (tabela,codigo,edicao)');
    if (vistas.has('reinf_item')) db.exec('CREATE INDEX reinf_item_codigo ON reinf_item (tabela,codigo,edicao)');
    if (vistas.has('efd_ajuste')) db.exec('CREATE INDEX efd_ajuste_codigo ON efd_ajuste (uf,codigo)');
    if (vistas.has('mit_leiaute')) db.exec('CREATE INDEX mit_leiaute_campo ON mit_leiaute (campo,edicao)');
    if (vistas.has('mit_esquema_campo')) db.exec('CREATE INDEX mit_esquema_campo_nome ON mit_esquema_campo (campo,caminho)');
    criarReferenciasTransversais(db, vistas);
    if (vistas.has('nfe_dominio') && vistas.has('municipio')) db.exec(`CREATE VIEW nfe_cmun_ibge AS
      SELECT d.*, m.codigo_ibge, m.nome AS nome_ibge, m.uf AS uf_ibge FROM nfe_dominio_vigente d
      LEFT JOIN municipio_vigente m ON m.codigo_ibge=d.codigo WHERE d.tabela='cmun'`);

    const dirAt = join(o.dadosDir, '_atualizacoes');
    if (existsSync(dirAt)) {
      for (const nome of readdirSync(dirAt).filter((n) => n.endsWith('.json')).sort()) {
        const j = JSON.parse(readFileSync(join(dirAt, nome), { encoding: 'utf8' })) as { data: string; diffs: Diff[] };
        inserir(
          db,
          'atualizacoes',
          ['data', 'tabela', 'incluidos', 'alterados', 'excluidos', 'json'],
          j.diffs.map((d) => ({
            data: j.data,
            tabela: d.tabela,
            incluidos: d.incluidos.length + d.reabertos.length,
            alterados: d.alterados.length,
            excluidos: d.excluidos.length,
            json: JSON.stringify(d),
          })),
        );
      }
    }

    const fontes = Object.values(lerFontes(o.dadosDir));
    inserir(db, 'fontes', ['id', 'nome', 'orgao', 'url', 'formato', 'ultimo_hash', 'ultima_coleta', 'ultima_mudanca', 'situacao', 'mensagem', 'registros'], fontes as unknown as Record<string, unknown>[]);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  } finally {
    db.close();
  }
}
