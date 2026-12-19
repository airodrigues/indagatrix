import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { antidumping } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { limpar } from '../util.ts';

export const URL_ANTIDUMPING = 'https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor';

export const importadorMdicAntidumping: Importador = {
  id: 'mdic-antidumping',
  nome: 'Medidas de defesa comercial em vigor',
  orgao: 'Secex/MDIC (Departamento de Defesa Comercial)',
  url: URL_ANTIDUMPING,
  formato: 'html',
  ondeRoda: 'qualquer',
  tabelas: [antidumping],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_ANTIDUMPING, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8').decode(b.bytes));
    const tabela = $('table').filter((_, t) => /PRODUTO/i.test($(t).find('tr').first().text()) && /ORIGEM/i.test($(t).find('tr').first().text())).first();
    if (!tabela.length) throw new Error('tabela "PRODUTO | MEDIDA | ORIGEM | PRAZO" não encontrada');
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const ids = new Set<string>();
    tabela.find('tr').slice(1).each((_, tr) => {
      const td = $(tr).children('td');
      if (td.length < 4) return;
      const cel = td.map((_, c) => limpar($(c).text())).get();
      const href = td.first().find('a').attr('href') ?? '';
      const id = href.replace(/\/+$/, '').split('/').pop() ?? '';
      if (!id) return void rejeitados.push({ linha: cel.join(' | '), motivo: 'medida sem link para a página oficial (sem identificador)' });
      if (ids.has(id)) return void rejeitados.push({ linha: cel.join(' | '), motivo: `medida repetida: ${id}` });
      ids.add(id);
      coletados.push({ dados: { id, produto: cel[0]!, direito: cel[1]!, paises: cel[2]!, prazo: cel[3]! } });
    });
    return { tabelas: { antidumping: coletados }, rejeitados };
  },
};
