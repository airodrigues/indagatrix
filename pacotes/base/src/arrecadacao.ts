import type { DatabaseSync } from 'node:sqlite';

export const ANEXOS_SIMPLES = [
  { codigo: 'I', nome: 'Comércio' },
  { codigo: 'II', nome: 'Indústria' },
  { codigo: 'III', nome: 'Locação de bens móveis e serviços' },
  { codigo: 'IV', nome: 'Serviços do § 5º-C do art. 18' },
  { codigo: 'V', nome: 'Serviços do § 5º-I do art. 18' },
] as const;
export const caminhoAnexoSimples = (codigo: string) => `/simples-nacional/anexo-${codigo.toLowerCase()}`;
export const caminhoReceitaGnre = (codigo: string) => `/gnre/receita/${codigo}`;
export const ROTA_ALIQUOTAS_IBS_CBS = '/reforma/aliquotas';
export type ReceitaGnre = { codigo: string; descricao: string; url_fonte: string };
export const receitasGnreBase = (db: DatabaseSync) => db.prepare("SELECT codigo, descricao, url_fonte FROM gnre_receita WHERE visto_ate = '' ORDER BY codigo").all() as ReceitaGnre[];
