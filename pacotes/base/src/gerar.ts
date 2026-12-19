import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { efetivo, lerCsv, lerFontes, type Controle, type Data, type DefinicaoTabela, type Diff } from '@indagatrix/nucleo';
import { colunasVersionadas, ddlEstatistica, ddlVersionada, DDL_GERAL, id } from './esquema.ts';

export interface OpcoesBase {
  dadosDir: string;
  saida: string;
  hoje: Data;
  tabelas: DefinicaoTabela<any>[];
  estatisticaDir: string;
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
      if (def.estatistica) {
        for (const sql of ddlEstatistica(def)) db.exec(sql);
        const arq = join(o.estatisticaDir, `${def.nome}.json`);
        if (existsSync(arq)) {
          const j = JSON.parse(readFileSync(arq, { encoding: 'utf8' })) as { registros: Record<string, string>[] };
          inserir(db, def.nome, def.campos, j.registros);
        }
        continue;
      }
      for (const sql of ddlVersionada(def, o.hoje)) db.exec(sql);
      const linhas = lerCsv(join(o.dadosDir, def.arquivo({}))).map((r) => {
        const e = efetivo(r as Controle);
        return { ...r, efetivo_inicio: e.inicio, efetivo_fim: e.fim };
      });
      inserir(db, def.nome, colunasVersionadas(def), linhas);
    }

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
