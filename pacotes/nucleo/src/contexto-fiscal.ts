import { z } from 'zod';

export const TIPOS_CENTRAIS_FISCAIS=['ncm','cest','cfop','nbs','lc116','ctribnac','cindop','cst','cclasstrib','cbenef','uf','tipi-aliquota','tec-aliquota','is-ncm','anexo-lc214','anexo-tecnico','regra-dfe'] as const;
export type TipoCentralFiscal=typeof TIPOS_CENTRAIS_FISCAIS[number];
const uf=z.enum(['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO']);
const sistema=z.enum(['icms','csosn','ipi','pis','cofins','ibs-cbs']);

export interface EntradaContextoFiscal {
  tipo:TipoCentralFiscal;
  codigo:string;
  data:string;
  uf?:string;
  origem?:string;
  destino?:string;
  produto?:string;
  ex?:string;
  operacao?:string;
  regime?:string;
  sistema?:string;
  documento?:string;
}
export type ContextoFiscal=EntradaContextoFiscal;

function digitosCodigo(codigo:string,tamanho:number):string {
  if(!/^[\d.]+$/.test(codigo))throw new Error('Código fiscal inválido');
  return z.string().regex(new RegExp(`^\\d{${tamanho}}$`)).parse(codigo.replaceAll('.',''));
}

/** Normalização da identidade, sem inferir regime, operação ou alíquota. */
export function normalizarContextoFiscal(e:EntradaContextoFiscal):ContextoFiscal {
  const tipo=z.enum(TIPOS_CENTRAIS_FISCAIS).parse(e.tipo);
  const data=z.iso.date().parse(e.data);
  const ufConsulta=e.uf===undefined?undefined:uf.parse(e.uf.trim().toUpperCase());
  let codigo=e.codigo.trim();
  switch(tipo){
    case 'ncm':case 'is-ncm':codigo=digitosCodigo(codigo,8);break;
    case 'cest':codigo=digitosCodigo(codigo,7);break;
    case 'nbs':codigo=digitosCodigo(codigo,9);break;
    case 'cfop':codigo=digitosCodigo(codigo,4);break;
    case 'ctribnac':case 'cindop':case 'cclasstrib':codigo=digitosCodigo(codigo,6);break;
    case 'lc116':{
      const m=/^(\d{1,2})[.-](\d{2})$/.exec(codigo);
      if(!m)throw new Error('Item LC 116 inválido');
      codigo=m[1]!.padStart(2,'0')+'.'+m[2];break;
    }
    case 'cst':
      sistema.parse(e.sistema);
      codigo=z.string().regex(/^\d{2,3}$/).parse(codigo);break;
    case 'cbenef':
      if(!ufConsulta)throw new Error('UF obrigatória para cBenef');
      codigo=z.string().regex(/^[A-Z0-9]+$/).parse(codigo.toUpperCase());break;
    case 'uf':
      codigo=uf.parse(codigo.toUpperCase());
      if(ufConsulta&&ufConsulta!==codigo)throw new Error('UF de consulta distinta da identidade central');
      break;
    case 'tipi-aliquota':case 'tec-aliquota':
      codigo=codigo.replace(',','.').toUpperCase();
      if(!(tipo==='tipi-aliquota'&&codigo==='NT'))codigo=z.string().regex(/^\d+(?:\.\d+)?$/).parse(codigo);
      break;
    case 'anexo-lc214':codigo=z.enum(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII']).parse(codigo.toUpperCase());break;
    case 'anexo-tecnico':codigo=z.string().regex(/^\d{1,5}$/).parse(codigo);break;
    case 'regra-dfe':
      codigo=z.string().regex(/^[A-Z0-9][A-Z0-9.\-]*$/).parse(codigo.toUpperCase());break;
  }
  const produto=e.produto===undefined?undefined:digitosCodigo(e.produto,8);
  if(produto&&(tipo==='ncm'||tipo==='is-ncm')&&produto!==codigo)throw new Error('Produto distinto da NCM central');
  return {tipo,codigo,data,uf:tipo==='uf'?codigo:ufConsulta,origem:e.origem===undefined?undefined:uf.parse(e.origem.trim().toUpperCase()),
    destino:e.destino===undefined?undefined:uf.parse(e.destino.trim().toUpperCase()),produto,
    ex:e.ex===undefined?undefined:z.string().regex(/^\d{2,3}$/).parse(e.ex),operacao:e.operacao?.trim()||undefined,regime:e.regime?.trim()||undefined,
    sistema:tipo==='cst'?sistema.parse(e.sistema):undefined,
    documento:tipo==='regra-dfe'?z.enum(['nfe','cte','bpe','dce','mdfe','nf3e','nfabi','nfag','nfcom','nfgas','nfse','nfsvia']).parse(e.documento?.toLowerCase()):undefined};
}

export const chaveContextoFiscal=(e:EntradaContextoFiscal):string=>JSON.stringify(normalizarContextoFiscal(e));
