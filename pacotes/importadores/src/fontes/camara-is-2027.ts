import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { isAnexo2027 } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';

const URL_LEI = 'https://www2.camara.leg.br/legin/fed/lei/2026/lei-15588-15-dezembro-2026-800522-normaatualizada-pl.html';
const ANEXOS = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;
const NUMERO = /^[+-]?\d+(?:,\d+)?$/;
const INICIO = '2027-02-02';

function numero(valor: string) {
  if (!NUMERO.test(valor)) throw new Error(`valor numérico não reconhecido no anexo IS: ${valor}`);
  return String(Number(valor.replace(',', '.')));
}

export const importadorCamaraIs2027: Importador = {
  id: 'camara-is-2027', nome: 'Lei 15.588/2026 — parâmetros legais do Imposto Seletivo', orgao: 'Câmara dos Deputados',
  url: URL_LEI, formato: 'html', ondeRoda: 'qualquer', tabelas: [isAnexo2027],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_LEI, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes));
    const texto = limpar($('body').text());
    if (!texto.includes('LEI Nº 15.588, DE 15 DE DEZEMBRO DE 2026')) throw new Error('Lei nº 15.588/2026 não identificada');
    if (!texto.includes('III - a partir de 2 de fevereiro de 2027, quanto ao disposto no Capítulo IV;') || !texto.includes('Art. 22. Em caráter excepcional e transitório, até 31 de dezembro de 2027')) throw new Error('efeitos legais do IS divergentes da vigência reconhecida');
    const titulos = $('p').filter((_, e) => /^ANEXO [IVX]+$/.test(limpar($(e).text()))).toArray();
    const resultado: Coletado<ReturnType<typeof isAnexo2027.esquema.parse>>[] = [];
    if (titulos.length !== ANEXOS.length) throw new Error('quantidade de anexos IS incompatível');
    for (const [i, anexo] of ANEXOS.entries()) {
      const cab = $(titulos[i]!);
      if (limpar(cab.text()) !== `ANEXO ${anexo}`) throw new Error(`anexo ${anexo} ausente ou fora de ordem`);
      let bloco = cab.next();
      const tabelas = [];
      while (bloco.length && !/^ANEXO [IVX]+$/.test(limpar(bloco.text()))) {
        tabelas.push(...(bloco.is('table') ? bloco.toArray() : bloco.find('table').toArray()));
        bloco = bloco.next();
      }
      const ajuste = anexo === 'II' || anexo === 'III';
      if (tabelas.length !== (ajuste ? 5 : 1)) throw new Error(`quadros do anexo ${anexo} incompatíveis`);
      for (const [j, tabela] of tabelas.entries()) {
        const [cabecalho, ...linhas] = $(tabela).find('tr').map((_, e) => [$(e).children('td,th').map((_, c) => limpar($(c).text())).get()]).get();
        const cabe = cabecalho?.join('|');
        let criterio = '', descricao_criterio = '';
        if (ajuste) {
          const m = /^Critério ([1-5]): (.+)$/.exec(cabecalho?.[0] ?? '');
          if (!m || m[1] !== String(j + 1) || cabecalho?.[1] !== 'Ajuste de alíquota (pontos percentuais)' || cabecalho.length !== 2) throw new Error(`cabeçalho de critério inválido no anexo ${anexo}`);
          criterio = m[1]!;
          descricao_criterio = m[2]!;
        } else if (anexo === 'I' && cabe !== 'Descrição|Alíquota-base (%)'
          || anexo === 'IV' && (cabe !== 'Descrição|Ad valorem (%)|Específica (R$)' || linhas.shift()?.join('|') !== 'Inicial|Fator de conversão|Final')
          || anexo === 'V' && cabe !== 'Descrição|Alíquota Inicial (AI)|Fator de conversão|Alíquota final (AF)'
          || anexo === 'VI' && cabe !== 'Volume total de produção em litros de álcool, considerando a produção acumulada no ano-calendário anterior|Redução de alíquota') {
          throw new Error(`cabeçalho inválido no anexo ${anexo}`);
        }
        if (!linhas.length) throw new Error(`quadro vazio no anexo ${anexo}`);
        const tamanho = anexo === 'IV' ? 5 : anexo === 'V' ? 4 : 2;
        for (const [k, valores] of linhas.entries()) {
          if (valores.length !== tamanho || valores.some((v) => !v)) throw new Error(`linha incompleta no anexo ${anexo}`);
          const [descricao, inicial, fator, final, especifica] = valores;
          const dados = {
            anexo, linha: String(k + 1), criterio, descricao_criterio, descricao,
            tipo_regra: ajuste ? 'ajuste' : anexo === 'I' ? 'base' : anexo === 'VI' ? 'reducao' : 'aliquota',
            aliquota_inicial: '', regra_inicial: '', fator_conversao: '', aliquota_ad_valorem: '', regra_aliquota: '', aliquota_especifica: '', unidade_especifica: '', ajuste_pp: '', percentual_reducao: '',
          };
          if (ajuste) dados.ajuste_pp = numero(inicial!);
          else if (anexo === 'I') dados.aliquota_inicial = numero(inicial!);
          else if (anexo === 'VI') dados.percentual_reducao = numero(inicial!.replace(/%$/, ''));
          else {
            dados.fator_conversao = numero(fator!);
            if (anexo === 'V' && !NUMERO.test(inicial!)) dados.regra_inicial = inicial!;
            else dados.aliquota_inicial = numero(inicial!);
            if (anexo === 'V' && !NUMERO.test(final!)) dados.regra_aliquota = final!;
            else dados.aliquota_ad_valorem = numero(final!);
            if (anexo === 'IV' && especifica !== '-') {
              dados.aliquota_especifica = numero(especifica!);
              // O art. 19, § 1º, II, identifica a unidade para cigarros e cigarrilhas.
              if (!descricao!.startsWith('Cigarros e cigarrilhas referidos no art. 19')) throw new Error('unidade específica do anexo IV não identificada');
              dados.unidade_especifica = 'vintena';
            }
          }
          resultado.push({ dados: isAnexo2027.esquema.parse(dados), ato: `Lei nº 15.588/2026, Anexo ${anexo}`, vigencia_inicio: INICIO, ...(anexo === 'VI' ? { vigencia_fim: '2027-12-31' } : {}) });
        }
      }
    }
    return { tabelas: { is_anexo_2027: resultado }, rejeitados: [] };
  },
};
