import { z } from 'zod';
import type { DefinicaoTabela } from '@indagatrix/nucleo';

export const ncm8 = z.string().regex(/^\d{8}$/, 'NCM de 8 dígitos');
export const digitos = (min: number, max: number) => z.string().regex(new RegExp(`^\\d{${min},${max}}$`), `de ${min} a ${max} dígitos`);
export const aliquota = z.string().regex(/^(\d+(\.\d+)?)?$/, 'alíquota ≥ 0 com ponto decimal');
export const texto = z.string();

/** Monta uma DefinicaoTabela de colunas texto; `formas` refina colunas específicas. */
export function definir<C extends string>(o: {
  nome: string;
  campos: readonly C[];
  chave: (r: Record<C, string>) => string;
  formas?: Partial<Record<C, z.ZodType<string>>>;
  limiteEncolhimento?: number;
}): DefinicaoTabela<Record<C, string>> {
  const forma = Object.fromEntries(o.campos.map((c) => [c, o.formas?.[c] ?? texto])) as Record<C, z.ZodType<string>>;
  return {
    nome: o.nome,
    arquivo: () => `${o.nome}.csv`,
    campos: [...o.campos],
    esquema: z.object(forma) as unknown as z.ZodType<Record<C, string>>,
    chave: o.chave,
    ...(o.limiteEncolhimento !== undefined ? { limiteEncolhimento: o.limiteEncolhimento } : {}),
  };
}
