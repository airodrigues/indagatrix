import { DatabaseSync } from 'node:sqlite';
import { expect,test } from 'vitest';
import { catalogoDocumental,rotasDocumentais,modeloNaoIndicado } from '../src/documentos.ts';

test('fichas de rejeição unem mensagens e regras sem misturar modelos explícitos do CT-e',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE cte_mensagem(cstat TEXT,mensagem TEXT,modelos TEXT,visto_ate TEXT);
    INSERT INTO cte_mensagem VALUES ('539','Mensagem CT-e','57',''),('539','Mensagem CT-e OS','67','');
    CREATE TABLE cte_regra(cstat TEXT,mensagem TEXT,regra TEXT,modelos TEXT,visto_ate TEXT);
    INSERT INTO cte_regra VALUES ('539','Mensagem CT-e','Condição oficial','57','');`);
  const c=catalogoDocumental(db);
  const f=c.fichas.get('/cte/rejeicoes/539')!;
  expect(f.registros.length).toBe(2);
  expect(f.textos.join(' ')).toContain('Mensagem CT-e');
  expect(c.fichas.get('/cte-os/rejeicoes/539')?.registros.length).toBe(1);
  expect(c.fichas.get('/dfe/cstat/539')?.registros.length).toBe(3);
  expect(rotasDocumentais(c,'cte').some(r=>r.caminho==='/cte/rejeicoes/539')).toBe(true);
  db.close();
});

test('tags NFS-e qualificadas preservam o caminho ancestral comprovado',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE dfe_campo_xml(documento TEXT,modelo TEXT,tag TEXT,caminho TEXT,descricao TEXT,descricao_tipo TEXT,visto_ate TEXT);
    INSERT INTO dfe_campo_xml VALUES ('nfse','','CNPJ','/NFSe/emit/CNPJ','Emitente','',''),('nfse','','CNPJ','/NFSe/dest/CNPJ','Destinatário','','');`);
  const c=catalogoDocumental(db);
  expect(c.fichas.get('/nfse/tags-xml/cnpj')?.registros.length).toBe(2);
  expect(c.fichas.get('/nfse/tags-xml/cnpj-emit')?.registros.length).toBe(1);
  db.close();
});

test('ficha com descrições diferentes por documento não adota uma delas como significado',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE dfe_mensagem(documento TEXT,cstat TEXT,mensagem TEXT,tipo_edicao TEXT,visto_ate TEXT);
    INSERT INTO dfe_mensagem VALUES ('bpe','102','Substituição de BP-e homologada','documento-primario',''),
      ('mdfe','102','Inutilização de número homologado','',''),
      ('nf3e','539','Duplicidade de NF3e','documento-primario',''),('nf3e','539','Duplicidade de NF3e','edicao-anterior','');`);
  const c=catalogoDocumental(db);
  const f=c.fichas.get('/dfe/cstat/102')!;
  expect(f.descricao).toBe('');
  expect(f.aviso).toMatch(/2 contextos oficiais com descrições diferentes/);
  expect(c.fichas.get('/bpe/rejeicoes/102')!.descricao).toBe('Substituição de BP-e homologada');
  expect(c.fichas.get('/dfe/cstat/539')!.descricao).toBe('Duplicidade de NF3e');
  expect(c.fichas.get('/dfe/cstat/539')!.aviso).toBeUndefined();
  db.close();
});

test('tags com grafias oficiais diferentes mostram todas no título, sem descrição única',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE nfe_campo_xml(tag TEXT,caminho TEXT,descricao TEXT,visto_ate TEXT);
    INSERT INTO nfe_campo_xml VALUES ('pIS','/NFe/infNFe/det/imposto/IS/pIS','Alíquota do Imposto Seletivo',''),
      ('PIS','/NFe/infNFe/det/imposto/PIS','Grupo PIS','');`);
  const f=catalogoDocumental(db).fichas.get('/nfe/tags-xml/pis')!;
  expect(f.titulo).toBe('NF-e — Tags XML PIS / pIS');
  expect(f.descricao).toBe('');
  expect(f.aviso).toMatch(/grafias oficiais: PIS, pIS/);
  db.close();
});

test('evento NFS-e com nome comum a códigos distintos identifica cada código',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE dfe_evento(documento TEXT,evento TEXT,titulo TEXT,visto_ate TEXT);
    INSERT INTO dfe_evento VALUES ('nfse','305120','Bloqueio de NFS-e por Ofício',''),('nfse','305102','Bloqueio de NFS-e por Ofício','');`);
  const f=catalogoDocumental(db).fichas.get('/nfse/eventos/bloqueio-de-nfs-e-por-oficio')!;
  expect(f.titulo).toBe('Bloqueio de NFS-e por Ofício — eventos 305102, 305120');
  expect(f.aviso).toMatch(/códigos de evento distintos: 305102, 305120/);
  db.close();
});

test('registro sem modelo expresso é identificado como tal',()=>{
  expect(modeloNaoIndicado({modelos:''})).toBe(true);
  expect(modeloNaoIndicado({modelos:'57/67'})).toBe(false);
  expect(modeloNaoIndicado({cstat:'539'})).toBe(false);
});

test('variações só de pontuação final, espaço ou caixa não contam como significados diferentes',()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE dfe_mensagem(documento TEXT,cstat TEXT,mensagem TEXT,visto_ate TEXT);
    INSERT INTO dfe_mensagem VALUES ('bpe','252','Rejeição: Ambiente informado diverge','') ,('mdfe','252','Rejeição:  ambiente informado diverge.','');`);
  const f=catalogoDocumental(db).fichas.get('/dfe/cstat/252')!;
  expect(f.aviso).toBeUndefined();
  expect(f.descricao).toBe('Rejeição: Ambiente informado diverge');
  db.close();
});
