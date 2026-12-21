import { expect, test } from 'vitest';
import { ufsBrasil } from '@indagatrix/tabelas';
import { interpretarFcpPortal, extrairFcpPortal, gerarFcpUf, manuaisFcp, validarFcp } from '../../src/fontes/fcp.ts';

test('observação do portal distingue vazio, zero explícito, faixa e adicional incorporado', () => {
  expect(interpretarFcpPortal('')).toMatchObject({ estado: 'nao-informado', percentual: '' });
  expect(interpretarFcpPortal('0%')).toMatchObject({ estado: 'percentual', percentual: '0' });
  expect(interpretarFcpPortal('1% ou 2%')).toMatchObject({ estado: 'texto', percentual: '' });
  expect(interpretarFcpPortal('Não se aplica')).toMatchObject({ estado: 'nao-aplica', percentual: '' });
  expect(interpretarFcpPortal('2% já incluído na alíquota interna')).toMatchObject({ estado: 'percentual', percentual: '2', incorporado: 'sim' });
});

test('portal incompleto não pode encerrar observações estaduais', () => {
  expect(() => extrairFcpPortal('<html><body>Portal indisponível</body></html>')).toThrow();
});

test('alíquota adicional e vigência são próprias, inclusive ST e DIFAL expressos', () => {
  const sp = gerarFcpUf('SP').tabelas.fcp!;
  expect(sp.some(l => l.dados.modalidade === 'st' && l.dados.percentual === '2')).toBe(true);
  expect(sp.some(l => l.dados.modalidade === 'difal' && l.dados.percentual === '2')).toBe(true);
  expect(sp.every(l => validarFcp(l.dados) === null)).toBe(true);
  expect(validarFcp({...sp[0]!.dados, percentual:'3'})).toBeTruthy();
  expect(validarFcp({...sp[0]!.dados, percentual:''})).toBeTruthy();
  expect(manuaisFcp).toHaveLength(27);
});

test('todas as UFs têm revisão explícita, sem confundir observação com ato', () => {
  for (const uf of ufsBrasil) {
    const t = gerarFcpUf(uf).tabelas;
    expect(t.fcp!.every(l => l.dados.uf === uf)).toBe(true);
    expect(t.beneficio_estadual!.every(l => l.dados.uf === uf)).toBe(true);
  }
  expect(gerarFcpUf('PE').tabelas.fcp!.every(l => l.dados.incorporado === 'sim')).toBe(true);
  expect(gerarFcpUf('AC').tabelas.fcp).toEqual([]);
  expect(gerarFcpUf('AM').tabelas.fcp!.some(l => l.dados.modalidade === 'interestadual')).toBe(true);
  expect(gerarFcpUf('MG').tabelas.beneficio_estadual!.some(l => l.dados.cbenef === 'MG10000009')).toBe(true);
});
