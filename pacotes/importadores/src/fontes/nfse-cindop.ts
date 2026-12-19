import * as cheerio from 'cheerio';
import type ExcelJS from 'exceljs';
import type { Coletado } from '@indagatrix/nucleo';
import { cindop } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, textoCelula } from '../util.ts';

export const PAGINA_CINDOP = 'https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc';
const NOME_ARQUIVO = /^\/nfse\/pt-br\/biblioteca\/documentacao-tecnica\/rtc\/anexovii-indop_ibscbs_v(\d{1,3})-(\d{1,3})-(\d{1,3})(?:-nt\d+)?\.xlsx(?:\/@@download\/file)?\/?$/i;

function arquivoOficial(href: string) {
  let endereco: URL;
  try { endereco = new URL(href, `${PAGINA_CINDOP}/`); } catch { return undefined; }
  const m = NOME_ARQUIVO.exec(endereco.pathname);
  if (endereco.origin !== 'https://www.gov.br' || endereco.username || endereco.password || !m) return undefined;
  const partes = [Number(m[1]), Number(m[2]), Number(m[3])] as const;
  const versao = `${partes[0]}.${String(partes[1]).padStart(2, '0')}.${String(partes[2]).padStart(2, '0')}`;
  const caminho = endereco.pathname.replace(/(?:\/@@download\/file)?\/?$/, '');
  return { url: `${endereco.origin}${caminho}/@@download/file`, versao, partes };
}

/** Lê os links publicados na documentação RTC, inclusive no HTML serializado do portal gov.br. */
export function localizarCindop(html: string) {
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
  const arquivos = new Map<string, NonNullable<ReturnType<typeof arquivoOficial>>>();
  for (const link of links) {
    const arquivo = arquivoOficial(link);
    if (arquivo) arquivos.set(arquivo.url, arquivo);
  }
  const ordenados = [...arquivos.values()].sort((a, b) => b.partes[0] - a.partes[0] || b.partes[1] - a.partes[1] || b.partes[2] - a.partes[2]);
  const atual = ordenados[0];
  if (!atual) throw new Error('Anexo VII cIndOp não encontrado na documentação RTC');
  if (ordenados[1]?.versao === atual.versao) throw new Error(`Anexo VII cIndOp: arquivos distintos para a versão ${atual.versao}`);
  return atual;
}

const CABECALHOS = [
  'Código indOp', 'Tipo de operação', 'Característica do fornecimento', 'Local do fornecimento a ser identificado no DFe',
  'Dispositivo Legal: LC 214/2025', 'Observação', 'indNFe', 'indNFSe', 'indNFSe Via', 'NFSeLocIncidIBS',
] as const;
const normalizarCabecalho = (s: string) => limpar(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function lerTexto(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return '';
  if (typeof v !== 'string' && !(typeof v === 'object' && 'richText' in v)) throw new Error('célula de texto cIndOp com tipo não reconhecido');
  return textoCelula(v).replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
}

function lerCodigo(v: ExcelJS.CellValue): string {
  const codigo = typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v <= 999999
    ? String(v).padStart(6, '0') : lerTexto(v);
  if (!/^\d{6}$/.test(codigo)) throw new Error(`código cIndOp inválido ou ausente: ${codigo}`);
  return codigo;
}

export const importadorNfseCindop: Importador = {
  id: 'nfse-cindop', nome: 'cIndOp — Anexo VII IBS/CBS da NFS-e', orgao: 'SE/CGNFS-e',
  url: PAGINA_CINDOP, formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [cindop],
  baixar: async (ctx) => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_CINDOP, { extensao: 'html' });
    const arquivo = localizarCindop(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    return baixarUrl(ctx.fetch, arquivo.url, { extensao: 'xlsx' });
  },
  extrair: async (b) => {
    const arquivo = arquivoOficial(b.url);
    if (!arquivo && !b.url.startsWith('fixture:')) throw new Error(`versão do Anexo VII não identificada na URL ${b.url}`);
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('cIndOp Public');
    if (!ws) throw new Error('aba cIndOp Public ausente na planilha oficial');

    const cab = Array.from({ length: ws.columnCount }, (_, i) => normalizarCabecalho(textoCelula(ws.getRow(1).getCell(i + 1).value)));
    const esperados = CABECALHOS.map(normalizarCabecalho);
    const colunas = esperados.map((c, i) => {
      const indices = cab.flatMap((h, j) => h === c ? [j + 1] : []);
      if (indices.length !== 1) throw new Error(`coluna cIndOp ausente ou duplicada no cabeçalho: ${CABECALHOS[i]}`);
      return indices[0]!;
    });
    if (cab.some((h) => h && !esperados.includes(h))) throw new Error('cabeçalho cIndOp contém coluna não reconhecida');
    const conhecidas = new Set(colunas);
    const vistos = new Set<string>();
    const coletados: Coletado<ReturnType<typeof cindop.esquema.parse>>[] = [];
    for (let i = 2; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      if (!row.hasValues) continue;
      row.eachCell((cel, j) => {
        if (!conhecidas.has(j) && textoCelula(cel.value)) throw new Error(`linha ${i}: coluna cIndOp sem cabeçalho`);
      });
      const valores = colunas.map((j) => row.getCell(j).value);
      if (valores.every((v) => v === null || v === undefined || v === '')) continue;
      const codigo = lerCodigo(valores[0]);
      if (vistos.has(codigo)) throw new Error(`código cIndOp duplicado: ${codigo}`);
      vistos.add(codigo);
      const [tipo_operacao, caracteristica_fornecimento, local_fornecimento, dispositivo_legal, observacao, ind_nfe, ind_nfse, ind_nfse_via, local_incidencia_ibs_nfse] = valores.slice(1).map(lerTexto);
      const dados = cindop.esquema.parse({
        codigo, tipo_operacao, caracteristica_fornecimento, local_fornecimento, dispositivo_legal, observacao,
        ind_nfe, ind_nfse, ind_nfse_via, local_incidencia_ibs_nfse,
        versao_fonte: arquivo?.versao ?? '', url_fonte: arquivo?.url ?? b.url,
      });
      // A planilha identifica o ato e o dispositivo, mas não declara datas de vigência por código.
      coletados.push({ dados, ato: `Lei Complementar nº 214/2025, ${dados.dispositivo_legal}` });
    }
    if (!coletados.length) throw new Error('nenhum código cIndOp encontrado na planilha');
    return { tabelas: { cindop: coletados }, rejeitados: [] };
  },
};
