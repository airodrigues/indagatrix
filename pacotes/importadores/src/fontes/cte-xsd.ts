import * as cheerio from 'cheerio';
import { cteCampoXml } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip } from '../util.ts';
import { extrairCamposXsd } from './nfe-xsd.ts';

const pacotes = [
  {id:'400',pacote:'PL_CTe_400',arquivo:'PL_CTe_400.zip',publicacao:'2023-04-28',notas_tecnicas:'MOC 4.00; NT 2023.001'},
  {id:'2026-001',pacote:'NT2026.001-1.01c-corr2',arquivo:'PL_CTe_400_NT2026.001 RTC_VincPgto_1.01c_corr_2.zip',publicacao:'2026-08-21',notas_tecnicas:'NT 2026.001 v1.01c, correção 2'},
  {id:'2026-002',pacote:'NT2026.002-1.01-corr2',arquivo:'PL_CTe_400_NT2026.002 RTC_1.01_corr_2.zip',publicacao:'2026-08-21',notas_tecnicas:'NT 2026.002 v1.01, correção 2'},
  {id:'2026-004',pacote:'NT2026.004-1.02',arquivo:'PL_CTe_400_NT2026.004 RTC_1.02.zip',publicacao:'2026-12-02',notas_tecnicas:'NT 2026.004 v1.02'},
  {id:'2026-005',pacote:'NT2026.005-1.01',arquivo:'PL_CTe_400_NT2026.005 RTC SN_1.01.zip',publicacao:'2026-12-02',notas_tecnicas:'NT 2026.005 v1.01'},
] as const;

// Identificadores e modelos declarados em RecepcaoEventosEspecificos e no MOC.
const eventos:Record<string,[string,string]> = {
  evEPECCTe:['110113','57'],evCancCTe:['110111','57/64/67'],evRegMultimodal:['110160','57'],
  evCCeCTe:['110110','57/67'],evPrestDesacordo:['610110','57/67'],evCancPrestDesacordo:['610111','57/67'],
  evCECTe:['110180','57'],evCancCECTe:['110181','57'],evIECTe:['110190','57'],evCancIECTe:['110191','57'],
  evVincPgto:['110300','57/67'],evCancVincPgto:['110301','57/67'],evApropriaCredPres:['211110','57'],
  evEstornoApropCredPres:['211111','57'],evTributacaoSN:['412140','57/67'],evCancTributacaoSN:['412141','57/67'],
  evGTV:['110170','67'],
};
const nomeEntrada=(entrada:string)=>entrada.split('/').at(-1)!.replace(/_v\d+\.\d+\.xsd$/,'');
export function modelosEntradaCte(entrada:string) {
  const nome=nomeEntrada(entrada);
  if(eventos[nome]) return eventos[nome]![1];
  if(/^(?:cteOS|procCTeOS|retCTeOS|cteModalRodoviarioOS)$/.test(nome)) return '67';
  if(/^(?:GTVe|procGTVe|retGTVe)$/.test(nome)) return '64';
  if(/^(?:cte|cteSimp|procCTe|procCTeSimp|retCTe|retCTeSimp|cteModal\w+|cteMultiModal)$/.test(nome)) return '57';
  if(/^(?:consSitCTe|retConsSitCTe|consStatServCTe|retConsStatServCTe|eventoCTe|retEventoCTe|procEventoCTe)$/.test(nome)) return '57/64/67';
  return '';
}

export const importadoresCteXsd:Importador[] = pacotes.map(p=>{
  const url='https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?'+new URLSearchParams({sistema:'CTE',tipoArquivo:'2',nomeArquivo:p.arquivo});
  return {id:`cte-xsd-${p.id}`,nome:`Schemas CT-e/CT-e OS/GTV-e ${p.pacote}`,orgao:'ENCAT / SVRS',url,formato:'zip',ondeRoda:'local',tabelas:[cteCampoXml],
    async baixar(ctx) { return baixarUrl(ctx.fetch,url,{extensao:'zip'}); },
    async extrair(b) {
      const arquivos=lerZip(b.bytes);
      const entradas=[...arquivos].filter(([nome,bytes])=>{
        if(!nome.endsWith('.xsd')||nomeEntrada(nome).startsWith('xmldsig')) return false;
        const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(bytes),{xmlMode:true});
        return $.root().children().first().children().toArray().some(e=>e.name.split(':').at(-1)==='element');
      }).map(([nome])=>nome);
      for(const nome of ['cte','cteOS','GTVe']) if(!entradas.some(e=>nomeEntrada(e)===nome)) throw new Error(`entrada ${nome} ausente em ${p.pacote}`);
      const dados=entradas.flatMap(entrada=>{
        const evento=eventos[nomeEntrada(entrada)]?.[0] ?? '';
        const modelos=modelosEntradaCte(entrada);
        const versao_entrada=/_v(\d+\.\d+)\.xsd$/.exec(entrada)?.[1] ?? '';
        return extrairCamposXsd(arquivos,entrada).map(c=>({dados:cteCampoXml.esquema.parse({...c,pacote:p.pacote,publicacao:p.publicacao,notas_tecnicas:p.notas_tecnicas,ambiente:'',entrada,evento,versao_entrada,url_fonte:url,modelos})}));
      });
      if(new Set(dados.map(c=>cteCampoXml.chave(c.dados))).size!==dados.length) throw new Error(`identidades XSD duplicadas: ${p.pacote}`);
      return {tabelas:{cte_campo_xml:dados},rejeitados:[]};
    },
  };
});
