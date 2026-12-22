import { consultarContextoFiscal } from '@indagatrix/base';
import type { EntradaContextoFiscal } from '@indagatrix/nucleo/contexto-fiscal';
import { base } from './dados.ts';

/** Entrada local utilizada pelo Astro; o contrato não cria uma API pública durante o desenvolvimento. */
export function consultarContextoNoSite(entrada:EntradaContextoFiscal){
  return consultarContextoFiscal(base(),entrada);
}
