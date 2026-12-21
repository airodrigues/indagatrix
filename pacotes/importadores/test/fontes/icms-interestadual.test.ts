import { expect, test } from 'vitest';
import { gerarIcmsInterestadual, importadorIcmsInterestadual } from '../../src/fontes/icms-interestadual.ts';

const dados = gerarIcmsInterestadual().tabelas;
const taxas = dados.icms_interestadual!;
const hoje = '2026-12-21';
const vigentes = taxas.filter(r => r.vigencia_inicio! <= hoje && (!r.vigencia_fim || r.vigencia_fim >= hoje));
const achar = (origem: string, destino: string, regra: string, dia = hoje) =>
  taxas.find(r => r.dados.origem === origem && r.dados.destino === destino && r.dados.regra === regra &&
    r.vigencia_inicio! <= dia && (!r.vigencia_fim || dia <= r.vigencia_fim));

test('matriz interestadual nominal cobre 27 UFs, sem pares internos', () => {
  const regional = vigentes.filter(r => r.dados.regra === 'regional');
  expect(regional).toHaveLength(702);
  expect(new Set(regional.map(r => r.dados.origem))).toHaveLength(27);
  expect(new Set(regional.map(r => r.dados.destino))).toHaveLength(27);
  expect(regional.filter(r => r.dados.aliquota === '7')).toHaveLength(126);
  expect(regional.filter(r => r.dados.aliquota === '12')).toHaveLength(576);
  expect(taxas.every(r => r.dados.origem !== r.dados.destino)).toBe(true);
  expect(achar('SP', 'ES', 'regional')?.dados.aliquota).toBe('7');
  expect(achar('ES', 'BA', 'regional')?.dados.aliquota).toBe('12');
  expect(achar('ES', 'SP', 'regional')?.dados.aliquota).toBe('12');
  expect(achar('SP', 'MG', 'regional')?.dados.aliquota).toBe('12');
  expect(achar('DF', 'TO', 'regional')?.dados.aliquota).toBe('12');
  expect(achar('SP', 'BA', 'regional', '1989-12-31')?.dados.aliquota).toBe('8');
  expect(achar('SP', 'BA', 'regional', '1990-01-01')?.dados.aliquota).toBe('7');
  expect(achar('SP', 'BA', 'regional', '1989-05-31')).toBeUndefined();
});

test('as hipóteses de 4% possuem identidade, intervalo e exceções explícitas', () => {
  for (const regra of ['importado-sem-industrializacao', 'importado-industrializado-ci', 'aereo-carga']) {
    expect(vigentes.filter(r => r.dados.regra === regra)).toHaveLength(702);
    expect(achar('SP', 'BA', regra)?.dados.aliquota).toBe('4');
  }
  expect(achar('SP', 'BA', 'importado-industrializado-ci', '2012-12-31')).toBeUndefined();
  const regras = dados.icms_interestadual_regra!;
  expect(regras.find(r => r.dados.codigo === 'importado-industrializado-ci')?.dados).toMatchObject({ operador: '>', valor: '40', unidade: 'percentual' });
  for (const codigo of ['lessin', 'ppb', 'gas-natural-importado', 'aereo-passageiro', 'energia-petroleo', 'combustiveis-monofasicos']) {
    expect(regras.some(r => r.dados.codigo === codigo)).toBe(true);
  }
  expect(regras.find(r => r.dados.codigo === 'aereo-passageiro')?.dados.valor).toBe('');
});

test('DIFAL mantém responsabilidade, bases, partilha, FCP e efeitos futuros distintos', () => {
  const p = dados.difal_parametro!;
  expect(p.find(r => r.dados.codigo === 'responsavel-contribuinte')?.dados.valor).toBe('destinatario');
  expect(p.find(r => r.dados.codigo === 'responsavel-nao-contribuinte' && r.vigencia_inicio === '2022-04-05')?.dados.valor).toBe('remetente-ou-prestador');
  expect(p.find(r => r.dados.codigo === 'base-contribuinte')?.dados.valor).toBe('origem-e-destino');
  expect(p.find(r => r.dados.codigo === 'base-nao-contribuinte')?.dados.valor).toBe('unica');
  expect(p.find(r => r.dados.codigo === 'fcp-limite')?.dados).toMatchObject({ valor: '2', unidade: 'pontos-percentuais', operador: '<=' });
  expect(p.find(r => r.dados.codigo === 'partilha-destino' && r.vigencia_inicio === '2016-01-01')?.dados.valor).toBe('40');
  expect(p.find(r => r.dados.codigo === 'base-inclui-is')?.vigencia_inicio).toBe('2027-01-01');
  expect(p.some(r => r.dados.codigo === 'modulacao-tema-1266')).toBe(true);
});

test('coleta incompleta ou adulterada é recusada', async () => {
  await expect(importadorIcmsInterestadual.extrair({ bytes: Buffer.from('{}'), url: 'fixture:', extensao: 'json' }, { hoje, dadosDir: 'dados' })).rejects.toThrow();
});
