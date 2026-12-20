import { inflateRawSync } from 'node:zlib';
import ExcelJS from 'exceljs';
import * as cheerio from 'cheerio';
import { baixarUrl, type OpcoesBaixar } from './bruto.ts';
import type { Bruto } from './tipos.ts';

export const soDigitos = (s: string) => s.replace(/\D/g, '');

/** Espaços (inclusive NBSP e quebras) normalizados para um espaço. */
export const limpar = (s: string) => s.replace(/[\s\u00a0]+/g, ' ').trim();

/** Links de conteúdo do portal gov.br, inclusive blocos HTML serializados pelo Volto. */
export function linksDaPaginaGovBr(html: string): string[] {
  const $ = cheerio.load(html);
  const links = $('a[href]').map((_, e) => $(e).attr('href')!).get();
  for (const e of $('script').toArray()) {
    const script = $(e).html() ?? '';
    if (!/^\s*window\.__data\s*=/.test(script)) continue;
    // O estado do Volto contém JavaScript não JSON. Só os literais de string dos blocos HTML são lidos.
    for (const m of script.matchAll(/"html"\s*:\s*("(?:[^"\\]|\\[\s\S])*")/g)) {
      const fragmento = cheerio.load(JSON.parse(m[1]!) as string);
      links.push(...fragmento('a[href]').map((_, a) => fragmento(a).attr('href')!).get());
    }
  }
  return links;
}

/** Valor de célula do exceljs como texto: datas em AAAA-MM-DD, fórmulas pelo resultado, rich text concatenado. */
export function textoCelula(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if ('richText' in v) return v.richText.map((p) => p.text).join('').trim();
    if ('result' in v) return textoCelula(v.result as ExcelJS.CellValue);
    if ('text' in v) return String(v.text).trim();
    if ('error' in v) return '';
    return '';
  }
  return String(v).trim();
}

/** Número decimal em texto com ponto ("3,6" → "3.6"; 3.6 → "3.6"; "-" e vazio → ""). */
export function decimal(s: string): string {
  const t = s.trim();
  if (!t || t === '-' || t === '–') return '';
  const n = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t;
  if (!/^-?\d+(\.\d+)?$/.test(n)) return t;
  return String(Number(n));
}

/** Data DD/MM/AAAA ou AAAA-MM-DD → AAAA-MM-DD; outra coisa → ''. */
export function dataIso(s: string): string {
  const t = s.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

export async function lerXlsx(bytes: Uint8Array): Promise<ExcelJS.Workbook> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(bytes) as unknown as ArrayBuffer);
  return wb;
}

/** Linhas de uma aba como matriz de textos (índice 0 = coluna A); linhas vazias viram []. */
export function linhas(ws: ExcelJS.Worksheet): string[][] {
  const out: string[][] = [];
  for (let i = 1; i <= ws.rowCount; i++) {
    const r = ws.getRow(i);
    const vals: string[] = [];
    r.eachCell({ includeEmpty: false }, (c, col) => {
      vals[col - 1] = textoCelula(c.value);
    });
    out.push(Array.from(vals, (v) => v ?? ''));
  }
  return out;
}

