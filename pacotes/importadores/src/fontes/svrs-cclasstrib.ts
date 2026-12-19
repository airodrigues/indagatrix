import * as cheerio from 'cheerio';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { cclasstrib, cst, cstIbsCbs, lc214Relacao } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { conferirVersoesCst, conferirVersoesTributarias, type LinhaCst } from './cst-versoes.ts';

export const URL_CLASS_TRIB = 'https://dfe-portal.svrs.rs.gov.br/Cff/ClassificacaoTributaria';

const codigoCst = z.string().regex(/^\d{3}$/);
const codigoClassTrib = z.string().regex(/^\d{6}$/);
const dataHora = z.string().regex(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,7})?$/)
  .refine((s) => z.iso.date().safeParse(s.slice(0, 10)).success, 'data da SVRS inválida');
const booleano = z.boolean().nullable();
const percentual = z.number().min(0).max(100).nullable();
const enumNumerico = (valores: readonly number[]) => z.number().int().refine((n) => valores.includes(n), 'tipo da SVRS desconhecido').nullable();
const textoOpcional = z.string().nullable();
const camposDatas = {
  DthIniVig: dataHora,
  DthFimVig: dataHora.nullable(),
  DthPublicacao: dataHora.nullable(),
  CtrDthInc: dataHora.nullable(),
};
const camposCst = {
  Cst: codigoCst, NomeCst: z.string().trim().min(1),
  IndExigeTrib: booleano, IndMonofasica: booleano, IndReducaoAliq: booleano, IndDiferimento: booleano,
  IndReducaoBc: booleano, IndTransferenciaCred: booleano, IndCredPresIbsZfm: booleano, IndAjusteCompet: booleano,
  ...camposDatas,
};
const itemAnexo = z.strictObject({
  CodIntProdServ: z.number().int().positive(), NroAnexo: z.number().int().positive(),
  CodNcmNbs: z.string(), TipoCodigo: z.enum(['NCM', 'NBS']), TipoPermissao: z.enum(['PERMITIDO', 'VEDADO']).nullable(),
  DescCondicao: textoOpcional, DescExcecao: textoOpcional, Observacao: textoOpcional,
  DthIniVig: dataHora, DthFimVig: dataHora.nullable(), CtrDthInc: dataHora.nullable(),
  NroItemAnexoLei: z.union([z.number().int().positive(), z.string().regex(/^\d+(?:\.\d+)*$/)]).nullable(),
  DescItemAnexo: z.string().trim().min(1), DescAnexo: z.string().trim().min(1),
});
const classe = z.strictObject({
  CodClassTrib: codigoClassTrib, Cst: codigoCst, NomeClassTrib: z.string().trim().min(1), NomeReduzido: textoOpcional,
  PercRedIbs: percentual, PercRedCbs: percentual, TipoAliq: enumNumerico([1, 2, 3, 4, 5]),
  TipoRbSn: enumNumerico([0, 1, 2, 3, 4, 5, 9]), TipoDoacao: enumNumerico([0, 1, 2]),
  NroAnexo: z.number().int().nonnegative().nullable(), TexUrlLegislacao: textoOpcional,
  TexRegIbs: textoOpcional, TexRegCbs: textoOpcional,
  IndTribRegular: booleano, IndPermiteCredPres: booleano, IndMonoRetem: booleano, IndMonoRet: booleano,
  IndMonoDif: booleano, IndMonoVal: booleano, IndEstornoCred: booleano, IndPbioDiferenca: booleano,
  PossuiIndDfe: booleano, IndNfe: booleano, IndNfce: booleano, IndCte: booleano, IndCteos: booleano,
  IndBpe: booleano, IndNf3e: booleano, IndNfcom: booleano, IndNfse: booleano, IndBpetm: booleano,
  IndBpeta: booleano, IndNfag: booleano, IndNfsvia: booleano, IndNfabi: booleano, IndNfgas: booleano,
  IndDere: booleano, IndDir: booleano, IndDuimp: booleano,
  ...camposDatas,
  CstNavigation: z.strictObject({ ...camposCst, ClassificacoesTributarias: z.null() }),
  Anexos: z.array(itemAnexo), AnexoNew: z.null(),
});
const documento = z.array(z.strictObject({ ...camposCst, ClassificacoesTributarias: z.array(classe) })).min(1);
type Datas = z.infer<z.ZodObject<typeof camposDatas>>;

