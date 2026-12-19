import { beforeAll, describe, expect, test } from 'vitest';
import { gerarBaseTeste } from './base-teste.ts';
import { abrirBase, cestsDoNcm, filhos, fonte, futuro, historico, irmaosMesmaAliquota, usarBase, vigente } from '../src/lib/dados.ts';

beforeAll(() => usarBase(abrirBase(gerarBaseTeste())));

describe('dados do site', () => {
  test('cestsDoNcm casa por prefixo sem duplicar', () => {
    expect(cestsDoNcm('22021000')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
    expect(cestsDoNcm('22029900')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
  });
  test('vigente e futuro: TEC de hoje e a de 2027', () => {
    expect(vigente<{ aliquota_ii: string }>('tec', '22030000')?.aliquota_ii).toBe('20');
    expect(futuro<{ aliquota_ii: string; vigencia_inicio: string }>('tec', '22030000')).toMatchObject({ aliquota_ii: '16', vigencia_inicio: '2027-01-01' });
    expect(futuro<{ aliquota: string }>('tipi', '22030000+')?.aliquota).toBe('5');
    expect(futuro('tec', '22021000')).toBeUndefined();
  });
  test('histórico em ordem cronológica', () => {
    expect(historico('tec', '22030000').map((r) => r.aliquota_ii)).toEqual(['20', '16']);
  });
  test('fonte, filhos e irmãos com a mesma alíquota', () => {
    expect(fonte('camex-tec').nome).toBe('Tarifa Externa Comum');
    expect(() => fonte('nao-existe')).toThrow();
    expect(filhos('22').map((f) => f.codigo)).toEqual(['2202', '22030000']);
    expect(filhos('2202').map((f) => f.codigo)).toEqual(['22021000', '22029900']);
    expect(irmaosMesmaAliquota('22021000', 5)).toEqual(['22030000']);
  });
  test('código extinto não está vigente mas tem histórico', () => {
    expect(vigente('ncm', '22049999')).toBeUndefined();
    expect(historico('ncm', '22049999')).toHaveLength(1);
  });
});