/** Índice das colunas de um cabeçalho, por nome normalizado (sem acento, minúsculas, espaços simples). */
export function indiceCabecalho(cab: string[]): (nome: string) => number {
  const norm = (s: string) => limpar(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const mapa = cab.map(norm);
  return (nome: string) => {
    const alvo = norm(nome);
    const i = mapa.findIndex((c) => c === alvo);
    const j = i >= 0 ? i : mapa.findIndex((c) => c.startsWith(alvo));
    if (j < 0) throw new Error(`coluna "${nome}" ausente no cabeçalho: ${cab.join(' | ')}`);
    return j;
  };
}

/** Lê os arquivos de um zip (só deflate e stored), pelo diretório central. */
export function lerZip(bytes: Uint8Array): Map<string, Uint8Array> {
  const b = Buffer.from(bytes);
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65_557); i--) {
    if (b.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('zip inválido: diretório central não encontrado');
  const total = b.readUInt16LE(eocd + 10);
  let p = b.readUInt32LE(eocd + 16);
  const out = new Map<string, Uint8Array>();
  for (let k = 0; k < total; k++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error('zip inválido: entrada do diretório central');
    const metodo = b.readUInt16LE(p + 10);
    const tamComp = b.readUInt32LE(p + 20);
    const nLen = b.readUInt16LE(p + 28);
    const xLen = b.readUInt16LE(p + 30);
    const cLen = b.readUInt16LE(p + 32);
    const local = b.readUInt32LE(p + 42);
    const nome = b.subarray(p + 46, p + 46 + nLen).toString('utf8');
    const inicio = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
    const dados = b.subarray(inicio, inicio + tamComp);
    if (metodo === 0) out.set(nome, new Uint8Array(dados));
    else if (metodo === 8) out.set(nome, new Uint8Array(inflateRawSync(dados)));
    else throw new Error(`zip: método de compressão ${metodo} não suportado (${nome})`);
    p += 46 + nLen + xLen + cLen;
  }
  return out;
}

/**
 * Baixa uma página oficial, acha o primeiro link cujo href ou texto casa com `padrao`
 * e baixa o arquivo apontado (para fontes cujo nome de arquivo muda a cada publicação).
 */
export async function baixarPeloLink(f: typeof fetch, pagina: string, padrao: RegExp, o: OpcoesBaixar = {}): Promise<Bruto> {
  const html = new TextDecoder('utf-8').decode((await baixarUrl(f, pagina, { ...o, extensao: 'html' })).bytes);
  for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = (m[1] ?? '').replace(/&amp;/g, '&');
    const texto = limpar((m[2] ?? '').replace(/<[^>]+>/g, ''));
    if (padrao.test(href) || padrao.test(texto)) return baixarUrl(f, new URL(href, pagina).toString(), o);
  }
  throw new Error(`link ${padrao} não encontrado em ${pagina}`);
}

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decodificar = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTIDADES[e] ?? m),
  );

function textoCelulaOds(corpo: string | undefined): string {
  if (!corpo) return '';
  const paragrafos = [...corpo.matchAll(/<text:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/text:p>)/g)].map((m) =>
    decodificar(
      (m[1] ?? '')
        .replace(/<text:s(?:\s+text:c="(\d+)")?\s*\/>/g, (_, n: string | undefined) => ' '.repeat(Number(n ?? 1)))
        .replace(/<text:(?:line-break|tab)\s*\/>/g, ' ')
        .replace(/<[^>]+>/g, ''),
    ),
  );
  return paragrafos.join('\n');
}

/** Lê as abas de uma planilha ODS (zip + content.xml) como matrizes de texto. Sem dependência nova. */
export function lerOds(bytes: Uint8Array, maxColunas = 64): Map<string, string[][]> {
  const xml = lerZip(bytes).get('content.xml');
  if (!xml) throw new Error('ODS sem content.xml');
  const conteudo = new TextDecoder('utf-8').decode(xml);
  const abas = new Map<string, string[][]>();
  for (const t of conteudo.matchAll(/<table:table\b[^>]*table:name="([^"]*)"[^>]*>([\s\S]*?)<\/table:table>/g)) {
    const linhasAba: string[][] = [];
    for (const r of t[2]!.matchAll(/<table:table-row\b[^>]*>([\s\S]*?)<\/table:table-row>/g)) {
      const vals: string[] = [];
      for (const c of r[1]!.matchAll(/<table:(?:covered-)?table-cell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:(?:covered-)?table-cell>)/g)) {
        const rep = Number(/number-columns-repeated="(\d+)"/.exec(c[1] ?? '')?.[1] ?? 1);
        const v = textoCelulaOds(c[2]);
        for (let k = 0; k < rep && vals.length < maxColunas; k++) vals.push(v);
      }
      linhasAba.push(vals);
    }
    abas.set(decodificar(t[1]!), linhasAba);
  }
  return abas;
}
