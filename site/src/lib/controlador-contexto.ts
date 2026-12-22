import { chaveContextoFiscal, normalizarContextoFiscal, type ContextoFiscal, type EntradaContextoFiscal } from '@indagatrix/nucleo/contexto-fiscal';
import type { ResultadoContextoFiscal } from '@indagatrix/base';

export type EstadoConsultaFiscal=
  | {situacao:'inicial'}
  | {situacao:'carregando';contexto:ContextoFiscal}
  | {situacao:'pronto';contexto:ContextoFiscal;resultado:ResultadoContextoFiscal}
  | {situacao:'erro';contexto:ContextoFiscal;mensagem:string};

/** Um controlador por interface. A resposta de uma seleção substituída jamais atualiza a seleção atual. */
export function criarControladorContexto(carregar:(contexto:ContextoFiscal)=>Promise<ResultadoContextoFiscal>){
  let estado:EstadoConsultaFiscal={situacao:'inicial'};
  let sequencia=0;
  return {
    estado:()=>estado,
    async selecionar(entrada:EntradaContextoFiscal):Promise<ResultadoContextoFiscal|undefined>{
      const contexto=normalizarContextoFiscal(entrada);
      const chave=chaveContextoFiscal(contexto);
      const atual=++sequencia;
      estado={situacao:'carregando',contexto};
      try{
        const resultado=await carregar(contexto);
        if(atual!==sequencia)return undefined;
        if(resultado.chave!==chave||chaveContextoFiscal(resultado.contexto)!==chave)throw new Error('Resposta pertence a outro contexto fiscal');
        estado={situacao:'pronto',contexto,resultado};
        return resultado;
      }catch(e){
        if(atual===sequencia)estado={situacao:'erro',contexto,mensagem:e instanceof Error?e.message:String(e)};
        return undefined;
      }
    },
  };
}
