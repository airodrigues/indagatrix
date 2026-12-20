import type ExcelJS from 'exceljs';
import type { Coletado } from '@indagatrix/nucleo';
import { ctribnac, ctribnacGrupo } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerXlsx, limpar, linksDaPaginaGovBr, textoCelula } from '../util.ts';

export const PAGINA_CTRIBNAC = 'https://www.gov.br/nfse/pt-br/biblioteca/documentacao-tecnica/documentacao-atual';
const NOME_ARQUIVO = /^\/nfse\/pt-br\/biblioteca\/documentacao-tecnica\/documentacao-atual\/anexo-b-nbs2-lista-servico-nacional-snnfse-v(\d{1,3})\.(\d{1,3})-(\d{4})(\d{2})(\d{2})\.xlsx(?:\/@@download\/file)?\/?$/i;
const CABECALHOS = ['CÓDIGO DE TRIBUTAÇÃO NACIONAL', 'ITEM', 'SUBITEM', 'DESDOBRO NACIONAL', 'DESCRIÇÃO'];

function arquivoOficial(href: string) {
  let endereco: URL;
  try { endereco = new URL(href, `${PAGINA_CTRIBNAC}/`); } catch { return undefined; }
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

export function localizarAnexoB(html: string) {
  const arquivos = new Map<string, NonNullable<ReturnType<typeof arquivoOficial>>>();
  for (const link of linksDaPaginaGovBr(html)) {
    const arquivo = arquivoOficial(link);
    if (arquivo) arquivos.set(arquivo.url, arquivo);
  }
  const ordenados = [...arquivos.values()].sort((a, b) => b.partes[0] - a.partes[0] || b.partes[1] - a.partes[1] || b.data.localeCompare(a.data));
  const atual = ordenados[0];
  if (!atual) throw new Error('Anexo B não encontrado na documentação de produção da NFS-e');
  if (ordenados[1]?.versao === atual.versao && ordenados[1].data === atual.data) throw new Error(`Anexo B: arquivos distintos para a edição ${atual.versao} ${atual.data}`);
  return atual;
}

function segmento(c: ExcelJS.Cell, nome: string): string {
  const v = c.value;
  if ((typeof v !== 'string' && typeof v !== 'number') || !/^\d{1,2}$/.test(String(v))) throw new Error(`linha ${c.row}: ${nome} inválido ou ausente`);
  return String(v).padStart(2, '0');
}

function codigoNacional(c: ExcelJS.Cell): { codigo: string; codigo_fonte: string } {
  const v = c.value;
  const codigo_fonte = typeof v === 'number' || typeof v === 'string' ? String(v).trim() : '';
  const codigo = typeof v === 'number' ? codigo_fonte.padStart(6, '0') : codigo_fonte;
  if (!/^\d{6}$/.test(codigo)) throw new Error(`linha ${c.row}: código nacional inválido ou ausente`);
  return { codigo, codigo_fonte };
}

function descricao(c: ExcelJS.Cell): string {
  const v = c.value;
  if (typeof v !== 'string' && !(v && typeof v === 'object' && 'richText' in v)) throw new Error(`linha ${c.row}: descrição inválida ou ausente`);
  const texto = textoCelula(v).replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  if (!texto) throw new Error(`linha ${c.row}: descrição ausente`);
  return texto;
}

export const importadorNfseCtribnac: Importador = {
  id: 'nfse-ctribnac', nome: 'cTribNac — Anexo B de produção da NFS-e', orgao: 'SE/CGNFS-e',
  url: PAGINA_CTRIBNAC, formato: 'xlsx', ondeRoda: 'qualquer', tabelas: [ctribnac, ctribnacGrupo],
  baixar: async (ctx) => {
    const pagina = await baixarUrl(ctx.fetch, PAGINA_CTRIBNAC, { extensao: 'html' });
    const anexo = localizarAnexoB(new TextDecoder('utf-8', { fatal: true }).decode(pagina.bytes));
    return baixarUrl(ctx.fetch, anexo.url, { extensao: 'xlsx' });
  },
  extrair: async (b) => {
    const arquivo = arquivoOficial(b.url);
    if (!arquivo && !b.url.startsWith('fixture:')) throw new Error(`edição do Anexo B não identificada na URL ${b.url}`);
    const wb = await lerXlsx(b.bytes);
    const ws = wb.getWorksheet('LISTA.SERV.NAC.');
    if (!ws) throw new Error('aba LISTA.SERV.NAC. ausente no Anexo B');
    const cab = CABECALHOS.map((_, i) => limpar(textoCelula(ws.getRow(1).getCell(i + 1).value)));
    if (cab.some((h, i) => h !== CABECALHOS[i])) throw new Error('cabeçalho desconhecido na lista nacional do Anexo B');
    const codigos = new Map<string, Coletado<ReturnType<typeof ctribnac.esquema.parse>>>();
    const grupos = new Map<string, Coletado<ReturnType<typeof ctribnacGrupo.esquema.parse>>>();
    for (let i = 1; i <= ws.rowCount; i++) {
      const row = ws.getRow(i);
      row.eachCell((c, j) => {
        if (j > CABECALHOS.length && textoCelula(c.value)) throw new Error(`linha ${i}: coluna desconhecida no Anexo B`);
        if (c.isMerged && c.master.address !== c.address && (i === 1 || ![2, 3].includes(j) || c.master.col !== c.col || c.master.row === '1')) throw new Error(`linha ${i}: mescla não reconhecida no Anexo B`);
      });
      if (i === 1 || !row.hasValues) continue;
      if (CABECALHOS.every((_, j) => row.getCell(j + 1).value === null)) continue;
      const item = segmento(row.getCell(2), 'item');
      const subitem = segmento(row.getCell(3), 'subitem');
      const desdobro_nacional = segmento(row.getCell(4), 'desdobro nacional');
      if (!(Number(item) >= 1 && Number(item) <= 40) && item !== '99') throw new Error(`linha ${i}: item desconhecido: ${item}`);
      if (subitem === '00' && desdobro_nacional !== '00') throw new Error(`linha ${i}: desdobro sem subitem`);
      const tipo_registro = item === '99' ? 'tecnico' : 'servico';
      const comum = { item, subitem, tipo_registro, descricao: descricao(row.getCell(5)), versao_fonte: arquivo?.versao ?? '', data_fonte: arquivo?.data ?? '', url_fonte: arquivo?.url ?? b.url };
      const grupo = subitem === '00' ? item : `${item}.${subitem}`;
      const lc116_codigo = tipo_registro === 'tecnico' ? '' : grupo;
      if (desdobro_nacional === '00') {
        const valor = row.getCell(1).value;
        if (valor !== null && !(typeof valor === 'string' && !valor.trim())) throw new Error(`linha ${i}: grupo com código nacional`);
        if (grupos.has(grupo)) throw new Error(`grupo duplicado: ${grupo}`);
        const dados = ctribnacGrupo.esquema.parse({ ...comum, codigo: grupo, nivel: subitem === '00' ? 'item' : 'subitem', pai: subitem === '00' ? '' : item, lc116_codigo });
        grupos.set(grupo, { dados });
      } else {
        const { codigo, codigo_fonte } = codigoNacional(row.getCell(1));
        if (codigo !== item + subitem + desdobro_nacional) throw new Error(`linha ${i}: código nacional incompatível com os segmentos: ${codigo}`);
        if (codigos.has(codigo)) throw new Error(`código nacional duplicado: ${codigo}`);
        const dados = ctribnac.esquema.parse({ ...comum, codigo, codigo_fonte, desdobro_nacional, pai: grupo, lc116_codigo });
        // O Anexo B não declara data de início individual nem ato de criação do cTribNac.
        codigos.set(codigo, { dados });
      }
    }
    if (!codigos.size) throw new Error('lista de códigos nacionais vazia');
    for (const { dados } of [...grupos.values(), ...codigos.values()]) {
      if (dados.pai && !grupos.has(dados.pai)) throw new Error(`pai ausente na lista nacional: ${dados.codigo} → ${dados.pai}`);
    }
    return { tabelas: { ctribnac: [...codigos.values()], ctribnac_grupo: [...grupos.values()] }, rejeitados: [] };
  },
};
