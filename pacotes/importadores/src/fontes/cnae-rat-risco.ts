import { load } from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { cnaeRat, cnaeGrauRisco } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import { digitoCnae } from './ibge-cnae.ts';
import type { Importador } from '../tipos.ts';

export const URL_RAT = 'https://www2.camara.leg.br/legin/fed/decret/1999/decreto-3048-6-maio-1999-368532-normaatualizada-pe.html';
export const URL_RAT_2020 = 'https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10410-30-junho-2020-790370-publicacaooriginal-160974-pe.html';
export const URL_RAT_ALTERACAO = 'https://www2.camara.leg.br/legin/fed/decret/2020/decreto-10491-23-setembro-2020-790663-publicacaooriginal-161553-pe.html';
const inclusao = '5812-3/02';
const notaInclusao = '(Atividade acima acrescida pelo Decreto nº 10.491, de 23/9/2020)';
// Conteúdo normalizado das 1.332 linhas confrontadas com os atos legais na Tarefa 10.
const HASH_EDICAO_RAT = '2020a779001080c053dc08c0691f8d57600709888246314132d694a618440d70';
const limpar = (t: string) => t.replace(/\s+/g, ' ').trim();

function conferirCodigo(codigo: string, formatado: string): boolean {
  return codigo === formatado.replace(/[./-]/g, '') && /^\d{4}/.test(codigo) && digitoCnae(codigo.slice(0, 4)) === codigo[4];
}

type LinhaRat = ReturnType<typeof cnaeRat.esquema.parse>;
export const importadorCamaraRat: Importador = {
  id: 'camara-rat', nome: 'RAT — Anexo V do Decreto nº 3.048/1999 consolidado', orgao: 'Presidência da República / Câmara dos Deputados',
  url: URL_RAT, formato: 'html', ondeRoda: 'qualquer', tabelas: [cnaeRat],
  baixar: ctx => baixarUrl(ctx.fetch, URL_RAT, { extensao: 'html' }),
  extrair: async b => {
    const $ = load(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes));
    const cabecalho = ['CNAE 2.3', 'Descrição', 'Alíquota (%)'];
    const tabelas = $('table').filter((_, t) => {
      const cab = $(t).find('tr').first().find('td,th').map((_, c) => limpar($(c).text())).get();
      return cabecalho.every((v, i) => v === cab[i]);
    });
    if (tabelas.length !== 1) throw new Error('Anexo V: cabeçalho CNAE 2.3 ausente ou ambíguo');
    const linhas: Coletado<LinhaRat>[] = [];
    const vistos = new Set<string>();
    let anotacao = false;
    for (const tr of tabelas.find('tr').toArray().slice(1)) {
      const [codigo_fonte = '', descricao = '', aliquota = '', ...extras] = $(tr).find('td,th').map((_, c) => limpar($(c).text())).get();
      if (codigo_fonte === notaInclusao && !descricao && !aliquota && !extras.some(Boolean)) {
        if (anotacao || linhas.at(-1)?.dados.codigo_fonte !== inclusao) throw new Error('Anexo V: anotação deslocada ou duplicada');
        anotacao = true;
        continue;
      }
      if (!/^\d{4}-\d\/\d{2}$/.test(codigo_fonte)) throw new Error(`Anexo V: código inválido ou linha inesperada: ${codigo_fonte}`);
      const codigo = codigo_fonte.replace(/[-/]/g, '');
      if (!conferirCodigo(codigo, codigo_fonte)) throw new Error(`Anexo V: código ou dígito verificador inválido: ${codigo_fonte}`);
      if (!/^[123]$/.test(aliquota) || extras.some(Boolean)) throw new Error(`Anexo V: alíquota inválida em ${codigo_fonte}`);
      if (vistos.has(codigo)) throw new Error(`Anexo V: código duplicado: ${codigo_fonte}`);
      vistos.add(codigo);
      const acrescido = codigo_fonte === inclusao;
      const inicio = acrescido ? '2020-09-24' : '2020-07-01';
      const dados = cnaeRat.esquema.parse({ codigo, codigo_fonte, descricao, aliquota, inicio, fim: '', versao_fonte: '2.3', url_fonte: URL_RAT, url_ato: acrescido ? URL_RAT_ALTERACAO : URL_RAT_2020 });
      linhas.push({ dados, ato: acrescido ? 'Decreto nº 10.491/2020, arts. 2º e 4º, Anexo' : 'Decreto nº 3.048/1999, Anexo V, redação do Decreto nº 10.410/2020, art. 7º, II', vigencia_inicio: inicio });
    }
    if (!linhas.length || (!b.url.startsWith('fixture:') && linhas.length !== 1332)) throw new Error(`Anexo V: quantidade incompatível com CNAE 2.3 (${linhas.length})`);
    if (!anotacao || !vistos.has('5812302')) throw new Error('Anexo V: anotação da inclusão pelo Decreto nº 10.491/2020 ausente');
    const conteudo = linhas.map(({ dados }) => [dados.codigo_fonte, dados.descricao, dados.aliquota]).sort((a, b) => a[0]!.localeCompare(b[0]!));
    if (!b.url.startsWith('fixture:') && sha256(Buffer.from(JSON.stringify(conteudo), 'utf8')) !== HASH_EDICAO_RAT) {
      throw new Error('Anexo V: edição alterada, conferir atos modificadores e vigências antes da importação');
    }
    return { tabelas: { cnae_rat: linhas }, rejeitados: [] };
  },
};

