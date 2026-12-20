import * as cheerio from 'cheerio';
import { dfeCampoXml,dfeEntradaXml } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip } from '../util.ts';
import { extrairCamposXsd } from './nfe-xsd.ts';
import type { DocumentoTransporte } from './mdfe-bpe-moc.ts';
import pacotes from './mdfe-bpe-pacotes.json' with {type:'json'};

const nomeEntrada=(entrada:string)=>entrada.split('/').at(-1)!.replace(/_v\d+\.\d+\.xsd$/i,'');
// Os nomes dos schemas e os códigos são declarados nas páginas de eventos específicos do MOC.
const eventos:Record<DocumentoTransporte,Record<string,string>>={
  mdfe:{evCancMDFe:'110111',evEncMDFe:'110112',evIncCondutorMDFe:'110114',evInclusaoDFeMDFe:'110115',
    evPagtoOperMDFe:'110116',evConfirmaServMDFe:'110117',evAlteracaoPagtoServMDFe:'110118'},
  bpe:{evCancBPe:'110111',evNaoEmbBPe:'110115',evAlteracaoPoltrona:'110116',evExcessoBagagem:'110117',evFornecNaoRealizBPe:'112140',
    evAjusteBPeTA:'112130',evVincPgto:'110300',evCancVincPgto:'110301',evTributacaoSN:'412140',evCancTributacaoSN:'412141',
    evConfirmacaoEmb:'110130',evCancConfirmacaoEmb:'110131'},
};
export function varianteEntradaTransporte(doc:DocumentoTransporte,entrada:string) {
  const nome=nomeEntrada(entrada).toLowerCase();
  if(doc==='mdfe') {
    const modal=/^mdfemodal(rodoviario|aereo|ferroviario|aquaviario)$/.exec(nome);
    return modal?.[1]??'';
  }
  if(['bpe','procbpe'].includes(nome)) return 'regular';
  if(['bpetm','procbpetm'].includes(nome)) return 'tm';
  if(['bpeta','procbpeta','evajustebpeta'].includes(nome)) return 'ta';
  if(['evconfirmacaoemb','evcancconfirmacaoemb','evfornecnaorealizbpe'].includes(nome)) return 'regular/ta';
  return '';
}

export const importadoresXsdTransporte:Importador[]=pacotes.map(p=>{
  const documento=p.documento as DocumentoTransporte,modelo=documento==='mdfe'?'58':'63';
  return {id:p.pacote.replace(/^(mdfe|bpe)-/,'$1-xsd-'),nome:`Schemas ${documento.toUpperCase()} — ${p.notas_tecnicas}`,
    orgao:'ENCAT / SVRS',url:p.url,formato:'zip',ondeRoda:'local',tabelas:[dfeCampoXml,dfeEntradaXml],
    async baixar(ctx) {return baixarUrl(ctx.fetch,p.url,{extensao:'zip'});},
    async extrair(b) {
      const arquivos=lerZip(b.bytes);
      const entradas=[...arquivos].filter(([nome,bytes])=>{
        if(!nome.endsWith('.xsd')||/xmldsig/i.test(nome))return false;
        const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(bytes),{xmlMode:true});
        return $.root().children().first().children().toArray().some(e=>e.name.split(':').at(-1)==='element');
      }).map(([nome])=>nome);
      if(!entradas.length||p.pacote!=='mdfe-distribuicao'&&!entradas.some(e=>nomeEntrada(e).toLowerCase()===documento)) throw new Error(`raiz principal ausente em ${p.pacote}`);
      const campos: {dados:ReturnType<typeof dfeCampoXml.esquema.parse>}[]=[];
      const catalogo: {dados:ReturnType<typeof dfeEntradaXml.esquema.parse>}[]=[];
      for(const entrada of entradas) {
        const evento=eventos[documento][nomeEntrada(entrada)]??'';
        const base={pacote:p.pacote,documento,modelo,variante:varianteEntradaTransporte(documento,entrada),publicacao:p.publicacao,
          notas_tecnicas:p.notas_tecnicas,entrada,evento,versao_entrada:/_v(\d+\.\d+)\.xsd$/i.exec(entrada)?.[1]??'',url_fonte:p.url};
        // Dois ZIPs históricos contêm um retorno v1.00 cujo include não integra o próprio pacote.
        if(['mdfe-300b','mdfe-2023-002'].includes(p.pacote)&&entrada.endsWith('/retConsMDFeNaoEnc_v1.00.xsd')&&sha256(b.bytes)===p.hash_reconhecimento) {
          const dependencia=entrada.replace(/retConsMDFeNaoEnc_v1\.00\.xsd$/,'consMDFeNaoEncTiposBasico_v1.00.xsd');
          if(!arquivos.has(dependencia)) {
            catalogo.push({dados:dfeEntradaXml.esquema.parse({...base,estado:'dependencia-ausente',observacao:`include não publicado no ZIP: ${dependencia}`})});
            continue;
          }
        }
        const extraidos=extrairCamposXsd(arquivos,entrada);
        campos.push(...extraidos.map(c=>({dados:dfeCampoXml.esquema.parse({...c,...base,ambiente:''})})));
        catalogo.push({dados:dfeEntradaXml.esquema.parse({...base,estado:'extraida',observacao:''})});
      }
      if(new Set(campos.map(c=>dfeCampoXml.chave(c.dados))).size!==campos.length)throw new Error(`identidades XSD duplicadas: ${p.pacote}`);
      return {tabelas:{dfe_campo_xml:campos,dfe_entrada_xml:catalogo},rejeitados:[]};
    },
  };
});
