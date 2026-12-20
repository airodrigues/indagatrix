import { describe,expect,it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extrairMocEnergiaComunicacao } from '../../src/fontes/nf3e-nfcom-moc.ts';
import { importadoresMocGasAgua } from '../../src/fontes/nfgas-nfag-moc.ts';
import { importadoresXsdGasAgua } from '../../src/fontes/nfgas-nfag-xsd.ts';

describe('NFGas e NFAg',()=>{
  it('mantém o mesmo cStat em documentos e modelos independentes',()=>{
    const html='<main id="principal"><h1>Regras</h1><table><tr><th>#</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr><tr><td>G01</td><td>Ambiente informado</td><td>Obrig.</td><td>252</td><td>Rej.</td><td>Ambiente divergente</td></tr></table></main>';
    expect(extrairMocEnergiaComunicacao('nfgas','RegrasDeValidacao',html).dfe_regra[0]).toMatchObject({documento:'nfgas',modelo:'76',cstat:'252'});
    expect(extrairMocEnergiaComunicacao('nfag','RegrasDeValidacao',html).dfe_regra[0]).toMatchObject({documento:'nfag',modelo:'75',cstat:'252'});
  });
  it('reproduz os MOCs e as NTs originais, com ambientes separados',async()=>{
    for(const [i,imp] of importadoresMocGasAgua.entries()){
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.json`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'json'},{hoje:'2026-12-20',dadosDir:''});
      const regras=r.tabelas.dfe_regra!.map(x=>x.dados);
      expect(regras).toHaveLength(i===0?628:572);
      expect(regras.filter(x=>x.tipo_edicao==='documento-primario')).toHaveLength(i===0?314:305);
      expect(regras.filter(x=>x.edicao_fonte.includes('2026.004')&&x.tipo_edicao==='documento-primario').some(x=>x.regra.includes('AMBIENTE DE HOMOLOGAÇÃO'))).toBe(true);
      expect(r.tabelas.dfe_evento!.map(x=>x.dados.evento)).toEqual(expect.arrayContaining(['110111','110300','110301','240160']));
      const servicos=r.tabelas.dfe_referencia!.map(x=>x.dados).filter(x=>x.tipo==='serviço por ambiente');
      expect(servicos).toHaveLength(10);
      expect(servicos.filter(x=>x.secao.endsWith('-Produção'))).toHaveLength(5);
      expect(servicos.filter(x=>x.secao.endsWith('-Homologação'))).toHaveLength(5);
      expect(r.rejeitados).toEqual([]);
    }
  });
  it('expande todas as raízes publicadas dos oito pacotes XSD',async()=>{
    let campos=0,entradas=0;
    for(const imp of importadoresXsdGasAgua){
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.zip`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'zip'},{hoje:'2026-12-20',dadosDir:''});
      campos+=r.tabelas.dfe_campo_xml!.length;
      entradas+=r.tabelas.dfe_entrada_xml!.length;
      expect(r.tabelas.dfe_entrada_xml!.map(x=>x.dados)).toContainEqual(expect.objectContaining({evento:'110111',modelo:imp.id.startsWith('nfgas')?'76':'75'}));
      expect(r.rejeitados).toEqual([]);
    }
    expect(entradas).toBe(100);expect(campos).toBe(8790);
  },20000);
});
