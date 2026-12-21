import { join } from 'node:path';
import { lerCsv } from '@indagatrix/nucleo';
import { antidumpingNcm, monofasicoNcm, nesh, tipi, zfm } from '@indagatrix/tabelas';
import type { DefinicaoManual } from './manual.ts';

/** Códigos da tabela ncm em dados/, lidos uma vez por pasta. */
const cache = new Map<string, Set<string>>();
function codigosNcm(dadosDir: string): Set<string> {
  let s = cache.get(dadosDir);
  if (!s) {
    s = new Set(lerCsv(join(dadosDir, 'ncm.csv')).filter((r) => r.visto_ate === '').map((r) => r.codigo ?? ''));
    cache.set(dadosDir, s);
  }
  return s;
}

const ncmExiste = (ncm: string, dadosDir: string) => (codigosNcm(dadosDir).has(ncm) ? null : `NCM ${ncm} não existe na tabela ncm`);
const prefixoExiste = (p: string, dadosDir: string) =>
  [...codigosNcm(dadosDir)].some((c) => c.length === 8 && c.startsWith(p)) ? null : `nenhuma NCM de 8 dígitos começa com ${p}`;

const aviso = 'Preencha só com dado de ato oficial; cada linha precisa do ato que a sustenta.';

/** Tabelas sem arquivo oficial estruturado (Tarefa 7): ficam "sem-fonte" até a planilha existir em dados/manuais/. */
export const manuaisDoGrupo1: DefinicaoManual<any>[] = [
  {
    tabela: tipi,
    arquivo: 'dados/manuais/tipi.xlsx',
    colunasOpcionais: ['descricao'],
    reservaDe: 'rfb-tipi',
    validar: (r, c) => ncmExiste(r.ncm, c.dadosDir),
    instrucoes: [aviso, 'aliquota: "NT" (não tributado) ou número com ponto decimal (ex.: 3.9). Cada ex-tarifário em linha própria, com o número em "ex".'],
  },
  { tabela: nesh, arquivo: 'dados/manuais/nesh.xlsx', validar: (r, c) => prefixoExiste(r.posicao, c.dadosDir), instrucoes: [aviso, 'posicao: 4 dígitos (ex.: 2203).'] },
  { tabela: zfm, arquivo: 'dados/manuais/zfm.xlsx', validar: (r, c) => ncmExiste(r.ncm, c.dadosDir), instrucoes: [aviso] },
  {
    tabela: monofasicoNcm,
    arquivo: 'dados/manuais/monofasico_ncm.xlsx',
    validar: (r, c) => prefixoExiste(r.ncm_prefixo, c.dadosDir),
    instrucoes: [aviso, 'ncm_prefixo: 2 a 8 dígitos, como citado na lei ou na tabela 4.3.x da EFD-Contribuições.'],
  },
  { tabela: antidumpingNcm, arquivo: 'dados/manuais/antidumping_ncm.xlsx', validar: (r, c) => ncmExiste(r.ncm, c.dadosDir), instrucoes: [aviso, 'id: o identificador da medida na tabela antidumping.'] },
];
