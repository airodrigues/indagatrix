import { DatabaseSync } from 'node:sqlite';
import { expect,test } from 'vitest';
import { catalogoDocumental,rotasDocumentais } from '../src/documentos.ts';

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
