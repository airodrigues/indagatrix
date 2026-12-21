import { expect, test } from 'vitest';
import { gerarIcmsInterno, importadoresIcmsInterno, manuaisIcmsInterno } from '../../src/fontes/icms-interno.ts';

const contexto = { hoje: '2026-12-21', dadosDir: 'dados' };
const modais = { AC: '19', AM: '20', AP: '18', PA: '19', RO: '19.5', RR: '20', TO: '20', DF: '20', GO: '19', MS: '17', MT: '17', AL: '20.5', BA: '20.5', CE: '20', MA: '23', PB: '20', PE: '20.5', PI: '22.5', RN: '20', SE: '19', ES: '17', MG: '18', RJ: '20', SP: '18', PR: '19.5', RS: '17', SC: '17' };

test('cada UF tem uma única regra modal aplicável na data de referência', () => {
  for (const [uf, aliquota] of Object.entries(modais)) {
    const linhas = gerarIcmsInterno(uf).tabelas.icms_interno!;
    const modal = linhas.filter(l => l.dados.tipo === 'modal' &&
      (!l.vigencia_inicio || l.vigencia_inicio <= contexto.hoje) && (!l.vigencia_fim || l.vigencia_fim >= contexto.hoje));
    expect(modal.map(l => l.dados.aliquota)).toEqual([aliquota]);
    expect(linhas.every(l => l.dados.uf === uf && l.ato && l.dados.url_fonte.startsWith('https://'))).toBe(true);
    if (uf === 'MA') {
      expect(linhas.find(l => l.dados.codigo === 'cesta-basica')?.dados).toMatchObject({ natureza: 'regime', aliquota: '' });
    } else {
      expect(linhas.some(l => l.dados.tipo === 'especifica')).toBe(true);
    }
  }
});

test('histórico e futuro preservam intervalos, condições e classificações expressas', () => {
  const ms = gerarIcmsInterno('MS').tabelas.icms_interno!;
  expect(ms.find(l => l.dados.tipo === 'modal' && l.dados.aliquota === '19')?.vigencia_inicio).toBe('2027-03-11');
  expect(ms.find(l => l.dados.tipo === 'modal' && l.dados.aliquota === '17')?.vigencia_fim).toBe('2027-03-10');
  const df = gerarIcmsInterno('DF').tabelas.icms_interno!;
  expect(df.find(l => l.dados.tipo === 'modal' && l.dados.aliquota === '20')?.vigencia_inicio).toBe('2024-01-22');
  expect(df.some(l => l.dados.ncm_fonte.includes('9401.10') && l.dados.descricao.includes('excet'))).toBe(true);
  const ac = gerarIcmsInterno('AC').tabelas.icms_interno!;
  expect(ac.some(l => l.dados.natureza === 'isencao' && l.dados.aliquota === '')).toBe(true);
  expect(ac.find(l => l.dados.tipo === 'modal')?.dados.ncm_fonte).toBe('');
  expect(ac.filter(l => l.dados.codigo.startsWith('cesta-') && l.dados.ncm_fonte)).toHaveLength(24);
  const mt = gerarIcmsInterno('MT').tabelas.icms_interno!;
  expect(mt.find(l => l.dados.codigo === 'joias' && l.dados.aliquota === '35')?.vigencia_fim).toBe('2016-12-31');
  expect(mt.find(l => l.dados.codigo === 'joias' && l.dados.aliquota === '25')?.vigencia_inicio).toBe('2017-01-01');
  expect(mt.find(l => l.dados.codigo === 'microcervejaria')?.dados.condicao).toContain('5.000.000');
  const go = gerarIcmsInterno('GO').tabelas.icms_interno!;
  expect(go.filter(l => l.dados.codigo.startsWith('anexo-i-'))).toHaveLength(74);
  expect(go.find(l => l.dados.codigo === 'anexo-i-2203.00.00')?.dados).toMatchObject({aliquota:'25',ncm_fonte:''});
  const al = gerarIcmsInterno('AL').tabelas.icms_interno!;
  expect(al.find(l => l.dados.codigo === 'cesta-reducao')?.dados).toMatchObject({natureza:'regime',aliquota:''});
  const pi = gerarIcmsInterno('PI').tabelas.icms_interno!;
  expect(pi.find(l => l.dados.codigo === 'cesta-reduzida')?.dados).toMatchObject({aliquota:'12',natureza:'percentual'});
  expect(pi.find(l => l.dados.codigo === 'cesta-isenta')?.dados).toMatchObject({natureza:'isencao',aliquota:''});
  const se = gerarIcmsInterno('SE').tabelas.icms_interno!;
  expect(se.find(l => l.dados.codigo === 'armas')?.dados).toMatchObject({ncm_fonte:'93.01 a 9304',inicio:'2024-01-01'});
  expect(se.find(l => l.dados.codigo === 'remessas-rts')?.dados).toMatchObject({operacao:'importacao',aliquota:'20'});
  const es = gerarIcmsInterno('ES').tabelas.icms_interno!;
  expect(es.find(l => l.dados.codigo === 'vinho-artesanal')?.dados).toMatchObject({aliquota:'17',ncm_fonte:'2204'});
  expect(es.find(l => l.dados.codigo === 'vinho-artesanal')?.dados.condicao).toContain('30.000 litros');
  const mg = gerarIcmsInterno('MG').tabelas.icms_interno!;
  expect(mg.find(l => l.dados.codigo === 'energia-ensino')?.vigencia_fim).toBe('2028-12-31');
  expect(mg.find(l => l.dados.codigo === 'etanol-hidratado-2023')?.vigencia_fim).toBe('2024-02-29');
  const rj = gerarIcmsInterno('RJ').tabelas.icms_interno!;
  expect(rj.find(l => l.dados.tipo === 'modal' && l.dados.aliquota === '20')?.vigencia_inicio).toBe('2024-03-20');
  const pr = gerarIcmsInterno('PR').tabelas.icms_interno!;
  expect(pr.find(l => l.dados.tipo === 'modal' && l.dados.aliquota === '19')?.vigencia_fim).toBe('2024-03-17');
  expect(pr.find(l => l.dados.codigo === 'tabacaria-consumidor')?.dados.condicao).toContain('consumidor final');
  const rs = gerarIcmsInterno('RS').tabelas.icms_interno!;
  expect(rs.find(l => l.dados.codigo === 'refrigerante-2016')?.vigencia_fim).toBe('2023-12-31');
  const sc = gerarIcmsInterno('SC').tabelas.icms_interno!;
  expect(sc.find(l => l.dados.codigo === 'destinacao-contribuinte')?.dados.condicao).toContain('ativo imobilizado');
});

test('fontes isoladas por UF, arquivo incompleto recusado e modelos manuais isolados', async () => {
  expect(importadoresIcmsInterno).toHaveLength(27);
  expect(manuaisIcmsInterno).toHaveLength(27);
  expect(new Set(importadoresIcmsInterno.map(i => i.id)).size).toBe(27);
  await expect(importadoresIcmsInterno[0]!.extrair({ bytes: Buffer.from('{}'), url: 'fixture:', extensao: 'json' }, contexto)).rejects.toThrow();
  const modelo = manuaisIcmsInterno.find(m => m.nomeModelo === 'icms-interno-ac')!;
  const registro = gerarIcmsInterno('MS').tabelas.icms_interno![0]!.dados;
  expect(modelo.validar(registro, contexto)).toMatch(/UF/);
});
