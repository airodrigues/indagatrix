import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { describe, expect, test } from 'vitest';
import { CAMPOS_CONTROLE, escreverCsv } from '@indagatrix/nucleo';
import { importadorManual } from '../src/manual.ts';
import { ufsBrasil } from '@indagatrix/tabelas';
import { manuais } from '../src/registro.ts';

function dadosComNcm(): string {
  const dir = mkdtempSync(join(tmpdir(), 'indagatrix-manuais-'));
  const ctl = { vigencia_inicio: '', vigencia_fim: '', ato: '', visto_em: '2026-12-19', visto_ate: '', fonte: 'siscomex-ncm' };
  escreverCsv(join(dir, 'ncm.csv'), [...CAMPOS_CONTROLE, 'codigo', 'descricao', 'nivel'], [
    { ...ctl, chave: '2203', codigo: '2203', descricao: 'Cervejas de malte.', nivel: 'posicao' },
    { ...ctl, chave: '22030000', codigo: '22030000', descricao: 'Cervejas de malte.', nivel: 'subitem' },
    { ...ctl, chave: '22021000', codigo: '22021000', descricao: 'Águas', nivel: 'subitem' },
  ]);
  return dir;
}

async function planilha(caminho: string, cab: string[], linhas: string[][]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  ws.addRow(cab);
  for (const l of linhas) ws.addRow(l);
  await wb.xlsx.writeFile(caminho);
}

describe('planilhas manuais registradas', () => {
  test('existem para as tabelas que usam planilhas manuais', () => {
    expect(manuais.map((m) => m.nomeModelo ?? m.tabela.nome).sort()).toEqual(['antidumping_ncm', 'cbenef-df', 'cbenef-pr', 'cbenef-rj', 'cbenef-sc', 'cnae-nr04', 'cnae-rat-2010', 'cst', 'efd-ajuste-rr', 'icms-interno-ac', 'icms-interno-al', 'icms-interno-am', 'icms-interno-ap', 'icms-interno-ba', 'icms-interno-ce', 'icms-interno-df', 'icms-interno-es', 'icms-interno-go', 'icms-interno-ma', 'icms-interno-mg', 'icms-interno-ms', 'icms-interno-mt', 'icms-interno-pa', 'icms-interno-pb', 'icms-interno-pe', 'icms-interno-pi', 'icms-interno-pr', 'icms-interno-rj', 'icms-interno-rn', 'icms-interno-ro', 'icms-interno-rr', 'icms-interno-rs', 'icms-interno-sc', 'icms-interno-se', 'icms-interno-sp', 'icms-interno-to', 'issqn_manual', 'monofasico_ncm', 'natureza-juridica', 'nebs', 'nesh', 'servico-municipal-2927408', 'servico-municipal-3106200', 'servico-municipal-3304557', 'servico-municipal-3550308', 'servico-municipal-relacao-2927408', 'servico-municipal-relacao-3106200', 'servico-municipal-relacao-3304557', 'servico-municipal-relacao-3550308-cnae', 'tipi', 'zfm', ...ufsBrasil.flatMap(uf => ['fcp-' + uf.toLowerCase(), 'beneficio-estadual-' + uf.toLowerCase(), 'st-mva-' + uf.toLowerCase()])].sort());
  });

  test('tipi: "NT" preservado, ex-tarifário em linha própria, NCM inexistente recusado', async () => {
    const dados = dadosComNcm();
    mkdirSync(join(dados, 'manuais'));
    const def = manuais.find((m) => m.tabela.nome === 'tipi')!;
    const arquivo = join(dados, 'manuais', 'tipi.xlsx');
    await planilha(arquivo, ['ncm', 'ex', 'aliquota', 'descricao_ex', 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim'], [
      ['22030000', '', 'NT', '', 'Decreto nº 11.158/2022', '', '2022-08-01', ''],
      ['22030000', '01', '3.9', 'Exemplo de ex', 'Decreto nº 11.158/2022', '', '2022-08-01', ''],
      ['99999999', '', '5', '', 'Decreto nº 11.158/2022', '', '2022-08-01', ''],
    ]);
    const imp = importadorManual({ ...def, arquivo });
    const r = await imp.extrair(await imp.baixar({ fetch, hoje: '2026-12-19' }), { hoje: '2026-12-19', dadosDir: dados });
    expect(r.tabelas.tipi!.map((c) => c.dados)).toEqual([
      { ncm: '22030000', ex: '', aliquota: 'NT', descricao_ex: '', descricao: '' },
      { ncm: '22030000', ex: '01', aliquota: '3.9', descricao_ex: 'Exemplo de ex', descricao: '' },
    ]);
    expect(r.rejeitados.map((x) => x.motivo)).toEqual(['NCM 99999999 não existe na tabela ncm']);
    escreverCsv(join(dados, 'tipi.csv'), [...CAMPOS_CONTROLE, ...def.tabela.campos], [
      { chave: '22030000+', fonte: 'rfb-tipi', visto_em: '2026-12-19', visto_ate: '', ncm: '22030000', ex: '', aliquota: '0' },
    ]);
    await expect(imp.extrair(await imp.baixar({ fetch, hoje: '2026-12-19' }), { hoje: '2026-12-19', dadosDir: dados })).rejects.toThrow('há dados oficiais');
  });

  test('monofasico_ncm aceita prefixo existente (2203) e recusa prefixo sem NCM', async () => {
    const dados = dadosComNcm();
    const def = manuais.find((m) => m.tabela.nome === 'monofasico_ncm')!;
    expect(def.validar({ ncm_prefixo: '2203', regime: 'x', lei: 'Lei nº 10.833/2003', artigo: '' }, { dadosDir: dados })).toBeNull();
    expect(def.validar({ ncm_prefixo: '8703', regime: 'x', lei: 'Lei', artigo: '' }, { dadosDir: dados })).toMatch(/nenhuma NCM/);
  });
});
