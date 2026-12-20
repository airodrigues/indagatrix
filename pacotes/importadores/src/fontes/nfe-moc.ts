import * as cheerio from 'cheerio';
import { nfeMensagem, nfeRegra } from '@indagatrix/tabelas';
import type { Coletado } from '@indagatrix/nucleo';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';

const BASE = 'https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/';
export const PAGINAS_MOC = [
  'RegrasDeValidação', 'NFeRetAutorizacao', 'NFeInutilizacao', 'NFeConsultaProtocolo', 'NFeStatusServico',
  'NFeConsultaCadastro', 'NFeDistribuicaoDFe', 'RecepcaoEventoGeral', 'RecepcaoEventoCancelamento',
  'RecepcaoEventoCartaCorrecao', 'RecepcaoEventoManifestacao', 'RecepcaoEventoEPEC', 'RecepcaoEventoProrrogacao',
  'RecepcaoAtorInteressado', 'RecepcaoComprovanteEntrega', 'RecepcaoCancelamentoComprovante', 'RecepcaoEventosIBSCBS', 'NFeConsultaGTIN',
] as const;
const urlPagina = (pagina: string) => new URL(`${pagina}.html`, BASE).href;
export const URL_MOC_NFE = urlPagina(PAGINAS_MOC[0]);
const TACHADO = 's,strike,del,[style*="line-through"]';
const CSTAT = /^\d{3,4}$/;
const SEPARADOR = '\u241e';
type Pagina = { pagina: string; url: string; html: string };
type Selecao = cheerio.Cheerio<any>;
type DadosRegra = ReturnType<typeof nfeRegra.esquema.parse>;
type DadosMensagem = ReturnType<typeof nfeMensagem.esquema.parse>;
type Origem = Pick<DadosRegra, 'edicao_fonte' | 'tipo_edicao' | 'pagina' | 'secao' | 'url_fonte' | 'linhas_fonte' | 'variante'>;

/** Mantém parágrafos, quebras, condições e tabelas auxiliares dentro de uma célula. */
export function texto(celula: Selecao): string {
  const copia = celula.clone();
  copia.find('br').replaceWith(SEPARADOR);
  copia.find('p,div,li,tr').before(SEPARADOR).after(SEPARADOR);
  copia.find('td,th').after(' | ');
  return limpar(copia.text()).split(SEPARADOR).map(l => limpar(l).replace(/\s*\|\s*$/, '')).filter(Boolean).join('\n');
}

function todoTachado(celula: Selecao): boolean {
  const original = texto(celula);
  const restante = celula.clone();
  restante.find(TACHADO).remove();
  return !!original && !texto(restante);
}

function trechosTachados($: cheerio.CheerioAPI, linha: Selecao): string {
  const trechos = linha.find(TACHADO).filter((_, e) => !$(e).parents(TACHADO).length).map((_, e) => texto($(e))).get().filter(Boolean);
  return JSON.stringify(trechos);
}

function estado(tachada: boolean, parcial: boolean): DadosRegra['situacao_documental'] {
  return tachada ? 'tachada' : parcial ? 'parcialmente-tachada' : 'publicada';
}

function modelos(valor: string): string {
  const limpo = valor.replace(/[\s/-]/g, '');
  if (limpo === '5565') return '55/65';
  if (limpo === '55' || limpo === '65') return limpo;
  if (!limpo || limpo === 'x') return '';
  throw new Error(`modelo não reconhecido: ${valor}`);
}

function paginaValida(p: Pagina): cheerio.CheerioAPI {
  if (!p || typeof p.html !== 'string' || p.url !== urlPagina(p.pagina)) throw new Error(`página inválida do MOC: ${p?.pagina}`);
  const $ = cheerio.load(p.html);
  if (!$('#principal').length || !$('title').text().trim()) throw new Error(`página não reconhecida do MOC: ${p.pagina}`);
  return $;
}

function edicao($: cheerio.CheerioAPI): string {
  const v = $('span,div').filter((_, e) => !$(e).children().length && /^Atualizado até/i.test(limpar($(e).text()))).first().text();
  if (!v || !/NT\s+\d{4}\.\d+.*v\d/i.test(v)) throw new Error('edição do MOC não identificada');
  return limpar(v);
}

