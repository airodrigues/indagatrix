import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { cest, cestNcm } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { limpar, soDigitos } from '../util.ts';

export const URL_CEST = 'https://www.confaz.fazenda.gov.br/legislacao/convenios/2018/CV142_18';
const ATO = 'Convênio ICMS 142/2018';

/** Códigos NCM/SH citados numa célula ("3815.12.10 3815.12.90", "22.02") → prefixos só com dígitos. */
export function prefixos(celula: string): string[] {
  return limpar(celula)
    .split(/[\s;,]+/)
    .map(soDigitos)
    .filter((d) => d.length >= 2 && d.length <= 8);
}

/** Anexos II a XXVI são os segmentos (cláusula sexta e Anexo I); do XXVII em diante vêm listas de outra natureza que repetem CESTs. */
const ULTIMO_ANEXO_DE_SEGMENTO = 26;
const ROMANO: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
const arabico = (r: string) => [...r].reduce((t, c, i, a) => ((ROMANO[c] ?? 0) < (ROMANO[a[i + 1] ?? ''] ?? 0) ? t - (ROMANO[c] ?? 0) : t + (ROMANO[c] ?? 0)), 0);

const normItem = (s: string) => (/^\d+$/.test(s) ? `${s}.0` : s);

/** "Nova redação dada ao item 42.0 do Anexo II pelo Conv. ICMS 66/22, efeitos a partir de 02.05.22." */
function lerNota(texto: string): { itens: Set<string>; ato: string; inicio?: string } | undefined {
  const conv = /Conv(?:ênio)?\.?\s*ICMS\s*(\d+\/\d+)/i.exec(texto);
  if (!conv) return undefined;
  const trecho = /ite(?:m|ns)\s*([\d.,\se]+?)\s*(?:d[oa]|ao|a)\s+Anexo/i.exec(texto)?.[1] ?? '';
  const itens = new Set((trecho.match(/\d+(?:\.\d+)?/g) ?? []).map(normItem));
  const d = /efeitos a partir de (\d{2})\.(\d{2})\.(\d{2,4})/i.exec(texto);
  const ano = d ? (d[3]!.length === 2 ? `20${d[3]}` : d[3]) : '';
  return { itens, ato: `${ATO}, alterado pelo Conv. ICMS ${conv[1]}`, ...(d ? { inicio: `${ano}-${d[2]}-${d[1]}` } : {}) };
}

export const importadorConfazCest: Importador = {
  id: 'confaz-cest',
  nome: 'CEST — Convênio ICMS 142/2018 (anexos)',
  orgao: 'CONFAZ',
  url: URL_CEST,
  formato: 'html',
  ondeRoda: 'qualquer',
  tabelas: [cest, cestNcm],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CEST, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8').decode(b.bytes));
    const coletCest: Coletado<Record<string, string>>[] = [];
    const coletRel: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const vistos = new Set<string>();
    let anexo = '';
    let nota: ReturnType<typeof lerNota>;
    // depois de "Redação original/anterior…" vêm versões antigas do mesmo item, nem sempre marcadas como "verde"
    let antiga = false;

    $('p.A6-1Subtitulo, tr').each((_, el) => {
      const $el = $(el);
      if (el.tagName === 'p') {
        const m = /^ANEXO ([IVXL]+)$/i.exec(limpar($el.text()));
        if (m) {
          anexo = m[1]!.toUpperCase();
          nota = undefined;
        }
        return;
      }
      if (!anexo || anexo === 'I' || arabico(anexo) > ULTIMO_ANEXO_DE_SEGMENTO) return; // Anexo I é a lista de segmentos
      if ($el.find('.A8-1Remissao, .A8-2RemissaoAnt, .A8-3RedacaoAnt').length && $el.children('td').length <= 2) {
        const texto = limpar($el.text());
        antiga = /^x?Reda[çc][ãa]o (original|anterior)/i.test(texto) || $el.find('.A8-2RemissaoAnt, .A8-3RedacaoAnt').length > 0;
        if (!antiga) nota = lerNota(texto);
        return;
      }
      // redação anterior (classe "verde") fica fora
      if ($el.find('[class*="verde"]').length) return;
      const cel = $el.children('td').map((_, td) => limpar($(td).text())).get();
      if (cel.length < 4 || !/^\d{2}\.\d{3}\.\d{2}$/.test(cel[1] ?? '')) return;
      const [item = '', codigoPt = '', ncms = '', descricao = ''] = cel;
      if (/^revogad/i.test(descricao)) {
        vistos.add(soDigitos(codigoPt)); // versões antigas que vierem depois não voltam como vigentes
        return;
      }
      const codigo = soDigitos(codigoPt);
      if (antiga && vistos.has(codigo)) return;
      antiga = false;
      if (vistos.has(codigo)) {
        rejeitados.push({ linha: cel.join(' | '), motivo: `CEST ${codigoPt} repetido na redação vigente` });
        return;
      }
      vistos.add(codigo);
      const n = nota && nota.itens.has(normItem(item)) ? nota : undefined;
      const controle = { ato: n?.ato ?? ATO, ...(n?.inicio ? { vigencia_inicio: n.inicio } : {}) };
      coletCest.push({ dados: { codigo, segmento: codigo.slice(0, 2), item, descricao, anexo }, ...controle });
      for (const p of new Set(prefixos(ncms))) coletRel.push({ dados: { cest: codigo, ncm_prefixo: p }, ...controle });
    });
    if (!coletCest.length) throw new Error('nenhum CEST encontrado: o leiaute da página mudou?');
    return { tabelas: { cest: coletCest, cest_ncm: coletRel }, rejeitados };
  },
};
