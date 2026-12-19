import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import { CAMPOS_CONTROLE, escreverCsv, gravarFontes, type DefinicaoTabela } from '@indagatrix/nucleo';
import { gerarBase } from '../src/gerar.ts';

type Ncm = { codigo: string; descricao: string };
type Tipi = { ncm: string; ex: string; aliquota: string };
const ncm: DefinicaoTabela<Ncm> = {
  nome: 'ncm', arquivo: () => 'ncm.csv', campos: ['codigo', 'descricao'],
  esquema: z.object({ codigo: z.string(), descricao: z.string() }), chave: (r) => r.codigo,
};
const tipi: DefinicaoTabela<Tipi> = {
  nome: 'tipi', arquivo: () => 'tipi.csv', campos: ['ncm', 'ex', 'aliquota'],
  esquema: z.object({ ncm: z.string(), ex: z.string(), aliquota: z.string() }), chave: (r) => `${r.ncm}+${r.ex}`,
};
const comex: DefinicaoTabela<{ ncm: string; valor: string }> = {
  nome: 'comexstat', arquivo: () => 'x', campos: ['ncm', 'valor'], estatistica: true,
  esquema: z.object({ ncm: z.string(), valor: z.string() }), chave: (r) => r.ncm,
};

const ctl = (chave: string, extra: Record<string, string> = {}) => ({
  chave, vigencia_inicio: '', vigencia_fim: '', ato: '', visto_em: '2026-12-01', visto_ate: '', fonte: 'f', ...extra,
});

function preparar() {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-'));
  const dados = join(raiz, 'dados');
  escreverCsv(join(dados, 'ncm.csv'), [...CAMPOS_CONTROLE, 'codigo', 'descricao'], [
    { ...ctl('22030000'), codigo: '22030000', descricao: 'Cervejas' },
    { ...ctl('22041000'), codigo: '22041000', descricao: 'Espumantes' },
    { ...ctl('22042100', { visto_ate: '2026-12-10' }), codigo: '22042100', descricao: 'Extinto' },
  ]);
  escreverCsv(join(dados, 'tipi.csv'), [...CAMPOS_CONTROLE, 'ncm', 'ex', 'aliquota'], [
    { ...ctl('22030000+', { vigencia_fim: '2026-12-31', visto_ate: '2026-12-19' }), ncm: '22030000', ex: '', aliquota: '3.9' },
    { ...ctl('22030000+', { vigencia_inicio: '2027-01-01', visto_em: '2026-12-19' }), ncm: '22030000', ex: '', aliquota: '5' },
  ]);
  mkdirSync(join(dados, '_atualizacoes'));
  writeFileSync(join(dados, '_atualizacoes', '2026-12-19.json'), JSON.stringify({
    data: '2026-12-19', fontes: ['f'],
    diffs: [
      { tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: ['22042100'], reabertos: [] },
      { tabela: 'tipi', incluidos: [], alterados: [{ chave: '22030000+', campos: ['aliquota'] }], excluidos: [], reabertos: [] },
    ],
  }));
  gravarFontes(dados, { f: { id: 'f', nome: 'F', orgao: 'O', url: 'u', formato: 'json', ultimo_hash: 'h', ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao: 'falhou', mensagem: 'HTTP 503', registros: 2 } });
  const est = join(raiz, 'saida', 'estatistica');
  mkdirSync(est, { recursive: true });
  writeFileSync(join(est, 'comexstat.json'), JSON.stringify({ registros: [{ ncm: '22030000', valor: '10' }] }));
  const saida = join(raiz, 'saida', 'indagatrix.sqlite');
  gerarBase({ dadosDir: dados, saida, hoje: '2026-12-19', tabelas: [ncm, tipi, comex], estatisticaDir: est });
  return new DatabaseSync(saida, { readOnly: true });
}

describe('gerarBase', () => {
  const db = preparar();
  const um = (sql: string) => Object.values(db.prepare(sql).get() as object)[0];

  test('visão vigente conta só as versões em vigor hoje', () => {
    expect(um('SELECT count(*) FROM ncm_vigente')).toBe(2);
    expect(um('SELECT count(*) FROM ncm')).toBe(3);
  });

  test('vigência futura aparece em _futuro e não em _vigente', () => {
    expect(um("SELECT aliquota FROM tipi_vigente WHERE chave = '22030000+'")).toBe('3.9');
    expect(um("SELECT aliquota FROM tipi_futuro WHERE chave = '22030000+'")).toBe('5');
    expect(um('SELECT count(*) FROM tipi_futuro')).toBe(1);
  });

  test('colunas efetivas calculadas', () => {
    expect(db.prepare("SELECT efetivo_inicio, efetivo_fim FROM ncm WHERE chave = '22042100'").get()).toEqual({ efetivo_inicio: '2026-12-01', efetivo_fim: '2026-12-09' });
  });

  test('atualizacoes tem uma linha por tabela do JSON', () => {
    expect(db.prepare('SELECT data, tabela, incluidos, alterados, excluidos FROM atualizacoes ORDER BY tabela').all()).toEqual([
      { data: '2026-12-19', tabela: 'ncm', incluidos: 1, alterados: 0, excluidos: 1 },
      { data: '2026-12-19', tabela: 'tipi', incluidos: 0, alterados: 1, excluidos: 0 },
    ]);
  });

  test('fontes e estatística carregadas', () => {
    expect(db.prepare('SELECT id, situacao, mensagem FROM fontes').get()).toEqual({ id: 'f', situacao: 'falhou', mensagem: 'HTTP 503' });
    expect(um('SELECT valor FROM comexstat')).toBe('10');
    expect(um("SELECT valor FROM meta WHERE chave = 'hoje'")).toBe('2026-12-19');
  });
});