function referencias($: cheerio.CheerioAPI, celula: Selecao, url: string): string {
  const refs = celula.find('a').map((_, a) => {
    const el = $(a);
    let href = el.attr('href') ?? '';
    const js = /^meiodatela\("(Rej_[\w.-]+)"\)\s*;?\s*$/.exec(el.attr('onclick') ?? '');
    if (js) href = `#${js[1]}`;
    if (!href || href.startsWith('javascript:')) return null;
    const destino = new URL(href, url);
    if (!destino.href.startsWith(BASE) || !destino.hash) return null;
    return { rotulo: texto(el), url: destino.href };
  }).get().filter(Boolean);
  return JSON.stringify(refs);
}

/** Consolida repetições idênticas e preserva variantes da mesma identidade documental. */
function consolidar<T extends Origem>(linhas: T[], chave: (r: T) => string): Coletado<T>[] {
  const grupos = new Map<string, Map<string, T>>();
  for (const linha of linhas) {
    const id = chave(linha);
    const { linhas_fonte, ...dados } = linha;
    const gruposIdentidade = grupos.get(id) ?? new Map<string, T>();
    grupos.set(id, gruposIdentidade);
    const variante = sha256(Buffer.from(JSON.stringify(dados)));
    const anterior = gruposIdentidade.get(variante);
    if (anterior) anterior.linhas_fonte = `${anterior.linhas_fonte};${linhas_fonte}`;
    else gruposIdentidade.set(variante, linha);
  }
  return [...grupos.values()].flatMap(g => [...g.entries()].map(([hash, dados]) => ({ dados: { ...dados, variante: g.size > 1 ? hash : '' } })));
}

type Colunas = { regra: number; codigo: number; modelo: number; aplicacao: number; cstat: number; efeito: number; mensagem: number; tamanho: number };
function colunasRegra(cab: string[], local: string): Colunas | undefined {
  if (!cab.some(c => /^Msg\.?$/.test(c))) {
    if (cab.includes('Regra de Validação') && (cab.includes('Aplic.') || cab.includes('Descrição Erro'))) throw new Error(`cabeçalho de regra desconhecido: ${local} (${cab.join(' | ')})`);
    return;
  }
  // O cabeçalho da tabela I tem uma célula vazia deslocada; as sete células de dados são regulares.
  if (cab.join('|') === 'Campo-Seq||Modelo|Regra de Validação|Aplic.|Msg|Efeito') cab = ['Campo-Seq', 'Modelo', 'Regra de Validação', 'Aplic.', 'Msg', 'Efeito', 'Descrição Erro'];
  const nomes = ['Regra de Validação', 'Aplic.', 'Descrição Erro'];
  if (!nomes.every(n => cab.includes(n)) || !['#', 'Campo', 'Campo-Seq', 'Campo- Seq', 'Modelo'].includes(cab[0]!)) throw new Error(`cabeçalho de regra desconhecido: ${local} (${cab.join(' | ')})`);
  const codigo = cab[0] === 'Modelo' ? -1 : 0;
  const col = { codigo, modelo: cab.indexOf('Modelo'), regra: cab.indexOf('Regra de Validação'), aplicacao: cab.indexOf('Aplic.'),
    cstat: cab.findIndex(c => /^Msg\.?$/.test(c)), efeito: cab.indexOf('Efeito'), mensagem: cab.indexOf('Descrição Erro'), tamanho: cab.length };
  if (new Set(Object.values(col).filter((n, i) => i < 7 && n >= 0)).size !== cab.length) throw new Error(`cabeçalho de regra desconhecido: ${local}`);
  return col;
}

