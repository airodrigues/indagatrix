import * as cheerio from 'cheerio';
import { diaAnterior, type Coletado } from '@indagatrix/nucleo';
import { lc116, lc116Veto } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';

const BASE = 'https://www2.camara.leg.br/legin/fed/leicom/';
export const URLS_LC116 = {
  original: BASE + '2003/leicomplementar-116-31-julho-2003-492028-publicacaooriginal-1-pl.html',
  consolidado: BASE + '2003/leicomplementar-116-31-julho-2003-492028-normaatualizada-pl.html',
  lc157: BASE + '2016/leicomplementar-157-29-dezembro-2016-784155-publicacaooriginal-151767-pl.html',
  lc183: BASE + '2021/leicomplementar-183-22-setembro-2021-791754-publicacaooriginal-163455-pl.html',
  veto: BASE + '2003/leicomplementar-116-31-julho-2003-492028-veto-13883-pl.html',
  lc214: BASE + '2025/leicomplementar-214-16-janeiro-2025-796905-normaatualizada-pl.html',
};
type Documento = keyof typeof URLS_LC116;
type Html = cheerio.CheerioAPI;
type Linha = Coletado<ReturnType<typeof lc116.esquema.parse>>;
type Entrada = { codigo: string; codigo_fonte: string; pai: string; descricao: string; nota: string };

const TITULO_LISTA = 'Lista de serviços anexa à Lei Complementar nº 116, de 31 de julho de 2003.';
const TITULOS = {
  original: 'LEI COMPLEMENTAR Nº 116, DE 31 DE JULHO DE 2003',
  consolidado: 'LEI COMPLEMENTAR Nº 116, DE 31 DE JULHO DE 2003',
  lc157: 'LEI COMPLEMENTAR Nº 157, DE 29 DE DEZEMBRO DE 2016',
  lc183: 'LEI COMPLEMENTAR Nº 183, DE 22 DE SETEMBRO DE 2021',
  veto: 'MENSAGEM Nº 362, DE 31 DE JULHO DE 2003.',
  lc214: 'LEI COMPLEMENTAR Nº 214, DE 16 DE JANEIRO DE 2025',
};
const ATO_ORIGINAL = 'Lei Complementar nº 116/2003, lista anexa';
const ATO_157 = 'Lei Complementar nº 157/2016, art. 3º e Anexo';
const ATO_183 = 'Lei Complementar nº 183/2021, art. 2º';
const ATO_FIM = 'Lei Complementar nº 214/2025, art. 543, IV';
const CABECALHO = /^(\d{1,2}(?:\.\d{2})?)\s*-\s*(.+)$/;
const VETADO = '(VETADO)';

function abrir(documentos: Record<Documento, string>, id: Documento): Html {
  if (typeof documentos[id] !== 'string') throw new Error(`documento LC 116 ausente: ${id}`);
  const $ = cheerio.load(documentos[id]);
  if (!limpar($('body').text()).includes(TITULOS[id])) throw new Error(`documento LC 116 não identificado: ${id}`);
  return $;
}

function publicacao($: Html, artigo: number, esperado: string): string {
  const texto = limpar($('body').text());
  const vigencia = `Art. ${artigo}º Esta Lei Complementar entra em vigor na data de sua publicação.`;
  const data = /Diário Oficial da União - Seção 1 de (\d{2})\/(\d{2})\/(\d{4})/.exec(texto);
  if (!texto.includes(vigencia) || !data || `${data[3]}-${data[2]}-${data[1]}` !== esperado) throw new Error(`publicação ou vigência não confirmada: ${esperado}`);
  return esperado;
}

/** Conserva a grafia do dispositivo e normaliza apenas a identidade usada nas relações. */
function entrada(codigo_fonte: string, descricao: string, nota = ''): Entrada {
  const [item, subitem] = codigo_fonte.split('.');
  const grupo = item!.padStart(2, '0');
  return { codigo: subitem ? `${grupo}.${subitem}` : grupo, codigo_fonte, pai: subitem ? grupo : '', descricao, nota };
}

function lerLista($: Html, consolidado: boolean): Map<string, Entrada> {
  const paragrafos = (consolidado ? $('p') : $('.texto').first().find('p')).map((_, e) => limpar($(e).text())).get();
  const inicio = paragrafos.indexOf(TITULO_LISTA);
  if (inicio < 0) throw new Error('lista anexa da LC 116 ausente');
  const linhas = new Map<string, Entrada>();
  let grupo = 0, subitem = 0;
  for (const texto of paragrafos.slice(inicio + 1).filter(Boolean)) {
    const cab = CABECALHO.exec(texto);
    if (!cab) throw new Error(`parágrafo da lista LC 116 não reconhecido: ${texto}`);
    const remissao = consolidado ? /\s+(\((?:Subitem (?:com redação dada|acrescido) pela Lei Complementar nº \d+, de [\d/]+|Vide ADI nº [\d./]+)\))$/.exec(cab[2]!) : null;
    const l = entrada(cab[1]!, remissao ? cab[2]!.slice(0, remissao.index) : cab[2]!, remissao?.[1]);
    if (linhas.has(l.codigo)) throw new Error(`código LC 116 duplicado: ${l.codigo}`);
    if (!l.pai) {
      grupo++;
      subitem = 0;
      if (Number(l.codigo) !== grupo) throw new Error(`hierarquia da lista LC 116 incompleta: ${l.codigo}`);
    } else {
      subitem++;
      if (Number(l.pai) !== grupo || Number(l.codigo.split('.')[1]) !== subitem) throw new Error(`hierarquia da lista LC 116 incompleta: ${l.codigo}`);
    }
    linhas.set(l.codigo, l);
  }
  if (grupo !== 40 || !linhas.has('40.01') || (!consolidado && linhas.size !== 238)) throw new Error('lista LC 116 incompleta');
  return linhas;
}

