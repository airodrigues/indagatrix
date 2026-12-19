import type { Coletado } from '@indagatrix/nucleo';
import { secao, tec } from '@indagatrix/tabelas';
import type { Importador, Rejeicao } from '../tipos.ts';
import { baixarPeloLink, decimal, indiceCabecalho, lerXlsx, limpar, linhas, soDigitos } from '../util.ts';

export const PAGINA_TARIFAS = 'https://www.gov.br/mdic/pt-br/assuntos/camex/se-camex/strat/tarifas/vigentes';
/** O xlsx dos Anexos I a XI da Res. Gecex 272/2021 muda de nome a cada atualização. */
export const LINK_ANEXOS = /anexos-i-a-x[^"]*resolucao-gecex-272[^"]*\.xlsx/i;
const ATO_ANEXO_I = 'Resolução Gecex nº 272/2021, Anexo I';
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

type Secao = { numero: string; descricao: string; caps: number[] };

export const importadorCamexTec: Importador = {
  id: 'camex-tec',
  nome: 'Tarifa Externa Comum (Anexos I e II da Res. Gecex 272/2021)',
  orgao: 'Secretaria-Executiva da Camex (MDIC)',
  url: PAGINA_TARIFAS,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [secao, tec],
  baixar: (ctx) => baixarPeloLink(ctx.fetch, PAGINA_TARIFAS, LINK_ANEXOS, { extensao: 'xlsx' }),
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const anexoI = wb.worksheets.find((w) => /^Anexo I\b/i.test(w.name) && !/^Anexo II/i.test(w.name));
    const anexoII = wb.worksheets.find((w) => /^Anexo II\b/i.test(w.name));
    if (!anexoI || !anexoII) throw new Error(`abas "Anexo I" e "Anexo II" não encontradas (${wb.worksheets.map((w) => w.name).join(', ')})`);
    const rejeitados: Rejeicao[] = [];

    // Anexo I: seções, capítulos e a TEC de cada NCM de 8 dígitos
    const secoes: Secao[] = [];
    const tecI = new Map<string, { aliq: string; marca: string }>();
    const l1 = linhas(anexoI);
    for (let i = 0; i < l1.length; i++) {
      const a = limpar(l1[i]?.[0] ?? '');
      const ms = /^Se[çc][ãa]o\s+([IVX]+)$/i.exec(a);
      if (ms) {
        let j = i + 1;
        while (j < l1.length && !limpar(l1[j]?.[0] ?? '')) j++;
        secoes.push({ numero: ms[1]!.toUpperCase(), descricao: limpar(l1[j]?.[0] ?? ''), caps: [] });
        continue;
      }
      const mc = /^Cap[íi]tulo\s+(\d{1,2})$/i.exec(a);
      if (mc) {
        secoes.at(-1)?.caps.push(Number(mc[1]));
        continue;
      }
      const cod = soDigitos(a);
      if (/^\d{4}\.\d{2}\.\d{2}$/.test(a) && cod.length === 8) {
        // a célula da TEC pode trazer a marca colada: "0BIT", "12,6BK"
        const m = /^([\d.,]*)\s*(BIT|BK)?$/i.exec(limpar(l1[i]?.[2] ?? ''));
        tecI.set(cod, { aliq: decimal(m?.[1] ?? limpar(l1[i]?.[2] ?? '')), marca: (m?.[2] ?? '').toUpperCase() });
      }
    }

    const coletSecao: Coletado<Record<string, string>>[] = [];
    secoes.forEach((s, k) => {
      const esperado = ROMANOS[ROMANOS.indexOf(secoes[k - 1]?.numero ?? '') + 1] ?? 'I';
      const proxima = secoes[k + 1];
      const lacunaDepois = proxima && ROMANOS.indexOf(proxima.numero) !== ROMANOS.indexOf(s.numero) + 1;
      if (k > 0 && s.numero !== esperado) {
        rejeitados.push({ linha: `Seção ${esperado}`, motivo: `a fonte não traz a Seção ${esperado} (salta de ${secoes[k - 1]!.numero} para ${s.numero})` });
      }
      const pad = (n: number | undefined) => (n === undefined ? '' : String(n).padStart(2, '0'));
      coletSecao.push({
        dados: {
          numero: s.numero,
          descricao: s.descricao,
          capitulo_inicio: pad(s.caps[0]),
          // sem a seção seguinte na fonte, o último capítulo desta não pode ser determinado
          capitulo_fim: lacunaDepois ? '' : pad(s.caps.at(-1)),
        },
        ato: ATO_ANEXO_I,
      });
    });

    // Anexo II: BIT/BK, alíquota aplicada e atos por NCM
    const l2 = linhas(anexoII);
    const iCab = l2.findIndex((l) => limpar(l[0] ?? '').toUpperCase() === 'NCM');
    if (iCab < 0) throw new Error('cabeçalho do Anexo II não encontrado');
    const col = indiceCabecalho(l2[iCab]!);
    const cTec = col('TEC (%)'), cBit = col('BIT/BK'), cApl = col('Alíquota aplicada (%)'), cFund = col('Fundamentação da alíquota aplicada'), cAtos = col('Atos de inclusão');
    const extra = new Map<string, { bit: string; apl: string; fund: string; atos: string; tec: string }>();
    for (const l of l2.slice(iCab + 1)) {
      const cod = soDigitos(l[0] ?? '');
      if (cod.length !== 8) continue;
      extra.set(cod, { tec: decimal(l[cTec] ?? ''), bit: limpar(l[cBit] ?? '').toUpperCase(), apl: decimal(l[cApl] ?? ''), fund: limpar(l[cFund] ?? ''), atos: limpar(l[cAtos] ?? '') });
    }

    const coletTec: Coletado<Record<string, string>>[] = [];
    for (const [ncm, { aliq, marca }] of tecI) {
      const e = extra.get(ncm);
      coletTec.push({
        dados: { ncm, aliquota_ii: aliq, bit_bk: e?.bit || marca, aliquota_aplicada: e?.apl ?? '', fundamento: e?.fund ?? '' },
        ato: e?.atos ? `Resolução Gecex nº ${e.atos.replace(/\s*;\s*/g, '; ')}` : ATO_ANEXO_I,
      });
      if (e && e.tec && e.tec !== aliq) rejeitados.push({ linha: ncm, motivo: `TEC diverge entre Anexo I (${aliq}) e Anexo II (${e.tec}); usado o Anexo I` });
    }
    return { tabelas: { secao: coletSecao, tec: coletTec }, rejeitados };
  },
};
