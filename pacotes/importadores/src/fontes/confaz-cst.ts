import * as cheerio from 'cheerio';
import { cst } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';
import { conferirVersoesCst, type LinhaCst as Linha } from './cst-versoes.ts';

export const URL_CST_CONFAZ = 'https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cvsn_70';
const ATO = 'Convênio s/nº, de 15/12/1970';
type Periodo = { inicio: string; fim?: string; ato: string; nota: string };
type Paragrafo = { texto: string; classe: string };

function data(s: string): string {
  const [d, m, a] = s.split('.');
  const ano = a!.length === 2 ? `${Number(a) >= 70 ? '19' : '20'}${a}` : a;
  const iso = `${ano}-${m}-${d}`;
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== iso) throw new Error(`data inválida na remissão CST: ${s}`);
  return iso;
}

function periodo(nota: string, anexo: string, fimHerdado?: string): Periodo {
  const ajuste = /Ajuste SINIEF\s*(\d+\/\d+)/i.exec(nota)?.[1];
  const datas = /efeitos (?:a partir de|de) (\d{2}\.\d{2}\.\d{2,4})(?: (?:a|até) (\d{2}\.\d{2}\.\d{2,4}))?/i.exec(nota);
  if (!ajuste || !datas || /sem efeitos/i.test(nota)) throw new Error(`remissão CST não reconhecida: ${nota}`);
  const inicio = data(datas[1]!);
  const fim = datas[2] ? data(datas[2]) : fimHerdado;
  if (fim && fim < inicio) throw new Error(`intervalo CST invertido: ${nota}`);
  return { inicio, ...(fim ? { fim } : {}), ato: `${ATO}, ${anexo}, Ajuste SINIEF ${ajuste}`, nota };
}

function periodoCsosn(nota: string): Periodo {
  const p = periodo(nota, 'Anexo III-A');
  // O consolidado indica 01/10/2024 para o Anexo III-A, mas o inciso IV da cláusula segunda
  // está sujeito à regra geral da cláusula terceira, II, do Ajuste 39/23 (DOU de 04/10/2023).
  // O Ajuste 50/23 alterou somente o inciso I. O Ajuste 38/23 transferiu o anexo na mesma data.
  if (p.inicio === '2024-10-01' && /Acrescido o Anexo III-A pelo Ajuste SINIEF 39\/23/i.test(nota)) {
    return {
      ...p, inicio: '2023-12-01', ato: `${p.ato}, cláusulas segunda, IV, e terceira, II`,
      nota: `${nota}\nData conforme a cláusula terceira, II, do Ajuste SINIEF 39/23, publicado no DOU de 04/10/2023; ver também Ajustes SINIEF 38/23 e 50/23.`,
    };
  }
  return p;
}

function linha(sistema: string, tabela: string, codigo: string, descricao: string, texto: string, p: Periodo): Linha {
  return {
    dados: cst.esquema.parse({ sistema, tabela, codigo, descricao, texto, origem: '', tributacao: '', inicio: p.inicio, nota: p.nota }),
    ato: p.ato, vigencia_inicio: p.inicio, ...(p.fim ? { vigencia_fim: p.fim } : {}),
  };
}

/** Redações em parágrafos: a remissão de um item só se aplica ao código que a segue. */
function lerParagrafos(ps: Paragrafo[], tabela: 'origem' | 'tributacao', base: Periodo): Linha[] {
  const linhas: Linha[] = [];
  let nota: Periodo | undefined;
  let alvo = '';
  for (const p of ps) {
    if (!p.texto) continue;
    const codigo = /^(\d{1,2})\s*-\s*(.+)$/.exec(p.texto);
    if (codigo) {
      if (nota && alvo !== codigo[1]) throw new Error(`remissão de outro código CST: ${nota.nota}`);
      if (tabela === 'origem' && /^RedaoAnt$/.test(p.classe) && !base.fim && !nota) throw new Error(`origem histórica sem remissão: ${p.texto}`);
      linhas.push(linha('icms', tabela, codigo[1]!, codigo[2]!, '', nota ?? base));
      nota = undefined;
      alvo = '';
    } else {
      const item = /(?:item|código) (\d{1,2})\b/i.exec(p.texto)?.[1];
      if (!item || nota) throw new Error(`parágrafo CST não reconhecido: ${p.texto}`);
      nota = periodo(p.texto, 'Anexo I', base.fim);
      alvo = item;
    }
  }
  if (nota) throw new Error(`remissão CST sem código: ${nota.nota}`);
  if (!linhas.length) throw new Error(`tabela ${tabela} vazia`);
  return linhas;
}

