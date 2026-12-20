import { createHash } from 'node:crypto';
import type ExcelJS from 'exceljs';
import type { Coletado } from '@indagatrix/nucleo';
import { nfseCorrelacao, nfseCorrelacaoRegra } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, linksDaPaginaGovBr, textoCelula } from '../util.ts';

export const PAGINA_CORRELACAO = 'https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/rtc';
const CAMINHO = '/nfse/pt-br/biblioteca/documentacao-tecnica/rtc/';
const NOVO = /^anexo_viii-tabela-correlacao-v(\d{1,3})-(\d{1,3})-(\d{1,3})-(\d{4})(\d{2})(\d{2})\.xlsx$/i;
const ANTERIOR = /^anexoviii-correlacaoitemnbsindopcclasstrib_ibscbs_v(\d{1,3})-(\d{1,3})-(\d{1,3})\.xlsx$/i;
const CABECALHOS = ['Item LC 116', 'Descrição Item', 'NBS', 'DESCRIÇÃO NBS', 'COD_ATIV_SN', 'DESCRIÇÃO ATIV_SN', 'INDOP', 'Local incidência IBS', 'cClassTrib', 'nome cClassTrib'];
const TITULO_REGRA = 'Aplicação IndOp em operações NÃO ONEROSAS e/ou EXTERIOR';

function arquivoOficial(href: string) {
  let endereco: URL;
  try { endereco = new URL(href, `${PAGINA_CORRELACAO}/`); } catch { return undefined; }
  if (endereco.origin !== 'https://www.gov.br' || endereco.username || endereco.password || !endereco.pathname.startsWith(CAMINHO)) return undefined;
  const caminho = endereco.pathname.replace(/(?:\/@@download\/file)?\/?$/, '');
  const nome = caminho.slice(CAMINHO.length);
  const m = NOVO.exec(nome) ?? ANTERIOR.exec(nome);
  if (!m) return undefined;
  const partes = [Number(m[1]), Number(m[2]), Number(m[3])] as const;
  const versao = `${partes[0]}.${String(partes[1]).padStart(2, '0')}.${String(partes[2]).padStart(2, '0')}`;
  const data = m[4] ? `${m[4]}-${m[5]}-${m[6]}` : '';
  if (data) {
    const instante = new Date(`${data}T00:00:00Z`);
    if (Number.isNaN(instante.getTime()) || instante.toISOString().slice(0, 10) !== data) return undefined;
  }
  return { url: `${endereco.origin}${caminho}/@@download/file`, versao, data, partes };
}

export function localizarAnexoVIII(html: string) {
  const arquivos = new Map<string, NonNullable<ReturnType<typeof arquivoOficial>>>();
  for (const link of linksDaPaginaGovBr(html)) {
    const arquivo = arquivoOficial(link);
    if (arquivo) arquivos.set(arquivo.url, arquivo);
  }
  const ordenados = [...arquivos.values()].sort((a, b) => b.partes[0] - a.partes[0] || b.partes[1] - a.partes[1] || b.partes[2] - a.partes[2] || b.data.localeCompare(a.data));
  const atual = ordenados[0];
  if (!atual) throw new Error('Anexo VIII não encontrado na documentação RTC');
  if (ordenados[1]?.versao === atual.versao && ordenados[1].data === atual.data) throw new Error(`Anexo VIII: arquivos distintos para a edição ${atual.versao} ${atual.data}`);
  return atual;
}

function texto(cel: ExcelJS.Cell): string {
  const v = cel.value;
  if (v === null || v === undefined) return '';
  if (typeof v !== 'string' && typeof v !== 'number' && !(typeof v === 'object' && 'richText' in v)) throw new Error(`célula ${cel.address} com tipo desconhecido`);
  return textoCelula(v).replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
}

