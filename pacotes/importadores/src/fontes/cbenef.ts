import * as cheerio from 'cheerio';
import { z } from 'zod';
import { diaAnterior, type Coletado } from '@indagatrix/nucleo';
import { cbenef, type ufsCbenef } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, textoCelula } from '../util.ts';

type Uf = typeof ufsCbenef[number];
type LinhaCbenef = Coletado<ReturnType<typeof cbenef.esquema.parse>>;
const CSTS = ['00', '02', '10', '15', '20', '30', '40', '41', '50', '51', '53', '60', '61', '70', '90'];

interface OrigemCbenef {
  codigo: string; descricao: string; indicadores: Record<string, string>;
  descricaoNfa?: string; baseLegal?: string; beneficio?: string; tributo?: string; simples?: string; observacao?: string;
  inicio?: string; fim?: string; inicioNormalizado?: string; fimNormalizado?: string;
  nota?: string; situacao?: '' | 'revogado' | 'sem-vigencia'; versao?: string; ato?: string;
}

/** As datas originais ficam no registro, inclusive grafias incompletas documentadas pela fonte. */
export function dataCbenef(valor: string, uf: Uf) {
  let s = valor.trim();
  if (!s || s === '-') return '';
  if (uf === 'RS' && /^\d{7,8}$/.test(s)) {
    s = s.padStart(8, '0');
    s = `${s.slice(0, 2)}/${s.slice(2, 4)}/${s.slice(4)}`;
  }
  if (uf === 'PR' && /^\d{2}\/\d{6}$/.test(s)) s = `${s.slice(0, 5)}/${s.slice(5)}`;
  const m = /^(\d{1,2})\/([0-9]{1,2})\/(\d{4})$/.exec(s);
  const iso = m ? `${m[3]}-${m[2]!.padStart(2, '0')}-${m[1]!.padStart(2, '0')}` : s;
  if (!z.iso.date().safeParse(iso).success) throw new Error(`data cBenef ${uf} inválida: ${valor}`);
  return iso;
}

export function registroCbenef(uf: Uf, o: OrigemCbenef, url: string): LinhaCbenef {
  const codigo = limpar(o.codigo);
  const marcador = codigo.toUpperCase();
  const tipo = ['','-','NULO','NÃO PREENCHER','SEM PREENCHIMENTO'].includes(marcador) ? 'sem-preenchimento'
    : marcador === 'SEM CBENEF' ? 'sem-cbenef' : 'codigo';
  if (tipo === 'codigo' && !new RegExp(`^${uf}\\d{6}$`).test(codigo)) throw new Error(`código cBenef de UF inválida: ${codigo}`);
  if (!o.descricao && !o.baseLegal && !o.observacao) throw new Error(`linha cBenef sem conteúdo: ${uf} ${codigo}`);
  const indicadores = Object.fromEntries(Object.entries(o.indicadores).sort(([a], [b]) => a.localeCompare(b)).map(([c, v]) => {
    if (!CSTS.includes(c) || !['', 'SIM', 'NÃO', 'NAO', 'S', 'N'].includes(limpar(v).toUpperCase())) throw new Error(`CST ${c} ou indicador inválido no cBenef ${codigo}: ${v}`);
    return [c, limpar(v)];
  }));
  const csts = Object.keys(indicadores).filter((c) => ['SIM', 'S'].includes(indicadores[c]!.toUpperCase())).sort().join(';');
  const inicio_fonte = o.inicio ?? '', fim_fonte = o.fim ?? '';
  const inicio = o.inicioNormalizado ?? dataCbenef(inicio_fonte, uf);
  const fim = o.fimNormalizado ?? dataCbenef(fim_fonte, uf);
  for (const d of [inicio, fim]) if (d && !z.iso.date().safeParse(d).success) throw new Error(`data cBenef inválida: ${d}`);
  if (inicio && fim && fim < inicio && o.situacao !== 'sem-vigencia') throw new Error(`intervalo invertido no cBenef ${codigo}`);
  const dados = cbenef.esquema.parse({ uf, codigo, tipo_registro: tipo, descricao: o.descricao, descricao_nfa: o.descricaoNfa ?? '', base_legal: o.baseLegal ?? '',
    beneficio: o.beneficio ?? '', tributo: o.tributo ?? '', simples_nacional: o.simples ?? '', csts, cst_indicadores: JSON.stringify(indicadores),
    observacao: o.observacao ?? '', inicio, inicio_fonte, fim_fonte, nota_vigencia: o.nota ?? '', situacao_fonte: o.situacao ?? '', versao_fonte: o.versao ?? '', url_fonte: url });
  return { dados, ...(o.ato ? { ato: o.ato } : {}), ...(inicio ? { vigencia_inicio: inicio } : {}), ...(fim ? { vigencia_fim: fim } : {}) };
}

