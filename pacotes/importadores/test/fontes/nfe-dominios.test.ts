import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { nfeDominio } from '@indagatrix/tabelas';
import { importadorNfeDominios, importadorNfeVisaoGeral } from '../../src/fontes/nfe-dominios.ts';

const ctx = { hoje:'2026-12-20',dadosDir:'' };
const fixture = new URL('../fixtures/nfe-dominios/bruto.json',import.meta.url);

test('preserva os domínios oficiais, chaves compostas, datas e zeros iniciais', async () => {
  const r = await importadorNfeDominios.extrair({bytes:readFileSync(fixture),url:importadorNfeDominios.url,extensao:'json'},ctx);
  const linhas = r.tabelas.nfe_dominio!;
  const rows = linhas.map(x => nfeDominio.esquema.parse(x.dados));
  const dominio = (t:string) => rows.filter(r => r.tabela===t);
  expect(dominio('tpag')).toHaveLength(23);
  expect(dominio('tpag')).toContainEqual(expect.objectContaining({codigo:'01',descricao:'Dinheiro',inicio:'2020-01-01'}));
  expect(dominio('tband')).toHaveLength(28);
  expect(dominio('cmun')).toHaveLength(5571);
  expect(dominio('cmun')).toContainEqual(expect.objectContaining({codigo:'5300108',descricao:'Brasília'}));
  expect(dominio('gs1')).toContainEqual(expect.objectContaining({codigo:'000',subcodigo:'019'}));
  expect(dominio('veiculos')).toContainEqual(expect.objectContaining({codigo:'3',subcodigo:'2'}));
  expect(dominio('anp')).toHaveLength(1031);
  expect(dominio('anp').every(x => !x.descricao)).toBe(true);
  expect(dominio('unidades')).toHaveLength(61);
  expect(dominio('combustivel-mono-historico')).toHaveLength(151);
  expect(dominio('biocombustivel')).toHaveLength(23);
  expect(new Set(rows.map(nfeDominio.chave)).size).toBe(rows.length);
  expect(r.rejeitados).toEqual([]);
});

test('reconhece as tabelas do MOC e conserva o NCM especial e grupo do cEnq', async () => {
  const r = await importadorNfeVisaoGeral.extrair({bytes:readFileSync(new URL('../fixtures/nfe-visao-geral/bruto.html',import.meta.url)),url:importadorNfeVisaoGeral.url,extensao:'html'},ctx);
  const rows = r.tabelas.nfe_dominio!.map(x => nfeDominio.esquema.parse(x.dados));
  expect(rows.filter(x=>x.tabela==='cenq')).toHaveLength(132);
  expect(rows.filter(x=>x.tabela==='recopi')).toHaveLength(128);
  expect(rows).toContainEqual(expect.objectContaining({tabela:'cenq',codigo:'001',grupo:'Imunidade'}));
  expect(rows).toContainEqual(expect.objectContaining({tabela:'ncm-exportacao',codigo:'99980101'}));
  expect(rows.filter(x=>x.tabela==='anp-moc')).toHaveLength(114);
});

test('recusa o lote incompleto e planilha XLS cuja edição difere da transcrição conferida', async () => {
  const p = JSON.parse(readFileSync(fixture,'utf8'));
  const extrair = (o:unknown) => importadorNfeDominios.extrair({bytes:Buffer.from(JSON.stringify(o)),url:importadorNfeDominios.url,extensao:'json'},ctx);
  await expect(extrair({arquivos:p.arquivos.slice(1)})).rejects.toThrow(/arquivo/i);
  p.arquivos.find((a:{id:string})=>a.id==='unidades').base64=Buffer.from('alterado').toString('base64');
  await expect(extrair(p)).rejects.toThrow(/hash/i);
});
