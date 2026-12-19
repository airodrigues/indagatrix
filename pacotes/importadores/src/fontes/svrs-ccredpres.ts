import * as cheerio from 'cheerio';
import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { ccredpres, ccredpresTributo } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { dataIso, limpar } from '../util.ts';

const URL_CRED_PRES = 'https://dfe-portal.svrs.rs.gov.br/CFF/TabelaCreditoPresumido';
const CABECALHO = ['', 'Código', 'Descrição', 'Apropria DFE', 'Apropria Evento', 'Deduz Valor Total', 'NFe', 'NFCe', 'CTe', 'NFSe', 'Tributos'];
const CONFIGURACOES = {
  'Apropria DFE:': 'apropria_dfe', 'Apropria Evento:': 'apropria_evento', 'Deduz Crédito Presumido:': 'deduz_cred_pres',
  'Declaração de Pagamento:': 'declaracao_pagamento', 'NFe:': 'ind_nfe', 'NFCe:': 'ind_nfce', 'CTe:': 'ind_cte', 'NFSe:': 'ind_nfse',
} as const;
const RESUMO = ['apropria_dfe', 'apropria_evento', 'deduz_cred_pres', 'ind_nfe', 'ind_nfce', 'ind_cte', 'ind_nfse'] as const;
const TRIBUTOS = ['ibs', 'cbs'] as const;

function indicador(texto: string) {
  if (texto === 'Sim') return 'sim';
  if (texto === 'Não') return 'nao';
  if (texto === '') return '';
  throw new Error(`indicador cCredPres desconhecido: ${texto}`);
}

function dataDeclarada(texto: string, ausente: string) {
  if (!texto || texto === ausente) return undefined;
  const iso = dataIso(texto);
  if (!z.iso.date().safeParse(iso).success) throw new Error(`data cCredPres inválida: ${texto}`);
  return iso;
}

