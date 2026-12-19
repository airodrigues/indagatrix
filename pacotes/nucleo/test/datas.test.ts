import { describe, expect, test } from 'vitest';
import { diaAnterior, hojeBrasilia } from '../src/datas.ts';

describe('datas', () => {
  test('hojeBrasilia usa o fuso de Brasília', () => {
    expect(hojeBrasilia(new Date('2026-12-20T02:30:00Z'))).toBe('2026-12-19');
  });
  test('diaAnterior atravessa o ano', () => {
    expect(diaAnterior('2027-01-01')).toBe('2026-12-31');
  });
  test('diaAnterior conhece o ano bissexto', () => {
    expect(diaAnterior('2028-03-01')).toBe('2028-02-29');
  });
});
