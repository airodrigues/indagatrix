import { describe,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extrairMocEnergiaComunicacao } from '../../src/fontes/nf3e-nfcom-moc.ts';
import { importadoresMocDceAbi } from '../../src/fontes/dce-nfabi-moc.ts';
import { importadoresXsdDceAbi } from '../../src/fontes/dce-nfabi-xsd.ts';

describe('DC-e e NF-e ABI',()=>{
  it('preserva modelos e cabeçalhos de rejeição próprios',()=>{
    const html='<main id="principal"><h1>Regras</h1><table><tr><th>Campo-Seq</th><th>Regra de validação</th><th>Msg</th><th>Efeito</th><th>Descrição do Erro</th></tr><tr><td>B01</td><td>Validação da mensagem</td><td>214</td><td>Rej.</td><td>Tamanho excedido</td></tr></table></main>';
    const [dce,nfabi]=(['dce','nfabi'] as const).map(d=>extrairMocEnergiaComunicacao(d,'RegrasDeValidacao',html));
    expect(dce!.dfe_regra[0]).toMatchObject({documento:'dce',modelo:'99',cstat:'214',mensagem:'Tamanho excedido'});
    expect(nfabi!.dfe_regra[0]).toMatchObject({documento:'nfabi',modelo:'77',cstat:'214',mensagem:'Tamanho excedido'});
  });
  it('reproduz os MOCs e publicações primárias, incluindo as duas edições dos domínios da NF-e ABI',async()=>{
    const [dce,nfabi]=await Promise.all(importadoresMocDceAbi.map(imp=>imp.extrair({
      bytes:readFileSync(new URL(`../fixtures/${imp.id}/bruto.json`,import.meta.url)),url:imp.url,extensao:'json',
    },{hoje:'2026-12-20',dadosDir:''})));
    const regrasDce=dce!.tabelas.dfe_regra!.map(x=>x.dados);
    const regrasAbi=nfabi!.tabelas.dfe_regra!.map(x=>x.dados);
    expect(regrasDce).toHaveLength(355);
    expect(regrasDce).toContainEqual(expect.objectContaining({codigo_regra:'J02b Nova',cstat:'',cstat_fonte:'XXX'}));
    expect(regrasDce.filter(x=>x.tipo_edicao==='documento-primario')).toHaveLength(167);
    expect(regrasAbi).toHaveLength(744);
    expect(regrasAbi.filter(x=>x.tipo_edicao==='documento-primario')).toHaveLength(406);
    expect(regrasAbi).toContainEqual(expect.objectContaining({cstat:'866',tipo_edicao:'documento-primario'}));
    expect(regrasAbi).toContainEqual(expect.objectContaining({cstat:'867',tipo_edicao:'documento-primario'}));
    expect(regrasAbi).toContainEqual(expect.objectContaining({codigo_regra:'ZZA02-10',evento:'112310'}));
    const refs=nfabi!.tabelas.dfe_referencia!.map(x=>x.dados);
    expect(refs.filter(x=>x.pagina==='nfabi-dominios-101')).toHaveLength(170);
    expect(refs.filter(x=>x.pagina==='nfabi-dominios-100a')).toHaveLength(161);
    expect(refs).toContainEqual(expect.objectContaining({pagina:'nfabi-dominios-101',tipo:'dominio: tpDesfaz',codigo:'01',situacao_documental:'publicada',descricao:expect.stringContaining('Distrato')}));
    expect(refs).toContainEqual(expect.objectContaining({pagina:'nfabi-dominios-100a',tipo:'dominio: modOper',codigo:'02',situacao_documental:'revogada'}));
    const matrizMoc=refs.filter(x=>x.pagina==='TabelasECodigos'&&x.linha_fonte.startsWith('t4:')).map(x=>x.codigo);
    const matrizPlanilha=refs.filter(x=>x.pagina==='nfabi-dominios-101'&&x.secao==='gModNat').map(x=>x.codigo);
    expect(matrizMoc).toHaveLength(43);
    expect(matrizMoc).toEqual(matrizPlanilha);
    expect(dce!.rejeitados).toEqual([]);expect(nfabi!.rejeitados).toEqual([]);
  });
  it('extrai as 40 entradas XSD oficiais, incluindo a distribuição da DC-e',async()=>{
    let entradas=0,campos=0;
    for(const imp of importadoresXsdDceAbi){
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.zip`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'zip'},{hoje:'2026-12-20',dadosDir:''});
      entradas+=r.tabelas.dfe_entrada_xml!.length;campos+=r.tabelas.dfe_campo_xml!.length;
      if(imp.id==='nfabi-xsd-107')expect(r.tabelas.dfe_entrada_xml!.map(x=>x.dados.evento)).toEqual(expect.arrayContaining(['110111','112310','211310','112320']));
      if(imp.id==='dce-xsd-distribuicao')expect(r.tabelas.dfe_entrada_xml!).toHaveLength(4);
      expect(r.rejeitados).toEqual([]);
    }
    expect(entradas).toBe(40);expect(campos).toBe(2183);
  },20000);
});
