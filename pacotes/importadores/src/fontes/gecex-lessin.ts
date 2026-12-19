import type { Coletado } from '@indagatrix/nucleo';
import { lessin } from '@indagatrix/tabelas';
import type { Importador, Rejeicao } from '../tipos.ts';
import { baixarPeloLink, dataIso, decimal, indiceCabecalho, lerXlsx, limpar, linhas, soDigitos } from '../util.ts';

export const PAGINA_LESSIN = 'https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/lista-de-bens-sem-similar-nacional-lessin';
const vazio = (s: string) => (s === '-' || s === '–' ? '' : s);

export const importadorGecexLessin: Importador = {
  id: 'gecex-lessin',
  nome: 'Lista de Bens sem Similar Nacional (LESSIN)',
  orgao: 'Secretaria-Executiva da Camex (MDIC)',
  url: PAGINA_LESSIN,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [lessin],
  baixar: (ctx) => baixarPeloLink(ctx.fetch, PAGINA_LESSIN, /\/documentos\/lessin[^"]*\.xlsx$/i, { extensao: 'xlsx' }),
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const ws = wb.worksheets[0];
    if (!ws) throw new Error('planilha sem abas');
    const ls = linhas(ws);
    const iCab = ls.findIndex((l) => l.some((c) => limpar(c).toUpperCase() === 'NCM') && l.some((c) => /c[óo]digo lessin/i.test(c)));
    if (iCab < 0) throw new Error('cabeçalho da LESSIN não encontrado');
    const col = indiceCabecalho(ls[iCab]!);
    const c = {
      ncm: col('NCM'), ex: col('Ex'), desc: col('Descrição NCM/ Ex'), cod: col('Código Lessin'), aliq: col('Alíquota II Aplicada'), quota: col('Quota'), un: col('Unidade da Quota'),
      ini: col('Início de Vigência'), fim: col('Término de Vigência'), r1: col('Res. Gecex_01'), r2: col('Res.Gecex_02'), r3: col('Res.Gecex_03'),
      fund: col('Lessin - Fundamento'),
    };
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const chaves = new Set<string>();
    for (const l of ls.slice(iCab + 1)) {
      const ncm = soDigitos(l[c.ncm] ?? '');
      if (!ncm) continue;
      const v = (i: number) => vazio(limpar(l[i] ?? ''));
      const dados = { ncm, ex: v(c.ex), descricao: v(c.desc), codigo_lessin: v(c.cod), aliquota_ii: decimal(v(c.aliq)), quota: v(c.quota), unidade_quota: v(c.un), fundamento: v(c.fund) };
      const chave = lessin.chave(dados);
      if (chaves.has(chave)) {
        rejeitados.push({ linha: l.join(' | '), motivo: `linha repetida: ${chave}` });
        continue;
      }
      chaves.add(chave);
      const resolucoes = [v(c.r1), v(c.r2), v(c.r3)].filter(Boolean);
      const fim = dataIso(v(c.fim));
      coletados.push({
        dados,
        ...(resolucoes.length ? { ato: `Res. Gecex ${resolucoes.join('; ')}` } : {}),
        ...(dataIso(v(c.ini)) ? { vigencia_inicio: dataIso(v(c.ini)) } : {}),
        ...(fim ? { vigencia_fim: fim } : {}),
      });
    }
    return { tabelas: { lessin: coletados }, rejeitados };
  },
};