type TabelaHtml = ReturnType<cheerio.CheerioAPI>;

/** As linhas revogadas da redação atual só são excluídas quando a própria fonte comprova que ficaram sem efeitos. */
function lerTabela($: cheerio.CheerioAPI, tabelaHtml: TabelaHtml, sistema: 'icms' | 'csosn', base: Periodo): Linha[] {
  const linhas: Linha[] = [];
  const revogados = new Set<string>();
  const semEfeitos = new Set<string>();
  const marcadores = new Set<string>();
  const redacoesSemEfeitos = new Set<string>();
  const rows = tabelaHtml.find('tr').toArray();
  if (!rows.length || limpar($(rows[0]!).children().eq(0).text()) !== 'Código' || limpar($(rows[0]!).children().eq(1).text()) !== 'Descrição') throw new Error(`cabeçalho CST ${sistema} ausente`);
  for (const row of rows.slice(1)) {
    const cel = $(row).children('td, th');
    const codigo = limpar(cel.eq(0).text());
    if (cel.length === 1 && sistema === 'icms') {
      const remissao = /(?:Revogad[oa]s?|Acrescid[oa]s?) (?:os? )?ite(?:m|ns) ([\d,\se]+?) (?:da|à) Tabela B/i.exec(codigo);
      const lista = remissao?.[1]?.match(/\d{2}/g);
      if (!lista?.length) throw new Error(`remissão da Tabela B não reconhecida: ${codigo}`);
      const conjunto = /sem efeitos/i.test(codigo) ? semEfeitos : /Revogad[oa]s?/i.test(codigo) && /efeitos a partir de/i.test(codigo) ? revogados : undefined;
      if (!conjunto) throw new Error(`remissão da Tabela B sem efeitos determinados: ${codigo}`);
      for (const c of lista) conjunto.add(c);
      continue;
    }
    if (cel.length !== 2 || !(sistema === 'icms' ? /^\d{2}$/ : /^\d{3}$/).test(codigo)) throw new Error(`linha CST ${sistema} inválida: ${codigo}`);
    const [descricao, ...textos] = cel.eq(1).find('p').map((_, p) => limpar($(p).text())).get().filter(Boolean);
    if (sistema === 'icms' && descricao === 'REVOGADO') {
      if (!revogados.has(codigo) || marcadores.has(codigo)) throw new Error(`CST ${codigo}: marcador sem remissão de revogação`);
      marcadores.add(codigo);
      continue;
    }
    if (sistema === 'icms' && semEfeitos.has(codigo)) {
      if (!$(row).find('[class*="verde"]').length || redacoesSemEfeitos.has(codigo)) throw new Error(`CST ${codigo}: redação sem efeitos incompatível`);
      redacoesSemEfeitos.add(codigo);
      continue;
    }
    if (!descricao || !textos.length || $(row).find('[class*="verde"]').length || revogados.has(codigo)) throw new Error(`descrição ou vigência CST ${codigo} incompleta`);
    linhas.push(linha(sistema, sistema === 'icms' ? 'tributacao' : 'situacao', codigo, descricao, textos.join('\n'), base));
  }
  for (const codigo of new Set([...revogados, ...semEfeitos])) {
    if (!marcadores.has(codigo) || !redacoesSemEfeitos.has(codigo)) throw new Error(`CST ${codigo}: revogação ou ausência de efeitos sem confirmação`);
  }
  const minimo = sistema === 'icms' ? 15 : 10;
  if (linhas.length < minimo) throw new Error(`tabela ${sistema === 'icms' ? 'B do ICMS' : 'CSOSN'} incompleta`);
  return linhas;
}

function compor(origens: Linha[], tributacoes: Linha[], regra: string): Linha[] {
  const linhas: Linha[] = [];
  // O conjunto moderno tem origem de um dígito e tributação de dois, com períodos declarados desde 2013.
  for (const a of origens.filter((l) => l.dados.inicio >= '2013-01-01')) {
    for (const b of tributacoes.filter((l) => l.dados.codigo.length === 2)) {
      const inicio = a.dados.inicio > b.dados.inicio ? a.dados.inicio : b.dados.inicio;
      const fim = [a.vigencia_fim, b.vigencia_fim].filter((d): d is string => Boolean(d)).sort()[0];
      if (fim && fim < inicio) continue;
      const combinacao = linha('icms', 'composto', a.dados.codigo + b.dados.codigo, `${a.dados.descricao} — ${b.dados.descricao}`, b.dados.texto, {
        inicio, ...(fim ? { fim } : {}), ato: `${a.ato}; ${b.ato}; Anexo I, Nota Explicativa, item 1`, nota: regra,
      });
      combinacao.dados.origem = a.dados.codigo;
      combinacao.dados.tributacao = b.dados.codigo;
      linhas.push(combinacao);
    }
  }
  return linhas;
}

