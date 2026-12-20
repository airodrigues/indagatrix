import { z } from 'zod';
import { issqn, ufsIss } from '@indagatrix/tabelas';
import type { Coletado } from '@indagatrix/nucleo';
import { baixarUrl, sha256 } from '../bruto.ts';
import { lerZip } from '../util.ts';
import { ErroSemFonte, type ContextoBaixar, type Importador } from '../tipos.ts';

export const URL_ISS = 'https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20260903-extr1.zip/@@download/file';
const CAB = 'codigo_ibge;uf;nome_municipio;codigo_servico;incidencia;aliquota;dt_ini;dt_fim';
const UF_IBGE: Record<string, string> = { RO:'11',AC:'12',AM:'13',RR:'14',PA:'15',AP:'16',TO:'17',MA:'21',PI:'22',CE:'23',RN:'24',PB:'25',PE:'26',AL:'27',SE:'28',BA:'29',MG:'31',ES:'32',RJ:'33',SP:'35',PR:'41',SC:'42',RS:'43',MS:'50',MT:'51',GO:'52',DF:'53' };
const ufsObrigatorias = ufsIss.filter(uf => uf !== 'DF');
type UfIss = typeof ufsIss[number];
type LinhaIss = ReturnType<typeof issqn.esquema.parse>;

/** A extração reconhecida tem o TXT composto exatamente pelos corpos dos CSVs em ordem IBGE. */
export function conferirZipIss(arquivos: Map<string, Uint8Array>, obrigatorias: readonly string[] = ufsObrigatorias): Map<string, Uint8Array> {
  const particoes = new Map<string, Uint8Array>();
  const consolidados = [...arquivos].filter(([nome]) => /^aliquotas-municipios-\d{8}\.txt$/.test(nome));
  if (consolidados.length !== 1) throw new Error('TXT consolidado de ISS ausente ou duplicado');
  const txt = Buffer.from(consolidados[0]![1].buffer, consolidados[0]![1].byteOffset, consolidados[0]![1].byteLength);
  const cabFim = txt.indexOf(10) + 1;
  if (!cabFim || txt.subarray(0, cabFim).toString('utf8').trim() !== CAB) throw new Error('cabeçalho do TXT de ISS desconhecido');
  for (const [nome, bruto] of arquivos) {
    if (nome === consolidados[0]![0]) continue;
    const uf = /^([A-Z]{2})\.csv$/.exec(nome)?.[1];
    if (!uf || !Object.hasOwn(UF_IBGE, uf)) throw new Error(`arquivo ISS desconhecido no ZIP: ${nome}`);
    particoes.set(uf, bruto);
  }
  for (const uf of obrigatorias) if (!particoes.has(uf)) throw new Error(`partição ISS ${uf} ausente no ZIP`);
  let pos = cabFim;
  for (const [uf, bruto] of [...particoes].sort(([a], [b]) => UF_IBGE[a]!.localeCompare(UF_IBGE[b]!))) {
    const b = Buffer.from(bruto.buffer, bruto.byteOffset, bruto.byteLength);
    const inicio = b.indexOf(10) + 1;
    if (!inicio || b.subarray(0, inicio).toString('utf8').trim() !== CAB || inicio === b.length) throw new Error(`cabeçalho ou corpo ISS ${uf} inválido`);
    const corpo = b.subarray(inicio);
    if (!corpo.equals(txt.subarray(pos, pos + corpo.length))) throw new Error(`CSV e TXT de ISS divergem em ${uf}`);
    pos += corpo.length;
  }
  if (pos !== txt.length) throw new Error('TXT consolidado de ISS tem linhas adicionais');
  return particoes;
}

function dataDeclarada(s: string): string {
  const dia = s.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(s) || !z.iso.date().safeParse(dia).success || !z.iso.datetime({ local: true }).safeParse(s).success) throw new Error(`data ISS inválida: ${s}`);
  return dia;
}

export function extrairIssCsv(bytes: Uint8Array, uf: UfIss): Coletado<LinhaIss>[] {
  const [cabecalho, ...linhas] = new TextDecoder('utf-8', { fatal: true }).decode(bytes).split(/\r?\n/);
  if (cabecalho !== CAB) throw new Error(`cabeçalho ISS ${uf} desconhecido`);
  const registros: Coletado<LinhaIss>[] = [];
  const chaves = new Set<string>();
  for (const linha of linhas) {
    if (!linha) continue;
    const valores = linha.split(';');
    if (valores.length !== 8) throw new Error(`colunas ISS ${uf} incompatíveis: ${linha}`);
    const [codigo_ibge, sigla, nome_municipio, codigo_servico, incidencia, aliquota_fonte, dt_ini, dt_fim] = valores as [string,string,string,string,string,string,string,string];
    if (sigla !== uf || !codigo_ibge.startsWith(UF_IBGE[uf]!)) throw new Error(`UF divergente em ISS ${uf}: ${codigo_ibge}/${sigla}`);
    const inicio = dataDeclarada(dt_ini), fim = dt_fim ? dataDeclarada(dt_fim) : '';
    const dados = issqn.esquema.parse({ codigo_ibge, uf, nome_municipio, codigo_servico, incidencia,
      ctribnac: codigo_servico.replaceAll('.', '').slice(0,6), aliquota: aliquota_fonte.replace(',', '.'), aliquota_fonte, dt_ini, dt_fim,
      situacao_fonte: dt_fim && dt_fim < dt_ini ? 'intervalo-invertido' : 'normal' });
    const chave = issqn.chave(dados);
    if (chaves.has(chave)) throw new Error(`chave ISS duplicada: ${chave}`);
    chaves.add(chave);
    registros.push({ dados, vigencia_inicio: inicio, ...(fim ? { vigencia_fim: fim } : {}) });
  }
  if (!registros.length) throw new Error(`partição ISS ${uf} sem registros`);
  return registros;
}

// Todas as UFs da rodada compartilham a mesma resposta, sem repetir o download do ZIP.
const coletas = new WeakMap<ContextoBaixar, Promise<Map<string, Uint8Array>>>();
function baixarParticoes(ctx: ContextoBaixar) {
  let coleta = coletas.get(ctx);
  if (!coleta) {
    coleta = baixarUrl(ctx.fetch, URL_ISS, { extensao:'zip', timeoutMs:120_000 }).then(b => {
      ctx.guardarBrutoAuxiliar?.('nfse-iss', sha256(b.bytes), b);
      return conferirZipIss(lerZip(b.bytes));
    });
    coletas.set(ctx, coleta);
  }
  return coleta;
}

export const importadoresIss: Importador[] = ufsIss.map(uf => ({
  id: `nfse-iss-${uf.toLowerCase()}`, nome: `Alíquotas ISSQN — ${uf}`, orgao: 'NFS-e Nacional', url: URL_ISS, formato: 'csv', ondeRoda: 'qualquer', tabelas: [issqn],
  atualizacaoSeparada: `issqn-${uf.toLowerCase()}`, fixtureOpcional: uf === 'DF',
  baixar: async ctx => {
    const bytes = (await baixarParticoes(ctx)).get(uf);
    if (!bytes) throw new ErroSemFonte(`extração nacional sem partição ${uf}`);
    return { bytes, url: URL_ISS, extensao: 'csv' };
  },
  extrair: async b => ({ tabelas: { issqn: extrairIssCsv(b.bytes, uf) }, rejeitados: [] }),
}));
