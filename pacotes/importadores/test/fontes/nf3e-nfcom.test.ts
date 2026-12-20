import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extrairMocEnergiaComunicacao,importadoresMocEnergiaComunicacao } from '../../src/fontes/nf3e-nfcom-moc.ts';
import { importadoresXsdEnergiaComunicacao } from '../../src/fontes/nf3e-nfcom-xsd.ts';

describe('NF3e e NFCom',()=>{
  it('preserva grupo dentro da tabela e as redações tachadas',()=>{
    const html='<main id="principal"><h1>Regras</h1><h2>Validações</h2><table><tr><th>#</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr><tr class="linha-grupo-validacao"><td colspan="6">Validações do Emitente</td></tr><tr><td>G01</td><td><s>Regra antiga</s><br>Regra nova</td><td>Obrig.</td><td>203</td><td>Rej.</td><td><s>Mensagem antiga</s><br>Mensagem nova</td></tr></table></main>';
    const r=extrairMocEnergiaComunicacao('nfcom','RegrasDeValidacao',html);
    expect(r.dfe_regra[0]).toMatchObject({modelo:'62',secao:'Regras / Validações / Validações do Emitente',situacao_documental:'parcialmente-tachada',trechos_tachados:expect.stringContaining('Regra antiga')});
    expect(r.dfe_mensagem.map(x=>x.mensagem)).toEqual(['Mensagem antiga','Mensagem nova']);
  });
  it('conserva os dois códigos publicados em uma mesma célula',()=>{
    const html='<main id="principal"><h2>Validações</h2><table><tr><th>#</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr><tr><td>C01</td><td>Falha no schema</td><td>Obrig.</td><td>215 (225)</td><td>Rej.</td><td>Falha no schema XML</td></tr></table></main>';
    const r=extrairMocEnergiaComunicacao('nf3e','RegrasDeValidacao',html);
    expect(r.dfe_regra.map(x=>[x.modelo,x.cstat,x.cstat_fonte])).toEqual([['66','215','215 (225)'],['66','225','215 (225)']]);
  });
  it('reproduz as regras consolidadas e primárias, com cronograma e serviço desativado',async()=>{
    const [nf3e,nfcom]=await Promise.all(importadoresMocEnergiaComunicacao.map(imp=>imp.extrair({
      bytes:readFileSync(new URL(`../fixtures/${imp.id}/bruto.json`,import.meta.url)),url:imp.url,extensao:'json',
    },{hoje:'2026-12-20',dadosDir:''})));
    const regrasNf3e=nf3e!.tabelas.dfe_regra!.map(x=>x.dados),regrasNfcom=nfcom!.tabelas.dfe_regra!.map(x=>x.dados);
    expect(regrasNf3e).toHaveLength(820);
    expect(regrasNfcom).toHaveLength(784);
    expect(regrasNf3e.filter(r=>r.tipo_edicao==='documento-primario')).toHaveLength(435);
    expect(regrasNfcom.filter(r=>r.tipo_edicao==='documento-primario')).toHaveLength(401);
    expect(regrasNf3e.find(r=>r.cstat==='998'&&r.tipo_edicao==='documento-primario')?.mensagem).toContain('Serviço de recepção de lotes desativado');
    expect(regrasNf3e.find(r=>r.cstat==='370'&&r.tipo_edicao==='documento-primario')?.regra).toContain('04/01/2027');
    expect(regrasNfcom.find(r=>r.cstat==='1105'&&r.tipo_edicao==='documento-primario')?.regra).toContain('gCBSSN');
    expect(nfcom!.tabelas.dfe_evento!.map(x=>x.dados)).toContainEqual(expect.objectContaining({evento:'412140',tipo_edicao:'documento-primario'}));
  });
  it('expande as raízes dos 16 pacotes oficiais, incluindo o histórico assíncrono',async()=>{
    let campos=0,entradas=0;
    for(const imp of importadoresXsdEnergiaComunicacao){
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.zip`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'zip'},{hoje:'2026-12-20',dadosDir:''});
      campos+=r.tabelas.dfe_campo_xml!.length;
      entradas+=r.tabelas.dfe_entrada_xml!.length;
      if(imp.id==='nf3e-xsd-100a')expect(r.tabelas.dfe_entrada_xml!.map(x=>x.dados)).toContainEqual(expect.objectContaining({entrada:expect.stringContaining('enviNF3e'),observacao:expect.stringContaining('07/10/2024')}));
    }
    expect(entradas).toBe(212);expect(campos).toBe(18962);
  },20000);
});