function codigoSeis(cel: ExcelJS.Cell, nome: string, obrigatorio = false): string {
  const fonte = texto(cel);
  if (!fonte && !obrigatorio) return '';
  const codigo = typeof cel.value === 'number' && /^\d{1,6}$/.test(fonte) ? fonte.padStart(6, '0') : fonte;
  if (!/^\d{6}$/.test(codigo)) throw new Error(`${cel.address}: ${nome} inválido ou ausente`);
  return codigo;
}

function simNao(cel: ExcelJS.Cell): 'sim' | 'nao' {
  const v = texto(cel);
  if (v === 'SIM') return 'sim';
  if (v === 'NÃO') return 'nao';
  throw new Error(`${cel.address}: condição da regra especial inválida`);
}

type Proveniencia = { versao_fonte: string; data_fonte: string; url_fonte: string };

function extrairRegras(ws: ExcelJS.Worksheet, origem: Proveniencia) {
  if (texto(ws.getCell('A1')) !== TITULO_REGRA) throw new Error('título da regra especial do Anexo VIII desconhecido');
  const cabecalhos = ['P/S ONEROSA (S/N)', 'ADQ EXTERIOR (S/N)', 'ADQ EXTERIOR (S/N)', 'P/S ONEROSA (S/N)', 'ADQ EXTERIOR (S/N)', 'ADQ EXTERIOR (S/N)'];
  if (cabecalhos.some((c, i) => texto(ws.getCell(3, i + 1)) !== c)) throw new Error('cabeçalho da regra especial desconhecido');
  if (['NÃO', 'SIM', 'NÃO', 'SIM'].some((v, i) => texto(ws.getCell(4, [2, 3, 5, 6][i]!)) !== v)) throw new Error('colunas da regra especial desconhecidas');
  const regras: Coletado<ReturnType<typeof nfseCorrelacaoRegra.esquema.parse>>[] = [];
  const vistas = new Set<string>();
  for (let i = 5; i <= ws.rowCount; i++) {
    const row = ws.getRow(i);
    row.eachCell((c, j) => { if (j > 6 && texto(c)) throw new Error(`${c.address}: coluna desconhecida na regra especial`); });
    if (Array.from({ length: 6 }, (_, j) => texto(row.getCell(j + 1))).every(t => !t)) continue;
    for (const j of [2, 3, 5, 6]) {
      const cel = row.getCell(j);
      const onerosa = simNao(row.getCell(j <= 3 ? 1 : 4));
      const adquirente_exterior = simNao(ws.getCell(4, j));
      const cindop = codigoSeis(cel, 'INDOP', true);
      const dados = nfseCorrelacaoRegra.esquema.parse({ onerosa, adquirente_exterior, cindop, cindop_fonte: texto(cel), celula_fonte: cel.address, titulo: TITULO_REGRA, ...origem });
      const chave = nfseCorrelacaoRegra.chave(dados);
      if (vistas.has(chave)) throw new Error(`regra especial duplicada: ${chave}`);
      vistas.add(chave);
      regras.push({ dados });
    }
  }
  if (!regras.length) throw new Error('matriz da regra especial vazia');
  return regras;
}

