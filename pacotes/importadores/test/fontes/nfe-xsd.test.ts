import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { nfeCampoXml } from '@indagatrix/tabelas';
import { importadoresNfeXsd, extrairCamposXsd } from '../../src/fontes/nfe-xsd.ts';
import { lerZip } from '../../src/util.ts';

const ctx = { hoje: '2026-12-20', dadosDir: '' };
const ficheiro = new URL('../fixtures/nfe-xsd-010i/bruto.zip', import.meta.url);

test('expande os tipos, grupos, escolhas, atributos, assinatura e eventos com identidade por caminho', async () => {
  const imp = importadoresNfeXsd.find(i => i.id === 'nfe-xsd-010i')!;
  const r = await imp.extrair({ bytes: readFileSync(ficheiro), url: imp.url, extensao: 'zip' }, ctx);
  const campos = r.tabelas.nfe_campo_xml!.map(c => nfeCampoXml.esquema.parse(c.dados));
  const caminho = (p: string) => campos.find(x => x.caminho === p);
  expect(caminho('/NFe/infNFe/@Id')).toMatchObject({ natureza: 'atributo', min_ocorre: '1', namespace: '' });
  expect(caminho('/NFe/infNFe/ide/mod')).toMatchObject({ restricoes: expect.stringContaining('55') });
  expect(caminho('/NFe/infNFe/det/prod/CNPJFab')).toMatchObject({ natureza: 'elemento' });
  expect(caminho('/NFe/Signature/SignedInfo/Reference/DigestValue')).toMatchObject({ namespace: 'http://www.w3.org/2000/09/xmldsig#' });
  expect(campos.filter(x => x.tag === 'vBC').length).toBeGreaterThan(10);
  expect(campos.filter(x => x.caminho === '/detEvento').map(x => x.evento)).toEqual(expect.arrayContaining(['112110', '211110']));
  expect(campos.some(x => x.compositores.includes('choice'))).toBe(true);
  expect(new Set(campos.map(nfeCampoXml.chave)).size).toBe(campos.length);
  expect(r.rejeitados).toEqual([]);
});

test('dependência ausente e tipos não reconhecidos falham integralmente', () => {
  const zip = lerZip(readFileSync(ficheiro));
  const entrada = [...zip.keys()].find(x => x.endsWith('/NFe/nfe_v4.00.xsd'))!;
  const ausente = new Map(zip);
  ausente.delete([...zip.keys()].find(x => x.endsWith('/NFe/DFeTiposBasicos_v1.00.xsd'))!);
  expect(() => extrairCamposXsd(ausente, entrada)).toThrow(/dependência/i);
  const alterado = new Map(zip);
  alterado.set(entrada, Buffer.from(Buffer.from(zip.get(entrada)!).toString('utf8').replace('type="TNFe"', 'type="Inexistente"')));
  expect(() => extrairCamposXsd(alterado, entrada)).toThrow(/tipo/i);
});
