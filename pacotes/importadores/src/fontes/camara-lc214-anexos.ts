import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { lc214AnexoItem } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';

const URL_LEI = 'https://www2.camara.leg.br/legin/fed/leicom/2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html';
const ANEXOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
const CABECALHO_ANEXO = /^ANEXO ([IVXLCDM]+)(?: \(Revogado .+\))?$/;
const COLUNAS_CODIGO = ['NBS', 'NCM/SH', 'NBS / NCM/SH', 'NBS/NCM'];

export const importadorCamaraLc214Anexos: Importador = {
  id: 'camara-lc214-anexos', nome: 'LC 214/2025 — anexos dos regimes diferenciados', orgao: 'Câmara dos Deputados',
  url: URL_LEI, formato: 'html', ondeRoda: 'qualquer', tabelas: [lc214AnexoItem],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_LEI, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes));
    if (!limpar($('body').text()).includes('LEI COMPLEMENTAR Nº 214, DE 16 DE JANEIRO DE 2025')) throw new Error('texto da LC 214 não identificado');
    const titulos = $('p').filter((_, e) => CABECALHO_ANEXO.test(limpar($(e).text()))).toArray();
    const itens: Coletado<ReturnType<typeof lc214AnexoItem.esquema.parse>>[] = [];
    for (const [i, anexo] of ANEXOS.entries()) {
      const cab = $(titulos[i]!);
      const textoCab = limpar(cab.text());
      if (CABECALHO_ANEXO.exec(textoCab)?.[1] !== anexo) throw new Error(`anexo ${anexo} ausente ou fora de ordem no texto legal`);
      if (textoCab.includes('(Revogado ')) continue;

      // Os quadros estão em contêineres entre o título do anexo e o próximo título.
      let bloco = cab.next();
      const textos: string[] = [];
      const tabelas = [];
      while (bloco.length && !CABECALHO_ANEXO.test(limpar(bloco.text()))) {
        if (bloco.is('table') || bloco.find('table').length) {
          tabelas.push(...(bloco.is('table') ? bloco.toArray() : bloco.find('table').toArray()));
        } else if (limpar(bloco.text())) textos.push(limpar(bloco.text()));
        bloco = bloco.next();
      }
      if (tabelas.length !== 1 || !textos.length) throw new Error(`estrutura de itens do anexo ${anexo} incompatível`);
      const titulo_anexo = textos.join('\n');
      const linhas = $(tabelas[0]!).find('tr').toArray();
      const cabecalho = $(linhas[0]!).children('td,th').map((_, e) => limpar($(e).text())).get();
      const tipo_codigo_fonte = cabecalho[2] ?? '';
      if (cabecalho[0] !== 'ITEM' || !['DESCRIÇÃO', 'DESCRIÇÃO DO PRODUTO', 'DESCRIÇÃO DO SERVIÇO'].includes(cabecalho[1] ?? '')
        || ![2, 3].includes(cabecalho.length) || (cabecalho.length === 3 && !COLUNAS_CODIGO.includes(tipo_codigo_fonte))) {
        throw new Error(`cabeçalho de itens do anexo ${anexo} incompatível`);
      }

      const vistos = new Set<string>();
      let pendentes = 0;
      let anterior: (typeof itens)[number] | undefined;
      for (const e of linhas.slice(1)) {
        const celulas = $(e).children('td,th');
        const valores = celulas.map((_, cel) => limpar($(cel).text())).get();
        if (pendentes) {
          if (!anterior || celulas.length !== 1 || celulas.attr('rowspan') || celulas.attr('colspan')) throw new Error(`linha de continuação incompatível no anexo ${anexo}`);
          anterior.dados.codigos_fonte += `\n${valores[0]}`;
          pendentes--;
          continue;
        }
        const agrupamento = cabecalho.length === 3 && celulas.length === 2 && celulas.eq(1).attr('colspan') === '2';
        if (celulas.length !== cabecalho.length && !agrupamento) throw new Error(`linha de item incompatível no anexo ${anexo}`);
        const item = valores[0]!;
        if (vistos.has(item)) throw new Error(`item duplicado no anexo ${anexo}: ${item}`);
        vistos.add(item);
        const rowspan = Number(celulas.eq(0).attr('rowspan') ?? '1');
        if (!Number.isInteger(rowspan) || rowspan < 1 || rowspan !== Number(celulas.eq(1).attr('rowspan') ?? '1') || (rowspan > 1 && cabecalho.length !== 3)) {
          throw new Error(`rowspan incompatível no item ${anexo} ${item}`);
        }
        pendentes = rowspan - 1;
        anterior = { dados: lc214AnexoItem.esquema.parse({ anexo, item, titulo_anexo, descricao: valores[1], tipo_codigo_fonte, codigos_fonte: valores[2] ?? '' }), ato: `Lei Complementar nº 214/2025, Anexo ${anexo}` };
        itens.push(anterior);
      }
      if (pendentes || !vistos.size) throw new Error(`linhas de itens incompletas no anexo ${anexo}`);
    }
    return { tabelas: { lc214_anexo_item: itens }, rejeitados: [] };
  },
};
