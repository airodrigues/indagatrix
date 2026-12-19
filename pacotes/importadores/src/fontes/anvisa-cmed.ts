import type { Coletado } from '@indagatrix/nucleo';
import { medicamento } from '@indagatrix/tabelas';
import type { Importador, Rejeicao } from '../tipos.ts';
import { baixarPeloLink, decimal, indiceCabecalho, lerXlsx, limpar, linhas, soDigitos } from '../util.ts';

export const PAGINA_CMED = 'https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos';

export const importadorAnvisaCmed: Importador = {
  id: 'anvisa-cmed',
  nome: 'Lista de preços de medicamentos (CMED)',
  orgao: 'Secretaria-Executiva da CMED (Anvisa)',
  url: PAGINA_CMED,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [medicamento],
  baixar: (ctx) => baixarPeloLink(ctx.fetch, PAGINA_CMED, /lista_pmc_[^"]*\.xlsx/i, { extensao: 'xlsx', timeoutMs: 180_000 }),
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const cab = wb.worksheets.find((w) => /cabe[çc]alho/i.test(w.name));
    const lista = wb.worksheets.find((w) => /lista\s*pmc/i.test(w.name));
    if (!lista) throw new Error('aba "Lista PMC" não encontrada');
    // A data de publicação da lista não vira vigência declarada: mudaria todas as linhas a cada publicação.
    // A mudança de preço aparece como alteração do dado; a data fica no bruto (hash em _fontes.json).
    if (!cab) throw new Error('aba "Cabeçalho" não encontrada');
    const ls = linhas(lista);
    const iCab = ls.findIndex((l) => l.some((c) => /c[óo]digo ggrem/i.test(c)));
    if (iCab < 0) throw new Error('cabeçalho da Lista PMC não encontrado');
    const col = indiceCabecalho(ls[iCab]!);
    const c = {
      ggrem: col('CÓDIGO GGREM'), ean: col('EAN 1'), reg: col('REGISTRO'), prod: col('PRODUTO'), apr: col('APRESENTAÇÃO'), subst: col('SUBSTÂNCIA'),
      lab: col('LABORATÓRIO'), tipo: col('TIPO DE PRODUTO'), regime: col('REGIME DE PREÇO'), p0: col('PMC 0 %'), p17: col('PMC 17 %'), p18: col('PMC 18 %'),
      p20: col('PMC 20 %'), lista: col('LISTA DE CONCESSÃO DE CRÉDITO TRIBUTÁRIO'), tarja: col('TARJA'),
    };
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const vistos = new Set<string>();
    for (const l of ls.slice(iCab + 1)) {
      const ggrem = soDigitos(l[c.ggrem] ?? '');
      if (!ggrem) continue;
      if (vistos.has(ggrem)) {
        rejeitados.push({ linha: l.slice(0, 10).join(' | '), motivo: `código GGREM repetido: ${ggrem}` });
        continue;
      }
      vistos.add(ggrem);
      const v = (i: number) => limpar(l[i] ?? '');
      // preço pode vir com marca de nota colada ("253,31*"): o número vai para o PMC, a marca para nota_pmc
      const notas = new Set<string>();
      const preco = (i: number) => {
        const m = /^([\d.,]+)\s*([^\d.,\s]+)$/.exec(v(i));
        if (m) notas.add(m[2]!);
        return decimal(m ? m[1]! : v(i));
      };
      const ean = soDigitos(v(c.ean));
      coletados.push({
        dados: {
          ggrem, ean, registro: soDigitos(v(c.reg)), produto: v(c.prod), apresentacao: v(c.apr), substancia: v(c.subst), laboratorio: v(c.lab),
          tipo: v(c.tipo), regime_preco: v(c.regime), pmc_0: preco(c.p0), pmc_17: preco(c.p17), pmc_18: preco(c.p18), pmc_20: preco(c.p20), nota_pmc: [...notas].join(' '),
          lista_pis_cofins: v(c.lista), tarja: v(c.tarja),
        },
      });
    }
    return { tabelas: { medicamento: coletados }, rejeitados };
  },
};
