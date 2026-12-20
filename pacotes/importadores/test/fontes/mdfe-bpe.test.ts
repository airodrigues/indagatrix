import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { extrairMocTransporte,importadoresMocTransporte } from '../../src/fontes/mdfe-bpe-moc.ts';
import { varianteEntradaTransporte,importadoresXsdTransporte } from '../../src/fontes/mdfe-bpe-xsd.ts';

describe('MDF-e e BP-e', () => {
  it('preserva o código contaminado por título e distingue a variante aérea', () => {
    const html='<main id="principal"><h1>Regras de Validação</h1><h2>5. Regras de Negócio do BP-e Transporte Aéreo</h2><h3>5.1. Validações Gerais</h3><table><tr><th>#</th><th>Regra de Validação</th><th>Aplic.</th><th>cStat</th><th>Efeito</th><th>Mensagem</th></tr><tr><td>F11</td><td>Validar chave</td><td>Obrig.</td><td>253<br>Viagem</td><td>Rej.</td><td>Chave inválida</td></tr></table></main>';
    const r=extrairMocTransporte('bpe','RegrasDeValidacao',html);
    expect(r.dfe_regra[0]).toMatchObject({documento:'bpe',modelo:'63',variante:'ta',cstat:'253',cstat_fonte:'253\nViagem'});
    expect(r.dfe_mensagem[0]).toMatchObject({cstat:'253',mensagem:'Chave inválida'});
  });
  it('captura a mensagem explicitamente impressa dentro da condição', () => {
    const html='<main id="principal"><h2>4. Reforma Tributária do Consumo</h2><table><tr><th>#</th><th>Regra de Validação</th><th>Crítica</th><th>Msg</th><th>Efeito</th></tr><tr><td>-</td><td>Condição<br><strong>Rejeição:</strong> Total inválido<br>Observação: texto adicional</td><td>Obrig.</td><td>1054</td><td>Rej.</td></tr></table></main>';
    const r=extrairMocTransporte('bpe','RegrasDeValidacao',html);
    expect(r.dfe_mensagem[0]?.mensagem).toBe('Rejeição: Total inválido');
    expect(r.dfe_regra[0]?.regra).toContain('Observação: texto adicional');
  });
  it('não confunde o BP-e TM e o BP-e TA com o BP-e comum', () => {
    expect(varianteEntradaTransporte('bpe','PL/bpeTA_v1.00.xsd')).toBe('ta');
    expect(varianteEntradaTransporte('bpe','PL/bpeTM_v1.00.xsd')).toBe('tm');
    expect(varianteEntradaTransporte('bpe','PL/bpe_v1.00.xsd')).toBe('regular');
  });
  it('reproduz os MOCs e as mensagens complementares das publicações primárias', async () => {
    const resultados=[];
    for(const imp of importadoresMocTransporte) {
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.json`,import.meta.url));
      resultados.push(await imp.extrair({bytes,url:imp.url,extensao:'json'},{hoje:'2026-12-20',dadosDir:''}));
    }
    const [mdfe,bpe]=resultados;
    expect(mdfe!.tabelas.dfe_regra).toHaveLength(326);
    expect(bpe!.tabelas.dfe_regra).toHaveLength(570);
    expect(bpe!.tabelas.dfe_mensagem).toContainEqual({dados:expect.objectContaining({cstat:'470',variante:'regular/tm',tipo_edicao:'documento-primario'})});
    expect(bpe!.tabelas.dfe_mensagem!.find(x=>x.dados.cstat==='1054')?.dados.mensagem).toMatch(/sem tributos/i);
    expect(bpe!.tabelas.dfe_evento).toContainEqual({dados:expect.objectContaining({evento:'110130',contexto:expect.stringContaining('NT 2026.006')})});
    expect(mdfe!.tabelas.dfe_evento).toContainEqual({dados:expect.objectContaining({evento:'110118',titulo:expect.stringContaining('Pagamento')})});
  });
  it('valida todas as raízes publicadas e conserva a lacuna de dependência histórica', async () => {
    let campos=0,entradas=0,lacunas=0;
    for(const imp of importadoresXsdTransporte) {
      const bytes=readFileSync(new URL(`../fixtures/${imp.id}/bruto.zip`,import.meta.url));
      const r=await imp.extrair({bytes,url:imp.url,extensao:'zip'},{hoje:'2026-12-20',dadosDir:''});
      campos+=r.tabelas.dfe_campo_xml!.length;
      entradas+=r.tabelas.dfe_entrada_xml!.length;
      lacunas+=r.tabelas.dfe_entrada_xml!.filter(x=>x.dados.estado==='dependencia-ausente').length;
    }
    expect(campos).toBe(22939);
    expect(entradas).toBe(355);
    expect(lacunas).toBe(2);
  },20000);
});