function lerPagina(p: Pagina, versao: string, regras: DadosRegra[], mensagens: DadosMensagem[]): void {
  const $ = paginaValida(p);
  if (edicao($) !== versao) throw new Error(`edição divergente na página ${p.pagina}`);
  const quantidadeInicial = regras.length;
  const ancoras = new Map<string, number>();
  $('[id]').each((_, e) => { const id = $(e).attr('id')!; ancoras.set(id, (ancoras.get(id) ?? 0) + 1); });
  const notasPagina = $('#principal h3,#principal subtitulo').filter((_, e) => !$(e).parents('table').length && /^(?:Observação|Nota|Exceção)/i.test(texto($(e)))).map((_, e) => texto($(e))).get();
  const tabelas = $('#principal table').filter((_, t) => !$(t).parents('table').length);
  tabelas.each((indice, t) => {
    const tabela = $(t);
    const linhas = tabela.children('tbody,thead,tfoot').children('tr').add(tabela.children('tr'));
    const cab = linhas.first().children('td,th').map((_, c) => limpar($(c).text())).get();
    const tituloTabela = tabela.prevAll('titulo_tabela').first();
    const titulo = tituloTabela.length ? tituloTabela : tabela.prevAll('h1,h2,h3').first();
    const secao = titulo.attr('id') || texto(titulo) || limpar($('title').text());
    const tituloEvento = tabela.prevAll('titulo_tabela').filter((_, e) => /\bEvento:/i.test(texto($(e)))).first();
    const evento = texto(tituloEvento);
    const dadosEvento = texto(tituloEvento.nextUntil('titulo_tabela').filter('ul'));
    const codigo_evento = /Código do (?:Tipo de )?Evento:\s*(\d{6})\b/i.exec(dadosEvento)?.[1] ?? '';
    const modelo_evento_fonte = /(?:^|\n)Modelo:\s*([^\n]+)/i.exec(dadosEvento)?.[1] ?? '';
    const notasTabela = tabela.prevUntil('titulo_tabela,table,h1,h2,h3').filter('subtitulo,div.texto_normal,p').toArray().reverse().map(e => texto($(e))).filter(Boolean);
    const origem: Origem = { edicao_fonte: versao, tipo_edicao: 'consolidacao', pagina: p.pagina, secao, url_fonte: p.url, linhas_fonte: '', variante: '' };
    const tipo = cab.join('|') === 'CÓDIGO|RESULTADO DO PROCESSAMENTO DA SOLICITAÇÃO' ? 'resultado'
      : cab.join('|') === 'CÓD|MOTIVOS DE NÃO ATENDIMENTO DA SOLICITAÇÃO' ? 'rejeicao' : undefined;
    const col = colunasRegra(cab, `${p.pagina}/${indice + 1}`);
    if (!tipo && !col) return;
    let contexto = '';
    linhas.slice(1).each((l, el) => {
      const linha = $(el);
      const celulas = linha.children('td,th');
      const local = `${indice + 1}:${l + 2}`;
      if (!celulas.length && !texto(linha)) return;
      const fonte = { ...origem, linhas_fonte: local };
      if (tipo) {
        if (celulas.length !== 2) throw new Error(`linha de mensagem inválida: ${p.pagina}/${local}`);
        const codigo = celulas.eq(0);
        const resumo = codigo.find('summary').first();
        const cstat = texto(resumo.length ? resumo : codigo);
        if (!CSTAT.test(cstat)) throw new Error(`cStat inválido no catálogo: ${p.pagina}/${local} (${cstat})`);
        const mensagem = texto(celulas.eq(1));
        if (!mensagem) throw new Error(`mensagem vazia: ${cstat}`);
        mensagens.push({ ...fonte, cstat, tipo, mensagem,
          situacao_documental: estado(todoTachado(codigo) || todoTachado(celulas.eq(1)), linha.find(TACHADO).length > 0),
          trechos_tachados: trechosTachados($, linha), referencias: referencias($, codigo, p.url) });
        return;
      }
      if (!col) return;
      if (celulas.length === 1 && celulas.first().attr('colspan')) {
        const novo = texto(celulas.first());
        contexto = novo.startsWith('Observação') && contexto ? `${contexto}\n${novo}` : novo;
        return;
      }
      if (celulas.length !== col.tamanho || celulas.filter((_, c) => !!$(c).attr('colspan') || !!$(c).attr('rowspan')).length) throw new Error(`colunas de regra inválidas: ${p.pagina}/${local}`);
      const cel = (i: number) => i >= 0 ? celulas.eq(i) : celulas.slice(0, 0);
      const codigo_regra = texto(cel(col.codigo));
      const cstatFonte = texto(cel(col.cstat));
      const tachada = todoTachado(cel(col.codigo)) || todoTachado(cel(col.cstat));
      if (!CSTAT.test(cstatFonte) && !(tachada && cstatFonte === '-x-')) throw new Error(`cStat inválido em regra: ${p.pagina}/${local} (${cstatFonte})`);
      const cstat = CSTAT.test(cstatFonte) ? cstatFonte : '';
      const modelo = cel(col.modelo);
      const modelo_fonte = texto(modelo);
      const modeloVigente = modelo.clone();
      modeloVigente.find(TACHADO).remove();
      const modeloTachado = modelo.find(TACHADO).map((_, e) => texto($(e))).get().join('/');
      const regra = texto(cel(col.regra));
      if (!regra || (!codigo_regra && !cstat)) throw new Error(`regra sem identidade ou texto: ${p.pagina}/${local}`);
      const mensagem = texto(cel(col.mensagem));
      if (!mensagem) throw new Error(`regra sem mensagem: ${p.pagina}/${local}`);
      const codigoLiteral = codigo_regra.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regraCitacao = codigoLiteral ? new RegExp(`(^|[^\\w.-])${codigoLiteral}(?![\\w.-])`, 'i') : undefined;
      const notasRegra = regraCitacao ? notasPagina.filter(n => regraCitacao.test(n)) : [];
      const contextoCompleto = [...new Set([evento, ...notasTabela, contexto, ...notasRegra].filter(Boolean))].join('\n');
      const notas = [...new Set(`${regra}\n${contextoCompleto}\n${mensagem}`.match(/\bNT\s*\d{4}[./]\d{3}(?:[- ]RTC)?(?:\s*(?:v(?:ersão)?\.?\s*)\d+(?:[.,]\d+)+)?/gi) ?? [])];
      const ancora = cel(col.cstat).attr('id');
      const url_regra = ancora && ancoras.get(ancora) === 1 ? `${p.url}#${encodeURIComponent(ancora)}` : '';
      regras.push({ ...fonte, codigo_regra, cstat, codigo_evento, modelo_evento_fonte, modelo_fonte, modelos: modelos(texto(modeloVigente)), modelos_tachados: modelos(modeloTachado),
        aplicacao: texto(cel(col.aplicacao)), efeito: texto(cel(col.efeito)), mensagem, regra, contexto: contextoCompleto,
        situacao_documental: estado(tachada, linha.find(TACHADO).length > 0), trechos_tachados: trechosTachados($, linha), notas_tecnicas: JSON.stringify(notas), url_regra });
    });
  });
  if (regras.length === quantidadeInicial) throw new Error(`página sem regras reconhecidas: ${p.pagina}`);
}

