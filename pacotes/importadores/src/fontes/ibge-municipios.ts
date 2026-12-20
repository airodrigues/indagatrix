import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { municipio } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';

export const URL_IBGE_MUNICIPIOS = 'https://servicodados.ibge.gov.br/api/v1/localidades/municipios';
const uf = z.object({ id: z.number().int(), sigla: z.string().regex(/^[A-Z]{2}$/), nome: z.string().min(1) });
const entrada = z.object({ id: z.number().int(), nome: z.string().min(1),
  microrregiao: z.object({ mesorregiao: z.object({ UF: uf }) }).nullable().optional(),
  'regiao-imediata': z.object({ 'regiao-intermediaria': z.object({ UF: uf }) }).nullable().optional() });

/** Identidades de rota derivadas da denominação atual do IBGE. */
export function slugMunicipio(nome: string): string {
  return nome.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export const importadorIbgeMunicipios: Importador = {
  id: 'ibge-municipios', nome: 'Cadastro de municípios — API de localidades', orgao: 'IBGE', url: URL_IBGE_MUNICIPIOS,
  formato: 'json', ondeRoda: 'qualquer', tabelas: [municipio],
  baixar: ctx => baixarUrl(ctx.fetch, URL_IBGE_MUNICIPIOS, { extensao: 'json' }),
  extrair: async b => {
    const lista = z.array(entrada).parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes)));
    const vistos = new Set<string>(), indices = new Set<string>();
    const coletados: Coletado<ReturnType<typeof municipio.esquema.parse>>[] = [];
    for (const m of lista) {
      const codigo_ibge = String(m.id);
      const atual = m['regiao-imediata']?.['regiao-intermediaria'].UF;
      const anterior = m.microrregiao?.mesorregiao.UF;
      const estado = atual ?? anterior;
      if (!estado || codigo_ibge.slice(0, 2) !== String(estado.id) || (atual && anterior && (atual.id !== anterior.id || atual.sigla !== anterior.sigla || atual.nome !== anterior.nome))) throw new Error(`UF divergente ou ausente no município ${codigo_ibge}`);
      if (vistos.has(codigo_ibge)) throw new Error(`município IBGE duplicado: ${codigo_ibge}`);
      const slug = slugMunicipio(m.nome);
      const chave_indice = `${estado.sigla.toLowerCase()}/${slug}`;
      if (indices.has(chave_indice)) throw new Error(`chave de índice municipal duplicada: ${chave_indice}`);
      vistos.add(codigo_ibge); indices.add(chave_indice);
      const dados = municipio.esquema.parse({ codigo_ibge, nome: m.nome, uf: estado.sigla, codigo_uf: String(estado.id), nome_uf: estado.nome, slug, chave_indice, url_fonte: URL_IBGE_MUNICIPIOS });
      // O cadastro não declara vigência legal individual; a observação é controlada pelo núcleo.
      coletados.push({ dados });
    }
    if (!coletados.length) throw new Error('cadastro IBGE de municípios vazio');
    return { tabelas: { municipio: coletados }, rejeitados: [] };
  },
};
