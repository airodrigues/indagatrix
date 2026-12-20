import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { municipiosServico, servicoMunicipal, servicoMunicipalRelacao } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, textoCelula } from '../util.ts';

export const URL_SP = 'https://notadomilhao.sf.prefeitura.sp.gov.br/de_para_unificado_publicacao_contribuintes_in15_2026-2/';
export const URL_BH = 'https://bhissdigital.pbh.gov.br/atde/pages/correlacaoTributacaoMunicipal.jsf';
const ATO_SP = 'IN SF/SUREM nº 8/2011, com alterações da IN nº 15/2026';
const ATO_BH = 'Portaria SMF nº 002/2012 e Portaria SMFA nº 074/2021';
type Relacao = ReturnType<typeof servicoMunicipalRelacao.esquema.parse>;

export function percentualMunicipal(valor: string): string {
  const m = /^(\d+(?:[,.]\d+)?)\s*%?$/.exec(valor.trim());
  return m ? m[1]!.replace(',', '.') : '';
}

function conferirUnicidade<T extends Record<string, string>>(linhas: Coletado<T>[], chave: (r: T) => string) {
  if (!linhas.length) throw new Error('tabela municipal vazia');
  if (new Set(linhas.map(l => chave(l.dados))).size !== linhas.length) throw new Error('identidade municipal duplicada');
}

export const importadorSpCorrelacao: Importador = {
  id: 'sp-servico-correlacao', nome: 'São Paulo — de/para com o ambiente nacional', orgao: 'Secretaria Municipal da Fazenda de São Paulo',
  url: URL_SP, formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [servicoMunicipalRelacao], fixtureOpcional: true,
  baixar: ctx => baixarUrl(ctx.fetch, URL_SP, { extensao: 'xlsx' }),
  extrair: async b => {
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('DE PARA');
    if (!ws) throw new Error('aba DE PARA ausente');
    const cab = ['Código de serviço', 'Descrição IN SF/SUREM nº 8/2011', 'Código completo no ambiente nacional', 'Descrição no ambiente nacional', 'Natureza', 'Alíquota'];
    if (cab.some((c, i) => textoCelula(ws.getRow(1).getCell(i+1).value).trim() !== c)) throw new Error('cabeçalho da correlação de São Paulo desconhecido');
    const linhas: Coletado<Relacao>[] = [];
    ws.eachRow((row, n) => {
      if (n === 1) return;
      const [codigo, descricao, codigo_nacional, descricao_destino, natureza, aliquota_fonte] = cab.map((_, i) => textoCelula(row.getCell(i+1).value).trim());
      if (![codigo, descricao, codigo_nacional, descricao_destino, natureza, aliquota_fonte].some(Boolean)) return;
      if (!/^\d{5}$/.test(codigo!) || !/^\d{2}\.\d{2}\.\d{2}\.\d{3}$/.test(codigo_nacional!)) throw new Error(`linha ${n}: código local ou nacional inválido`);
      if (!descricao || !descricao_destino) throw new Error(`linha ${n}: descrição ausente`);
      const dados = servicoMunicipalRelacao.esquema.parse({ codigo_ibge: '3550308', tabela: 'prestado', codigo, descricao, codigo_nacional,
        ctribnac: codigo_nacional!.slice(0, 8).replaceAll('.', ''), descricao_destino, natureza, aliquota_fonte, aliquota: percentualMunicipal(aliquota_fonte!),
        item_lista_fonte: '', lc116_codigo: '', inicio: '', fim: '', observacao: '', cnae_fonte: '', cnae: '', versao_fonte: 'IN 15/2026', url_fonte: b.url.startsWith('fixture:') ? URL_SP : b.url });
      linhas.push({ dados, ato: ATO_SP });
    });
    conferirUnicidade(linhas, servicoMunicipalRelacao.chave);
    return { tabelas: { servico_municipal_relacao: linhas }, rejeitados: [] };
  },
};

function dataBr(valor: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
  if (!m) throw new Error(`data municipal inválida: ${valor}`);
  return z.iso.date().parse(`${m[3]}-${m[2]}-${m[1]}`);
}

