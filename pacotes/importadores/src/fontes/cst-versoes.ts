import type { Coletado } from '@indagatrix/nucleo';
import { cst } from '@indagatrix/tabelas';
import { z } from 'zod';

export type LinhaCst = Coletado<ReturnType<typeof cst.esquema.parse>>;

/** Redações de uma identidade fiscal não podem ter intervalos legais sobrepostos. */
export function conferirVersoesTributarias<T extends { inicio: string }>(linhas: Coletado<T>[], identidade: (dados: T) => string): void {
  const periodos = new Map<string, Coletado<T>[]>();
  for (const l of linhas) {
    const d = l.dados;
    const k = identidade(d);
    if (!d.inicio || d.inicio !== l.vigencia_inicio || (l.vigencia_fim && (!z.iso.date().safeParse(l.vigencia_fim).success || l.vigencia_fim < d.inicio))) {
      throw new Error(`${k}: intervalo de vigência inválido`);
    }
    const anteriores = periodos.get(k) ?? [];
    for (const a of anteriores) {
      if (a.dados.inicio === d.inicio || ((!a.vigencia_fim || a.vigencia_fim >= d.inicio) && (!l.vigencia_fim || l.vigencia_fim >= a.dados.inicio))) {
        throw new Error(`${k}: chave repetida ou sobreposição de vigências`);
      }
    }
    anteriores.push(l);
    periodos.set(k, anteriores);
  }
}

export function conferirVersoesCst(linhas: LinhaCst[]): void {
  conferirVersoesTributarias(linhas, (d) => `CST ${d.sistema}+${d.tabela}+${d.codigo}`);
}
