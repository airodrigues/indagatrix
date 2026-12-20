import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

export const TAMANHO_ISS = 40;
export const nomeArquivoIss = (codigoIbge: string): string => `${codigoIbge.slice(0, 4)}.json`;

export type EstadoIss = 'vigente' | 'futuro' | 'encerrado' | 'intervalo-invertido' | 'observacao-encerrada' | 'reserva-suplantada';
export interface LinhaIssBruta {
  codigo_ibge: string; codigo_servico: string; incidencia: string; ctribnac: string; aliquota: string; aliquota_fonte: string;
  dt_ini: string; dt_fim: string; situacao_fonte: string; efetivo_inicio: string; efetivo_fim: string;
  visto_em: string; visto_ate: string; fonte: string; ato: string; descricao: string; referencia_fonte: string;
  tipo: 'nacional' | 'manual'; suplantada: number;
}
export type LinhaIss = Omit<LinhaIssBruta, 'codigo_ibge' | 'suplantada'> & { estado: EstadoIss; conflito: boolean };
export interface ResumoIss { total: number; nacionais: number; vigentes: number; conflitos: number; semAliquota: number; servicosVigentes: number }
export interface DadosMunicipioIss { linhas: LinhaIss[]; resumo: ResumoIss }
export interface ArquivoIss { municipios: Record<string, DadosMunicipioIss>; servicos: Record<string, string> }

/** Mantém a extração nacional e a reserva manual, inclusive as redações encerradas ou suplantadas. */
export function sqlLinhasIss(municipio = false): string {
  const filtro = municipio ? ' WHERE codigo_ibge = ?' : '';
  const filtroManual = municipio ? ' WHERE m.codigo_ibge = ?' : '';
  return `SELECT codigo_ibge, codigo_servico, incidencia, ctribnac, aliquota, aliquota_fonte, dt_ini, dt_fim, situacao_fonte,
    efetivo_inicio, efetivo_fim, visto_em, visto_ate, fonte, ato, '' AS descricao, '' AS referencia_fonte, 'nacional' AS tipo, 0 AS suplantada
    FROM issqn${filtro}
    UNION ALL
    SELECT m.codigo_ibge, m.codigo_servico, m.incidencia, m.ctribnac, m.aliquota, m.aliquota AS aliquota_fonte, m.inicio AS dt_ini, m.vigencia_fim AS dt_fim, 'normal' AS situacao_fonte,
    m.efetivo_inicio, m.efetivo_fim, m.visto_em, m.visto_ate, m.fonte, m.ato, m.descricao, m.referencia_fonte, 'manual' AS tipo,
    EXISTS(SELECT 1 FROM issqn n WHERE n.codigo_ibge = m.codigo_ibge AND n.visto_ate = '') AS suplantada
    FROM issqn_manual m${filtroManual}
    ORDER BY codigo_ibge, codigo_servico, incidencia, dt_ini DESC, visto_em DESC, visto_ate, fonte`;
}

function estado(l: LinhaIssBruta, hoje: string): EstadoIss {
  if (l.situacao_fonte === 'intervalo-invertido' || (l.efetivo_fim && l.efetivo_fim < l.efetivo_inicio)) return 'intervalo-invertido';
  if (l.visto_ate) return 'observacao-encerrada';
  if (l.suplantada) return 'reserva-suplantada';
  if (l.efetivo_inicio > hoje) return 'futuro';
  if (l.efetivo_fim && l.efetivo_fim < hoje) return 'encerrado';
  return 'vigente';
}

export function prepararIss(brutas: LinhaIssBruta[], hoje: string): DadosMunicipioIss {
  const linhas: LinhaIss[] = brutas.map(l => {
    const { codigo_ibge: _id, suplantada: _suplantada, ...dados } = l;
    return { ...dados, estado: estado(l, hoje), conflito: false };
  });
  const vigentes = linhas.filter(l => l.estado === 'vigente');
  const grupos = Map.groupBy(vigentes, l => `${l.codigo_servico}+${l.incidencia}`);
  let conflitos = 0;
  for (const grupo of grupos.values()) {
    if (grupo.length < 2) continue;
    conflitos++;
    for (const l of grupo) l.conflito = true;
  }
  return { linhas, resumo: { total: linhas.length, nacionais: linhas.filter(l => l.tipo === 'nacional').length,
    vigentes: vigentes.length, conflitos, semAliquota: vigentes.filter(l => l.aliquota === '').length,
    servicosVigentes: new Set(vigentes.map(l => l.codigo_servico)).size } };
}

export const SQL_SERVICOS_ISS = 'SELECT codigo, descricao FROM ctribnac_vigente ORDER BY codigo';

/** Agrupa por quatro dígitos IBGE, lendo apenas um grupo por vez para limitar arquivos e memória. */
export function gerarDadosIss(db: DatabaseSync, destino: string): { arquivos: number; linhas: number; bytes: number; maxBytes: number } {
  mkdirSync(destino, { recursive: true });
  for (const nome of readdirSync(destino)) if (/^\d{4}\.json$/.test(nome)) unlinkSync(join(destino, nome));
  const hoje = (db.prepare("SELECT valor FROM meta WHERE chave='hoje'").get() as { valor: string }).valor;
  const servicos = new Map((db.prepare(SQL_SERVICOS_ISS).all() as { codigo: string; descricao: string }[]).map(l => [l.codigo, l.descricao]));
  let arquivo = '', municipio = '', lote: LinhaIssBruta[] = [], dados: ArquivoIss = { municipios: {}, servicos: {} };
  let arquivos = 0, linhas = 0, bytes = 0, maxBytes = 0;
  function fecharMunicipio() {
    if (!municipio) return;
    dados.municipios[municipio] = prepararIss(lote, hoje);
    for (const l of lote) {
      const descricao = servicos.get(l.ctribnac);
      if (descricao !== undefined) dados.servicos[l.ctribnac] = descricao;
    }
    linhas += lote.length;
    lote = [];
  }
  function fecharArquivo() {
    if (!arquivo) return;
    const json = JSON.stringify(dados);
    const tamanho = Buffer.byteLength(json, 'utf8');
    if (tamanho > 25 * 1024 * 1024) throw new Error(`Partição ISS ${arquivo} excedeu 25 MiB`);
    writeFileSync(join(destino, arquivo), json, 'utf8');
    arquivos++; bytes += tamanho; maxBytes = Math.max(maxBytes, tamanho);
    dados = { municipios: {}, servicos: {} };
  }
  for (const l of db.prepare(sqlLinhasIss()).iterate() as Iterable<LinhaIssBruta>) {
    if (l.codigo_ibge !== municipio) {
      fecharMunicipio();
      const proximo = nomeArquivoIss(l.codigo_ibge);
      if (proximo !== arquivo) { fecharArquivo(); arquivo = proximo; }
      municipio = l.codigo_ibge;
    }
    lote.push(l);
  }
  fecharMunicipio(); fecharArquivo();
  return { arquivos, linhas, bytes, maxBytes };
}