/** Exportação textual da interface de consulta BHISS Digital (CNAE-BH × CTISS). */
export function extrairBhCorrelacao(texto: string): Coletado<Relacao>[] {
  const linhas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (!linhas[0]?.includes('CNAE-BH X CTISS') || !linhas[1]?.includes('CTISS\t') || !linhas[1]?.includes('SUBITEM\t')) throw new Error('cabeçalho da exportação BHISS desconhecido');
  const resultado = linhas.slice(2).map((linha, i): Coletado<Relacao> => {
    const col = linha.split('\t');
    const [cnae_fonte, descricao_destino, codigo, descricao, item_lista_fonte, aliquota_fonte, ini, fim = ''] = col;
    if (col.length < 7 || col.length > 8 || !descricao?.trim() || !descricao_destino?.trim() || !/^\d{4}-\d\/\d{2}-\d{2}$/.test(cnae_fonte!) || !/^\d{4}-\d\/\d{2}-\d{2}$/.test(codigo!) || !/^\d{1,2}\.\d{2}$/.test(item_lista_fonte!) || !/^\d+(?:\.\d+)?$/.test(aliquota_fonte!)) throw new Error(`linha BHISS ${i+3} inválida`);
    const inicio = dataBr(ini!);
    const final = fim ? dataBr(fim) : '';
    if (final && final < inicio) throw new Error(`intervalo BHISS invertido na linha ${i+3}`);
    const dados = servicoMunicipalRelacao.esquema.parse({ codigo_ibge: '3106200', tabela: 'ctiss', codigo, descricao, item_lista_fonte,
      lc116_codigo: item_lista_fonte!.padStart(5, '0'), aliquota_fonte, aliquota: percentualMunicipal(aliquota_fonte!), natureza: '', inicio, fim: final,
      observacao: '', cnae_fonte, cnae: '', codigo_nacional: '', ctribnac: '', descricao_destino, versao_fonte: 'Exportação CNAE-BH × CTISS', url_fonte: URL_BH });
    return { dados, ato: ATO_BH, vigencia_inicio: inicio, vigencia_fim: final || undefined };
  });
  conferirUnicidade(resultado, servicoMunicipalRelacao.chave);
  return resultado;
}

function fonteOficial(url: string) {
  try { const u = new URL(url); return ['http:', 'https:'].includes(u.protocol) && u.hostname.endsWith('.gov.br'); } catch { return false; }
}

const formatoCodigo: Record<string, RegExp> = {
  '3550308': /^\d{5}$/, '3304557': /^\d{2}\.\d{2}\.\d{2}$/, '3106200': /^\d{4}-\d\/\d{2}-\d{2}$/, '2927408': /^\d{7}$/,
};

function manualMunicipal(tabela: typeof servicoMunicipal | typeof servicoMunicipalRelacao, ibge: string, cnaeSp = false): DefinicaoManual<any> {
  const nome = `${tabela.nome.replaceAll('_', '-')}-${ibge}${cnaeSp ? '-cnae' : ''}`;
  return { tabela, id: `manual-${nome}`, nomeModelo: nome, arquivo: `dados/manuais/${nome}.xlsx`,
    validar: r => r.codigo_ibge === ibge && formatoCodigo[ibge]!.test(r.codigo) && fonteOficial(r.url_fonte) && tabela.esquema.safeParse(r).success &&
      (!cnaeSp || (r.cnae_fonte && r.cnae && !r.codigo_nacional && !r.ctribnac)) ? null : 'município, código, campos ou fonte oficial inválidos',
    instrucoes: ['Preserve o código local como texto, inclusive zeros e pontuação. Identifique o município IBGE e o tipo de tabela.',
      'Só preencha LC 116, CNAE, cTribNac, alíquota percentual e vigência quando a associação ou o valor constarem da fonte oficial. Informe ato, URL e edição.'] };
}

export const manuaisServicosMunicipais = [
  ...municipiosServico.map(ibge => manualMunicipal(servicoMunicipal, ibge)),
  ...municipiosServico.filter(ibge => ibge !== '3550308').map(ibge => manualMunicipal(servicoMunicipalRelacao, ibge)),
  manualMunicipal(servicoMunicipalRelacao, '3550308', true),
];

export const importadoresServicosMunicipais = manuaisServicosMunicipais.map(d => {
  const manual = importadorManual(d);
  return { ...manual, fixtureOpcional: true, extrair: async (b, ctx) => {
    const r = await manual.extrair(b, ctx);
    if (r.rejeitados.length) throw new Error(`${manual.id}: ${r.rejeitados[0]!.motivo}`);
    const linhas = r.tabelas[d.tabela.nome]!;
    conferirUnicidade(linhas, d.tabela.chave);
    for (const l of linhas) {
      if ((l.vigencia_inicio ?? '') !== l.dados.inicio || (l.vigencia_fim ?? '') !== l.dados.fim || (l.dados.inicio && l.dados.fim && l.dados.fim < l.dados.inicio)) throw new Error(`vigência divergente: ${l.dados.codigo}`);
    }
    return r;
  } } satisfies Importador;
});
