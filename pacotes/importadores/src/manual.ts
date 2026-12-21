import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { lerCsv, type Coletado, type DefinicaoTabela } from '@indagatrix/nucleo';
import { ErroSemFonte, type Importador, type Rejeicao } from './tipos.ts';

export interface DefinicaoManual<T extends Record<string, string>> {
  tabela: DefinicaoTabela<T>;
  id?: string;
  nomeModelo?: string;
  /** dados/manuais/<x>.xlsx (relativo à raiz do repositório) ou caminho absoluto. */
  arquivo: string;
  /** Motivo de recusa, ou null se a linha vale. */
  validar: (r: T, ctx: { dadosDir: string }) => string | null;
  /** Texto extra para a aba de instruções do modelo. */
  instrucoes?: string[];
  /** Colunas adicionadas depois da primeira versão do modelo. */
  colunasOpcionais?: string[];
  /** Colunas que devem ser digitadas como texto para conservar zeros e representação. */
  colunasTexto?: string[];
  /** Reserva usada somente enquanto não houver registros da fonte oficial. */
  reservaDe?: string;
}

export const NOME_FONTE_MANUAL = 'Planilha mantida pelo Indagatrix';
const COLUNAS_CONTROLE = ['ato', 'artigo', 'vigencia_inicio', 'vigencia_fim'] as const;
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

function caminho(arquivo: string): string {
  return isAbsolute(arquivo) ? arquivo : resolve(raiz, arquivo);
}

function data(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Valor de célula como texto: datas em AAAA-MM-DD, fórmulas pelo resultado, rich text concatenado. */
function texto(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return data(v);
  if (typeof v === 'object') {
    if ('richText' in v) return v.richText.map((p) => p.text).join('').trim();
    if ('result' in v) return texto(v.result as ExcelJS.CellValue);
    if ('text' in v) return String(v.text).trim();
    return '';
  }
  return String(v).trim();
}

function normalizarData(s: string, coluna: string): string | undefined {
  if (!s) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  throw new Error(`${coluna}: data em formato desconhecido "${s}" (use AAAA-MM-DD)`);
}

export function importadorManual<T extends Record<string, string>>(d: DefinicaoManual<T>): Importador {
  const tabela = d.tabela;
  return {
    id: d.id ?? `manual-${tabela.nome}`,
    nome: NOME_FONTE_MANUAL,
    orgao: 'Indagatrix',
    url: d.arquivo,
    formato: 'xlsx',
    ondeRoda: 'qualquer',
    tabelas: [tabela],
    baixar: async () => {
      const c = caminho(d.arquivo);
      if (!existsSync(c)) throw new ErroSemFonte(`planilha manual ainda não preenchida: ${d.arquivo}`);
      return { bytes: new Uint8Array(readFileSync(c)), url: d.arquivo, extensao: 'xlsx' };
    },
    extrair: async (b, ctx) => {
      if (d.reservaDe && lerCsv(resolve(ctx.dadosDir, tabela.arquivo({} as T))).some(r => r.fonte === d.reservaDe && !r.visto_ate)) {
        throw new Error(`reserva manual indisponível: há dados oficiais de ${d.reservaDe} em vigor`);
      }
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(Buffer.from(b.bytes) as unknown as ArrayBuffer);
      const ws = wb.getWorksheet('dados');
      if (!ws) throw new Error('a planilha não tem a aba "dados"');
      const cab = (ws.getRow(1).values as ExcelJS.CellValue[]).map((v) => texto(v));
      const idx = new Map(cab.map((n, i) => [n, i] as const).filter(([n]) => n));
      const faltam = [...tabela.campos, 'ato', 'vigencia_inicio'].filter((c) => !idx.has(c) && !d.colunasOpcionais?.includes(c));
      if (faltam.length) throw new Error(`colunas obrigatórias ausentes: ${faltam.join(', ')}`);

      const coletados: Coletado<T>[] = [];
      const rejeitados: Rejeicao[] = [];
      ws.eachRow((row, n) => {
        if (n === 1) return;
        const val = (col: string) => {
          const i = idx.get(col);
          return i === undefined ? '' : texto(row.getCell(i).value);
        };
        const dados = Object.fromEntries(tabela.campos.map((c) => [c, val(c)])) as T;
        if (tabela.campos.every((c) => !dados[c])) return; // linha em branco
        const linha = `linha ${n}: ${JSON.stringify(dados)}`;
        const ato = val('ato');
        if (!ato) return void rejeitados.push({ linha, motivo: 'sem ato legal' });
        const motivo = d.validar(dados, { dadosDir: ctx.dadosDir });
        if (motivo) return void rejeitados.push({ linha, motivo });
        const artigo = val('artigo');
        coletados.push({
          dados,
          ato: artigo ? `${ato}, ${artigo}` : ato,
          vigencia_inicio: normalizarData(val('vigencia_inicio'), 'vigencia_inicio'),
          vigencia_fim: normalizarData(val('vigencia_fim'), 'vigencia_fim'),
        });
      });
      return { tabelas: { [tabela.nome]: coletados }, rejeitados };
    },
  };
}

export async function gerarModelo(d: DefinicaoManual<any>, destino: string): Promise<void> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  const colunas = [...d.tabela.campos, ...COLUNAS_CONTROLE];
  ws.addRow(colunas);
  ws.getRow(1).font = { bold: true };
  ws.columns.forEach((c) => (c.width = 24));
  for (const c of d.colunasTexto ?? []) ws.getColumn(colunas.indexOf(c) + 1).numFmt = '@';
  const inst = wb.addWorksheet('instrucoes');
  const linhas = [
    `Planilha manual da tabela "${d.tabela.nome}" do Indagatrix.`,
    'Preencha a aba "dados", uma linha por registro, e salve em ' + d.arquivo + '.',
    `Colunas de dado: ${d.tabela.campos.join(', ')}.`,
    'ato (obrigatório): o ato legal que sustenta a linha, ex.: "Resolução Gecex nº 948/2026". Linha sem ato é recusada.',
    'artigo (opcional): artigo, anexo ou item do ato.',
    'vigencia_inicio (obrigatória como coluna): data de início da vigência, AAAA-MM-DD.',
    'vigencia_fim (opcional): data final da vigência, AAAA-MM-DD; vazio = em vigor.',
    'Não renomeie nem reordene as colunas.',
    ...(d.instrucoes ?? []),
  ];
  for (const l of linhas) inst.addRow([l]);
  inst.getColumn(1).width = 120;
  await wb.xlsx.writeFile(destino);
}
