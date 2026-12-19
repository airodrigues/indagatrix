import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import type { DefinicaoTabela } from '@indagatrix/nucleo';
import { gerarModelo, importadorManual, type DefinicaoManual } from '../src/manual.ts';

type Secao = { numero: string; descricao: string };
const tabela: DefinicaoTabela<Secao> = {
  nome: 'secao',
  arquivo: () => 'secao.csv',
  campos: ['numero', 'descricao'],
  esquema: z.object({ numero: z.string(), descricao: z.string() }),
  chave: (r) => r.numero,
};

function definicao(dadosDir: string): DefinicaoManual<Secao> {
  return {
    tabela,
    arquivo: join(dadosDir, 'manuais', 'secao.xlsx'),
    validar: (r) => (/^[IVXL]+$/.test(r.numero) ? null : 'número de seção inválido'),
  };
}

async function planilha(caminho: string, linhas: (string | Date)[][]) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  ws.addRow(['numero', 'descricao', 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim']);
  for (const l of linhas) ws.addRow(l);
  await wb.xlsx.writeFile(caminho);
}

describe('importadorManual', () => {
  test('recusa linha sem ato e linha que o validar recusa', async () => {
    const dados = mkdtempSync(join(tmpdir(), 'indagatrix-manual-'));
    mkdirSync(join(dados, 'manuais'));
    const d = definicao(dados);
    await planilha(d.arquivo, [
      ['I', 'Animais vivos e produtos do reino animal', 'Resolução Gecex nº 1/2026', 'Anexo', new Date('2026-04-01T00:00:00Z'), ''],
      ['II', 'Produtos do reino vegetal', '', '', '2026-04-01', ''],
      ['99', 'Inválida', 'Resolução Gecex nº 1/2026', '', '2026-04-01', ''],
    ]);
    const imp = importadorManual(d);
    expect(imp.id).toBe('manual-secao');
    expect(imp.ondeRoda).toBe('qualquer');
    expect(imp.nome).toBe('Planilha mantida pelo Indagatrix');
    const bruto = await imp.baixar({ fetch, hoje: '2026-12-19' });
    const r = await imp.extrair(bruto, { hoje: '2026-12-19', dadosDir: dados });
    expect(r.tabelas.secao).toEqual([
      {
        dados: { numero: 'I', descricao: 'Animais vivos e produtos do reino animal' },
        ato: 'Resolução Gecex nº 1/2026, Anexo',
        vigencia_inicio: '2026-04-01',
        vigencia_fim: undefined,
      },
    ]);
    expect(r.rejeitados.map((x) => x.motivo)).toEqual(['sem ato legal', 'número de seção inválido']);
  });
});

describe('gerarModelo', () => {
  test('cabeçalho exato e aba de instruções', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'indagatrix-modelo-'));
    const destino = join(dir, 'secao.xlsx');
    await gerarModelo(definicao(dir), destino);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(destino);
    const cab = (wb.getWorksheet('dados')!.getRow(1).values as unknown[]).slice(1);
    expect(cab).toEqual(['numero', 'descricao', 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim']);
    expect(wb.getWorksheet('instrucoes')).toBeDefined();
  });
});

describe('planilha ausente', () => {
  test('baixar lança ErroSemFonte', async () => {
    const imp = importadorManual(definicao(mkdtempSync(join(tmpdir(), 'indagatrix-sem-'))));
    await expect(imp.baixar({ fetch, hoje: '2026-12-19' })).rejects.toThrow(/ainda não preenchida/);
  });
});
