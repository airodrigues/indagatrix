import { diaAnterior, type Data } from './datas.ts';
import { CAMPOS_CONTROLE, LIMITE_ENCOLHIMENTO_PADRAO, type Controle, type DefinicaoTabela } from './tabela.ts';

export type Registro<T> = Controle & T;

export interface Coletado<T> {
  dados: T;
  vigencia_inicio?: Data;
  vigencia_fim?: Data;
  ato?: string;
}

export interface Diff {
  tabela: string;
  incluidos: string[];
  alterados: { chave: string; campos: string[] }[];
  excluidos: string[];
  reabertos: string[];
}

export class ErroEncolhimento extends Error {
  readonly tabela: string;
  readonly antes: number;
  readonly depois: number;
  constructor(tabela: string, antes: number, depois: number) {
    super(`${tabela}: a coleta trouxe ${depois} registros contra ${antes} em vigor (encolhimento acima do limite)`);
    this.name = 'ErroEncolhimento';
    this.tabela = tabela;
    this.antes = antes;
    this.depois = depois;
  }
}

const CAMPOS_DECLARADOS = ['ato', 'vigencia_inicio', 'vigencia_fim'] as const;

function comparar(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function ordenar<T>(registros: Registro<T>[]): Registro<T>[] {
  return registros.sort(
    (a, b) =>
      comparar(a.chave, b.chave) ||
      comparar(a.visto_em, b.visto_em) ||
      // no mesmo dia, a versão fechada vem antes da aberta
      (a.visto_ate === '' ? 1 : 0) - (b.visto_ate === '' ? 1 : 0),
  );
}

/**
 * Aplica uma coleta sobre as versões atuais de uma tabela (spec 5.2).
 * Não altera `atuais`; devolve a nova lista ordenada e o diff.
 */
export function aplicarColeta<T extends Record<string, string>>(
  def: DefinicaoTabela<T>,
  atuais: Registro<T>[],
  coletados: Coletado<T>[],
  hoje: Data,
  fonte: string,
): { registros: Registro<T>[]; diff: Diff } {
  const registros: Registro<T>[] = atuais.map((r) => ({ ...r }));
  const abertas = new Map<string, Registro<T>>();
  const conhecidas = new Set<string>();
  for (const r of registros) {
    conhecidas.add(r.chave);
    if (r.visto_ate === '') abertas.set(r.chave, r);
  }

  const limite = def.limiteEncolhimento ?? LIMITE_ENCOLHIMENTO_PADRAO;
  if (abertas.size > 0 && coletados.length < (1 - limite) * abertas.size) {
    throw new ErroEncolhimento(def.nome, abertas.size, coletados.length);
  }

  const diff: Diff = { tabela: def.nome, incluidos: [], alterados: [], excluidos: [], reabertos: [] };
  const vistas = new Set<string>();

  for (const c of coletados) {
    const chave = def.chave(c.dados);
    if (vistas.has(chave)) throw new Error(`${def.nome}: chave duplicada na coleta: ${chave}`);
    vistas.add(chave);

    const novo = {
      chave,
      vigencia_inicio: c.vigencia_inicio ?? '',
      vigencia_fim: c.vigencia_fim ?? '',
      ato: c.ato ?? '',
      visto_em: hoje,
      visto_ate: '',
      fonte,
    } as Registro<T>;
    for (const campo of def.campos) (novo as Record<string, string>)[campo] = c.dados[campo] ?? '';

    const aberta = abertas.get(chave);
    if (aberta) {
      const mudaram = [...def.campos, ...CAMPOS_DECLARADOS].filter(
        (campo) => ((aberta as Record<string, string>)[campo] ?? '') !== ((novo as Record<string, string>)[campo] ?? ''),
      );
      if (mudaram.length === 0) continue;
      aberta.visto_ate = hoje;
      if (!def.preservarVigenciaDeclarada && novo.vigencia_inicio && !aberta.vigencia_fim) aberta.vigencia_fim = diaAnterior(novo.vigencia_inicio);
      registros.push(novo);
      diff.alterados.push({ chave, campos: mudaram });
    } else {
      registros.push(novo);
      (conhecidas.has(chave) ? diff.reabertos : diff.incluidos).push(chave);
    }
  }

  for (const [chave, aberta] of abertas) {
    if (vistas.has(chave)) continue;
    aberta.visto_ate = hoje;
    diff.excluidos.push(chave);
  }

  for (const lista of [diff.incluidos, diff.excluidos, diff.reabertos]) lista.sort(comparar);
  diff.alterados.sort((a, b) => comparar(a.chave, b.chave));
  return { registros: ordenar(registros), diff };
}

/** Intervalo efetivo de uma versão: o declarado pelo ato ou, na falta, o observado pelas coletas. */
export function efetivo(r: Controle): { inicio: Data; fim: Data | '' } {
  return {
    inicio: r.vigencia_inicio || r.visto_em,
    fim: r.vigencia_fim || (r.visto_ate ? diaAnterior(r.visto_ate) : ''),
  };
}

export function vigenteEm<T>(registros: Registro<T>[], d: Data): Registro<T>[] {
  return registros.filter((r) => {
    const e = efetivo(r);
    return e.inicio <= d && (e.fim === '' || d <= e.fim);
  });
}

export function proximaVersao<T>(registros: Registro<T>[], chave: string, d: Data): Registro<T> | undefined {
  let melhor: Registro<T> | undefined;
  for (const r of registros) {
    if (r.chave !== chave) continue;
    const { inicio, fim } = efetivo(r);
    if (fim && fim < inicio) continue;
    if (inicio > d && (!melhor || inicio < efetivo(melhor).inicio)) melhor = r;
  }
  return melhor;
}


