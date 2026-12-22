import { load } from 'cheerio';
import { gnreConsulta, gnreDominio, gnreReceita, gnreReceitaUf, gnreTipoGuia, gnreUf, gnreVersao, ufsBrasil } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import { limpar } from '../util.ts';

export const PORTAL_GNRE = 'https://www.gnre.pe.gov.br:444/gnre/v/tabelas/index';
const raiz = 'https://www.gnre.pe.gov.br:444/gnre/v/tabelas/';
const tipos = { receita: 'consultarReceitas', detalhamento: 'consultarDetReceitas', produto: 'consultarProdutos', documento: 'consultarDocumentos', campo: 'consultarCampos' } as const;
type Tipo = keyof typeof tipos;
type Uf = { uf: string; nome: string };
type Guia = '0' | '1' | '2';
type RespostaTabela = { success?: boolean; content?: string; mensagem?: string };
type Linha = { uf: string; tipo: Tipo; tipo_guia: string; receita: string; codigo: string; descricao: string; tipo_campo: string; obrigatorio: string; url_fonte: string };
const guias: Guia[] = ['0','1','2'];
const tabelas = [gnreReceita, gnreReceitaUf, gnreUf, gnreVersao, gnreDominio, gnreTipoGuia, gnreConsulta];
const catalogo = new Set<string>(ufsBrasil);
const endpoint = (tipo: Tipo, uf: string, guia = '0') => `${tipos[tipo]}/${uf || '0'}${tipo === 'receita' ? `/${guia}` : ''}`;

export function extrairUfsGnre(resposta: unknown): Uf[] {
  const r = resposta as { success?: boolean; ufs?: string };
  if (r?.success !== true || typeof r.ufs !== 'string') throw new Error('Lista de UFs GNRE indisponível');
  const $ = load(`<select>${r.ufs}</select>`);
  const ufs = $('option').toArray().filter(o => $(o).attr('value') !== '0').map(o => ({ uf: $(o).attr('value') ?? '', nome: limpar($(o).text()) }));
  if (!ufs.length || new Set(ufs.map(u => u.uf)).size !== ufs.length || ufs.some(u => !catalogo.has(u.uf) || !u.nome)) throw new Error('Lista de UFs GNRE inválida');
  return ufs;
}

/** As consultas oficiais retornam um fragmento HTML no JSON. Uma tabela vazia
 * com cabeçalho reconhecido representa ausência de registros na consulta. */
export function extrairTabelaGnre(resposta: unknown, tipo: Tipo, uf: string, guia: Guia = '0'): Linha[] {
  const r = resposta as RespostaTabela;
  if (r?.success !== true || typeof r.content !== 'string') throw new Error(`Consulta GNRE indisponível: ${endpoint(tipo, uf, guia)}`);
  const $ = load(`<table>${r.content}</table>`);
  const cab = $('thead tr th').toArray().map(e => limpar($(e).text()));
  const esperado = tipo === 'receita' || !uf ? ['Código','Descrição'] : tipo === 'campo' ? ['Receita','Código','Título','Tipo','Obrigatório'] : ['Receita','Código','Descrição'];
  if (cab.join('|') !== esperado.join('|') || $('tbody').length !== 1) throw new Error(`Cabeçalho GNRE desconhecido: ${endpoint(tipo, uf, guia)} (${cab.join(' | ')})`);
  const linhas = $('tbody tr').toArray();
  if (linhas.length === 1) {
    const celula = $(linhas[0]!).children('td');
    if (celula.length === 1 && Number(celula.attr('colspan')) === esperado.length && /^Não há .+ (?:para )?a UF selecionada\.?$/i.test(limpar(celula.text()))) return [];
  }
  return linhas.map(tr => {
    const c = $(tr).children('td').toArray().map(e => limpar($(e).text()));
    if (c.length !== esperado.length) throw new Error(`Linha GNRE incompleta: ${endpoint(tipo, uf, guia)}`);
    const temReceita = tipo !== 'receita' && !!uf;
    const receita = temReceita ? c[0]! : '';
    const codigo = c[temReceita ? 1 : 0]!, descricao = c[temReceita ? 2 : 1]!;
    if (!(tipo === 'receita' ? /^\d{6}$/ : /^\d{1,20}$/).test(codigo) || !descricao || (temReceita && !/^\d{6}$/.test(receita))) throw new Error(`Classificação GNRE inválida: ${endpoint(tipo, uf, guia)} ${codigo}`);
    return { uf, tipo, tipo_guia: tipo === 'receita' ? guia : '', receita, codigo, descricao, tipo_campo: tipo === 'campo' ? c[3]! : '', obrigatorio: tipo === 'campo' ? c[4]! : '', url_fonte: raiz + endpoint(tipo, uf, guia) };
  });
}