/** O anexo de 2016 contém apenas as novas redações; linhas pontilhadas são omissões editoriais do ato. */
function lerAnexo157($: Html): Entrada[] {
  const ps = $('.texto').first().find('p').map((_, e) => limpar($(e).text())).get();
  const i = ps.indexOf('ANEXO');
  if (i < 0 || ps[i + 1] !== `(${TITULO_LISTA.slice(0, -1)})`) throw new Error('anexo LC 157 ausente');
  const linhas = [];
  for (const p of ps.slice(i + 2).filter(Boolean)) {
    const texto = p.replace(/^"/, '');
    if (/^(?:\d{1,2}\s*-\s*)?\.{3,}(?:\s+\.{3,})*$/.test(texto)) continue;
    const cab = CABECALHO.exec(texto.replace(/\s+\.{3,}(?:\s+\.{3,})*$/, ''));
    if (!cab || !cab[1]!.includes('.')) throw new Error(`redação do anexo LC 157 não reconhecida: ${p}`);
    linhas.push(entrada(cab[1]!, cab[2]!));
  }
  if (linhas.length !== 14 || new Set(linhas.map(l => l.codigo)).size !== linhas.length) throw new Error('anexo LC 157 incompleto ou duplicado');
  return linhas;
}

function lerAcrescimo183($: Html): Entrada {
  const artigo = limpar($('.texto').first().text());
  if (!/Art\. 2º\s*O item 11 da lista de serviços anexa à Lei Complementar nº 116, de 31 de julho de 2003, passa a vigorar acrescido do seguinte subitem 11\.05:/.test(artigo)) throw new Error('art. 2º da LC 183 não reconhecido');
  const ps = $('.texto').first().find('dir').map((_, e) => limpar($(e).text())).get();
  const redacao = ps.find(t => t.startsWith('11.05 - '));
  const cab = redacao && /^11\.05 - (.+)"$/.exec(redacao);
  if (!cab) throw new Error('redação 11.05 da LC 183 ausente');
  return entrada('11.05', cab[1]!);
}

function conferirRevogacao($: Html): string {
  const ps = $('p').map((_, e) => limpar($(e).text())).get();
  const i = ps.indexOf('Art. 543. Ficam revogados a partir de 1º de janeiro de 2033:');
  const seguinte = ps.findIndex((p, j) => j > i && /^Art\. \d+/.test(p));
  const incisos = ps.slice(i + 1, seguinte < 0 ? undefined : seguinte);
  if (i < 0 || !incisos.includes('IV - a Lei Complementar nº 116, de 31 de julho de 2003;')) throw new Error('revogação da LC 116 em 2033 não confirmada no art. 543 da LC 214');
  return diaAnterior('2033-01-01');
}

function linha(l: Entrada, inicio: string, ato: string, url_fonte: string, fim: string): Linha {
  return {
    dados: lc116.esquema.parse({ ...l, nivel: l.pai ? 'subitem' : 'item', inicio, descricao_consolidada: '', url_fonte, ato_fim: ATO_FIM, url_fim: URLS_LC116.lc214 }),
    ato, vigencia_inicio: inicio, vigencia_fim: fim,
  };
}

function aplicarAlteracoes(linhas: Linha[], atuais: Map<string, Linha>, entradas: Entrada[], inicio: string, ato: string, url: string, fim: string) {
  for (const l of entradas) {
    if (!atuais.has(l.pai) || l.descricao === VETADO) throw new Error(`alteração LC 116 com item pai ausente ou vetado: ${l.codigo}`);
    const anterior = atuais.get(l.codigo);
    if (anterior) {
      if (anterior.dados.inicio >= inicio) throw new Error(`redação LC 116 duplicada ou fora de ordem: ${l.codigo}`);
      anterior.vigencia_fim = diaAnterior(inicio);
      anterior.dados.ato_fim = ato;
      anterior.dados.url_fim = url;
    }
    const nova = linha(l, inicio, ato, url, fim);
    linhas.push(nova);
    atuais.set(l.codigo, nova);
  }
}

/** Apenas as duas divergências tipográficas verificadas entre publicação e compilação são aceitas. */
function conferirDescricao(l: Linha, consolidada: Entrada) {
  if (l.dados.descricao === consolidada.descricao) return;
  const esperado = l.dados.codigo === '04.02' ? l.dados.descricao.replace('ultra-sonografia', 'ultrassonografia')
    : l.dados.codigo === '06.05' ? l.dados.descricao.replace('emagrecimento,spa e', 'emagrecimento, spae') : l.dados.descricao;
  if (esperado !== consolidada.descricao) throw new Error(`divergência de redação LC 116 no código ${l.dados.codigo}`);
  l.dados.descricao_consolidada = consolidada.descricao;
}

function lerVetos($: Html, vetados: Entrada[], publicacaoOriginal: string) {
  const data = /Diário Oficial da União - Seção 1 de (\d{2})\/(\d{2})\/(\d{4})/.exec(limpar($('body').text()));
  if (!data || `${data[3]}-${data[2]}-${data[1]}` !== publicacaoOriginal) throw new Error('publicação da mensagem de veto não confirmada');
  const propostas = new Map<string, string>();
  for (const e of $('.texto').first().find('dir').toArray()) {
    for (const m of limpar($(e).text()).matchAll(/"(\d{1,2}\.\d{2}) - ([^"]+)"/g)) {
      const l = entrada(m[1]!, m[2]!);
      if (propostas.has(l.codigo)) throw new Error(`proposição vetada repetida: ${l.codigo}`);
      propostas.set(l.codigo, l.descricao);
    }
  }
  if (vetados.length !== 5 || propostas.size !== vetados.length || vetados.some(l => !propostas.has(l.codigo))) throw new Error('mensagem de veto e lista LC 116 divergentes');
  return vetados.map(l => ({
    dados: lc116Veto.esquema.parse({ codigo: l.codigo, codigo_fonte: l.codigo_fonte, pai: l.pai, marcador: VETADO, descricao_proposta: propostas.get(l.codigo), publicacao: publicacaoOriginal, url_fonte: URLS_LC116.veto }),
    ato: 'Mensagem de veto nº 362/2003, publicada em 01/08/2003',
  }));
}

