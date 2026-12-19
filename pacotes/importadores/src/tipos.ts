import type { Coletado, Data, DefinicaoTabela } from '@indagatrix/nucleo';

export interface Bruto {
  bytes: Uint8Array;
  url: string;
  extensao: string;
}

export interface Rejeicao {
  linha: string;
  motivo: string;
}

export interface ContextoBaixar {
  fetch: typeof fetch;
  hoje: Data;
}

export interface ContextoExtrair {
  hoje: Data;
  dadosDir: string;
}

export interface ResultadoExtracao {
  tabelas: Record<string, Coletado<any>[]>;
  rejeitados: Rejeicao[];
}

export interface Importador {
  id: string;
  nome: string;
  orgao: string;
  url: string;
  formato: string;
  ondeRoda: 'qualquer' | 'nuvem' | 'local';
  tabelas: DefinicaoTabela<any>[];
  baixar(ctx: ContextoBaixar): Promise<Bruto>;
  extrair(b: Bruto, ctx: ContextoExtrair): Promise<ResultadoExtracao>;
}
