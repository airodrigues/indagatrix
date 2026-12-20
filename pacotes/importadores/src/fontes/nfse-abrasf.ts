import { dfeMensagem,dfeReferencia } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import erros from './nfse-abrasf-erros.json' with {type:'json'};

export const importadorNfseAbrasf:Importador={
  id:'nfse-abrasf-erros',nome:'NFS-e ABRASF 2.04 — erros e alertas',orgao:'ABRASF',url:erros.url,formato:'xls',ondeRoda:'local',
  tabelas:[dfeMensagem,dfeReferencia],
  async baixar(ctx){return baixarUrl(ctx.fetch,erros.url,{extensao:'xls'});},
  async extrair(b){
    if(sha256(b.bytes)!==erros.hash)throw new Error('planilha ABRASF alterada; conferir a transcrição');
    const base={documento:'nfse-abrasf',modelo:'',variante:'abrasf-2.04',edicao_fonte:'Erros e Alertas NFS-e 2.04',
      tipo_edicao:'documento-primario',pagina:'Erros_e_Alertas_NFS-e_2.04.xls',secao:erros.aba,evento:'',url_fonte:erros.url};
    const dfe_mensagem=[],dfe_referencia=[];
    for(const linha of erros.linhas){
      const situacao_documental=/desativad[ao]/i.test(linha.observacao)?'revogada':'publicada';
      const local={...base,linha_fonte:`l${linha.linha}`,situacao_documental};
      const mensagem=linha.mensagem.replace(/\r\n?/g,'\n').replace(/[ \t]+(?=\n)/g,'');
      dfe_mensagem.push({dados:dfeMensagem.esquema.parse({...local,cstat:linha.codigo,tipo:'resultado',mensagem,codigo_regra:''})});
      dfe_referencia.push({dados:dfeReferencia.esquema.parse({...local,tipo:linha.codigo.startsWith('A')?'alerta ABRASF':'erro ABRASF',codigo:linha.codigo,
        descricao:mensagem,dados_fonte:JSON.stringify({...linha,sha256:erros.hash})})});
    }
    return {tabelas:{dfe_mensagem,dfe_referencia},rejeitados:[]};
  },
};