export function conferirCbenef(linhas: LinhaCbenef[], uf: Uf) {
  const chaves = new Set<string>();
  if (!linhas.some((l) => l.dados.tipo_registro === 'codigo')) throw new Error(`nenhum código cBenef da UF ${uf}`);
  for (const l of linhas) {
    if (l.dados.uf !== uf) throw new Error(`UF divergente na coleta cBenef ${uf}`);
    const chave = cbenef.chave(l.dados);
    if (chaves.has(chave)) throw new Error(`chave cBenef duplicada: ${chave}`);
    chaves.add(chave);
  }
  return linhas;
}

const COLUNAS = {
  SP: { aba: 'Tabela cBenef SP', cab: 1, cst: 3, fins: ['Dispositivo', 'Objeto/descrição', 'Observação'] },
  ES: { aba: 'CBENEF', cab: 2, cst: 3, fins: ['DATA INÍCIO', 'DT FINAL', 'DESCRIÇÃO: SETORES/PROGRAMAS/BENEFICIÁRIOS', 'CAPITULAÇÃO LEGAL', 'OBSERVAÇÃO'] },
  RS: { aba: 'RS', cab: 1, cst: 2, fins: ['DATA INÍCIO', 'DATA FIM', 'DESCRIÇÃO', 'DESCRIÇÃO PARA NFA-e', 'OBSERVAÇÃO'] },
} as const;