export const importadorNfeMoc: Importador = {
  id: 'nfe-moc', nome: 'MOC online NF-e e NFC-e — regras e mensagens', orgao: 'SEFAZ-PR (MOC nacional)',
  url: URL_MOC_NFE, formato: 'json', ondeRoda: 'qualquer', tabelas: [nfeRegra, nfeMensagem],
  async baixar(ctx) {
    const paginas: Pagina[] = [];
    for (const pagina of PAGINAS_MOC) {
      const url = urlPagina(pagina);
      const bruto = await baixarUrl(ctx.fetch, url, { extensao: 'html' });
      ctx.guardarBrutoAuxiliar?.(`nfe-moc-${pagina}`, sha256(bruto.bytes), bruto);
      paginas.push({ pagina, url, html: new TextDecoder('utf-8', { fatal: true }).decode(bruto.bytes) });
    }
    return { bytes: Buffer.from(JSON.stringify({ paginas }), 'utf8'), url: URL_MOC_NFE, extensao: 'json' };
  },
  async extrair(bruto) {
    const pacote: { paginas?: Pagina[] } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bruto.bytes));
    if (!Array.isArray(pacote.paginas) || pacote.paginas.length !== PAGINAS_MOC.length || new Set(pacote.paginas.map(p => p.pagina)).size !== PAGINAS_MOC.length) throw new Error('pacote MOC com página ausente ou duplicada');
    const paginas = PAGINAS_MOC.map(p => {
      const pagina = pacote.paginas!.find(f => f.pagina === p);
      if (!pagina) throw new Error(`página ausente: ${p}`);
      return pagina;
    });
    const versao = edicao(paginaValida(paginas[0]!));
    const regras: DadosRegra[] = [], mensagens: DadosMensagem[] = [];
    for (const pagina of paginas) lerPagina(pagina, versao, regras, mensagens);
    if (!mensagens.some(m => m.tipo === 'resultado') || !mensagens.some(m => m.tipo === 'rejeicao')) throw new Error('catálogo de mensagens do MOC incompleto');
    return { tabelas: { nfe_regra: consolidar(regras, nfeRegra.chave), nfe_mensagem: consolidar(mensagens, nfeMensagem.chave) }, rejeitados: [] };
  },
};
