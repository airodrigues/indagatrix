import * as cheerio from 'cheerio';
import { diaAnterior, type Coletado } from '@indagatrix/nucleo';
import { cfop } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar, soDigitos } from '../util.ts';

export const URL_CFOP = 'https://www.confaz.fazenda.gov.br/legislacao/ajustes/sinief/cfop_cvsn_1-6.24';
const ATO = 'Convênio s/nº, de 15/12/1970, Anexo II';
const CABECALHO = /^([123567]\.\d{3})\s*[-–]\s*(.+)$/;
const SECAO = /^DAS (ENTRADAS|SAÍDAS)\b/;
const REMISSAO = /(?:^|\s)(?:Remisso|A8-[12]Remissao\w*)(?:\s|$)/;
const HISTORICA = /(?:^|\s)A8-3RedacaoAnt(?:\s|$)/;
const TEXTO_REMISSAO = /^(?:Nova redação|Redação (?:anterior|original)|Revogado o CFOP|Acrescido o CFOP)\b/i;

function ehRemissao(p: { classe: string; texto: string }): boolean {
  return REMISSAO.test(p.classe) || TEXTO_REMISSAO.test(p.texto);
}

type Nota = {
  tipo: 'nova' | 'anterior' | 'revogacao';
  codigo: string;
  ato: string;
  inicio: string;
  fim?: string;
  texto: string;
};
type Linha = Coletado<ReturnType<typeof cfop.esquema.parse>>;

function dataNota(t: string): string {
  const [dia, mes, ano] = t.split('.');
  const data = `${ano!.length === 2 ? `20${ano}` : ano}-${mes}-${dia}`;
  const dt = new Date(`${data}T00:00:00Z`);
  if (Number.isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== data) throw new Error(`data inválida na remissão CFOP: ${t}`);
  return data;
}

/** A página consolidada distingue a redação geral, a pontual e a anterior por remissões explícitas. */
function lerNota(texto: string): Nota {
  const m = /^(Nova redação dada ao CFOP|Acrescido o CFOP|Redação anterior dada ao CFOP|Revogado o CFOP)(?: ([123567]\.\d{3}) do Anexo II)? pelo Ajuste SINIEF (\d+\/\d{2,4}), efeitos (?:a partir de (\d{2}\.\d{2}\.\d{2,4})|de (\d{2}\.\d{2}\.\d{2,4}) a (\d{2}\.\d{2}\.\d{2,4}))\.?$/i.exec(texto);
  if (!m) throw new Error(`remissão CFOP não reconhecida: ${texto}`);
  const tipo = /^Redação anterior/i.test(m[1]!) ? 'anterior' : /^Revogado/i.test(m[1]!) ? 'revogacao' : 'nova';
  if ((tipo === 'anterior') !== Boolean(m[6])) throw new Error(`intervalo inválido na remissão CFOP: ${texto}`);
  const inicio = dataNota(m[4] ?? m[5]!);
  const fim = m[6] ? dataNota(m[6]) : undefined;
  if (fim && fim < inicio) throw new Error(`intervalo invertido na remissão CFOP: ${texto}`);
  return { tipo, codigo: soDigitos(m[2] ?? ''), ato: `${ATO}, alterado pelo Ajuste SINIEF ${m[3]}`, inicio, ...(fim ? { fim } : {}), texto };
}

/** Chaves temporais só podem coexistir quando os intervalos legais estão separados. */
function conferirVersoes(linhas: Linha[], revogacoes: Map<string, Nota>): void {
  const porCodigo = new Map<string, Linha[]>();
  for (const l of linhas) {
    const versoes = porCodigo.get(l.dados.codigo) ?? [];
    versoes.push(l);
    porCodigo.set(l.dados.codigo, versoes);
  }
  for (const [codigo, versoes] of porCodigo) {
    versoes.sort((a, b) => a.dados.inicio.localeCompare(b.dados.inicio));
    for (let i = 1; i < versoes.length; i++) {
      const antes = versoes[i - 1]!;
      const depois = versoes[i]!;
      if (antes.dados.inicio === depois.dados.inicio) throw new Error(`CFOP ${codigo}: início duplicado`);
      if (!antes.vigencia_fim || antes.vigencia_fim >= depois.dados.inicio) throw new Error(`CFOP ${codigo}: sobreposição de vigências`);
    }
  }
  for (const [codigo, revogacao] of revogacoes) {
    const versoes = porCodigo.get(codigo) ?? [];
    const anterior = versoes.find((l) => l.vigencia_fim === diaAnterior(revogacao.inicio));
    if (!anterior) throw new Error(`CFOP ${codigo}: revogação sem redação anterior com fim confirmado`);
    if (versoes.some((l) => l.dados.inicio < revogacao.inicio && (!l.vigencia_fim || l.vigencia_fim >= revogacao.inicio))) {
      throw new Error(`CFOP ${codigo}: redação que se estende além da revogação`);
    }
    anterior.dados.nota += `\n${revogacao.texto}`;
  }
}