function fonteOficial(endereco: string): boolean {
  try { const u = new URL(endereco); return u.protocol === 'https:' && (u.hostname.endsWith('.gov.br') || u.hostname.endsWith('.leg.br')); } catch { return false; }
}

export const manualRatHistorico: DefinicaoManual<ReturnType<typeof cnaeRat.esquema.parse>> = {
  tabela: cnaeRat, id: 'manual-cnae-rat-2010', nomeModelo: 'cnae-rat-2010', arquivo: 'dados/manuais/cnae-rat-2010.xlsx',
  validar: r => cnaeRat.esquema.safeParse(r).success && conferirCodigo(r.codigo, r.codigo_fonte) && fonteOficial(r.url_fonte) && fonteOficial(r.url_ato) && r.versao_fonte === '2.0' && r.inicio === '2010-01-01' && r.fim === '2020-06-30' ? null : 'código, percentual, vigência ou referência do RAT histórico inválidos',
  instrucoes: ['Anexo V na redação do Decreto nº 6.957/2009, efeitos de 01/01/2010 até 30/06/2020. Preserve os códigos de subclasse de sete dígitos, os textos e as alíquotas publicados.'],
};
export const manualNr04: DefinicaoManual<ReturnType<typeof cnaeGrauRisco.esquema.parse>> = {
  tabela: cnaeGrauRisco, id: 'manual-cnae-nr04', nomeModelo: 'cnae-nr04', arquivo: 'dados/manuais/cnae-nr04.xlsx',
  validar: r => cnaeGrauRisco.esquema.safeParse(r).success && conferirCodigo(r.codigo, r.codigo_fonte) && fonteOficial(r.url_fonte) && fonteOficial(r.url_ato) ? null : 'código de classe, grau de risco ou referência oficial da NR-04 inválidos',
  instrucoes: ['Anexo I da NR-04: código de classe CNAE de cinco dígitos, grau de risco inteiro de 1 a 4, ato legal e datas expressamente publicadas. Não preencha os cabeçalhos de grupos ou divisões, que não possuem GR.'],
};

function importarTranscricao(d: DefinicaoManual<any>): Importador {
  const manual = importadorManual(d);
  return { ...manual, extrair: async (b, ctx) => {
    const r = await manual.extrair(b, ctx);
    if (r.rejeitados.length) throw new Error(`${manual.id}: ${r.rejeitados[0]!.motivo}`);
    const linhas = r.tabelas[d.tabela.nome]!;
    if (!linhas.length) throw new Error(`${manual.id}: tabela vazia`);
    const chaves = new Set<string>();
    for (const l of linhas) {
      const dados = d.tabela.esquema.parse(l.dados);
      if (l.vigencia_inicio !== dados.inicio || (l.vigencia_fim ?? '') !== dados.fim || (dados.fim && dados.fim < dados.inicio)) throw new Error(`vigência divergente: ${dados.codigo}`);
      const chave = d.tabela.chave(dados);
      if (chaves.has(chave)) throw new Error(`código e início duplicados: ${chave}`);
      chaves.add(chave);
    }
    return r;
  } };
}

export const importadorRatHistorico = importarTranscricao(manualRatHistorico);
export const importadorNr04 = importarTranscricao(manualNr04);
