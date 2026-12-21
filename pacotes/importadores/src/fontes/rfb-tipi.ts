import * as cheerio from 'cheerio';
import { join } from 'node:path';
import { tipi, tipiNota } from '@indagatrix/tabelas';
import { lerCsv, type Coletado } from '@indagatrix/nucleo';
import { baixarUrl, sha256 } from '../bruto.ts';
import { decimal, lerZip, limpar, soDigitos } from '../util.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';

const PAGINA = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/tipi-tabela-de-incidencia-do-imposto-sobre-produtos-industrializados';
const DOCX = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/tipi.docx/@@download/file';
const ATO = 'Decreto nº 11.158/2022 e alterações (TIPI consolidada pela RFB)';
const CODIGO = /^\d{4}\.\d{2}\.\d{2}$/;
const HIERARQUIA = /^(?:\d{2}\.\d{2}|\d{4}\.\d{1,2}(?:\.\d)?)$/;
const EX = /^Ex\s+(\d{2})\s*[-‐–]\s*(.+)$/i;
const EDICAO_NOV_2026 = 'f8fae1c780c163889ea81ee4516ff98378bd36f7cf7dd318c44d7be47dd94d70';
const TABELAS: Importador['tabelas'] = [tipi, tipiNota];

/** Alterações pontuais conferidas nos anexos dos decretos. As datas não se
 * estendem às demais linhas da edição consolidada. */
const ALTERACOES = [
  {
    ato: 'Decreto nº 12.549/2025, Anexo I',
    inicio: '2025-11-01',
    linhas: {
      '6.3': '87032100 87032210 87032290 87032310 87032390 87032410 87032490 87033110 87033190 87033210 87033290 87033310 87033390 87034000 87035000 87036000 87037000 87038000 87039000',
      '0': '87042110 87042120 87042130 87042190 87043110+01 87043120+01 87043130+01 87043190+01 87044100 87045100+03 87046000',
      '3.9': '87042110+01 87042120+01 87042130+01 87042190+01 87043110 87043120 87043130 87043190 87044100+01 87044100+02 87044100+03 87045100 87045100+01 87045100+02 87046000+01',
      '6.5': '87042190+02 87044100+04',
    },
  },
  {
    ato: 'Decreto nº 12.665/2025, Anexo',
    inicio: '2026-02-01',
    linhas: { '6.75': '39173229+01 39241000+01 48236900+01 48239099+01' },
  },
];

function aplicarAtosDaEdicao(resultado: ResultadoExtracao): void {
  const linhas = new Map(resultado.tabelas.tipi!.map(c => [c.dados.ex ? `${c.dados.ncm}+${c.dados.ex}` : c.dados.ncm, c]));
  for (const ato of ALTERACOES) {
    for (const [taxa, codigos] of Object.entries(ato.linhas)) {
      for (const codigo of codigos.split(' ')) {
        const registro = linhas.get(codigo);
        if (!registro || registro.dados.aliquota !== taxa) throw new Error(`TIPI diverge do anexo de ${ato.ato}: ${codigo}`);
        registro.ato = ato.ato;
        registro.vigencia_inicio = ato.inicio;
      }
    }
  }
  const capitulo = resultado.tabelas.tipi_nota!.find(c => c.dados.escopo === 'capitulo-87');
  if (!capitulo) throw new Error('Capítulo 87 da TIPI não localizado');
  const texto = capitulo.dados.texto;
  for (const numero of [13, 14, 15]) {
    const inicio = texto.indexOf(`\nNC (87-${numero}) Até`);
    const fim = numero === 15 ? texto.length : texto.indexOf(`\nNC (87-${numero + 1}) Até`);
    if (inicio < 0 || fim <= inicio) throw new Error(`NC (87-${numero}) não localizada na TIPI`);
    resultado.tabelas.tipi_nota!.push({
      dados: { escopo: `nc-87-${numero}`, texto: texto.slice(inicio, fim).trim() },
      ato: 'Decreto nº 12.549/2025, arts. 3º e 8º, Anexo II',
      vigencia_inicio: numero === 15 ? '2025-07-11' : '2025-11-01',
      vigencia_fim: '2026-12-31',
    });
  }
}

