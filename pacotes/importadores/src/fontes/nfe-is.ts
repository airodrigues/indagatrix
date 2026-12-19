import * as cheerio from 'cheerio';
import type ExcelJS from 'exceljs';
import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { cclassIs, cstIs, isNcm } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { ContextoBaixar, Importador } from '../tipos.ts';
import { dataIso, lerXlsx, linhas, limpar } from '../util.ts';
import { PAGINA_UTRIB, cookieDeSessao } from './nfe-utrib.ts';
import { conferirVersoesTributarias } from './cst-versoes.ts';

const TITULOS = { ncm: 'Tabela de NCM do Imposto Seletivo', classe: 'Tabela de Classificação Tributária do Imposto Seletivo' } as const;

export function localizarTabelaIs(html: string, tipo: keyof typeof TITULOS): string {
  const $ = cheerio.load(html);
  const links = $('a[href]').filter((_, e) => limpar($(e).text()).startsWith(TITULOS[tipo]));
  const href = links.first().attr('href');
  if (!href) throw new Error(`tabela oficial não localizada: ${TITULOS[tipo]}`);
  const url = new URL(href, PAGINA_UTRIB);
  if (url.origin !== new URL(PAGINA_UTRIB).origin || url.pathname.toLowerCase() !== '/portal/exibirarquivo.aspx' || !url.searchParams.get('conteudo')) throw new Error('URL da tabela IS fora do portal oficial');
  return url.toString();
}

async function baixarTabela(ctx: ContextoBaixar, tipo: keyof typeof TITULOS) {
  const cookie = await cookieDeSessao(ctx.fetch);
  const init = { headers: { cookie } };
  const pagina = await baixarUrl(ctx.fetch, PAGINA_UTRIB, { init, extensao: 'html' });
  const url = localizarTabelaIs(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes), tipo);
  return baixarUrl(ctx.fetch, url, { init, extensao: 'xlsx' });
}

const CAB_NCM = ['NCM', 'EXTIPI', 'Descrição na TIPI', 'Linha do Anexo', 'pIS', 'Regra da Alíquota', 'adRemIS', 'uTrib', 'Fator na importação',
  'Regra da base de cálculo do produto', 'ind_adRemIS', 'ind_qTrib', 'ind_gInfAlcool', 'dIniVig', 'dFimVig'];
const CAB_CST = ['CST-IS', 'Descrição CST-IS', 'ind_gIS', 'ind_gRed', 'dIniVig', 'dFimVig'];
const CAB_CLASSE = ['CST-IS', 'Descrição CST-IS', 'cClassTribIS', 'Nome cClassTribIS', 'Descrição cClassTribIS', 'LC Redação', 'LC 214/25', 'Lei Redação', 'Lei 15.588/26',
  'NCM Aplicável', 'Outras normas', 'Tipo de Alíquota', 'pIS', 'pRedIS', 'Regra de Redução', 'ind_gTribRegular', 'dIniVig', 'dFimVig', 'DataAtualização',
  'indNFe', 'indNFCe', 'indDERE', 'indDIR', 'indDUIMP', 'Link', 'Regra da base de cálculo do cClassTribIS'];