type InfoVersao = { numero: string; resumo?: string; dataInicio?: string; dataFinal?: string };
type Versao = { siglaUF: string; versao: InfoVersao; dataInicio?: string; dataFinal?: string; habilitada?: boolean; vigente?: boolean };
type TipoUf = { uf: string; multDoc: boolean; multRec: boolean };
type PixUf = { uf: string; receitas: string; todas: boolean };
const simNao = (valor: boolean | undefined) => valor === true ? 'sim' : valor === false ? 'nao' : '';
function dataPortal(valor: string | undefined): string {
  if (!valor) return '';
  const m = /^(\d{2})\/(\d{2})\/(\d{4})(?:\s|$)/.exec(valor);
  if (!m) throw new Error(`Data GNRE desconhecida: ${valor}`);
  return `${m[3]}-${m[2]}-${m[1]}`;
}

export function extrairVersoesGnre(resposta: unknown, ufs: Uf[]) {
  const r = (resposta as { dados?: { versoes?: Versao[]; ufsTipoGuia?: TipoUf[]; receitasUfPix?: PixUf[] } }).dados;
  if (!r || !Array.isArray(r.versoes) || !Array.isArray(r.ufsTipoGuia) || !Array.isArray(r.receitasUfPix)) throw new Error('Versões GNRE indisponíveis');
  const url_fonte = raiz + 'consultarVersoesUFs';
  const nomes = new Map(ufs.map(u => [u.uf, u.nome]));
  if (r.versoes.some(v => !nomes.has(v.siglaUF)) || r.ufsTipoGuia.some(v => !nomes.has(v.uf)) || r.receitasUfPix.some(v => !nomes.has(v.uf))) throw new Error('UF divergente nas versões GNRE');
  const versoes = r.versoes.map(v => gnreVersao.esquema.parse({ uf: v.siglaUF, numero: v.versao.numero, resumo: v.versao.resumo ?? '', inicio_uf: dataPortal(v.dataInicio), fim_uf: dataPortal(v.dataFinal), inicio_versao: dataPortal(v.versao.dataInicio), fim_versao: dataPortal(v.versao.dataFinal), habilitada: simNao(v.habilitada), vigente: simNao(v.vigente), dados_fonte: JSON.stringify(v), url_fonte }));
  const situacoes = ufsBrasil.map(uf => {
    const t = r.ufsTipoGuia!.find(v => v.uf === uf), pix = r.receitasUfPix!.find(v => v.uf === uf);
    return gnreUf.esquema.parse({ uf, nome: nomes.get(uf) ?? '', situacao: nomes.has(uf) ? 'disponivel' : 'fora-portal', mult_doc: simNao(t?.multDoc), mult_rec: simNao(t?.multRec), pix: pix ? (pix.todas ? 'todas' : 'parcial') : 'nao-informado', pix_receitas: pix?.receitas ?? '', url_fonte });
  });
  return { ufs: situacoes, versoes };
}

function extrairTiposGuia(html: string) {
  const $ = load(html);
  const dados = $('#fsTipoGnre input[name="tipoGnre"]').toArray().map(e => {
    const label = $(e).closest('label');
    return gnreTipoGuia.esquema.parse({ codigo: $(e).attr('value'), descricao: limpar(label.text()), condicao: limpar(label.attr('title') ?? ''), url_fonte: PORTAL_GNRE });
  });
  if (dados.length !== 3 || new Set(dados.map(d => d.codigo)).size !== 3) throw new Error('Tipos de guia GNRE não reconhecidos');
  return dados;
}

