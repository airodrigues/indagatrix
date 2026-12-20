import * as cheerio from 'cheerio';
import { dfeCampoXml,dfeEntradaXml } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip } from '../util.ts';
import { extrairCamposXsd } from './nfe-xsd.ts';
import publicacoes from './nfse-xsd-publicacoes.json' with {type:'json'};

// As duas cópias conferidas do XMLDSig trazem a declaração DTD de W3C, sem referências a entidades no schema.
const hashesDsig=new Set(['49848f732663aecb618d72ad6130c5c3240f0a10f3a1a8544b7d48a6c726046f',publicacoes.dependencia.hash]);
export function dsigSemDtd(bytes:Uint8Array):Uint8Array{
  if(!hashesDsig.has(sha256(bytes)))throw new Error('dependência XMLDSig alterada');
  const original=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
  const schema=original.replace(/<!DOCTYPE schema[\s\S]*?\]>/,'');
  if(schema===original||/<!DOCTYPE|<!ENTITY|&(?!amp;|lt;|gt;|apos;|quot;|#\d+;|#x[0-9a-f]+;)[\w.-]+;/i.test(schema))throw new Error('DTD XMLDSig não reconhecida');
  return Buffer.from(schema,'utf8');
}

export const importadoresXsdNfse:Importador[]=publicacoes.pacotes.map(p=>{
  const abrasf=p.documento==='nfse-abrasf',id=abrasf?'nfse-abrasf-xsd-204':p.pacote.replace(/^([^-]+)-/,'$1-xsd-');
  return {id,nome:`Schemas ${p.documento} — ${p.nome}`,orgao:abrasf?'ABRASF':'SE/CGNFS-e',url:p.url,formato:abrasf?'json':'zip',ondeRoda:'local',tabelas:[dfeCampoXml,dfeEntradaXml],
    async baixar(ctx){
      const zip=await baixarUrl(ctx.fetch,p.url,{extensao:'zip'});
      if(!abrasf)return zip;
      const dep=await baixarUrl(ctx.fetch,publicacoes.dependencia.url,{extensao:'xsd'});
      ctx.guardarBrutoAuxiliar?.('nfse-abrasf-dependencias',sha256(dep.bytes),dep);
      ctx.guardarBrutoAuxiliar?.('nfse-abrasf-schema-zip',sha256(zip.bytes),zip);
      return {url:p.url,extensao:'json',bytes:Buffer.from(JSON.stringify({zip:Buffer.from(zip.bytes).toString('base64'),dependencia:Buffer.from(dep.bytes).toString('base64')}),'utf8')};
    },
    async extrair(b){
      const pacote=abrasf?JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes)):null;
      const bytes=abrasf?Buffer.from(pacote.zip,'base64'):b.bytes;
      if(sha256(bytes)!==p.hash)throw new Error(`pacote alterado: ${p.pacote}`);
      const arquivos=lerZip(bytes);
      if(abrasf)arquivos.set(publicacoes.dependencia.nome,dsigSemDtd(Buffer.from(pacote.dependencia,'base64')));
      if(p.pacote==='nfse-101'){
        const nome='Schemas/1.01/xmldsig-core-schema.xsd';
        arquivos.set(nome,dsigSemDtd(arquivos.get(nome)!));
      }
      const entradas=[...arquivos].filter(([nome,conteudo])=>{
        if(!nome.toLowerCase().endsWith('.xsd')||/xmldsig/i.test(nome))return false;
        const $=cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(conteudo),{xmlMode:true});
        return $.root().children().first().children().toArray().some(e=>e.name.split(':').at(-1)==='element');
      }).map(([nome])=>nome);
      if(!entradas.length)throw new Error(`nenhuma entrada XSD: ${p.pacote}`);
      const campos=[],catalogo=[];
      for(const entrada of entradas){
        const base={pacote:p.pacote,documento:p.documento,modelo:'',variante:abrasf?'abrasf-2.04':p.ambiente,publicacao:p.publicacao,
          notas_tecnicas:p.notas_tecnicas,entrada,evento:'',versao_entrada:/_v(\d+\.\d+)\.xsd$/i.exec(entrada)?.[1]??(abrasf?'2.04':''),url_fonte:p.url};
        const obs=abrasf?`XMLDSig de W3C, dependência ausente no ZIP original, obtida em ${publicacoes.dependencia.url} e conferida por SHA-256. A declaração global CompNfse contém minOccurs/maxOccurs; a validação estrita sinaliza essa irregularidade da fonte. Expansão documental conferida em modo lax.`:
          entrada.startsWith('Schemas/1.01/')?'DTD da cópia XMLDSig verificada e removida para expansão local sem resolução externa.':'';
        for(const c of extrairCamposXsd(arquivos,entrada)){
          const evento=/\/e(\d{6})(?:\/|$)/i.exec(c.caminho)?.[1]??'';
          campos.push({dados:dfeCampoXml.esquema.parse({...c,...base,evento,ambiente:p.ambiente})});
        }
        catalogo.push({dados:dfeEntradaXml.esquema.parse({...base,estado:'extraida',observacao:obs})});
      }
      if(new Set(campos.map(c=>dfeCampoXml.chave(c.dados))).size!==campos.length)throw new Error(`identidades XSD duplicadas: ${p.pacote}`);
      return {tabelas:{dfe_campo_xml:campos,dfe_entrada_xml:catalogo},rejeitados:[]};
    },
  };
});