const indicador = (v: boolean | null) => v === null ? '' : v ? 'sim' : 'nao';
const numero = (v: number | null) => v === null ? '' : String(v);
const texto = (v: string | null) => (v ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();

/** As visões de vigência usam datas civis; o horário original continua disponível para auditoria. */
function datas(d: Datas) {
  const inicio = d.DthIniVig.slice(0, 10);
  const fim = d.DthFimVig?.slice(0, 10);
  // A fração de segundo varia de tamanho na fonte. Completar à direita preserva a ordem dos horários.
  const ordenarHora = (s: string) => {
    const [segundos, fracao = ''] = s.split('.');
    return `${segundos}.${fracao.padEnd(7, '0')}`;
  };
  if (d.DthFimVig && ordenarHora(d.DthFimVig) < ordenarHora(d.DthIniVig)) throw new Error('intervalo de vigência da SVRS invertido');
  return {
    metadados: { inicio, inicio_fonte: d.DthIniVig, fim_fonte: d.DthFimVig ?? '', publicacao_fonte: d.DthPublicacao ?? '', inclusao_fonte: d.CtrDthInc ?? '' },
    controle: { vigencia_inicio: inicio, ...(fim ? { vigencia_fim: fim } : {}) },
  };
}

function referenciaLegal(valor: string | null) {
  const url = texto(valor);
  if (!url) return { url, ato: '' };
  const endereco = new URL(url);
  if (/\s/.test(url) || !/^https?:$/.test(endereco.protocol) || !/(?:^|\.)(?:gov|leg)\.br$/i.test(endereco.hostname) || endereco.username || endereco.password) {
    throw new Error(`endereço legal do cClassTrib não reconhecido: ${url}`);
  }
  const artigo = /^https:\/\/www\.planalto\.gov\.br\/ccivil_03\/leis\/lcp\/lcp214\.htm#art(\d+)$/i.exec(url)?.[1];
  return { url, ato: artigo ? `Lei Complementar nº 214/2025, art. ${artigo}` : '' };
}

const ROMANOS_ANEXOS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII'];

function identificarAnexo(nro: number) {
  const anexo = String(nro);
  const romano = ROMANOS_ANEXOS[nro];
  if (romano) return { anexo, tipo_anexo: 'legal', artigo_anexo: '', sequencia_anexo: '', ato: `Lei Complementar nº 214/2025, Anexo ${romano}` };
  const m = /^([89])(\d{3})(\d)$/.exec(anexo);
  if (!m) throw new Error(`identificador de anexo SVRS desconhecido: ${anexo}`);
  const artigo = String(Number(m[2]));
  return {
    anexo, tipo_anexo: m[1] === '9' ? 'tecnico-lc214' : 'tecnico-regulamento', artigo_anexo: artigo, sequencia_anexo: m[3]!,
    ato: m[1] === '9' ? `Lei Complementar nº 214/2025, art. ${artigo}` : '',
  };
}

type LinhaRelacao = Coletado<ReturnType<typeof lc214Relacao.esquema.parse>>;

/** Consolida só ocorrências com a mesma redação e período, conservando ID e inclusão de cada ocorrência. */
function relacoesAnexos(filho: z.infer<typeof classe>, inicioClassificacao: string, url: string): LinhaRelacao[] {
  const grupos = new Map<string, { linha: LinhaRelacao; ocorrencias: { id: string; inclusao: string }[] }>();
  const ids = new Map<number, string>();
  for (const item of filho.Anexos) {
    if (item.NroAnexo !== filho.NroAnexo) throw new Error(`anexo divergente no cClassTrib ${filho.CodClassTrib}`);
    const padraoCodigo = item.TipoCodigo === 'NCM' ? /^(?:\d{2}|\d{4,8})$/ : /^\d{9}$/;
    if (!padraoCodigo.test(item.CodNcmNbs)) throw new Error(`código ${item.TipoCodigo} inválido: ${item.CodNcmNbs}`);
    const anexo = identificarAnexo(item.NroAnexo);
    const tempo = datas({ ...item, DthPublicacao: null });
    const redacao = {
      item_lei: item.NroItemAnexoLei === null ? '' : String(item.NroItemAnexoLei),
      descricao_anexo: texto(item.DescAnexo), descricao_item: texto(item.DescItemAnexo), permissao: item.TipoPermissao ?? '',
      condicao: texto(item.DescCondicao), excecao: texto(item.DescExcecao), observacao: texto(item.Observacao),
    };
    const dados = lc214Relacao.esquema.parse({
      cclasstrib: filho.CodClassTrib, inicio_classificacao: inicioClassificacao, anexo: anexo.anexo, tipo_anexo: anexo.tipo_anexo,
      artigo_anexo: anexo.artigo_anexo, sequencia_anexo: anexo.sequencia_anexo, tipo_codigo: item.TipoCodigo, codigo: item.CodNcmNbs,
      ...redacao, inicio_fonte: item.DthIniVig, fim_fonte: item.DthFimVig ?? '', url_legislacao: url,
      variante: createHash('sha256').update(JSON.stringify(redacao)).digest('hex'), ocorrencias_fonte: '',
    });
    const assinatura = JSON.stringify(item);
    const anterior = ids.get(item.CodIntProdServ);
    if (anterior !== undefined) {
      if (anterior !== assinatura) throw new Error(`identificador de produto/serviço duplicado e divergente no cClassTrib ${filho.CodClassTrib}`);
      continue;
    }
    ids.set(item.CodIntProdServ, assinatura);
    const chave = lc214Relacao.chave(dados);
    const existente = grupos.get(chave);
    const ocorrencia = { id: String(item.CodIntProdServ), inclusao: item.CtrDthInc ?? '' };
    if (existente) {
      if (JSON.stringify(existente.linha.dados) !== JSON.stringify(dados)) throw new Error(`relações de anexo incompatíveis: ${chave}`);
      existente.ocorrencias.push(ocorrencia);
    } else {
      grupos.set(chave, { linha: { dados, ...tempo.controle, ...(anexo.ato ? { ato: anexo.ato } : {}) }, ocorrencias: [ocorrencia] });
    }
  }
  return [...grupos.values()].map(({ linha, ocorrencias }) => {
    linha.dados.ocorrencias_fonte = JSON.stringify(ocorrencias.sort((a, b) => Number(a.id) - Number(b.id)));
    return linha;
  });
}

/** Apenas a declaração JSON é lida. Nenhum script, expressão ou chamada da página é executado. */
function lerDocumento(bytes: Uint8Array) {
  const $ = cheerio.load(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  const scripts = $('script').map((_, e) => $(e).text()).get();
  const declaracoes = scripts.filter((s) => /\bvar\s+dadosOriginais\s*=/.test(s));
  const script = declaracoes[0];
  if (declaracoes.length !== 1 || !script || [...script.matchAll(/\bvar\s+dadosOriginais\s*=/g)].length !== 1) throw new Error('declaração única dadosOriginais não encontrada na SVRS');
  const json = /\bvar\s+dadosOriginais\s*=\s*(\[[\s\S]*?\]);\s*var\s+dadosFiltrados\s*=/.exec(script)?.[1];
  if (!json) throw new Error('formato JSON de dadosOriginais da SVRS não reconhecido');
  return documento.parse(JSON.parse(json));
}

export const importadorSvrsCclassTrib: Importador = {
  id: 'svrs-cclasstrib', nome: 'CST IBS/CBS e cClassTrib — SVRS', orgao: 'SVRS',
  url: URL_CLASS_TRIB, formato: 'html', ondeRoda: 'qualquer', tabelas: [cst, cstIbsCbs, cclasstrib, lc214Relacao],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CLASS_TRIB, { extensao: 'html' }),
  extrair: async (b) => {
    const csts: LinhaCst[] = [];
    const detalhes: Coletado<ReturnType<typeof cstIbsCbs.esquema.parse>>[] = [];
    const classes: Coletado<ReturnType<typeof cclasstrib.esquema.parse>>[] = [];
    const relacoes: LinhaRelacao[] = [];
    for (const pai of lerDocumento(b.bytes)) {
      const tempo = datas(pai);
      csts.push({
        dados: cst.esquema.parse({ sistema: 'ibs-cbs', tabela: 'situacao', codigo: pai.Cst, descricao: texto(pai.NomeCst), texto: '', origem: '', tributacao: '', inicio: tempo.metadados.inicio, nota: '' }),
        ...tempo.controle,
      });
      detalhes.push({
        dados: cstIbsCbs.esquema.parse({
          codigo: pai.Cst, ...tempo.metadados,
          ind_exige_trib: indicador(pai.IndExigeTrib), ind_monofasica: indicador(pai.IndMonofasica), ind_reducao_aliq: indicador(pai.IndReducaoAliq),
          ind_diferimento: indicador(pai.IndDiferimento), ind_reducao_bc: indicador(pai.IndReducaoBc), ind_transferencia_cred: indicador(pai.IndTransferenciaCred),
          ind_cred_pres_ibs_zfm: indicador(pai.IndCredPresIbsZfm), ind_ajuste_compet: indicador(pai.IndAjusteCompet),
        }), ...tempo.controle,
      });

      for (const filho of pai.ClassificacoesTributarias) {
        if (filho.Cst !== pai.Cst || filho.CodClassTrib.slice(0, 3) !== pai.Cst || (Object.keys(camposCst) as (keyof typeof camposCst)[]).some((k) => filho.CstNavigation[k] !== pai[k])) {
          throw new Error(`cClassTrib ${filho.CodClassTrib}: vínculo CST incompatível com ${pai.Cst}`);
        }
        const vigencia = datas(filho);
        const legal = referenciaLegal(filho.TexUrlLegislacao);
        classes.push({
          dados: cclasstrib.esquema.parse({
            codigo: filho.CodClassTrib, cst: filho.Cst, descricao: texto(filho.NomeClassTrib), descricao_reduzida: texto(filho.NomeReduzido),
            reducao_ibs: numero(filho.PercRedIbs), reducao_cbs: numero(filho.PercRedCbs), tipo_aliquota: numero(filho.TipoAliq),
            tipo_receita_bruta_sn: numero(filho.TipoRbSn), tipo_doacao: numero(filho.TipoDoacao), nro_anexo: numero(filho.NroAnexo),
            url_legislacao: legal.url, texto_reg_ibs: texto(filho.TexRegIbs), texto_reg_cbs: texto(filho.TexRegCbs), ...vigencia.metadados,
            ind_trib_regular: indicador(filho.IndTribRegular), ind_permite_cred_pres: indicador(filho.IndPermiteCredPres),
            ind_mono_retem: indicador(filho.IndMonoRetem), ind_mono_ret: indicador(filho.IndMonoRet), ind_mono_dif: indicador(filho.IndMonoDif),
            ind_mono_val: indicador(filho.IndMonoVal), ind_estorno_cred: indicador(filho.IndEstornoCred), ind_pbio_diferenca: indicador(filho.IndPbioDiferenca),
            possui_ind_dfe: indicador(filho.PossuiIndDfe), ind_nfe: indicador(filho.IndNfe), ind_nfce: indicador(filho.IndNfce),
            ind_cte: indicador(filho.IndCte), ind_cte_os: indicador(filho.IndCteos), ind_bpe: indicador(filho.IndBpe),
            ind_nf3e: indicador(filho.IndNf3e), ind_nfcom: indicador(filho.IndNfcom), ind_nfse: indicador(filho.IndNfse),
            ind_bpe_tm: indicador(filho.IndBpetm), ind_bpe_ta: indicador(filho.IndBpeta), ind_nfag: indicador(filho.IndNfag),
            ind_nfse_via: indicador(filho.IndNfsvia), ind_nfe_abi: indicador(filho.IndNfabi), ind_nfgas: indicador(filho.IndNfgas),
            ind_dere: indicador(filho.IndDere), ind_dir: indicador(filho.IndDir), ind_duimp: indicador(filho.IndDuimp),
          }), ...vigencia.controle, ...(legal.ato ? { ato: legal.ato } : {}),
        });
        relacoes.push(...relacoesAnexos(filho, vigencia.metadados.inicio, legal.url));
      }
    }
    if (!classes.length) throw new Error('nenhum cClassTrib encontrado na SVRS');
    conferirVersoesCst(csts);
    conferirVersoesTributarias(detalhes, (d) => `CST IBS/CBS ${d.codigo}`);
    conferirVersoesTributarias(classes, (d) => `cClassTrib ${d.codigo}`);
    return { tabelas: { cst: csts, cst_ibs_cbs: detalhes, cclasstrib: classes, lc214_relacao: relacoes }, rejeitados: [] };
  },
};
