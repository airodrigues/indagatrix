import { importadorCamexTec } from './fontes/camex-tec.ts';
import { importadorSiscomexNcm } from './fontes/siscomex-ncm.ts';
import { importadorManual, type DefinicaoManual } from './manual.ts';
import type { Importador } from './tipos.ts';

/** Planilhas manuais registradas. `pnpm modelos` gera um modelo para cada. */
export const manuais: DefinicaoManual<any>[] = [];

/** Importadores registrados (fontes oficiais + manuais), na ordem do plano. */
export const importadores: Importador[] = [importadorSiscomexNcm, importadorCamexTec, ...manuais.map(importadorManual)];
