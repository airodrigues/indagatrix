import type { Coletado, Data, DefinicaoTabela } from '@indagatrix/nucleo';

/** Lançado por `baixar` quando a fonte ainda não existe (ex.: planilha manual não preenchida). */
export class ErroSemFonte extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroSemFonte';
  }
}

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
  guardarBrutoAuxiliar?: (id: string, hash: string, bruto: Bruto) => void;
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
  /** Registro diário separado para partições de grande volume. */
  atualizacaoSeparada?: string;
  /** Preserva na origem a URL do documento aceito, quando descoberta a cada coleta. */
  usarUrlBruto?: boolean;
  fixtureOpcional?: boolean;
  baixar(ctx: ContextoBaixar): Promise<Bruto>;
  extrair(b: Bruto, ctx: ContextoExtrair): Promise<ResultadoExtracao>;
}
