import { readFileSync } from 'node:fs';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { cclasstrib, cst } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorSvrsCclassTrib } from '../../src/fontes/svrs-cclasstrib.ts';

const html = readFileSync(new URL('../fixtures/svrs-cclasstrib/bruto.html', import.meta.url), 'utf8');
const dados = () => JSON.parse(/var dadosOriginais\s*=\s*(\[[\s\S]*?\]);\s*var dadosFiltrados/.exec(html)![1]!);
const pagina = (registros: unknown) => `<html><body><script>var dadosOriginais = ${JSON.stringify(registros)}; var dadosFiltrados = [...dadosOriginais];</script></body></html>`;
const extrair = (texto = html) => importadorSvrsCclassTrib.extrair(
  { bytes: new TextEncoder().encode(texto), url: 'fixture:svrs-cclasstrib', extensao: 'html' },
  { hoje: '2026-12-19', dadosDir: '' },
);

test('integra os CST com a partição IBS/CBS, indicadores e múltiplas classificações do mesmo CST', async () => {
  const r = await extrair();
  expect(r.rejeitados).toEqual([]);
  expect(r.tabelas.cst).toHaveLength(5);
  expect(r.tabelas.cst_ibs_cbs).toHaveLength(5);
  expect(r.tabelas.cclasstrib).toHaveLength(9);
  const c = r.tabelas.cst!.find((l) => l.dados.codigo === '000')!;
  expect(c.dados).toMatchObject({ sistema: 'ibs-cbs', tabela: 'situacao', descricao: 'Tributação integral', inicio: '2025-05-01' });
  expect(cst.arquivo(cst.esquema.parse(c.dados))).toBe('cst-ibs-cbs.csv');
  expect(r.tabelas.cst_ibs_cbs!.find((l) => l.dados.codigo === '000')).toMatchObject({
    vigencia_inicio: '2025-05-01', dados: { ind_exige_trib: 'sim', ind_monofasica: 'nao', publicacao_fonte: '2025-05-12T00:00:00' },
  });
  const classes = r.tabelas.cclasstrib!;
  expect(classes.filter((l) => l.dados.cst === '000').map((l) => l.dados.codigo)).toEqual(['000001', '000002']);
  expect(classes.find((l) => l.dados.codigo === '000001')).toMatchObject({
    dados: { cst: '000', reducao_ibs: '0', reducao_cbs: '0', tipo_aliquota: '2', ind_nfe: 'sim', ind_nfe_abi: 'nao', nro_anexo: '', tipo_doacao: '2' },
    vigencia_inicio: '2025-05-05', ato: 'Lei Complementar nº 214/2025, art. 4',
  });
  expect(classes.find((l) => l.dados.codigo === '000002')).toMatchObject({ dados: { tipo_doacao: '0', ind_nfse_via: 'sim', ind_nfe: 'nao', nro_anexo: '90111' } });
  expect(classes.find((l) => l.dados.codigo === '200003')).toMatchObject({ dados: { reducao_ibs: '100', reducao_cbs: '100', nro_anexo: '1' } });
  expect(classes.find((l) => l.dados.codigo === '410022')).toMatchObject({ vigencia_inicio: '2025-09-30', dados: { inicio_fonte: '2025-09-30T15:52:36.277' } });
  expect(classes.find((l) => l.dados.codigo === '410999')?.dados.ind_dir).toBe('sim');
  expect(classes.find((l) => l.dados.codigo === '620003')?.dados.ind_mono_dif).toBe('sim');
});

