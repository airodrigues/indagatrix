import type { Coletado } from '@indagatrix/nucleo';
import { codigoIbge, nfseMunicipio } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, linksDaPaginaGovBr, textoCelula } from '../util.ts';

export const PAGINA_MUNICIPIOS_NFSE = 'https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual';
const NOME_ARQUIVO = /^\/nfse\/pt-br\/biblioteca\/documentacao-tecnica\/documentacao-atual\/anexo-a-municipio-ibge-paises-iso2-snnfse-v(\d{1,3})\.(\d{1,3})-(\d{4})(\d{2})(\d{2})\.xlsx(?:\/@@download\/file)?\/?$/i;
const CABECALHOS = ['NOME UF', 'Sigla UF', 'NOME MUNICÍPIO', 'CÓDIGO COMPLETO'];

function arquivoOficial(href: string) {
  let endereco: URL;
  try { endereco = new URL(href, `${PAGINA_MUNICIPIOS_NFSE}/`); } catch { return undefined; }
  const m = NOME_ARQUIVO.exec(endereco.pathname);
  if (endereco.origin !== 'https://www.gov.br' || endereco.username || endereco.password || !m) return undefined;
  const partes = [Number(m[1]), Number(m[2])] as const;
  const versao = `${partes[0]}.${String(partes[1]).padStart(2, '0')}`;
  const data = `${m[3]}-${m[4]}-${m[5]}`;
  const instante = new Date(`${data}T00:00:00Z`);
  if (Number.isNaN(instante.getTime()) || instante.toISOString().slice(0, 10) !== data) return undefined;
  const caminho = endereco.pathname.replace(/(?:\/@@download\/file)?\/?$/, '');
  return { url: `${endereco.origin}${caminho}/@@download/file`, versao, data, partes };
}

export function localizarAnexoA(html: string) {
  const arquivos = new Map<string, NonNullable<ReturnType<typeof arquivoOficial>>>();
  for (const link of linksDaPaginaGovBr(html)) {
    const arquivo = arquivoOficial(link);
    if (arquivo) arquivos.set(arquivo.url, arquivo);
  }
  const ordenados = [...arquivos.values()].sort((a, b) => b.partes[0] - a.partes[0] || b.partes[1] - a.partes[1] || b.data.localeCompare(a.data));
  const atual = ordenados[0];
  if (!atual) throw new Error('Anexo A não encontrado na documentação de produção da NFS-e');
  if (ordenados[1]?.versao === atual.versao && ordenados[1].data === atual.data) throw new Error(`Anexo A: arquivos distintos para a edição ${atual.versao} ${atual.data}`);
  return atual;
}

export const importadorNfseMunicipios: Importador = {
  id: 'nfse-municipios', nome: 'Municípios — Anexo A da NFS-e', orgao: 'SE/CGNFS-e', url: PAGINA_MUNICIPIOS_NFSE,
  formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [nfseMunicipio],
  baixar: async ctx => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_MUNICIPIOS_NFSE, { extensao: 'html' });
    const a = localizarAnexoA(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    return baixarUrl(ctx.fetch, a.url, { extensao: 'xlsx' });
  },
  extrair: async b => {
    const arquivo = arquivoOficial(b.url);
    if (!arquivo && !b.url.startsWith('fixture:')) throw new Error(`edição do Anexo A não identificada: ${b.url}`);
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('TAB.MUN_IBGE');
    if (!ws) throw new Error('aba TAB.MUN_IBGE ausente no Anexo A');
    if (CABECALHOS.some((v, i) => limpar(textoCelula(ws.getCell(1, i + 1).value)) !== v)) throw new Error('cabeçalho desconhecido no Anexo A');
    const vistos = new Set<string>();
    const coletados: Coletado<ReturnType<typeof nfseMunicipio.esquema.parse>>[] = [];
    for (let i = 2; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      const valores = CABECALHOS.map((_, j) => textoCelula(row.getCell(j + 1).value));
      row.eachCell((c, j) => { if (j > CABECALHOS.length && textoCelula(c.value)) throw new Error(`linha ${i}: coluna desconhecida no Anexo A`); });
      if (valores.every(v => !v)) continue;
      const [nome_uf_fonte, uf_fonte, nome_fonte, codigo_ibge] = valores as [string, string, string, string];
      if (!codigoIbge.safeParse(codigo_ibge).success) throw new Error(`linha ${i}: código IBGE inválido: ${codigo_ibge}`);
      if (vistos.has(codigo_ibge)) throw new Error(`código IBGE duplicado no Anexo A: ${codigo_ibge}`);
      vistos.add(codigo_ibge);
      const dados = nfseMunicipio.esquema.parse({ codigo_ibge, nome_fonte, uf_fonte, nome_uf_fonte, versao_fonte: arquivo?.versao ?? '', data_fonte: arquivo?.data ?? '', url_fonte: arquivo?.url ?? b.url });
      coletados.push({ dados });
    }
    if (!coletados.length) throw new Error('cadastro municipal vazio no Anexo A');
    return { tabelas: { nfse_municipio: coletados }, rejeitados: [] };
  },
};
