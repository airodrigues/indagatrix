import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { efetivo, lerCsv, lerFontes, type Controle, type Data, type DefinicaoTabela, type Diff } from '@indagatrix/nucleo';
import { colunasVersionadas, ddlVersionada, DDL_GERAL, id } from './esquema.ts';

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
      const linhas = arquivos.flatMap((arquivo) => lerCsv(join(o.dadosDir, arquivo))).map((r) => {
        const e = efetivo(r as Controle);
        return { ...r, efetivo_inicio: e.inicio, efetivo_fim: e.fim };
      });
      inserir(db, def.nome, colunasVersionadas(def), linhas);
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
    if (vistas.has('is_ncm')) db.exec('CREATE INDEX is_ncm_codigo ON is_ncm (ncm)');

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
