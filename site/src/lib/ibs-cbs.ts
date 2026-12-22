import { consultar, hoje } from './dados.ts';
import { data } from './formato.ts';

export type ParametroIbsCbs = {
  codigo:string;tributo:string;esfera:string;natureza:string;descricao:string;valor:string;unidade:string;
  inicio:string;fim:string;dispositivo:string;texto_fonte:string;url_fonte:string;visto_em:string;visto_ate:string;
};
export { ROTA_ALIQUOTAS_IBS_CBS } from '@indagatrix/base';

export function parametrosIbsCbs():ParametroIbsCbs[] {
  return consultar<ParametroIbsCbs>("SELECT * FROM ibs_cbs_parametro WHERE visto_ate='' ORDER BY inicio,tributo,esfera,natureza,codigo");
}

export function aliquotasIbsCbs():ParametroIbsCbs[] {
  return parametrosIbsCbs().filter(p=>p.natureza==='aliquota-nominal'||p.natureza==='aliquota-referencia');
}

export const NATUREZA_IBS_CBS:Record<string,string>={
  'aliquota-nominal':'Alíquota nominal','aliquota-referencia':'Alíquota de referência','redutor':'Redutor percentual',
  'redutor-transicao':'Redutor em pontos percentuais','proporcao':'Proporção','dispensa':'Dispensa condicionada',
  'criterio':'Critério legal','extincao':'Extinção',
};
export function valorParametro(p:ParametroIbsCbs):string {
  if(!p.valor)return 'Consultar dispositivo';
  return p.valor.replace('.',',')+(p.unidade==='%'?'%':p.unidade==='p.p.'?' p.p.':'');
}
export function periodoParametro(p:ParametroIbsCbs):string {
  return [p.inicio?data(p.inicio):'Início não informado',p.fim?data(p.fim):'em diante'].join(' — ');
}
export function situacaoParametro(p:ParametroIbsCbs):string {
  const dia=hoje();
  return p.inicio>dia?'Futuro':p.fim&&p.fim<dia?'Encerrado':'Vigente';
}