export const importadorNfseCorrelacao: Importador = {
  id: 'nfse-correlacao', nome: 'Correlação de serviços — Anexo VIII da NFS-e RTC', orgao: 'SE/CGNFS-e',
  url: PAGINA_CORRELACAO, formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [nfseCorrelacao, nfseCorrelacaoRegra],
  baixar: async (ctx) => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_CORRELACAO, { extensao: 'html' });
    const arquivo = localizarAnexoVIII(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    return baixarUrl(ctx.fetch, arquivo.url, { extensao: 'xlsx' });
  },
  extrair: async b => {
    const arquivo = arquivoOficial(b.url);
    if (!arquivo && !b.url.startsWith('fixture:')) throw new Error(`edição do Anexo VIII não identificada na URL ${b.url}`);
    const origem = { versao_fonte: arquivo?.versao ?? '', data_fonte: arquivo?.data ?? '', url_fonte: arquivo?.url ?? b.url };
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('tabela geral');
    const matriz = wb.getWorksheet('REGRA OP NÃO ONE_EXT');
    if (!ws || !matriz) throw new Error('abas tabela geral ou regra especial do Anexo VIII ausentes');
    if (CABECALHOS.some((nome, i) => limpar(texto(ws.getCell(1, i + 1))) !== nome)) throw new Error('cabeçalho desconhecido no Anexo VIII');
    type Dados = ReturnType<typeof nfseCorrelacao.esquema.parse>;
    const relacoes = new Map<string, { dados: Dados; linhas: number[] }>();
    for (let i = 2; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      const celulas = CABECALHOS.map((_, j) => row.getCell(j + 1));
      const valores = celulas.map(texto);
      row.eachCell((c, j) => { if (j > CABECALHOS.length && texto(c)) throw new Error(`${c.address}: coluna desconhecida no Anexo VIII`); });
      if (valores.every(v => !v)) continue;
      if (celulas.some(c => c.isMerged && c.master.address !== c.address && (c.master.col !== c.col || c.master.row === '1'))) throw new Error(`linha ${i}: mescla não reconhecida no Anexo VIII`);
      const [item_fonte, descricao_item, nbs_fonte, descricao_nbs, atividade_sn_fonte, descricao_atividade_sn, cindop_fonte, local_incidencia_ibs, cclasstrib_fonte, nome_cclasstrib] = valores as [string, string, string, string, string, string, string, string, string, string];
      const tecnico = /^99\.(?:0[1-9]|[1-9]\d)\.(?:0[1-9]|[1-9]\d)$/.test(item_fonte);
      if (!tecnico && !/^(?:0[1-9]|[1-3]\d|40)\.(?:0[1-9]|[1-9]\d)$/.test(item_fonte)) throw new Error(`linha ${i}: item LC 116 ou técnico inválido: ${item_fonte}`);
      if (!descricao_item || !descricao_nbs) throw new Error(`linha ${i}: descrição de item ou NBS ausente`);
      if (nbs_fonte && !/^(?:\d{9}|\d\.\d{4}\.\d{2}\.\d{2})$/.test(nbs_fonte)) throw new Error(`linha ${i}: NBS inválida: ${nbs_fonte}`);
      if (atividade_sn_fonte && atividade_sn_fonte !== 'IMP' && !/^(?:0?[7-9]|1[0-4]|90)$/.test(atividade_sn_fonte)) throw new Error(`linha ${i}: atividade SN inválida: ${atividade_sn_fonte}`);
      const atividade_sn = !atividade_sn_fonte || atividade_sn_fonte === 'IMP' ? '' : atividade_sn_fonte.padStart(2, '0');
      const variante = createHash('sha256').update(JSON.stringify(valores)).digest('hex');
      const dados = nfseCorrelacao.esquema.parse({ item_fonte, tipo_item: tecnico ? 'tecnico' : 'lc116', lc116_codigo: tecnico ? '' : item_fonte,
        ctribnac_codigo: tecnico ? item_fonte.replaceAll('.', '') : '', descricao_item, nbs_fonte, nbs: nbs_fonte.replaceAll('.', ''), descricao_nbs,
        atividade_sn_fonte, atividade_sn, descricao_atividade_sn, cindop_fonte, cindop: codigoSeis(celulas[6]!, 'INDOP'), local_incidencia_ibs,
        cclasstrib_fonte, cclasstrib: codigoSeis(celulas[8]!, 'cClassTrib'), nome_cclasstrib, variante, linhas_fonte: '', ...origem });
      const chave = nfseCorrelacao.chave(dados);
      const existente = relacoes.get(chave);
      if (existente) existente.linhas.push(i);
      else relacoes.set(chave, { dados, linhas: [i] });
    }
    if (!relacoes.size) throw new Error('tabela de correlação vazia');
    return { tabelas: {
      nfse_correlacao: [...relacoes.values()].map(r => ({ dados: { ...r.dados, linhas_fonte: JSON.stringify(r.linhas) } })),
      nfse_correlacao_regra: extrairRegras(matriz, origem),
    }, rejeitados: [] };
  },
};
