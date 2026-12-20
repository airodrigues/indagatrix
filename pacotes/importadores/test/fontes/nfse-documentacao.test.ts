import { describe,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dfeMensagem } from '@indagatrix/tabelas';
import { importadoresNfseDocumentacao } from '../../src/fontes/nfse-documentacao.ts';
import { importadorNfseAbrasf } from '../../src/fontes/nfse-abrasf.ts';
import { importadoresXsdNfse } from '../../src/fontes/nfse-xsd.ts';

describe('documentação NFS-e',()=>{
  it('aceita códigos alfanuméricos preservando o padrão documental e zeros',()=>{
    const base={modelo:'',variante:'producao',edicao_fonte:'Anexo I',tipo_edicao:'documento-primario',pagina:'Anexo I',
      secao:'RN',linha_fonte:'l8',evento:'',situacao_documental:'publicada',url_fonte:'https://www.gov.br/nfse',
      tipo:'regra',mensagem:'Mensagem publicada',codigo_regra:'8'};
    expect(dfeMensagem.esquema.parse({...base,documento:'nfse',cstat:'E0037'}).cstat).toBe('E0037');
    expect(dfeMensagem.esquema.parse({...base,documento:'nfse-abrasf',cstat:'E1'}).documento).toBe('nfse-abrasf');
  });
  it('preserva as edições, os códigos e os eventos das planilhas oficiais',async()=>{
    const [nacional,via]=await Promise.all(importadoresNfseDocumentacao.map(imp=>imp.extrair({
      bytes:readFileSync(new URL(`../fixtures/${imp.id}/bruto.json`,import.meta.url)),url:imp.url,extensao:'json',
    },{hoje:'2026-12-20',dadosDir:''})));
    const regras=nacional!.tabelas.dfe_regra!.map(x=>x.dados);
    expect(regras).toHaveLength(3240);
    expect(regras).toContainEqual(expect.objectContaining({documento:'nfse',variante:'producao',cstat:'E0037'}));
    expect(regras).toContainEqual(expect.objectContaining({documento:'nfse',variante:'producao-restrita',cstat:'E0037'}));
    expect(regras).toContainEqual(expect.objectContaining({variante:'producao',cstat:'E0954',mensagem:expect.stringContaining('diferente de 99'),contexto:expect.stringContaining('celulas_mescladas_divergentes')}));
    expect(regras).toContainEqual(expect.objectContaining({variante:'documentacao-rtc',cstat:'E0954',mensagem:''}));
    expect(nacional!.tabelas.dfe_referencia!.map(x=>x.dados)).toContainEqual(expect.objectContaining({codigo:'E1823',tipo:'codigo sem condição publicada'}));
    expect(nacional!.tabelas.dfe_mensagem!.map(x=>x.dados)).toContainEqual(expect.objectContaining({cstat:'E2210',tipo:'resultado',url_fonte:expect.stringContaining('#page=4')}));
    expect(nacional!.tabelas.dfe_evento!.map(x=>x.dados.evento)).toContain('101101');
    const mensagens=via!.tabelas.dfe_mensagem!.map(x=>x.dados);
    expect(mensagens).toContainEqual(expect.objectContaining({cstat:'1187',mensagem:expect.stringContaining('CPF')}));
    expect(mensagens).toContainEqual(expect.objectContaining({cstat:'1188',mensagem:expect.stringContaining('CNPJ')}));
    expect(via!.tabelas.dfe_regra!.map(x=>x.dados)).toContainEqual(expect.objectContaining({cstat:'',cstat_fonte:'E-----'}));
    expect(via!.tabelas.dfe_evento!.map(x=>x.dados.evento)).toEqual(['101101','105102','203202','203204']);
  },20000);
  it('reproduz a lista ABRASF mantendo erros desativados em sua própria família',async()=>{
    const imp=importadorNfseAbrasf;
    const r=await imp.extrair({bytes:readFileSync(new URL(`../fixtures/${imp.id}/bruto.xls`,import.meta.url)),url:imp.url,extensao:'xls'},{hoje:'2026-12-20',dadosDir:''});
    expect(r.tabelas.dfe_mensagem).toHaveLength(384);
    expect(r.tabelas.dfe_mensagem!.map(x=>x.dados)).toContainEqual(expect.objectContaining({documento:'nfse-abrasf',cstat:'E1',situacao_documental:'revogada'}));
  });
  it('expande as declarações XSD em seus pacotes próprios, incluindo XMLDSig',async()=>{
    let campos=0,entradas=0;
    for(const imp of importadoresXsdNfse){
      const r=await imp.extrair({bytes:readFileSync(new URL(`../fixtures/${imp.id}/bruto.${imp.formato}`,import.meta.url)),url:imp.url,extensao:imp.formato},{hoje:'2026-12-20',dadosDir:''});
      campos+=r.tabelas.dfe_campo_xml!.length;entradas+=r.tabelas.dfe_entrada_xml!.length;
      expect(r.rejeitados).toEqual([]);
      if(imp.id==='nfse-xsd-102-restrita')expect(r.tabelas.dfe_campo_xml!.every(x=>x.dados.ambiente==='producao-restrita')).toBe(true);
      if(imp.id==='nfse-abrasf-xsd-204')expect(r.tabelas.dfe_entrada_xml![0]!.dados.observacao).toContain('W3C');
    }
    expect(entradas).toBe(25);
    expect(campos).toBe(12385);
  },20000);
});