test('mantém zero, false e null distintos; preserva textos, endereço legal e datas originais', async () => {
  const a = dados();
  const x = a[0].ClassificacoesTributarias[0];
  x.PercRedIbs = null;
  x.IndNfe = null;
  x.TipoDoacao = 0;
  x.TexUrlLegislacao += '\r\n';
  x.TexRegIbs = 'Texto oficial de teste.  \r\nOutra linha.';
  const r = await extrair(pagina(a));
  const l = r.tabelas.cclasstrib!.find((q) => q.dados.codigo === '000001')!;
  expect(l.dados).toMatchObject({ reducao_ibs: '', reducao_cbs: '0', ind_nfe: '', ind_nfe_abi: 'nao', tipo_doacao: '0', texto_reg_ibs: 'Texto oficial de teste.\nOutra linha.', url_legislacao: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm#art4' });
});

test('versões sucessivas e futuras permanecem separadas; a redação encerrada sai da visão vigente', async () => {
  const a = dados();
  const anterior = a[0].ClassificacoesTributarias[0];
  anterior.DthFimVig = '2026-12-31T00:00:00';
  a[0].ClassificacoesTributarias.push({ ...anterior, DthIniVig: '2027-01-01T00:00:00', DthFimVig: null });
  const r = await extrair(pagina(a));
  const linhas = r.tabelas.cclasstrib!.map((l) => ({ ...l, dados: cclasstrib.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(cclasstrib, [], linhas, '2026-12-19', 'svrs-cclasstrib');
  expect(registros.filter((l) => l.codigo === '000001')).toHaveLength(2);
  expect(vigenteEm(registros, '2026-12-19').find((l) => l.codigo === '000001')?.inicio).toBe('2025-05-05');
  expect(vigenteEm(registros, '2027-01-01').find((l) => l.codigo === '000001')?.inicio).toBe('2027-01-01');
  expect(vigenteEm(registros, '2026-12-19').some((l) => l.codigo === '220001')).toBe(false);
});

test('CST futuro e suas classificações são conservados na coleta', async () => {
  const a = dados();
  const novo = a.find((l: { Cst: string }) => l.Cst === '620');
  novo.DthIniVig = '2027-01-01T00:00:00';
  for (const x of novo.ClassificacoesTributarias) {
    x.DthIniVig = novo.DthIniVig;
    x.CstNavigation.DthIniVig = novo.DthIniVig;
  }
  const r = await extrair(pagina(a));
  const linhas = r.tabelas.cst!.map((l) => ({ ...l, dados: cst.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(cst, [], linhas, '2026-12-19', 'svrs-cclasstrib');
  expect(vigenteEm(registros, '2026-12-19').some((l) => l.codigo === '620')).toBe(false);
  expect(vigenteEm(registros, '2027-01-01').some((l) => l.codigo === '620')).toBe(true);
  expect(r.tabelas.cclasstrib!.find((l) => l.dados.codigo === '620003')?.vigencia_inicio).toBe('2027-01-01');
});

test('recusa CST ou classificação inválida, vínculo inconsistente e períodos sobrepostos', async () => {
  const a = dados();
  a[0].Cst = '00';
  await expect(extrair(pagina(a))).rejects.toThrow();
  const b = dados();
  b[0].ClassificacoesTributarias[0].CodClassTrib = '00001';
  await expect(extrair(pagina(b))).rejects.toThrow();
  const c = dados();
  c[0].ClassificacoesTributarias[0].Cst = '200';
  await expect(extrair(pagina(c))).rejects.toThrow(/CST|vínculo/i);
  const d = dados();
  d[0].ClassificacoesTributarias[0].CstNavigation.Cst = '200';
  await expect(extrair(pagina(d))).rejects.toThrow(/CST|vínculo/i);
  const e = dados();
  e[0].ClassificacoesTributarias.push({ ...e[0].ClassificacoesTributarias[0], DthIniVig: '2025-06-01T00:00:00' });
  await expect(extrair(pagina(e))).rejects.toThrow(/sobreposição|repetida/i);
});

test('alteração de leiaute falha antes de gravar dados; o script nunca é executado', async () => {
  await expect(extrair(html.replace('var dadosOriginais', 'var outrosDados'))).rejects.toThrow(/dadosOriginais/i);
  await expect(extrair('<script>var dadosOriginais = [(() => 1)()]; var dadosFiltrados = [];</script>')).rejects.toThrow(/JSON/i);
  await expect(extrair(html.replace('</script>', 'throw new Error("script executado");</script>'))).resolves.toMatchObject({ rejeitados: [] });
  const a = dados();
  delete a[0].ClassificacoesTributarias[0].IndNfe;
  await expect(extrair(pagina(a))).rejects.toThrow();
  const b = dados();
  b[0].ClassificacoesTributarias[0].Anexos = {};
  await expect(extrair(pagina(b))).rejects.toThrow();
  const c = dados();
  c[0].ClassificacoesTributarias[0].DthIniVig = '2025-02-30T00:00:00';
  await expect(extrair(pagina(c))).rejects.toThrow();
  const d = dados();
  d.find((l: { Cst: string }) => l.Cst === '410').ClassificacoesTributarias.find((l: { CodClassTrib: string }) => l.CodClassTrib === '410022').DthFimVig = '2025-09-30T00:00:00';
  await expect(extrair(pagina(d))).rejects.toThrow(/invertido/);
});
