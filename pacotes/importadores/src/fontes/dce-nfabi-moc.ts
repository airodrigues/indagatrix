import { criarImportadorMocEnergiaComunicacao } from './nf3e-nfcom-moc.ts';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import primarios from './dce-nfabi-primarios.json' with {type:'json'};
import { publicacoesDominiosNfabi,extrairDominiosNfabi } from './nfabi-dominios.ts';

const mocAbi=criarImportadorMocEnergiaComunicacao('nfabi',primarios,'https://dfe-portal.svrs.rs.gov.br/NFABI/Servicos');
const importadorAbi:Importador={
  ...mocAbi,
  async baixar(ctx){
    const bruto=await mocAbi.baixar(ctx);
    const pacote=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bruto.bytes));
    const planilhas:Record<string,string>={};
    for(const p of publicacoesDominiosNfabi){
      const b=await baixarUrl(ctx.fetch,p.url,{extensao:'xlsx'}),hash=sha256(b.bytes);
      if(hash!==p.hash)throw new Error(`edição da planilha alterada: ${p.edicao}`);
      ctx.guardarBrutoAuxiliar?.('nfabi-dominios-xlsx',hash,b);
      planilhas[p.id]=Buffer.from(b.bytes).toString('base64');
    }
    return {...bruto,bytes:Buffer.from(JSON.stringify({...pacote,planilhas}),'utf8')};
  },
  async extrair(b,ctx){
    const pacote=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes));
    const r=await mocAbi.extrair(b,ctx);
    for(const p of publicacoesDominiosNfabi){
      if(typeof pacote.planilhas?.[p.id]!=='string')throw new Error(`planilha ausente: ${p.edicao}`);
      r.tabelas.dfe_referencia!.push(...await extrairDominiosNfabi(p,Buffer.from(pacote.planilhas[p.id],'base64')));
    }
    return r;
  },
};

export const importadoresMocDceAbi=[
  criarImportadorMocEnergiaComunicacao('dce',primarios,'https://dfe-portal.svrs.rs.gov.br/DCe/Servicos'),
  importadorAbi,
];