export const importadorCamaraLc116: Importador = {
  id: 'camara-lc116', nome: 'LC 116/2003 — lista anexa e redações', orgao: 'Câmara dos Deputados',
  url: URLS_LC116.consolidado, formato: 'json', ondeRoda: 'qualquer', tabelas: [lc116, lc116Veto],
  baixar: async (ctx) => {
    const documentos: Record<string, string> = {};
    for (const [id, url] of Object.entries(URLS_LC116)) {
      const b = await baixarUrl(ctx.fetch, url, { extensao: 'html' });
      documentos[id] = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(b.bytes);
    }
    return { bytes: new TextEncoder().encode(JSON.stringify(documentos)), url: URLS_LC116.consolidado, extensao: 'json' };
  },
  extrair: async (b) => {
    const documentos = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes)) as Record<Documento, string>;
    const original = abrir(documentos, 'original');
    const lc157 = abrir(documentos, 'lc157');
    const lc183 = abrir(documentos, 'lc183');
    const inicio = publicacao(original, 9, '2003-08-01');
    const fim = conferirRevogacao(abrir(documentos, 'lc214'));
    const listaOriginal = lerLista(original, false);
    const consolidada = lerLista(abrir(documentos, 'consolidado'), true);
    const vetados = [...listaOriginal.values()].filter(l => l.descricao === VETADO);
    const linhas = [...listaOriginal.values()].filter(l => l.descricao !== VETADO).map(l => linha(l, inicio, ATO_ORIGINAL, URLS_LC116.original, fim));
    const atuais = new Map(linhas.map(l => [l.dados.codigo, l]));
    aplicarAlteracoes(linhas, atuais, lerAnexo157(lc157), publicacao(lc157, 7, '2016-12-30'), ATO_157, URLS_LC116.lc157, fim);
    aplicarAlteracoes(linhas, atuais, [lerAcrescimo183(lc183)], publicacao(lc183, 3, '2021-09-23'), ATO_183, URLS_LC116.lc183, fim);

    if (atuais.size + vetados.length !== consolidada.size) throw new Error('lista original e alterações divergem da lista consolidada LC 116');
    for (const v of vetados) {
      if (atuais.has(v.codigo) || consolidada.get(v.codigo)?.descricao !== VETADO) throw new Error(`veto LC 116 divergente: ${v.codigo}`);
    }
    for (const [codigo, l] of atuais) {
      const atual = consolidada.get(codigo);
      if (!atual) throw new Error(`código LC 116 ausente do consolidado: ${codigo}`);
      conferirDescricao(l, atual);
      const remissao = /\bpela Lei Complementar nº (\d+, de [\d/]+)\)$/.exec(atual.nota)?.[1] ?? '';
      const esperada = l.ato === ATO_157 ? '157, de 29/12/2016' : l.ato === ATO_183 ? '183, de 22/9/2021' : '';
      if (remissao !== esperada) throw new Error(`remissão legislativa divergente na LC 116: ${codigo}`);
      l.dados.nota = atual.nota;
    }
    return { tabelas: { lc116: linhas, lc116_veto: lerVetos(abrir(documentos, 'veto'), vetados, inicio) }, rejeitados: [] };
  },
};