export const importadorConfazCfop: Importador = {
  id: 'confaz-cfop',
  nome: 'CFOP — Convênio s/nº de 1970 (Anexo II)',
  orgao: 'CONFAZ',
  url: URL_CFOP,
  formato: 'html',
  ondeRoda: 'qualquer',
  tabelas: [cfop],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CFOP, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8').decode(b.bytes));
    const paragrafos = $('#content-core p').map((_, el) => {
      const p = $(el);
      p.find('br').replaceWith(' ');
      return { classe: p.attr('class') ?? '', texto: limpar(p.text()) };
    }).get().filter((p) => p.texto);
    const anexo = paragrafos.findIndex((p) => p.texto === 'ANEXO II');
    const remissaoGeral = paragrafos.slice(0, anexo).find(ehRemissao);
    if (anexo < 0 || !remissaoGeral) throw new Error('Anexo II ou remissão geral do CFOP não encontrada');
    const geral = lerNota(remissaoGeral.texto);
    if (geral.tipo !== 'nova' || geral.codigo) throw new Error('remissão geral do CFOP inválida');

    const linhas: Linha[] = [];
    const revogacoes = new Map<string, Nota>();
    let grupo = '';
    let subgrupo = '';
    let pendente: Nota | undefined;
    for (let i = anexo + 1; i < paragrafos.length; i++) {
      const p = paragrafos[i]!;
      if (ehRemissao(p)) {
        if (pendente) throw new Error(`remissão CFOP sem código: ${pendente.texto}`);
        pendente = lerNota(p.texto);
        if (!pendente.codigo) throw new Error(`remissão pontual CFOP sem código: ${p.texto}`);
        continue;
      }
      if (p.texto === 'CÓDIGO FISCAL DE OPERAÇÕES E DE PRESTAÇÕES' || SECAO.test(p.texto)) continue;
      const cab = CABECALHO.exec(p.texto);
      if (!cab) throw new Error(`parágrafo do CFOP não reconhecido: ${p.texto}`);
      const codigo = soDigitos(cab[1]!);
      const nota = pendente ?? geral;
      if (pendente && pendente.codigo !== codigo) throw new Error(`remissão CFOP de outro código: ${pendente.texto}`);
      if (HISTORICA.test(p.classe) && nota.tipo !== 'anterior') throw new Error(`CFOP ${codigo}: redação anterior sem vigência`);
      pendente = undefined;

      // Em 1.255, o título e a descrição estão no mesmo parágrafo do HTML oficial.
      const [descricao, ...texto] = cab[2]!.split(/\s+(?=Classificam-se neste (?:código|grupo)\b)/i);
      while (i + 1 < paragrafos.length) {
        const proximo = paragrafos[i + 1]!;
        if (CABECALHO.test(proximo.texto) || ehRemissao(proximo) || SECAO.test(proximo.texto)) break;
        if (HISTORICA.test(proximo.classe) && nota.tipo !== 'anterior') throw new Error(`CFOP ${codigo}: texto anterior sem vigência`);
        texto.push(proximo.texto);
        i++;
      }
      if (nota.tipo === 'revogacao') {
        if (!/^revogad[oa]\.?$/i.test(descricao!) || texto.length || revogacoes.has(codigo)) throw new Error(`CFOP ${codigo}: marcador de revogação inválido`);
        revogacoes.set(codigo, nota);
        continue;
      }
      if (/^revogad[oa]\b/i.test(descricao!)) throw new Error(`CFOP ${codigo}: revogação sem data confirmada`);

      const nivel = codigo.endsWith('000') ? 'grupo' : /(00|50)$/.test(codigo) ? 'subgrupo' : 'operacao';
      const classificacao = nivel === 'operacao' ? /^Classificam-se neste código\b/i : /^Classificam-se neste grupo\b/i;
      if (!texto[0] || !classificacao.test(texto[0])) throw new Error(`CFOP ${codigo}: descrição do ${nivel} não reconhecida`);
      if (nivel === 'grupo') {
        grupo = codigo;
        subgrupo = '';
      } else if (nivel === 'subgrupo') {
        subgrupo = codigo;
      }
      const pai = nivel === 'grupo' ? '' : nivel === 'subgrupo' ? grupo : subgrupo;
      const distancia = Number(codigo) - Number(pai);
      if (nivel !== 'grupo' && (!pai || pai[0] !== codigo[0] || distancia <= 0 || (nivel === 'operacao' && distancia >= 50))) {
        throw new Error(`CFOP ${codigo}: hierarquia incompleta ou incompatível`);
      }
      linhas.push({
        dados: { codigo, nivel, pai, descricao: descricao!, texto: texto.join('\n'), inicio: nota.inicio, nota: nota.codigo ? nota.texto : '' },
        ato: nota.ato,
        vigencia_inicio: nota.inicio,
        ...(nota.fim ? { vigencia_fim: nota.fim } : {}),
      });
    }
    if (pendente) throw new Error(`remissão CFOP sem código: ${pendente.texto}`);
    if (!linhas.some((l) => l.dados.nivel === 'operacao')) throw new Error('nenhuma operação CFOP encontrada');
    conferirVersoes(linhas, revogacoes);
    return { tabelas: { cfop: linhas }, rejeitados: [] };
  },
};