export const importadorConfazCst: Importador = {
  id: 'confaz-cst', nome: 'CST ICMS e CSOSN — Convênio s/nº de 1970', orgao: 'CONFAZ',
  url: URL_CST_CONFAZ, formato: 'html', ondeRoda: 'qualquer', tabelas: [cst],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CST_CONFAZ, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8').decode(b.bytes));
    const elementos = $('#parent-fieldname-text').children().toArray();
    const ps = elementos.map((e) => ({ texto: limpar($(e).text()), classe: $(e).attr('class') ?? '' }));
    const localizar = (fn: (p: Paragrafo) => boolean, nome: string) => {
      const i = ps.findIndex(fn);
      if (i < 1) throw new Error(`${nome} ausente no Convênio s/nº de 1970`);
      return i;
    };
    const aAtual = localizar((p) => p.classe === 'Subtitulo' && /^Tabela A - Origem da Mercadoria ou Serviço$/.test(p.texto), 'Tabela A');
    const fimAtualA = localizar((p) => /^Redação anterior dada ao título da Tabela A/.test(p.texto), 'remissão histórica A');
    const aAntiga = localizar((p) => p.classe === 'RedaoAnt' && p.texto === 'Tabela A - Origem da Mercadoria', 'Tabela A histórica');
    const bAtual = localizar((p) => p.classe === 'TabelaSubtitulo' && p.texto === 'Tabela B - Tributação pelo ICMS', 'Tabela B');
    const origens = [
      ...lerParagrafos(ps.slice(aAtual + 1, fimAtualA), 'origem', periodo(ps[aAtual - 1]!.texto, 'Anexo I')),
      ...lerParagrafos(ps.slice(aAntiga + 1, bAtual - 1), 'origem', periodo(ps[aAntiga - 1]!.texto, 'Anexo I')),
    ];
    if (new Set(origens.filter((l) => !l.vigencia_fim).map((l) => l.dados.codigo)).size !== 9) throw new Error('Tabela A de origem ICMS incompleta');

    const bHtml = $(elementos[bAtual + 1]!).find('table').addBack('table');
    const tributacoes = lerTabela($, bHtml, 'icms', periodo(ps[bAtual - 1]!.texto, 'Anexo I'));
    const historicas = ps.map((p, i) => p.classe === 'RedaoAnt' && p.texto === 'Tabela B - Tributação pelo ICMS' ? i : -1).filter((i) => i > bAtual);
    const fimB = localizar((p) => /^Revogada a Tabela C do Anexo/.test(p.texto), 'fim da Tabela B histórica');
    if (!historicas.length || !/sem efeitos/i.test(ps[historicas[0]! - 1]!.texto)) throw new Error('Tabela B sem efeitos não identificada');
    for (const [j, i] of historicas.entries()) {
      if (/sem efeitos/i.test(ps[i - 1]!.texto)) continue;
      const fim = historicas[j + 1] !== undefined ? historicas[j + 1]! - 1 : fimB;
      tributacoes.push(...lerParagrafos(ps.slice(i + 1, fim), 'tributacao', periodo(ps[i - 1]!.texto, 'Anexo I')));
    }
    const regra = ps.slice(bAtual + 2, historicas[0]!).find((p) => p.classe === 'TextoAcordo' && /três dígitos na forma ABB.*Tabela A.*Tabela B/i.test(p.texto))?.texto;
    if (!regra) throw new Error('regra oficial ABB do CST ICMS ausente');

    const cs = localizar((p) => p.classe === 'Subtitulo' && /^ANEXO III-A - Código de Situação da Operação no Simples Nacional - CSOSN$/i.test(p.texto), 'Anexo III-A CSOSN');
    const simples = lerTabela($, $(elementos[cs + 1]!).find('table').addBack('table'), 'csosn', periodoCsosn(ps[cs - 1]!.texto));
    const linhas = [...origens, ...tributacoes, ...compor(origens, tributacoes, regra), ...simples];
    conferirVersoesCst(linhas);
    return { tabelas: { cst: linhas }, rejeitados: [] };
  },
};
