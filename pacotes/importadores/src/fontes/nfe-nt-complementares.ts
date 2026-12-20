import { nfeCronograma, nfeMensagem, nfeRegra } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import documentos from './nfe-nt-complementares.json' with { type: 'json' };
import cronogramas from './nfe-nt-cronogramas.json' with { type: 'json' };

/** Transcrição conferida de linhas das publicações primárias ausentes do MOC consolidado. */
export const referenciasNt = [...documentos, ...cronogramas].map(({ edicao, url, hash }) => ({ edicao, url, hash }));
const URL_DOCUMENTOS = 'https://dfe-portal.svrs.rs.gov.br/NFe/Documentos';

export const importadorNfeNtComplementares: Importador = {
  id: 'nfe-nt-complementares', nome: 'NF-e e NFC-e — mensagens e regras complementares das NTs', orgao: 'ENCAT / SVRS',
  url: URL_DOCUMENTOS, formato: 'json', ondeRoda: 'qualquer', tabelas: [nfeRegra, nfeMensagem, nfeCronograma],
  async baixar(ctx) {
    const obtidos: typeof referenciasNt = [];
    for (const ref of referenciasNt) {
      const bruto = await baixarUrl(ctx.fetch, ref.url, { extensao: 'pdf' });
      const hash = sha256(bruto.bytes);
      if (hash !== ref.hash) throw new Error(`hash da ${ref.edicao} difere da publicação transcrita; conferir revisão antes de atualizar`);
      ctx.guardarBrutoAuxiliar?.('nfe-nt-complementares-pdf', hash, bruto);
      obtidos.push({ ...ref, hash });
    }
    return { bytes: Buffer.from(JSON.stringify({ documentos: obtidos }), 'utf8'), url: URL_DOCUMENTOS, extensao: 'json' };
  },
  async extrair(bruto) {
    const pacote: { documentos?: typeof referenciasNt } = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bruto.bytes));
    if (!Array.isArray(pacote.documentos) || pacote.documentos.length !== referenciasNt.length) throw new Error('pacote de documentos primários incompleto');
    for (const ref of referenciasNt) {
      const recebido = pacote.documentos.find(r => r.edicao === ref.edicao);
      if (!recebido || recebido.url !== ref.url || recebido.hash !== ref.hash) throw new Error(`documento ou hash divergente: ${ref.edicao}`);
    }
    const regras = documentos.flatMap(doc => doc.regras.map(r => ({ dados: nfeRegra.esquema.parse({
      edicao_fonte: doc.edicao, tipo_edicao: doc.tipo_edicao, pagina: doc.edicao, secao: r.secao, url_fonte: doc.url,
      linhas_fonte: r.paginas, variante: '', codigo_regra: r.codigo_regra, cstat: r.cstat, codigo_evento: r.codigo_evento, modelo_evento_fonte: r.modelo_evento_fonte,
      modelo_fonte: r.modelo_fonte, modelos: r.modelo_fonte, modelos_tachados: '', aplicacao: r.aplicacao,
      efeito: r.efeito, mensagem: r.mensagem, regra: r.regra, contexto: r.contexto, situacao_documental: 'publicada',
      trechos_tachados: '[]', notas_tecnicas: JSON.stringify([doc.edicao]), url_regra: `${doc.url}#page=${r.paginas.split('-')[0]}`,
    }) })));
    const mensagens = documentos.flatMap(doc => doc.regras.map(r => ({ dados: nfeMensagem.esquema.parse({
      edicao_fonte: doc.edicao, tipo_edicao: doc.tipo_edicao, pagina: doc.edicao,
      secao: r.pagina_mensagem === r.paginas.split('-')[0] ? r.secao : '8. Tabela de códigos e descrições de mensagens de erro',
      url_fonte: doc.url, linhas_fonte: r.pagina_mensagem, variante: '', cstat: r.cstat, tipo: 'rejeicao',
      mensagem: r.mensagem_catalogo, situacao_documental: 'publicada', trechos_tachados: '[]',
      referencias: JSON.stringify([{ rotulo: r.codigo_regra, url: `${doc.url}#page=${r.paginas.split('-')[0]}` }]),
    }) })));
    const cronograma = cronogramas.flatMap(doc => doc.grupos.flatMap(g => g.codigos.map(codigo => ({ dados: nfeCronograma.esquema.parse({
      edicao_fonte: doc.edicao, versao: g.versao, pagina: g.pagina, tipo: g.tipo, codigo, acao: g.acao,
      homologacao: g.homologacao, producao: g.producao, url_fonte: `${doc.url}#page=${g.pagina.split('-')[0]}`,
    }) }))));
    return { tabelas: { nfe_regra: regras, nfe_mensagem: mensagens, nfe_cronograma: cronograma }, rejeitados: [] };
  },
};