export async function extrairCbenefXlsx(bytes: Uint8Array, uf: keyof typeof COLUNAS, url: string): Promise<LinhaCbenef[]> {
  const wb = await lerXlsx(bytes);
  const layout = COLUNAS[uf];
  const ws = wb.getWorksheet(layout.aba);
  if (!ws) throw new Error(`aba cBenef ${uf} não reconhecida`);
  const cab = ws.getRow(layout.cab);
  const numCsts = uf === 'ES' ? 11 : 15;
  const fimCst = layout.cst + numCsts;
  const limite = fimCst + layout.fins.length - 1;
  const texto = (v: ReturnType<typeof ws.getCell>['value']) => textoCelula(v).replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  const nomeCsts = Array.from({ length: numCsts }, (_, i) => /^CST (\d{2})(?:\s*\(|$)/.exec(limpar(texto(cab.getCell(layout.cst + i).value)))?.[1] ?? '');
  const esperados = uf === 'ES' ? CSTS.filter((c) => !['02', '15', '53', '61'].includes(c)) : CSTS;
  const snCab = uf === 'SP' ? 'Aplica-se ao Simples Nacional' : 'Aplica ao Simples Nacional';
  if (!/^c[oó]digo$|^cbenef$/i.test(texto(cab.getCell(1).value)) || (uf !== 'RS' && limpar(texto(cab.getCell(2).value)) !== snCab)
    || nomeCsts.some((c, i) => c !== esperados[i]) || layout.fins.some((c, i) => limpar(texto(cab.getCell(fimCst + i).value)) !== c)) {
    throw new Error(`cabeçalho cBenef ${uf} incompatível`);
  }
  const registros: LinhaCbenef[] = [];
  for (let i = layout.cab + 1; i <= ws.rowCount; i++) {
    const row = ws.getRow(i);
    const v = (j: number) => texto(row.getCell(j).value);
    if (!Array.from({ length: limite }, (_, j) => v(j + 1)).some(Boolean)) continue; // RS contém fórmulas auxiliares depois da última linha de dados.
    const indicadores = Object.fromEntries(nomeCsts.map((c, j) => [c, v(j + layout.cst)]));
    const versao = url.startsWith('fixture:') ? '' : new URL(url).pathname.split('/').at(-1)!;
    const origem: OrigemCbenef = { codigo: v(1), indicadores, descricao: '', versao };
    if (uf === 'SP') Object.assign(origem, { simples: v(2), baseLegal: v(fimCst), descricao: v(fimCst + 1), observacao: v(fimCst + 2), ato: v(1).startsWith('SP') ? v(fimCst) : '' });
    else if (uf === 'ES') Object.assign(origem, { simples: v(2), inicio: v(fimCst), fim: v(fimCst + 1), descricao: v(fimCst + 2), baseLegal: v(fimCst + 3), observacao: v(fimCst + 4), ato: v(1).startsWith('ES') ? v(fimCst + 3) : '' });
    else Object.assign(origem, { inicio: v(fimCst), fim: v(fimCst + 1), descricao: v(fimCst + 2), descricaoNfa: v(fimCst + 3), observacao: v(fimCst + 4) });
    registros.push(registroCbenef(uf, origem, url));
  }
  return conferirCbenef(registros, uf);
}

/** O consolidado de Goiás intercala redações e notas de alteração do ato. */
export function extrairCbenefGo(html: string, url: string): LinhaCbenef[] {
  const $ = cheerio.load(html);
  const trs = $('table').filter((_, e) => $(e).find('tr').text().includes('GO800001')).first().find('tr').toArray();
  const linhas = trs.map((e) => $(e).children('td,th').map((_, c) => limpar($(c).text())).get());
  const cab = linhas.findIndex((l) => l[0] === 'CÓDIGO' && l[16] === 'DISPOSITIVO LEGAL');
  if (cab < 0 || CSTS.some((c, i) => linhas[cab]?.[i + 1] !== `CST ${c}`)) throw new Error('cabeçalho cBenef GO incompatível');
  const registros: OrigemCbenef[] = [];
  let notaProxima = '';
  for (const l of linhas.slice(cab + 1)) {
    if (!l.some(Boolean)) continue;
    if (l.length === 1) {
      const nota = l[0]!;
      const anterior = registros.at(-1);
      if (/redação sem vigência/i.test(nota) && anterior && !/^GO\d{6}$/.test(anterior.codigo)) { registros.pop(); notaProxima = nota; continue; }
      const historico = /Redação com vigência de (\d{2}\.\d{2}\.\d{2}) a (\d{2}\.\d{2}\.\d{2})/i.exec(nota);
      const data = (s: string) => s.replace(/\.(\d{2})$/, '/20$1').replace('.', '/');
      if (anterior && /revogado o código/i.test(nota)) {
        if (!nota.toUpperCase().includes(anterior.codigo)) throw new Error('nota de revogação cBenef GO incompatível');
        anterior.nota = limpar([anterior.nota, nota].filter(Boolean).join(' '));
        if (historico) { anterior.inicio = data(historico[1]!); anterior.fim = data(historico[2]!); anterior.situacao = 'revogado'; }
        else if (/redação sem vigência/i.test(nota) && anterior.inicio) { anterior.situacao = 'sem-vigencia'; anterior.fimNormalizado = diaAnterior(dataCbenef(anterior.inicio, 'GO')); }
        else throw new Error('vigência da revogação cBenef GO não reconhecida');
      } else if (/acrescido o código/i.test(nota)) notaProxima = nota;
      else throw new Error(`nota cBenef GO não reconhecida: ${nota}`);
      continue;
    }
    if (l.length === 2 && /revogado/i.test(l[1]!)) continue; // a redação acima e a nota já registram a retirada.
    if (l.length !== 19) throw new Error(`linha de cBenef GO incompatível: ${l[0]}`);
    const codigo = l[0]!;
    const inicioNota = /VIGÊNCIA:\s*(\d{2})\.(\d{2})\.(\d{2})/i.exec(notaProxima);
    const inicio = inicioNota && /acrescido o código/i.test(notaProxima) ? `${inicioNota[1]}/${inicioNota[2]}/20${inicioNota[3]}` : '';
    registros.push({ codigo, indicadores: Object.fromEntries(CSTS.map((c, i) => [c, l[i + 1]!])), baseLegal: l[16], descricao: l[17]!, observacao: l[18],
      inicio, nota: notaProxima, versao: 'IN 1.518/2022-GSE — consolidada até IN 1.615/2025-GSE', ato: 'Instrução Normativa nº 1.518/2022-GSE' });
    notaProxima = '';
  }
  return conferirCbenef(registros.map((r) => registroCbenef('GO', r, url)), 'GO');
}

const PAGINAS = {
  SP: 'https://portal.fazenda.sp.gov.br/servicos/nfe/Paginas/cBenef.aspx',
  ES: 'https://sefaz.es.gov.br/codigos-de-beneficios-fiscais-cbenef',
  RS: 'https://atendimento.receita.rs.gov.br/central-de-conteudo',
};
const LINKS = { SP: /Tabela-cBenef-SP-v\d+\.xlsx/i, ES: /codigos-de-beneficios-fiscais-cbenef\.xlsx/i, RS: /tabela-cbenef-x-cst.*\.xlsx/i };

export const importadoresCbenefXlsx: Importador[] = (['SP', 'ES', 'RS'] as const).map((uf) => ({
  id: `sefaz-${uf.toLowerCase()}-cbenef`, nome: `Tabela cBenef × CST ${uf}`, orgao: `SEFAZ-${uf}`, url: PAGINAS[uf], formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [cbenef],
  baixar: async (ctx) => {
    const pagina = await baixarUrl(ctx.fetch, PAGINAS[uf], { extensao: 'html' });
    const $ = cheerio.load(Buffer.from(pagina.bytes));
    const href = $('a[href]').map((_, e) => $(e).attr('href')!.trim()).get().find((l) => LINKS[uf].test(l));
    if (!href) throw new Error(`link da tabela cBenef ${uf} ausente`);
    const url = new URL(href, PAGINAS[uf]);
    if (url.origin !== new URL(PAGINAS[uf]).origin) throw new Error(`tabela cBenef ${uf} fora da origem oficial`);
    return baixarUrl(ctx.fetch, url.toString(), { extensao: 'xlsx' });
  },
  extrair: async (b) => ({ tabelas: { cbenef: await extrairCbenefXlsx(b.bytes, uf, b.url) }, rejeitados: [] }),
}));

const URL_GO = 'https://appasp.economia.go.gov.br/legislacao/arquivos/Secretario/IN/IN_1518_2022.htm';
export const importadorCbenefGo: Importador = {
  id: 'sefaz-go-cbenef', nome: 'Tabela cBenef × CST GO', orgao: 'Secretaria da Economia de Goiás', url: URL_GO, formato: 'html', ondeRoda: 'qualquer', tabelas: [cbenef],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_GO, { extensao: 'html' }),
  extrair: async (b) => {
    let html: string;
    try { html = new TextDecoder('utf-8', { fatal: true }).decode(b.bytes); } catch { html = new TextDecoder('windows-1252').decode(b.bytes); }
    return { tabelas: { cbenef: extrairCbenefGo(html, b.url) }, rejeitados: [] };
  },
};
