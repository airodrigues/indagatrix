import { expect,test } from 'vitest';
import { extrairCamposEsquemaMit,extrairDominiosMit,extrairLeiauteSerpro } from '../../src/fontes/dctfweb-mit.ts';

test('esquema conserva atributos oficiais e distingue obrigatoriedade de cada caminho',()=>{
  const r=extrairCamposEsquemaMit({type:'object',required:['A'],properties:{
    A:{type:'array',items:{type:'object',required:['Codigo'],properties:{Codigo:{type:'string'},Periodo:{type:'integer',mininum:1,maximum:3}}}},
    B:{type:'object',properties:{Codigo:{type:'string'}}}
  }});
  expect(r.find(x=>x.dados.caminho==='$.A')?.dados.obrigatorio).toBe('sim');
  expect(r.find(x=>x.dados.caminho==='$.A[].Codigo')?.dados.obrigatorio).toBe('sim');
  expect(r.find(x=>x.dados.caminho==='$.B.Codigo')?.dados.obrigatorio).toBe('nao');
  expect(JSON.parse(r.find(x=>x.dados.caminho==='$.A[].Periodo')!.dados.restricoes)).toEqual({mininum:1,maximum:3});
});

test('domínios enumerados conservam lacunas, códigos e descrição continuada',()=>{
  expect(extrairDominiosMit('MotivoSuspensao','Motivo, sendo:\n1: Primeiro;\n4: Texto em\nduas linhas.')).toEqual([
    {codigo:'1',descricao:'Primeiro;'},{codigo:'4',descricao:'Texto em duas linhas.'}]);
  expect(extrairDominiosMit('PaDebito','1 a 31: período diário;\n1 a 3: decendial.')).toEqual([]);
});

test('leiaute HTML conserva a condição textual e a estrutura editorial sem converter em regra executável',()=>{
  const html='<article><table><thead><tr><th>Campo</th><th>Nível</th><th>Tipo</th><th>Descrição</th><th>Obrigatório</th></tr></thead><tbody><tr><td>DadosIniciais</td><td>1</td><td>Object</td><td>Dados</td><td>Sim.</td></tr><tr><td>SemMovimento</td><td>2</td><td>Boolean</td><td>Indicador:<br>false: Não;<br>true: Sim.</td><td>Sim, se houver <em>DadosIniciais</em>.</td></tr></tbody></table></article>';
  const r=extrairLeiauteSerpro(html);
  expect(r[1]).toMatchObject({campo:'SemMovimento',nivel:'2',obrigatoriedade:'Sim, se houver DadosIniciais.',descricao:'Indicador:\nfalse: Não;\ntrue: Sim.'});
});