type Consulta = { tipo: Tipo; uf: string; guia: Guia };
function consultas(ufs: Uf[]): Consulta[] {
  const gerais: Consulta[] = (['receita','detalhamento','produto','documento'] as const).map(tipo => ({ tipo, uf: '', guia: '0' }));
  return [...gerais, ...ufs.flatMap(({uf}) => [
    ...guias.map(guia => ({ tipo: 'receita' as const, uf, guia })),
    ...(['detalhamento','produto','documento','campo'] as const).map(tipo => ({ tipo, uf, guia: '0' as const })),
  ])];
}
type Pacote = { portal: string; ufs: unknown; versoes: unknown; consultas: Record<string, unknown> };
export function extrairGnre(pacote: Pacote): ResultadoExtracao {
  const ufs = extrairUfsGnre(pacote.ufs);
  const v = extrairVersoesGnre(pacote.versoes, ufs);
  const resultado: ResultadoExtracao = { tabelas: Object.fromEntries(tabelas.map(t => [t.nome, []])), rejeitados: [] };
  for (const dados of v.ufs) resultado.tabelas.gnre_uf!.push({ dados });
  for (const dados of v.versoes) resultado.tabelas.gnre_versao!.push({ dados });
  for (const dados of extrairTiposGuia(pacote.portal)) resultado.tabelas.gnre_tipo_guia!.push({ dados });
  for (const c of consultas(ufs)) {
    const caminho = endpoint(c.tipo,c.uf,c.guia);
    const linhas = extrairTabelaGnre(pacote.consultas[caminho],c.tipo,c.uf,c.guia);
    const tabela = c.tipo === 'receita' ? (c.uf ? gnreReceitaUf : gnreReceita) : gnreDominio;
    const distintas = new Map<string, Record<string,string>>();
    for (const l of linhas) {
      const dados = tabela.esquema.parse(l);
      const chave = tabela.chave(dados as never);
      const anterior = distintas.get(chave);
      if (anterior && JSON.stringify(anterior) !== JSON.stringify(dados)) throw new Error(`Chave GNRE conflitante: ${caminho} ${chave}`);
      distintas.set(chave,dados);
    }
    for (const dados of distintas.values()) resultado.tabelas[tabela.nome]!.push({ dados });
    resultado.tabelas.gnre_consulta!.push({ dados: gnreConsulta.esquema.parse({ uf:c.uf, tipo:c.tipo, tipo_guia:c.tipo === 'receita' ? c.guia : '', quantidade:String(linhas.length), registros_distintos:String(distintas.size), situacao:linhas.length ? 'com-registros' : 'sem-registros', url_fonte:raiz+caminho }) });
  }
  if (!resultado.tabelas.gnre_receita!.length) throw new Error('Catálogo nacional GNRE vazio');
  return resultado;
}

/** Somente consultas públicas de tabelas. A coleta inteira é uma fotografia
 * consistente: uma consulta indisponível impede substituir os dados anteriores. */
export const importadorGnre: Importador = {
  id: 'portal-gnre-tabelas', nome: 'Portal GNRE — tabelas públicas', orgao: 'SEFAZ-PE / Portal GNRE', url: PORTAL_GNRE, formato: 'json', ondeRoda: 'local', fixtureOpcional: true, tabelas,
  baixar: async ctx => {
    const brutoPortal = await baixarUrl(ctx.fetch,PORTAL_GNRE,{extensao:'html'});
    ctx.guardarBrutoAuxiliar?.('portal-gnre-index',sha256(brutoPortal.bytes),brutoPortal);
    const portal = new TextDecoder('windows-1252').decode(brutoPortal.bytes);
    const json = async (caminho: string, post = false): Promise<unknown> => {
      const b = await baixarUrl(ctx.fetch,raiz+caminho,{extensao:'json',init:post ? {method:'POST'} : undefined});
      ctx.guardarBrutoAuxiliar?.('portal-gnre-'+caminho.replaceAll('/','-').toLowerCase(),sha256(b.bytes),b);
      return JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes));
    };
    const ufs = await json('getUFs'), versoes = await json('consultarVersoesUFs');
    const pacote: Pacote = { portal, ufs, versoes, consultas: {} };
    for(const c of consultas(extrairUfsGnre(ufs))) {
      const caminho = endpoint(c.tipo,c.uf,c.guia);
      pacote.consultas[caminho] = await json(caminho,true);
    }
    return { bytes:Buffer.from(JSON.stringify(pacote),'utf8'), url:PORTAL_GNRE, extensao:'json' };
  },
  extrair: async b => extrairGnre(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as Pacote),
};