function lerAba(w: ExcelJS.Workbook, nome: string, cabecalho: string[]) {
  const ws = w.getWorksheet(nome);
  if (!ws) throw new Error(`aba ${nome} ausente`);
  const [cab, ...dados] = linhas(ws);
  if (!cab || cab.length !== cabecalho.length || cab.some((v, i) => limpar(v) !== cabecalho[i])) throw new Error(`cabeçalho da aba ${nome} incompatível`);
  const registros = dados.flatMap((l, i) => {
    if (!l.some(Boolean)) return [];
    if (l.slice(cabecalho.length).some(Boolean)) throw new Error(`coluna sem cabeçalho na linha ${i + 2} da aba ${nome}`);
    return [{ valores: Array.from({ length: cabecalho.length }, (_, j) => (l[j] ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim()), row: ws.getRow(i + 2) }];
  });
  if (!registros.length) throw new Error(`nenhum registro na aba ${nome}`);
  return registros;
}

function data(s: string, obrigatoria = true) {
  if (!s && !obrigatoria) return '';
  const d = dataIso(s);
  if (!z.iso.date().safeParse(d).success) throw new Error(`data de vigência inválida: ${s}`);
  return d;
}

function vigencia(inicioOriginal: string, fimOriginal: string) {
  const inicio = data(inicioOriginal);
  const fim = data(fimOriginal, false);
  if (fim && fim < inicio) throw new Error('intervalo de vigência invertido na tabela IS');
  return { vigencia_inicio: inicio, ...(fim ? { vigencia_fim: fim } : {}) };
}

export const importadorNfeNcmIs: Importador = {
  id: 'nfe-ncmis', nome: 'NCM e EXTIPI do Imposto Seletivo', orgao: 'Portal Nacional da NF-e', url: PAGINA_UTRIB,
  formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [isNcm], baixar: (ctx) => baixarTabela(ctx, 'ncm'),
  extrair: async (b) => {
    const w = await lerXlsx(b.bytes);
    const produtos = lerAba(w, 'NCM × EXTIPI', CAB_NCM).map(({ valores: v }) => {
      const [ncm, ex_tipi, descricao, linha_anexo, aliquota_ad_valorem, regra_aliquota, aliquota_especifica, unidade_tributavel, fator_importacao,
        regra_base_calculo, ind_ad_rem, ind_q_trib, ind_inf_alcool, ini, fim] = v;
      const tempo = vigencia(ini!, fim!);
      if (Boolean(aliquota_ad_valorem) === Boolean(regra_aliquota) || Boolean(aliquota_especifica) !== Boolean(unidade_tributavel)) throw new Error(`alíquota ou unidade incompatível no NCM ${ncm}`);
      if (!/^(?:IV|V)-\d+$|^MIN$/.test(linha_anexo!)) throw new Error(`linha de anexo desconhecida no NCM ${ncm}`);
      const dados = isNcm.esquema.parse({ ncm, ex_tipi, descricao, linha_anexo, aliquota_ad_valorem, regra_aliquota, aliquota_especifica, unidade_tributavel,
        fator_importacao, regra_base_calculo, ind_ad_rem, ind_q_trib, ind_inf_alcool, inicio: tempo.vigencia_inicio, url_fonte: b.url });
      const ato = linha_anexo === 'MIN' ? 'Lei nº 15.588/2026, art. 22, III, a, 3' : `Lei nº 15.588/2026, Anexo ${linha_anexo!.split('-')[0]}`;
      return { dados, ato, ...tempo };
    });
    conferirVersoesTributarias(produtos, (d) => `NCMIS ${d.ncm}+${d.ex_tipi}`);
    return { tabelas: { is_ncm: produtos }, rejeitados: [] };
  },
};

export const importadorNfeCclassTribIs: Importador = {
  id: 'nfe-cclasstribis', nome: 'CSTIS e cClassTribIS', orgao: 'Portal Nacional da NF-e', url: PAGINA_UTRIB,
  formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [cstIs, cclassIs], baixar: (ctx) => baixarTabela(ctx, 'classe'),
  extrair: async (b) => {
    const w = await lerXlsx(b.bytes);
    const csts = lerAba(w, 'CSTIS', CAB_CST).map(({ valores: [codigo, descricao, ind_gis, ind_gred, ini, fim] }) => {
      const tempo = vigencia(ini!, fim!);
      return { dados: cstIs.esquema.parse({ codigo, descricao, ind_gis, ind_gred, inicio: tempo.vigencia_inicio, url_fonte: b.url }), ...tempo };
    });
    conferirVersoesTributarias(csts, (d) => `CSTIS ${d.codigo}`);
    const classes: Coletado<ReturnType<typeof cclassIs.esquema.parse>>[] = [];
    for (const { valores: v, row } of lerAba(w, 'cClassIS', CAB_CLASSE)) {
      const [cst, descCst, codigo, nome, descricao, texto_lc214, ref_lc214, texto_lei15588, ref_lei15588, ncm_aplicavel, outras_normas, tipo_aliquota,
        aliquota_ad_valorem, percentual_reducao, regra_reducao_fonte, ind_trib_regular, ini, fim, atualizacao, ind_nfe, ind_nfce, ind_dere, ind_dir, ind_duimp,
        url_legislacao, regra_base_calculo] = v;
      const tempo = vigencia(ini!, fim!);
      const pai = csts.find((l) => l.dados.codigo === cst && l.dados.descricao === descCst && l.vigencia_inicio <= tempo.vigencia_inicio
        && (!l.vigencia_fim || (tempo.vigencia_fim && l.vigencia_fim >= tempo.vigencia_fim)));
      if (!pai || !codigo?.startsWith(cst!)) throw new Error(`CST incompatível com cClassTribIS ${codigo}`);
      if ((tipo_aliquota === 'Do cClassIS') !== Boolean(aliquota_ad_valorem)) throw new Error(`alíquota incompatível no cClassTribIS ${codigo}`);
      const tipo_regra_reducao = row.getCell(15).value instanceof Date ? 'data' : regra_reducao_fonte ? 'texto' : '';
      const link = row.getCell(25).value;
      const hiperlink_legislacao = link && typeof link === 'object' && 'hyperlink' in link ? link.hyperlink : '';
      const dados = cclassIs.esquema.parse({ codigo, cst, nome, descricao, texto_lc214, ref_lc214, texto_lei15588, ref_lei15588, ncm_aplicavel, outras_normas,
        tipo_aliquota, aliquota_ad_valorem, percentual_reducao, regra_reducao: tipo_regra_reducao === 'texto' ? regra_reducao_fonte : '', regra_reducao_fonte, tipo_regra_reducao,
        ind_trib_regular, inicio: tempo.vigencia_inicio, atualizacao_fonte: data(atualizacao!, false), ind_nfe, ind_nfce, ind_dere, ind_dir, ind_duimp,
        url_legislacao, hiperlink_legislacao, regra_base_calculo, url_fonte: b.url });
      const ato = [ref_lc214 ? `Lei Complementar nº 214/2025, ${ref_lc214}` : '', ref_lei15588 ? `Lei nº 15.588/2026, ${ref_lei15588}` : ''].filter(Boolean).join(' | ');
      classes.push({ dados, ...(ato ? { ato } : {}), ...tempo });
    }
    conferirVersoesTributarias(classes, (d) => `cClassTribIS ${d.codigo}`);
    return { tabelas: { cst_is: csts, cclass_is: classes }, rejeitados: [] };
  },
};
