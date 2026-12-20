import { join } from 'node:path';
import { lerCsv, type Coletado } from '@indagatrix/nucleo';
import { municipio, nfseAdesao } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, linksDaPaginaGovBr, textoCelula } from '../util.ts';
import { slugMunicipio, URL_IBGE_MUNICIPIOS } from './ibge-municipios.ts';

export const PAGINA_ADESAO = 'https://www.gov.br/nfse/pt-br/municipios/monitoramento-adesoes';
export const URL_ADESAO_CONHECIDA = `${PAGINA_ADESAO}/municipios-aderentes-20261124.xlsx/@@download/file`;
const URL_EVIDENCIA = 'https://apidatalake.tesouro.gov.br/ords/siconfi/tt/entes?limit=6000';
const NOME_ARQUIVO = /^\/nfse\/pt-br\/municipios\/monitoramento-adesoes\/municipios-aderentes-(\d{4})(\d{2})(\d{2})\.xlsx(?:\/@@download\/file)?\/?$/i;
const CABECALHOS = ['Regiao', 'UF', 'NomeMunicipio', 'CNPJ', 'StatusConvenioSEFIN', 'AderenteAmbienteNacional', 'AderenteEmissorNacional', 'AderenteMAN', 'AtivoNaBase', 'AtivoUltimoPeriodo', 'Populacao', 'Situação', 'Publicação', 'Início de Vigência', 'Data última atualização', 'Hora última atualização'];

const nomeChave = (uf: string, nome: string) => `${uf}+${slugMunicipio(nome).replaceAll('-', '')}`;

// Variantes exatas da planilha de 24/11/2026, verificadas por CNPJ institucional e código IBGE no Siconfi.
// Apenas a identidade e a origem da evidência são conservadas; nenhum CNPJ ou dado populacional é importado.
const variantes = new Map([
  ['GO', 'BOM JESUS', '5203500'], ['MT', 'SANTO ANTONIO DO LEVERGER', '5107800'],
  ['BA', 'LAGEDO DO TABOCAL', '2919058'], ['BA', 'SANTA TERESINHA', '2928505'],
  ['MA', 'GOVERNADOR EDISON LOBAO', '2104552'], ['RN', 'ARES', '2401206'], ['RN', 'BOA SAUDE', '2405306'],
  ['SE', 'AMPARO DE SAO FRANCISCO', '2800100'], ['RR', 'SAO LUIZ', '1400605'],
  ['TO', 'FORTALEZA DO TABOCAO', '1708254'], ['TO', 'SAO VALERIO DA NATIVIDADE', '1720499'],
  ['MG', 'SAO THOME DAS LETRAS', '3165206'], ['PR', 'MUNHOZ DE MELLO', '4116307'],
].map(([uf, nome, codigo]) => [nomeChave(uf!, nome!), codigo!] as const));

function dataValida(data: string): boolean {
  const instante = new Date(`${data}T00:00:00Z`);
  return !Number.isNaN(instante.getTime()) && instante.toISOString().slice(0, 10) === data;
}

function arquivoOficial(href: string) {
  let endereco: URL;
  try { endereco = new URL(href, `${PAGINA_ADESAO}/`); } catch { return undefined; }
  const m = NOME_ARQUIVO.exec(endereco.pathname);
  if (endereco.origin !== 'https://www.gov.br' || endereco.username || endereco.password || !m) return undefined;
  const data = `${m[1]}-${m[2]}-${m[3]}`;
  if (!dataValida(data)) return undefined;
  const caminho = endereco.pathname.replace(/(?:\/@@download\/file)?\/?$/, '');
  return { url: `${endereco.origin}${caminho}/@@download/file`, data };
}

/** A página de monitoramento passou a oferecer painel. A última planilha datada reconhecida continua acessível. */
export function localizarAdesoes(html: string) {
  const arquivos = [arquivoOficial(URL_ADESAO_CONHECIDA)!, ...linksDaPaginaGovBr(html).map(arquivoOficial).filter(a => a !== undefined)];
  return arquivos.sort((a, b) => b.data.localeCompare(a.data))[0]!;
}

function dataBr(texto: string, nome: string): string {
  if (!texto) return '';
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
  const data = m ? `${m[3]}-${m[2]}-${m[1]}` : '';
  if (!data || !dataValida(data)) throw new Error(`${nome}: data inválida ${texto}`);
  return data;
}

function indicador(v: string, nome: string): string {
  if (v === 'Sim') return 'sim';
  if (v === 'Não') return 'nao';
  if (!v) return '';
  throw new Error(`${nome}: indicador desconhecido ${v}`);
}

type Municipio = ReturnType<typeof municipio.esquema.parse>;
type Vinculo = { codigo_ibge: string; metodo_vinculo: 'nome-uf' | 'alias-verificado' | 'pendente'; url_evidencia_vinculo: string; motivo_vinculo: string };