/** O DOCX contém tabelas de alíquotas e tabelas auxiliares das notas. */
export function extrairTipiXml(xml: string): ResultadoExtracao {
  const $ = cheerio.load(xml, { xml: true });
  const textoParagrafo = (p: ReturnType<typeof $>) => limpar(p.find('w\\:t,w\\:tab,w\\:br,w\\:noBreakHyphen')
    .filter((_, t) => !$(t).closest('w\\:txbxContent').length)
    .map((_, t) => $(t).is('w\\:t') ? $(t).text() : $(t).is('w\\:noBreakHyphen') ? '-' : ' ').get().join(''));
  const body = $('w\\:body');
  if (body.length !== 1) throw new Error('corpo do DOCX TIPI ausente');
  const registros: Coletado<Record<string, string>>[] = [];
  const notas = new Map<string, string[]>();
  const chaves = new Set<string>();
  let escopo = 'documento';
  const anotar = (texto: string) => {
    if (!texto) return;
    const itens = notas.get(escopo) ?? [];
    itens.push(texto);
    notas.set(escopo, itens);
  };
  for (const bloco of body.children().toArray()) {
    const elemento = $(bloco);
    if (elemento.is('w\\:p')) {
      const texto = textoParagrafo(elemento);
      const capitulo = /^Capítulo\s+(\d{1,2})$/.exec(texto);
      const secao = /^Seção\s+([IVX]+)$/.exec(texto);
      if (capitulo) escopo = `capitulo-${capitulo[1]!.padStart(2, '0')}`;
      if (secao) escopo = `secao-${secao[1]}`;
      anotar(texto);
      // Word repete as caixas flutuantes nas representações DrawingML e VML.
      for (const caixa of new Set(elemento.find('w\\:txbxContent').map((_, t) =>
        limpar($(t).find('w\\:t').map((_, s) => $(s).text()).get().join(''))).get())) anotar(caixa);
      continue;
    }
    if (!elemento.is('w\\:tbl')) continue;
    const linhas = elemento.children('w\\:tr').toArray().map(tr =>
      $(tr).children('w\\:tc').toArray().map(tc =>
        limpar($(tc).children('w\\:p').map((_, p) => textoParagrafo($(p))).get().join(' '))));
    const cab = linhas[0];
    if (cab?.[0] !== 'NCM') {
      for (const linha of linhas) if (linha.some(Boolean)) anotar(linha.join(' | ').trimEnd());
      continue;
    }
    if (cab.length !== 3 || cab[1] !== 'DESCRIÇÃO' || !/^ALÍQUOTA\s*\(%\)$/.test(cab[2]!)) {
      throw new Error('cabeçalho da tabela TIPI inesperado');
    }
    let ncm = '';
    for (const linha of linhas.slice(1)) {
      if (linha.every(c => !c)) continue;
      if (linha.length !== 3) throw new Error('linha TIPI com número inesperado de células');
      const [codigo, descricao, taxa] = linha as [string, string, string];
      const excecao = !codigo && EX.exec(descricao);
      if (CODIGO.test(codigo)) ncm = soDigitos(codigo);
      else if (HIERARQUIA.test(codigo) && !taxa) { ncm = ''; continue; }
      else if (!codigo && !taxa && /^[IVX]+\.\-/.test(descricao)) { ncm = ''; anotar(descricao); continue; }
      else if (!excecao || !ncm) throw new Error(`linha TIPI sem NCM/EX reconhecido: ${linha.join(' | ')}`);
      if (!descricao || !/^(?:NT|\d+(?:,\d+)?)$/.test(taxa)) {
        throw new Error(`alíquota ou descrição TIPI ausente/inválida: ${ncm} ${linha.join(' | ')}`);
      }
      const ex = excecao ? excecao[1]! : '';
      const chave = `${ncm}+${ex}`;
      if (chaves.has(chave)) throw new Error(`chave TIPI duplicada: ${chave}`);
      chaves.add(chave);
      registros.push({ dados: { ncm, ex, descricao, descricao_ex: excecao ? excecao[2]! : '', aliquota: decimal(taxa) }, ato: ATO });
    }
  }
  if (!registros.length) throw new Error('nenhuma linha de alíquota TIPI encontrada');
  return {
    tabelas: {
      tipi: registros,
      tipi_nota: [...notas].map(([escopo, partes]) => ({ dados: { escopo, texto: partes.join('\n') }, ato: ATO })),
    },
    rejeitados: [],
  };
}

export const importadorRfbTipi: Importador = {
  id: 'rfb-tipi',
  nome: 'TIPI — Receita Federal',
  orgao: 'Receita Federal do Brasil',
  url: PAGINA,
  formato: 'docx',
  ondeRoda: 'qualquer',
  tabelas: TABELAS,
  baixar: ctx => baixarUrl(ctx.fetch, DOCX, { extensao: 'docx' }),
  fixtureOpcional: true,
  extrair: async (bruto, ctx) => {
    const documento = lerZip(bruto.bytes).get('word/document.xml');
    if (!documento) throw new Error('word/document.xml ausente no DOCX TIPI');
    const resultado = extrairTipiXml(new TextDecoder('utf-8', { fatal: true }).decode(documento));
    if (sha256(bruto.bytes) === EDICAO_NOV_2026) aplicarAtosDaEdicao(resultado);
    // Reedições da mesma tabela podem preservar uma linha cujo início já foi
    // identificado no ato. Uma alteração de descrição ou alíquota exige nova prova.
    for (const tabela of TABELAS) {
      const anteriores = new Map(lerCsv(join(ctx.dadosDir, tabela.nome + '.csv'))
        .filter(r => r.fonte === 'rfb-tipi' && !r.visto_ate)
        .map(r => [r.chave, r]));
      for (const registro of resultado.tabelas[tabela.nome]!) {
        if (registro.vigencia_inicio) continue;
        const anterior = anteriores.get(tabela.chave(registro.dados));
        if (!anterior?.vigencia_inicio || !tabela.campos.every(c => anterior[c] === registro.dados[c])) continue;
        registro.vigencia_inicio = anterior.vigencia_inicio;
        registro.vigencia_fim = anterior.vigencia_fim || undefined;
        registro.ato = anterior.ato;
      }
    }
    return resultado;
  },
};
