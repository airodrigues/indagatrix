/** Identidades municipais compartilhadas pelo site estático e pelo índice de busca. */
export interface MunicipioPublico {
  codigo_ibge: string;
  nome: string;
  uf: string;
  nome_uf: string;
  slug: string;
  chave_indice: string;
}

export const SQL_MUNICIPIOS = 'SELECT codigo_ibge, nome, uf, nome_uf, slug, chave_indice FROM municipio_vigente ORDER BY uf, nome, codigo_ibge';
export const caminhoIss = (m: MunicipioPublico): string => `/iss/${m.chave_indice}`;

/** Grafias anteriores documentadas contra o IBGE e os demais cadastros (Tarefa 6). */
export const ALIASES_ISS: Readonly<Record<string, string>> = {
  '2922250': 'ba/muquem-de-sao-francisco', '2928505': 'ba/santa-teresinha', '2306306': 'ce/itapage',
  '2104552': 'ma/governador-edison-lobao', '3105509': 'mg/barao-de-monte-alto', '3122900': 'mg/dona-eusebia',
  '3165206': 'mg/sao-thome-das-letras', '5107008': 'mt/poxoreo', '5107800': 'mt/santo-antonio-do-leverger',
  '2400208': 'rn/acu', '2401206': 'rn/ares', '2401305': 'rn/augusto-severo', '1400605': 'rr/sao-luiz',
  '2800100': 'se/amparo-de-sao-francisco', '2802601': 'se/gracho-cardoso', '3516101': 'sp/florinia',
  '3550001': 'sp/sao-luis-do-paraitinga', '1708254': 'to/fortaleza-do-tabocao',
};

export const CIDADES_MUNICIPAIS = [
  { ibge: '3550308', nome: 'São Paulo', slug: 'sao-paulo', colecao: 'codigo-de-servico', fichas: true },
  { ibge: '3304557', nome: 'Rio de Janeiro', slug: 'rio-de-janeiro', colecao: 'codigo-de-servico', fichas: false },
  { ibge: '3106200', nome: 'Belo Horizonte', slug: 'belo-horizonte', colecao: 'ctiss', fichas: false },
  { ibge: '2927408', nome: 'Salvador', slug: 'salvador', colecao: 'ctiss', fichas: false },
] as const;
export type CidadeMunicipal = typeof CIDADES_MUNICIPAIS[number];
export const TAMANHO_MUNICIPAL = 60;
export const baseMunicipal = (c: CidadeMunicipal): string => `/nfse/${c.colecao}/${c.slug}`;
export const caminhoPagina = (base: string, pagina: number): string => pagina === 1 ? base : `${base}/pagina/${pagina}`;
export const ancoraCodigo = (codigo: string): string => `codigo-${codigo}`;

export interface CodigoMunicipalPublico { codigo: string; tabela: string; descricao: string; codigo_ibge: string }
export const SQL_CODIGOS_MUNICIPAIS = 'SELECT codigo_ibge, codigo, tabela, descricao FROM servico_municipal ORDER BY codigo_ibge, codigo, tabela, efetivo_inicio DESC, visto_em DESC, chave';

/** Uma ficha por código SP; os demais catálogos têm âncoras por código em páginas de 60. */
export function caminhoCodigoMunicipal(c: CidadeMunicipal, codigo: string, indice: number): string {
  const base = baseMunicipal(c);
  return c.fichas ? `${base}/${encodeURIComponent(codigo)}` : `${caminhoPagina(base, Math.floor(indice / TAMANHO_MUNICIPAL) + 1)}#${encodeURIComponent(ancoraCodigo(codigo))}`;
}
