import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import type { DefinicaoTabela } from '../src/tabela.ts';
import {
  aplicarColeta,
  ErroEncolhimento,
  proximaVersao,
  vigenteEm,
  type Coletado,
  type Registro,
} from '../src/vigencia.ts';

type Ncm = { codigo: string; descricao: string };
const def: DefinicaoTabela<Ncm> = {
  nome: 'ncm',
  arquivo: () => 'ncm.csv',
  campos: ['codigo', 'descricao'],
  esquema: z.object({ codigo: z.string(), descricao: z.string() }),
  chave: (r) => r.codigo,
};
const col = (codigo: string, descricao: string, extra: Partial<Coletado<Ncm>> = {}): Coletado<Ncm> => ({
  dados: { codigo, descricao },
  ...extra,
});

describe('aplicarColeta', () => {
  test('inclusão', () => {
    const { registros, diff } = aplicarColeta(def, [], [col('22030000', 'Cervejas')], '2026-12-19', 'siscomex-ncm');
    expect(registros).toEqual([
      {
        chave: '22030000',
        vigencia_inicio: '',
        vigencia_fim: '',
        ato: '',
        visto_em: '2026-12-19',
        visto_ate: '',
        fonte: 'siscomex-ncm',
        codigo: '22030000',
        descricao: 'Cervejas',
      },
    ]);
    expect(diff).toEqual({ tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: [], reabertos: [] });
  });

  test('sem mudança: registros idênticos, diff vazio', () => {
    const r1 = aplicarColeta(def, [], [col('22030000', 'Cervejas')], '2026-12-19', 'f').registros;
    const { registros, diff } = aplicarColeta(def, r1, [col('22030000', 'Cervejas')], '2026-12-20', 'f');
    expect(registros).toEqual(r1);
    expect(diff).toEqual({ tabela: 'ncm', incluidos: [], alterados: [], excluidos: [], reabertos: [] });
  });

  test('alteração de descrição fecha a antiga e abre nova', () => {
    const r1 = aplicarColeta(def, [], [col('22030000', 'Cervejas')], '2026-12-19', 'f').registros;
    const { registros, diff } = aplicarColeta(def, r1, [col('22030000', 'Cervejas de malte')], '2026-12-20', 'f');
    expect(registros).toHaveLength(2);
    expect(registros[0]).toMatchObject({ descricao: 'Cervejas', visto_em: '2026-12-19', visto_ate: '2026-12-20' });
    expect(registros[1]).toMatchObject({ descricao: 'Cervejas de malte', visto_em: '2026-12-20', visto_ate: '' });
    expect(diff.alterados).toEqual([{ chave: '22030000', campos: ['descricao'] }]);
  });

  test('alteração com vigência futura', () => {
    const r1 = aplicarColeta(def, [], [col('22030000', 'Cervejas')], '2026-12-01', 'f').registros;
    const { registros, diff } = aplicarColeta(
      def,
      r1,
      [col('22030000', 'Cervejas de malte', { vigencia_inicio: '2027-01-01', ato: 'Resolução X' })],
      '2026-12-19',
      'f',
    );
    expect(registros[0]).toMatchObject({ descricao: 'Cervejas', vigencia_fim: '2026-12-31', visto_ate: '2026-12-19' });
    expect(registros[1]).toMatchObject({ descricao: 'Cervejas de malte', vigencia_inicio: '2027-01-01', visto_em: '2026-12-19' });
    expect(diff.alterados[0]?.campos).toEqual(expect.arrayContaining(['descricao', 'ato', 'vigencia_inicio']));
    expect(vigenteEm(registros, '2026-12-31').map((r) => r.descricao)).toEqual(['Cervejas']);
    expect(vigenteEm(registros, '2027-01-01').map((r) => r.descricao)).toEqual(['Cervejas de malte']);
    expect(proximaVersao(registros, '22030000', '2026-12-19')?.descricao).toBe('Cervejas de malte');
  });

  test('intervalo futuro impossível permanece histórico sem ser anunciado', () => {
    const { registros } = aplicarColeta(def, [], [
      col('22030000', 'Versão com datas incompatíveis', { vigencia_inicio: '2027-02-01', vigencia_fim: '2027-01-01' }),
    ], '2026-12-19', 'f');
    expect(registros).toHaveLength(1);
    expect(proximaVersao(registros, '22030000', '2026-12-19')).toBeUndefined();
    expect(vigenteEm(registros, '2027-02-01')).toEqual([]);
  });

  test('exclusão fecha, não apaga', () => {
    const r1 = aplicarColeta(def, [], [col('22030000', 'Cervejas'), col('22041000', 'Espumantes')], '2026-12-19', 'f').registros;
    const lim = { ...def, limiteEncolhimento: 0.6 };
    const { registros, diff } = aplicarColeta(lim, r1, [col('22030000', 'Cervejas')], '2026-12-20', 'f');
    expect(registros).toHaveLength(2);
    expect(registros.find((r) => r.chave === '22041000')).toMatchObject({ visto_ate: '2026-12-20' });
    expect(diff.excluidos).toEqual(['22041000']);
  });

  test('some e volta: duas versões e intervalo de ausência', () => {
    const lim = { ...def, limiteEncolhimento: 0.6 };
    const base = [col('11111111', 'Outro')];
    const r1 = aplicarColeta(lim, [], [col('22030000', 'Cervejas'), ...base], '2026-12-01', 'f').registros;
    const r2 = aplicarColeta(lim, r1, base, '2026-12-19', 'f').registros;
    const { registros, diff } = aplicarColeta(lim, r2, [col('22030000', 'Cervejas'), ...base], '2027-02-01', 'f');
    const versoes = registros.filter((r) => r.chave === '22030000');
    expect(versoes).toHaveLength(2);
    expect(versoes[0]).toMatchObject({ visto_em: '2026-12-01', visto_ate: '2026-12-19' });
    expect(versoes[1]).toMatchObject({ visto_em: '2027-02-01', visto_ate: '' });
    expect(diff.reabertos).toEqual(['22030000']);
    expect(diff.incluidos).toEqual([]);
    expect(vigenteEm(registros, '2027-01-15').filter((r) => r.chave === '22030000')).toEqual([]);
  });

  const cem = (n: number) => Array.from({ length: n }, (_, i) => col(String(i).padStart(8, '0'), `d${i}`));

  test('100 abertas e 94 coletadas → ErroEncolhimento', () => {
    const r1 = aplicarColeta(def, [], cem(100), '2026-12-19', 'f').registros;
    expect(() => aplicarColeta(def, r1, cem(94), '2026-12-20', 'f')).toThrow(ErroEncolhimento);
  });

  test('100 abertas e 95 coletadas → aceita', () => {
    const r1 = aplicarColeta(def, [], cem(100), '2026-12-19', 'f').registros;
    const { diff } = aplicarColeta(def, r1, cem(95), '2026-12-20', 'f');
    expect(diff.excluidos).toHaveLength(5);
  });

  test('saída ordenada por chave e visto_em', () => {
    const { registros } = aplicarColeta(def, [], [col('3', 'c'), col('1', 'a'), col('2', 'b')], '2026-12-19', 'f');
    expect(registros.map((r: Registro<Ncm>) => r.chave)).toEqual(['1', '2', '3']);
  });
});
