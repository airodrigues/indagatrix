import * as cheerio from 'cheerio';
import { dfeCampoXml,dfeEntradaXml } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip } from '../util.ts';
import { extrairCamposXsd } from './nfe-xsd.ts';
import pacotes from './nf3e-nfcom-pacotes.json' with {type:'json'};

const eventos:Record<string,string>={evCancNF3e:'110111',evCancNFCom:'110111',evCancNFGas:'110111',evCancNFAg:'110111',evVincPgto:'110300',evCancVincPgto:'110301',evCancVincPGto:'110301',
  evTributacaoSN:'412140',evCancTributacaoSN:'412141',evCancDCe:'110111',evCancNFeABI:'110111',
  evPagParcelaNFeABI:'112310',evApropCredIndNFeABI:'211310',evDesfazimAlienacNFeABI:'112320'};
const nomeEntrada=(entrada:string)=>entrada.split('/').at(-1)!.replace(/_v\d+\.\d+\.xsd$/i,'');

const modelos:Record<string,string>={nf3e:'66',nfcom:'62',nfgas:'76',nfag:'75',dce:'99',nfabi:'77'};
export function criarImportadoresXsdEnergiaComunicacao(publicacoes:typeof pacotes):Importador[]{return publicacoes.map(p=>{
  const documento=p.documento,modelo=modelos[documento];
  return {id:p.pacote.replace(/^([^-]+)-/,'$1-xsd-'),nome:`Schemas ${documento.toUpperCase()} — ${p.notas_tecnicas}`,
    orgao:'ENCAT / SVRS',url:p.url,formato:'zip',ondeRoda:'local',tabelas:[dfeCampoXml,dfeEntradaXml],
    async baixar(ctx){return baixarUrl(ctx.fetch,p.url,{extensao:'zip'});},
    async extrair(b){
      const arquivos=lerZip(b.bytes);
      const entradas=[...arquivos].filter(([nome,bytes])=>{
        if(!nome.endsWith('.xsd')||/xmldsig/i.test(nome))return false;
        const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(bytes),{xmlMode:true});
        return $.root().children().first().children().toArray().some(e=>e.name.split(':').at(-1)==='element');
      }).map(([nome])=>nome);
      const raiz=p.pacote==='dce-distribuicao'?'distdce':documento==='nfabi'?'nfeabi':documento;
      if(!entradas.some(e=>nomeEntrada(e).toLowerCase()===raiz))throw new Error(`raiz principal ausente: ${p.pacote}`);
      const campos:{dados:ReturnType<typeof dfeCampoXml.esquema.parse>}[]=[];
      const catalogo:{dados:ReturnType<typeof dfeEntradaXml.esquema.parse>}[]=[];
      for(const entrada of entradas){
        const nome=nomeEntrada(entrada),evento=eventos[nome]??'';
        const observacao=documento==='nf3e'&&/^(?:ret)?(?:envi|consReci)NF3e$/i.test(nome)
          ?'Serviço assíncrono desativado em produção em 07/10/2024, NT 2024.002 v1.01; schema publicado preservado.':'';
        const base={pacote:p.pacote,documento,modelo,variante:'',publicacao:p.publicacao,notas_tecnicas:p.notas_tecnicas,
          entrada,evento,versao_entrada:/_v(\d+\.\d+)\.xsd$/i.exec(entrada)?.[1]??'',url_fonte:p.url};
        campos.push(...extrairCamposXsd(arquivos,entrada).map(c=>({dados:dfeCampoXml.esquema.parse({...c,...base,ambiente:''})})));
        catalogo.push({dados:dfeEntradaXml.esquema.parse({...base,estado:'extraida',observacao})});
      }
      if(new Set(campos.map(c=>dfeCampoXml.chave(c.dados))).size!==campos.length)throw new Error(`identidades XSD duplicadas: ${p.pacote}`);
      return {tabelas:{dfe_campo_xml:campos,dfe_entrada_xml:catalogo},rejeitados:[]};
    },
  };
});}
export const importadoresXsdEnergiaComunicacao=criarImportadoresXsdEnergiaComunicacao(pacotes);