function vincular(uf: string, nome: string, porNome: Map<string, Municipio[]>, porCodigo: Map<string, Municipio>): Vinculo {
  const chave = nomeChave(uf, nome);
  const candidatos = porNome.get(chave) ?? [];
  const alias = variantes.get(chave);
  if (candidatos.length === 1 && (!alias || alias === candidatos[0]!.codigo_ibge)) return { codigo_ibge: candidatos[0]!.codigo_ibge, metodo_vinculo: 'nome-uf', url_evidencia_vinculo: URL_IBGE_MUNICIPIOS, motivo_vinculo: '' };
  if (!candidatos.length && alias && porCodigo.get(alias)?.uf === uf) return { codigo_ibge: alias, metodo_vinculo: 'alias-verificado', url_evidencia_vinculo: URL_EVIDENCIA, motivo_vinculo: '' };
  return { codigo_ibge: '', metodo_vinculo: 'pendente', url_evidencia_vinculo: '', motivo_vinculo: candidatos.length ? 'associação nominal ambígua ou divergente' : 'sem correspondência oficial reconhecida para UF e nome' };
}

export const importadorNfseAdesao: Importador = {
  id: 'nfse-adesao', nome: 'Monitoramento das adesões à NFS-e Nacional', orgao: 'SE/CGNFS-e', url: PAGINA_ADESAO,
  formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [nfseAdesao],
  baixar: async ctx => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_ADESAO, { extensao: 'html' });
    const arquivo = localizarAdesoes(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    return baixarUrl(ctx.fetch, arquivo.url, { extensao: 'xlsx' });
  },
  extrair: async (b, ctx) => {
    const arquivo = arquivoOficial(b.url);
    if (!arquivo && !b.url.startsWith('fixture:')) throw new Error(`edição da planilha de adesão não identificada: ${b.url}`);
    const cadastro = lerCsv(join(ctx.dadosDir, 'municipio.csv')).filter(r => !r.visto_ate).map(r => municipio.esquema.parse(r));
    if (!cadastro.length) throw new Error('cadastro IBGE necessário para associar a planilha de adesão');
    const porCodigo = new Map(cadastro.map(r => [r.codigo_ibge, r]));
    const porNome = new Map<string, Municipio[]>();
    for (const m of cadastro) {
      const chave = nomeChave(m.uf, m.nome);
      const candidatos = porNome.get(chave) ?? [];
      candidatos.push(m); porNome.set(chave, candidatos);
    }
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('Plan1');
    if (!ws || CABECALHOS.some((v, i) => limpar(textoCelula(ws.getCell(1, i + 1).value)) !== v)) throw new Error('cabeçalho desconhecido na planilha de adesão');
    const vistos = new Set<string>();
    const coletados: Coletado<ReturnType<typeof nfseAdesao.esquema.parse>>[] = [];
    for (let i = 2; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      const v = CABECALHOS.map((_, j) => textoCelula(row.getCell(j + 1).value));
      row.eachCell((c, j) => { if (j > CABECALHOS.length && textoCelula(c.value)) throw new Error(`linha ${i}: coluna desconhecida na planilha de adesão`); });
      if (v.every(t => !t)) continue;
      const [, uf_fonte, nome_fonte, , status_convenio, ambiente, emissor, man, base, periodo, , situacao, publicacao_fonte, inicio_vigencia_fonte, atualizacao_fonte, hora_atualizacao_fonte] = v as [string, string, string, string, string, string, string, string, string, string, string, string, string, string, string, string];
      const vinculo = vincular(uf_fonte, nome_fonte, porNome, porCodigo);
      if (atualizacao_fonte) {
        const m = /^(\d{2})\/(\d{2})\/(\d{2})$/.exec(atualizacao_fonte);
        if (!m || !dataValida(`20${m[3]}-${m[2]}-${m[1]}`)) throw new Error(`linha ${i}: data última atualização inválida: ${atualizacao_fonte}`);
      }
      if (hora_atualizacao_fonte && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hora_atualizacao_fonte)) throw new Error(`linha ${i}: hora última atualização inválida`);
      const dados = nfseAdesao.esquema.parse({ ...vinculo, uf_fonte, nome_fonte, status_convenio, situacao,
        aderente_ambiente_nacional: indicador(ambiente, CABECALHOS[5]!), aderente_emissor_nacional: indicador(emissor, CABECALHOS[6]!),
        aderente_man: indicador(man, CABECALHOS[7]!), ativo_na_base: indicador(base, CABECALHOS[8]!), ativo_ultimo_periodo: indicador(periodo, CABECALHOS[9]!),
        publicacao_fonte, inicio_vigencia_fonte, publicacao_convenio: dataBr(publicacao_fonte, 'publicação'), inicio_vigencia_convenio: dataBr(inicio_vigencia_fonte, 'início de vigência'),
        atualizacao_fonte, hora_atualizacao_fonte, data_fonte: arquivo?.data ?? '', url_fonte: arquivo?.url ?? b.url });
      const chave = nfseAdesao.chave(dados);
      if (vistos.has(chave)) throw new Error(`vínculo municipal duplicado na adesão: ${chave}`);
      vistos.add(chave);
      // As datas do convênio não estabelecem quando todos os indicadores desta fotografia passaram a valer.
      coletados.push({ dados });
    }
    if (!coletados.length) throw new Error('planilha de adesão vazia');
    return { tabelas: { nfse_adesao: coletados }, rejeitados: [] };
  },
};
