import { consultar } from './dados.ts';

export const ANEXOS_SIMPLES = [
  {codigo:'I',nome:'Comércio'},
  {codigo:'II',nome:'Indústria'},
  {codigo:'III',nome:'Locação de bens móveis e serviços'},
  {codigo:'IV',nome:'Serviços do § 5º-C do art. 18'},
  {codigo:'V',nome:'Serviços do § 5º-I do art. 18'},
] as const;

type Celula = {texto:string;colspan:number;rowspan:number};
type Tabela = {anexo:string;tipo:'aliquotas'|'partilha';titulo:string;inicio:string;fim:string;linhas:string;redacao:string;url_fonte:string;ato:string};

export const rotasSimples = () => ['/simples-nacional/', ...ANEXOS_SIMPLES.map(a=>`/simples-nacional/anexo-${a.codigo.toLowerCase()}`)];

export function tabelasSimples(anexo:string) {
  return consultar<Tabela>('SELECT anexo,tipo,titulo,inicio,fim,linhas,redacao,url_fonte,ato FROM simples_anexo WHERE anexo=? AND visto_ate=\'\' ORDER BY inicio,tipo',anexo)
    .map(t=>({...t,celulas:JSON.parse(t.linhas) as Celula[][]}));
}

export function sublimitesSimples() {
  return consultar<{uf:string;valor:string;tributos:string;inicio:string;fim:string;ato:string;url_fonte:string}>(
    "SELECT uf,valor,tributos,inicio,fim,ato,url_fonte FROM simples_sublimite WHERE visto_ate='' ORDER BY inicio DESC,uf");
}
