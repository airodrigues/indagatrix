import { ALIASES_ISS, CIDADES_MUNICIPAIS, SQL_MUNICIPIOS, SQL_SERVICOS_ISS, TAMANHO_MUNICIPAL,
  baseMunicipal, caminhoCodigoMunicipal, caminhoIss, caminhoPagina, prepararIss, sqlLinhasIss,
  type CidadeMunicipal, type LinhaIssBruta, type MunicipioPublico } from '@indagatrix/base';
import { consultar, hoje } from './dados.ts';
import { situacao } from './operacoes.ts';

type Linha = Record<string, string>;
export const POR_UF = 200;
export const municipios = () => consultar<MunicipioPublico>(SQL_MUNICIPIOS);
export const ufs = () => consultar<{ uf: string; nome_uf: string; municipios: number }>('SELECT uf,nome_uf,municipios FROM municipio_uf_vigente ORDER BY uf');

export interface RotaIss { caminho: string; tipo: 'indice' | 'uf' | 'municipio' | 'alias'; uf?: string; municipio?: MunicipioPublico; pagina: number; paginas: number; destino?: string }
export function rotasIss(): RotaIss[] {
  const rotas: RotaIss[] = [{ caminho: '/iss/', tipo: 'indice', pagina: 1, paginas: 1 }];
  const locais = municipios();
  for (const [uf, lista] of Map.groupBy(locais, m => m.uf.toLowerCase())) {
    const paginas = Math.ceil(lista.length / POR_UF);
    for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ caminho: caminhoPagina(`/iss/${uf}`, pagina), tipo: 'uf', uf, pagina, paginas });
  }
  const canonicas = new Set(locais.map(caminhoIss));
  for (const municipio of locais) {
    const caminho = caminhoIss(municipio);
    rotas.push({ caminho, tipo: 'municipio', municipio, pagina: 1, paginas: 1 });
    const alias = ALIASES_ISS[municipio.codigo_ibge];
    if (alias && !canonicas.has(`/iss/${alias}`)) rotas.push({ caminho: `/iss/${alias}`, tipo: 'alias', destino: caminho, pagina: 1, paginas: 1 });
  }
  return rotas;
}

export function fichaIss(codigo: string) {
  const municipio = consultar<Linha>('SELECT * FROM municipio_adesao_vigente WHERE codigo_ibge = ?', codigo)[0];
  if (!municipio) throw new Error(`Município IBGE ausente: ${codigo}`);
  const dados = prepararIss(consultar<LinhaIssBruta>(sqlLinhasIss(true), codigo, codigo), hoje());
  const servicos = Object.fromEntries(consultar<{ codigo: string; descricao: string }>(SQL_SERVICOS_ISS).map(l => [l.codigo, l.descricao]));
  const cidade = CIDADES_MUNICIPAIS.find(c => c.ibge === codigo);
  return { municipio, ...dados, servicos, cidade };
}

export interface RotaMunicipal { caminho: string; tipo: 'indice' | 'colecao' | 'cidade' | 'codigo' | 'correlacoes'; colecao?: 'codigo-de-servico' | 'ctiss'; cidade?: CidadeMunicipal; codigo?: string; pagina: number; paginas: number }

export function registrosMunicipais(cidade: CidadeMunicipal, codigo?: string): Linha[] {
  return consultar<Linha>(`SELECT * FROM servico_municipal WHERE codigo_ibge = ?${codigo === undefined ? '' : ' AND codigo = ?'} ORDER BY codigo, tabela, efetivo_inicio DESC, visto_em DESC, chave`, cidade.ibge, ...(codigo === undefined ? [] : [codigo]));
}

export function correlacoesMunicipais(cidade: CidadeMunicipal, codigo?: string): Linha[] {
  return consultar<Linha>(`SELECT * FROM servico_municipal_relacao WHERE codigo_ibge = ?${codigo === undefined ? '' : ' AND codigo = ?'} ORDER BY codigo, tabela, cnae_fonte, codigo_nacional, ctribnac, efetivo_inicio DESC, chave`, cidade.ibge, ...(codigo === undefined ? [] : [codigo]));
}

export function situacaoMunicipal(l: Linha): string {
  if (l.situacao_fonte === 'encerrado' || l.visto_ate) return 'Encerrado';
  return situacao(l);
}

export function rotasMunicipais(): RotaMunicipal[] {
  const rotas: RotaMunicipal[] = [{ caminho: '/nfse/', tipo: 'indice', pagina: 1, paginas: 1 }];
  for (const colecao of ['codigo-de-servico', 'ctiss'] as const) rotas.push({ caminho: `/nfse/${colecao}`, tipo: 'colecao', colecao, pagina: 1, paginas: 1 });
  for (const cidade of CIDADES_MUNICIPAIS) {
    const base = baseMunicipal(cidade);
    const grupos = Map.groupBy(registrosMunicipais(cidade), l => l.codigo!);
    const relacoes = Map.groupBy(correlacoesMunicipais(cidade), l => l.codigo!);
    const paginas = Math.max(1, Math.ceil(grupos.size / TAMANHO_MUNICIPAL));
    for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ caminho: caminhoPagina(base, pagina), tipo: 'cidade', cidade, pagina, paginas });
    const nRelacoes = Math.ceil([...relacoes.values()].reduce((n, ls) => n + ls.length, 0) / TAMANHO_MUNICIPAL);
    for (let pagina = 1; pagina <= nRelacoes; pagina++) rotas.push({ caminho: caminhoPagina(`${base}/correlacoes`, pagina), tipo: 'correlacoes', cidade, pagina, paginas: nRelacoes });
    if (cidade.fichas) {
      for (const [codigo, linhas] of grupos) {
        const paginas = Math.max(1, Math.ceil(linhas.length / TAMANHO_MUNICIPAL), Math.ceil((relacoes.get(codigo)?.length ?? 0) / TAMANHO_MUNICIPAL));
        for (let pagina = 1; pagina <= paginas; pagina++) rotas.push({ caminho: caminhoPagina(caminhoCodigoMunicipal(cidade, codigo, 0), pagina), tipo: 'codigo', cidade, codigo, pagina, paginas });
      }
    }
  }
  return rotas;
}

export function caminhosAstroIss() {
  return rotasIss().map(r => ({ params: { rota: r.caminho.slice('/iss/'.length) || undefined }, props: { r } }));
}
export function caminhosAstroMunicipais() {
  return rotasMunicipais().map(r => ({ params: { rota: r.caminho.slice('/nfse/'.length) || undefined }, props: { r } }));
}
