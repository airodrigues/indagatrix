import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extrairMocCte, importadorCteMoc } from '../../src/fontes/cte-moc.ts';
import { modelosEntradaCte, importadoresCteXsd } from '../../src/fontes/cte-xsd.ts';

describe('CT-e, CT-e OS e GTV-e', () => {
  it('distingue regras do modelo 64, regra comum e condição revogada', () => {
    const html = `<main id="principal"><h2>1. Regras de Validação Gerais</h2><h4>Grupo A: Certificado</h4>
      <table><tr><th>#</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr>
      <tr><td>A01</td><td>Certificado inválido</td><td>Obrig.</td><td>280</td><td>Rej.</td><td>Certificado inválido</td></tr></table>
      <h2>2. Regras de Negócio dos Modelos 57, 67 e 64</h2><h3>2.3 Regras de Validação da GTVe (Modelo 64)</h3>
      <table><tr><th>Regra</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr>
      <tr><td>G01</td><td><s>Condição</s></td><td>Obrig.</td><td>280</td><td>Rej.</td><td>Mensagem específica</td></tr></table></main>`;
    const r = extrairMocCte('RegrasDeValidacao', html);
    expect(r.cte_regra.map(x => [x.modelos,x.cstat,x.situacao_documental])).toEqual([['','280','publicada'],['64','280','tachada']]);
    expect(r.cte_mensagem).toHaveLength(2);
  });

  it('identifica as raízes e não atribui modelos a eventos sem fonte', () => {
    expect(modelosEntradaCte('PL/cteOS_v4.00.xsd')).toBe('67');
    expect(modelosEntradaCte('PL/GTVe_v4.00.xsd')).toBe('64');
    expect(modelosEntradaCte('PL/cteModalRodoviarioOS_v4.00.xsd')).toBe('67');
    expect(modelosEntradaCte('PL/evDesconhecido_v4.00.xsd')).toBe('');
  });

  it('confere as páginas oficiais, o catálogo de eventos e a NT primária', async () => {
    const bytes=readFileSync(new URL('../fixtures/cte-moc/bruto.json',import.meta.url));
    const r=await importadorCteMoc.extrair({bytes,url:importadorCteMoc.url,extensao:'json'},{hoje:'2026-12-20',dadosDir:''});
    const dados=(nome:string)=>r.tabelas[nome]!.map(x=>x.dados);
    expect(dados('cte_regra')).toHaveLength(960);
    expect(dados('cte_regra')).toContainEqual(expect.objectContaining({cstat:'1089',evento:'211111',modelos:'57',linha_fonte:'18:05'}));
    expect(dados('cte_regra')).toContainEqual(expect.objectContaining({cstat:'758',modelos:'67',situacao_documental:'revogada'}));
    expect(dados('cte_regra').find(x=>x.codigo_regra==='O07'&&x.evento==='110111')?.modelos).toBe('64');
    expect(dados('cte_evento').filter(x=>x.pagina==='index')).toHaveLength(32);
    expect(dados('cte_evento')).toContainEqual(expect.objectContaining({evento:'110170',modelos:'67',situacao_documental:'revogada'}));
    expect(dados('cte_evento')).toContainEqual(expect.objectContaining({evento:'412140',modelos:'57/67',titulo:expect.stringContaining('implementação futura')}));
    expect(dados('cte_evento')).toContainEqual(expect.objectContaining({evento:'211110',local_evento:'SVRS'}));
    expect(dados('cte_campo_leiaute')).toHaveLength(1781);
  });

  it('expande os cinco pacotes oficiais com as raízes dos três modelos', async () => {
    const contagens=[2519,3444,3506,3643,3672];
    for(const [i,imp] of importadoresCteXsd.entries()) {
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.zip`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'zip'},{hoje:'2026-12-20',dadosDir:''});
      const campos=r.tabelas.cte_campo_xml!.map(x=>x.dados);
      expect(campos).toHaveLength(contagens[i]!);
      for(const [tag,modelos] of [['CTe','57'],['CTeOS','67'],['GTVe','64']])
        expect(campos).toContainEqual(expect.objectContaining({caminho:`/${tag}`,modelos}));
    }
  }, 20000);
});
