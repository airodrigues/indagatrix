import { importadorAnvisaCmed } from './fontes/anvisa-cmed.ts';
import { importadorCamexTec } from './fontes/camex-tec.ts';
import { importadorConfazCest } from './fontes/confaz-cest.ts';
import { importadorGecexCorrelacao } from './fontes/gecex-correlacao.ts';
import { importadorAtributosDuimp } from './fontes/siscomex-atributos-duimp.ts';
import { importadorGecexLessin } from './fontes/gecex-lessin.ts';
import { importadorGecexRegimeTarifario } from './fontes/gecex-regime-tarifario.ts';
import { importadorNfeUtrib } from './fontes/nfe-utrib.ts';
import { importadorSiscomexNcm } from './fontes/siscomex-ncm.ts';
import { importadorManual, type DefinicaoManual } from './manual.ts';
import { manuaisDoGrupo1 } from './manuais.ts';
import type { Importador } from './tipos.ts';

/** Planilhas manuais registradas. `pnpm modelos` gera um modelo para cada. */
export const manuais: DefinicaoManual<any>[] = [...manuaisDoGrupo1];

/** Importadores registrados (fontes oficiais + manuais), na ordem do plano. */
export const importadores: Importador[] = [importadorSiscomexNcm, importadorCamexTec, importadorConfazCest, importadorNfeUtrib, importadorGecexLessin, importadorGecexCorrelacao, importadorAtributosDuimp, importadorGecexRegimeTarifario, importadorAnvisaCmed, ...manuais.map(importadorManual)];
