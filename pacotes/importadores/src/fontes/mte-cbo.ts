import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { cbo, cboSinonimo } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { linksDaPaginaGovBr } from '../util.ts';
import type { Importador } from '../tipos.ts';

export const BASE_CBO = 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo/servicos/downloads';
export const PAGINA_CBO = `${BASE_CBO}/downloads`;
const URL_ATO = 'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/legislacao/portarias-1/portarias-vigentes-3/PDFPortariaMTEConsolidadan1de17dedezembrode2025compiladaem20.01.2026.pdf';
const ATO = 'Portaria Consolidada MTE nº 1, de 17/12/2025, arts. 62 a 67';
const niveis = [['grande-grupo', 1], ['subgrupo-principal', 2], ['subgrupo', 3], ['familia', 4], ['ocupacao', 6]] as const;
const arquivos = [...niveis.map(([nome]) => nome), 'sinonimo'] as const;
type Arquivo = typeof arquivos[number];
const pacote = z.object({ 'grande-grupo': z.base64(), 'subgrupo-principal': z.base64(), subgrupo: z.base64(), familia: z.base64(), ocupacao: z.base64(), sinonimo: z.base64() });
const urlArquivo = (nome: Arquivo) => `${BASE_CBO}/cbo2002-${nome}.csv/@@download/file`;

/** Localiza exclusivamente os seis arquivos reconhecidos na página oficial. */
export function localizarArquivosCbo(html: string): Record<Arquivo, string> {
  const links = new Set<string>();
  const origem = new URL(BASE_CBO);
  for (const href of linksDaPaginaGovBr(html)) {
    let url: URL;
    try { url = new URL(href, PAGINA_CBO); } catch { continue; }
    if (url.origin !== origem.origin || url.username || url.password) continue;
    links.add(`${url.origin}${url.pathname.replace(/\/@@download\/file\/?$/, '').replace(/\/$/, '')}`);
  }
  const resultado = {} as Record<Arquivo, string>;
  for (const nome of arquivos) {
    if (!links.has(`${BASE_CBO}/cbo2002-${nome}.csv`)) throw new Error(`CBO: arquivo oficial ${nome} ausente`);
    resultado[nome] = urlArquivo(nome);
  }
  return resultado;
}

/** O CSV publicado tem duas colunas separadas por ponto e vírgula e aspas literais em títulos. */
export function extrairCsvCbo(bytes: Uint8Array, largura: number): { codigo: string; titulo: string }[] {
  let texto: string;
  try { texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { texto = new TextDecoder('windows-1252').decode(bytes); }
  const [cab, ...linhas] = texto.split(/\r\n|\n|\r/);
  if (cab?.trim() !== 'CODIGO;TITULO') throw new Error('CBO: cabeçalho CODIGO;TITULO desconhecido');
  const formato = new RegExp(`^\\d{${largura}}$`);
  const registros: { codigo: string; titulo: string }[] = [];
  for (const [i, linha] of linhas.entries()) {
    if (!linha.trim()) continue;
    const colunas = linha.split(';');
    if (colunas.length !== 2) throw new Error(`CBO: número de colunas inválido na linha ${i + 2}`);
    const [codigo, tituloBruto] = colunas as [string, string];
    const titulo = tituloBruto.trim();
    if (!formato.test(codigo)) throw new Error(`CBO: código inválido na linha ${i + 2}: ${codigo}`);
    if (!titulo || /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(titulo)) throw new Error(`CBO: título vazio ou codificação inválida na linha ${i + 2}`);
    registros.push({ codigo, titulo });
  }
  if (!registros.length) throw new Error('CBO: CSV vazio');
  return registros;
}

export const importadorMteCbo: Importador = {
  id: 'mte-cbo', nome: 'Classificação Brasileira de Ocupações — CBO 2002', orgao: 'Ministério do Trabalho e Emprego',
  url: PAGINA_CBO, formato: 'json', ondeRoda: 'qualquer', tabelas: [cbo, cboSinonimo],
  baixar: async ctx => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_CBO, { extensao: 'html' });
    const links = localizarArquivosCbo(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    const dados: Record<string, string> = {};
    for (const nome of arquivos) {
      const b = await baixarUrl(ctx.fetch, links[nome], { extensao: 'csv' });
      ctx.guardarBrutoAuxiliar?.(`mte-cbo-${nome}`, sha256(b.bytes), b);
      dados[nome] = Buffer.from(b.bytes).toString('base64');
    }
    return { bytes: new TextEncoder().encode(JSON.stringify(dados)), url: PAGINA_CBO, extensao: 'json' };
  },
  extrair: async b => {
    const dados = pacote.parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes)));
    const catalogo: Coletado<ReturnType<typeof cbo.esquema.parse>>[] = [];
    const sinonimos: Coletado<ReturnType<typeof cboSinonimo.esquema.parse>>[] = [];
    const nos = new Map<string, ReturnType<typeof cbo.esquema.parse>>();
    for (const [nivel, largura] of niveis) {
      for (const { codigo, titulo } of extrairCsvCbo(Buffer.from(dados[nivel], 'base64'), largura)) {
        if (nos.has(codigo)) throw new Error(`CBO: código duplicado ${codigo}`);
        const pai = codigo.slice(0, largura === 6 ? 4 : largura - 1);
        if (pai && !nos.has(pai)) throw new Error(`CBO: pai ausente ${codigo} → ${pai}`);
        const linha = cbo.esquema.parse({ codigo, codigo_formatado: nivel === 'ocupacao' ? `${codigo.slice(0, 4)}-${codigo.slice(4)}` : codigo,
          nivel, pai, titulo, versao_fonte: '2002', url_fonte: urlArquivo(nivel), url_ato: URL_ATO });
        nos.set(codigo, linha);
        catalogo.push({ dados: linha, ato: ATO });
      }
    }
    const chaves = new Set<string>();
    for (const { codigo, titulo } of extrairCsvCbo(Buffer.from(dados.sinonimo, 'base64'), 6)) {
      if (nos.get(codigo)?.nivel !== 'ocupacao') throw new Error(`CBO: ocupação do sinônimo ausente: ${codigo}`);
      const linha = cboSinonimo.esquema.parse({ codigo, titulo, versao_fonte: '2002', url_fonte: urlArquivo('sinonimo'), url_ato: URL_ATO });
      const chave = cboSinonimo.chave(linha);
      if (chaves.has(chave)) throw new Error(`CBO: sinônimo duplicado ${codigo} — ${titulo}`);
      chaves.add(chave);
      sinonimos.push({ dados: linha, ato: ATO });
    }
    // A fonte não declara a data em que cada código ou título entrou na classificação.
    return { tabelas: { cbo: catalogo, cbo_sinonimo: sinonimos }, rejeitados: [] };
  },
};
