import { ESTADOS_DARF, SQL_DARF, resumoDarf, type LinhaDarf } from '@indagatrix/base';
import { consultar } from './dados.ts';

export const PORTAL_DARF = 'https://siefreceitas.receita.economia.gov.br/codigos-de-receita-de-tributos-e-contribuicoes-darf-';
export const LIMITE_DARF = 100;
type Fundamento = { sequencial:string; numero:string; tipo:string; data:string; orgaos:string; texto:string; url_fonte:string; visto_em:string; visto_ate:string };

export function catalogoDarf() {
  return [...Map.groupBy(consultar<LinhaDarf>(SQL_DARF,'',''),l=>l.codigo).values()].map(resumoDarf);
}

export function fichaDarf(codigo:string) {
  return consultar<LinhaDarf>(SQL_DARF,codigo,codigo).map(l => {
    const fundamentos = consultar<Fundamento>(`SELECT DISTINCT f.sequencial,f.numero,f.tipo,f.data,f.orgaos,f.texto,f.url_fonte,f.visto_em,f.visto_ate
      FROM darf_receita_fundamento r JOIN darf_fundamento f ON f.sequencial=r.sequencial
      WHERE r.receita_chave=? AND ((?='' AND r.visto_ate='' AND f.visto_ate='') OR
      (?<>'' AND r.visto_em<? AND (r.visto_ate='' OR r.visto_ate>?) AND f.visto_em<? AND (f.visto_ate='' OR f.visto_ate>?)
      AND (r.visto_ate='' OR f.visto_em<r.visto_ate) AND (f.visto_ate='' OR r.visto_em<f.visto_ate)))
      ORDER BY f.data,f.sequencial,f.visto_em`,l.chave,l.visto_ate,l.visto_ate,l.visto_ate,l.visto_em,l.visto_ate,l.visto_em);
    return {...l,estado:ESTADOS_DARF[l.ordem]!,fundamentos};
  });
}

export function orgaosDarf(json:string):string {
  return (JSON.parse(json) as {nome:string}[]).map(o=>o.nome).join(' · ');
}

export type RotaDarf = {caminho:string;tipo:'lista'|'ficha';codigo?:string;pagina:number;paginas:number};
export function rotasDarf():RotaDarf[] {
  const codigos=catalogoDarf(),paginas=Math.max(1,Math.ceil(codigos.length/LIMITE_DARF));
  return [...Array.from({length:paginas},(_,i)=>({caminho:i===0?'/darf/':`/darf/pagina/${i+1}`,tipo:'lista' as const,pagina:i+1,paginas})),...codigos.map(c=>({caminho:`/darf/${c.codigo}`,tipo:'ficha' as const,codigo:c.codigo,pagina:1,paginas:1}))];
}
