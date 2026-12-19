import type { Coletado } from '@indagatrix/nucleo';
import { correlacaoNcm } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { lerXlsx, limpar, linhas, soDigitos } from '../util.ts';

export const URL_CORRELACAO = 'https://www.gov.br/mdic/pt-br/assuntos/camex/estrategia-comercial/tarifas/arquivos-e-imagens/tabela-de-correlacao-ncm-2022-2017.xlsx';
const ATO = 'Tabela de correlação NCM 2022 × NCM 2017 (Camex)';
/** Início de vigência da NCM 2022 (Res. Gecex 272/2021), igual ao Data_Inicio da siscomex-ncm. */
const INICIO_NCM_2022 = '2022-04-01';
const CODIGO = /^(ex\s+)?(\d{4}\.\d{2}\.\d{2})$/i;

export const importadorGecexCorrelacao: Importador = {
  id: 'gecex-correlacao',
  nome: 'Correlação NCM 2022 × NCM 2017',
  orgao: 'Secretaria-Executiva da Camex (MDIC)',
  url: URL_CORRELACAO,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [correlacaoNcm],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CORRELACAO, { extensao: 'xlsx' }),
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const ls = linhas(wb.worksheets[0]!);
    const iCab = ls.findIndex((l) => /NCM 2022/i.test(l[0] ?? '') && /NCM 2017/i.test(l[1] ?? ''));
    if (iCab < 0) throw new Error('cabeçalho "NCM 2022 | NCM 2017" não encontrado');
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const chaves = new Set<string>();
    for (const l of ls.slice(iCab + 1)) {
      const novoTxt = limpar(l[0] ?? ''), antigoTxt = limpar(l[1] ?? '');
      if (!novoTxt && !antigoTxt) continue;
      const novo = /^\d{4}\.\d{2}\.\d{2}$/.test(novoTxt) ? soDigitos(novoTxt) : '';
      const m = CODIGO.exec(antigoTxt);
      const dados = m
        ? { ncm_novo: novo, ncm_antigo: soDigitos(m[2]!), parcial: m[1] ? 'sim' : 'nao', observacao: '' }
        : { ncm_novo: novo, ncm_antigo: /suprimido/i.test(antigoTxt) ? soDigitos(antigoTxt).slice(-8) : '', parcial: 'nao', observacao: antigoTxt };
      const chave = correlacaoNcm.chave(dados);
      if (chaves.has(chave)) {
        rejeitados.push({ linha: l.join(' | '), motivo: `par repetido: ${chave}` });
        continue;
      }
      chaves.add(chave);
      coletados.push({ dados, ato: ATO, vigencia_inicio: INICIO_NCM_2022 });
    }
    return { tabelas: { correlacao_ncm: coletados }, rejeitados };
  },
};
