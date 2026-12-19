import { importadorManual, type DefinicaoManual } from './manual.ts';
import type { Importador } from './tipos.ts';

/** Planilhas manuais registradas (Tarefa 8). `pnpm modelos` gera um modelo para cada. */
export const manuais: DefinicaoManual<any>[] = [];

/** Importadores registrados (fontes oficiais + manuais). */
export const importadores: Importador[] = [...manuais.map(importadorManual)];