export const importadorSvrsCcredPres: Importador = {
  id: 'svrs-ccredpres', nome: 'cCredPres — tabela de crédito presumido da SVRS', orgao: 'SVRS',
  url: URL_CRED_PRES, formato: 'html', ondeRoda: 'qualquer', tabelas: [ccredpres, ccredpresTributo],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_CRED_PRES, { extensao: 'html' }),
  extrair: async (b) => {
    const $ = cheerio.load(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes));
    const tabela = $('table#mainTable');
    const cabecalho = tabela.find('thead > tr > th').map((_, e) => limpar($(e).text())).get();
    if (tabela.length !== 1 || cabecalho.length !== CABECALHO.length || CABECALHO.some((v, i) => v !== cabecalho[i])) {
      throw new Error('cabeçalho cCredPres não reconhecido');
    }
    const linhas = tabela.find('tbody > tr');
    const principais = linhas.filter('.credito-row');
    const detalhes = linhas.filter('.collapse-content');
    if (!principais.length || principais.length !== detalhes.length || principais.length + detalhes.length !== linhas.length) {
      throw new Error('quantidade incompatível de linhas principais e detalhes cCredPres');
    }

    function lerCampos(bloco: typeof linhas, obrigatorios: string[], opcionais: string[] = []) {
      const campos = new Map<string, string>();
      for (const p of bloco.find('p').toArray()) {
        const rotulo = $(p).children('small');
        const nome = limpar(rotulo.text());
        if (rotulo.length !== 1 || campos.has(nome) || ![...obrigatorios, ...opcionais].includes(nome)) {
          throw new Error(`campo cCredPres ausente, duplicado ou desconhecido: ${nome}`);
        }
        const valor = $(p).clone();
        valor.children('small').remove();
        campos.set(nome, limpar(valor.text()));
      }
      for (const nome of obrigatorios) if (!campos.has(nome)) throw new Error(`campo cCredPres ausente: ${nome}`);
      return campos;
    }

    const creditos: Coletado<ReturnType<typeof ccredpres.esquema.parse>>[] = [];
    const tributos: Coletado<ReturnType<typeof ccredpresTributo.esquema.parse>>[] = [];
    const vistos = new Set<string>();
    for (const principal of principais.toArray()) {
      const linha = $(principal);
      const celulas = linha.children('td');
      const codigo = linha.attr('data-codigo') ?? '';
      const descricao = limpar(celulas.eq(2).text());
      if (celulas.length !== CABECALHO.length || !/^\d+$/.test(codigo) || codigo !== limpar(celulas.eq(1).text()) || !descricao) {
        throw new Error(`código ou descrição cCredPres inválido: ${codigo}`);
      }
      if (vistos.has(codigo)) throw new Error(`código cCredPres duplicado: ${codigo}`);
      vistos.add(codigo);
      const detalhe = detalhes.filter((_, e) => $(e).attr('id') === `detail-${codigo}`);
      if (detalhe.length !== 1) throw new Error(`detalhe cCredPres ausente ou duplicado: ${codigo}`);
      const colunas = detalhe.find('.details-section > .row > .col-md-6');
      if (colunas.length !== 2) throw new Error(`estrutura de detalhes cCredPres inválida: ${codigo}`);
      const campos = lerCampos(colunas.eq(0), ['Código:', 'Descrição:', ...Object.keys(CONFIGURACOES)]);
      if (campos.get('Código:') !== codigo || campos.get('Descrição:') !== descricao) throw new Error(`código ou descrição divergente no detalhe cCredPres: ${codigo}`);
      const configuracoes = Object.fromEntries(Object.entries(CONFIGURACOES).map(([rotulo, campo]) => [campo, indicador(campos.get(rotulo)!)]));
      for (const [i, campo] of RESUMO.entries()) {
        const celula = celulas.eq(i + 3);
        const estado = celula.children('.status-indicator');
        const resumo = estado.hasClass('status-active') && !estado.hasClass('status-inactive') ? 'sim'
          : estado.hasClass('status-inactive') && !estado.hasClass('status-active') ? 'nao' : '';
        if ((!resumo && (estado.length || limpar(celula.text()))) || estado.length > 1 || (resumo && configuracoes[campo] && resumo !== configuracoes[campo])) {
          throw new Error(`configuração divergente no cCredPres ${codigo}: ${campo}`);
        }
        configuracoes[campo] ||= resumo;
      }

      const artigo = /\bart\.\s*(\d+)\s+da Lei Complementar nº 214, de 2025\./i.exec(descricao)?.[1];
      const ato = artigo ? `Lei Complementar nº 214/2025, art. ${artigo}` : undefined;
      creditos.push({ dados: ccredpres.esquema.parse({ codigo, descricao, ...configuracoes }), ...(ato ? { ato } : {}) });

      const grupos = colunas.eq(1).children('div');
      const tags = celulas.eq(10).children('span').map((_, e) => limpar($(e).text()).toLowerCase()).get();
      if (grupos.length !== TRIBUTOS.length || new Set(tags).size !== tags.length || tags.some((t) => t !== 'ibs' && t !== 'cbs')) {
        throw new Error(`estrutura de tributos cCredPres inválida: ${codigo}`);
      }
      for (const tributo of TRIBUTOS) {
        const grupo = grupos.filter((_, e) => limpar($(e).children('h6').text()).startsWith(`${tributo.toUpperCase()} (`));
        if (grupo.length !== 1) throw new Error(`tributo ${tributo} ausente ou duplicado no cCredPres ${codigo}`);
        const camposTributo = lerCampos(grupo, ['Aplicável:'], ['Início Vigência:', 'Fim Vigência:']);
        const aplicavel = indicador(camposTributo.get('Aplicável:')!);
        if ((aplicavel === 'sim' && !tags.includes(tributo)) || (aplicavel === 'nao' && tags.includes(tributo))) throw new Error(`tributo divergente no cCredPres ${codigo}: ${tributo}`);
        const inicio_fonte = camposTributo.get('Início Vigência:') ?? '';
        const fim_fonte = camposTributo.get('Fim Vigência:') ?? '';
        const inicio = dataDeclarada(inicio_fonte, 'Não informado');
        const fim = dataDeclarada(fim_fonte, 'Indeterminado');
        if ((inicio && fim && fim < inicio) || (aplicavel === 'nao' && (inicio || fim))) throw new Error(`vigência incompatível no cCredPres ${codigo}: ${tributo}`);
        tributos.push({
          dados: ccredpresTributo.esquema.parse({ codigo, tributo, aplicavel, inicio_fonte, fim_fonte }),
          ...(inicio ? { vigencia_inicio: inicio } : {}), ...(fim ? { vigencia_fim: fim } : {}), ...(ato ? { ato } : {}),
        });
      }
    }
    return { tabelas: { ccredpres: creditos, ccredpres_tributo: tributos }, rejeitados: [] };
  },
};
