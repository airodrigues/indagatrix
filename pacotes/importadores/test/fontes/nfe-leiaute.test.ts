import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { importadorNfeLeiaute } from '../../src/fontes/nfe-leiaute.ts';
import { nfeCampoLeiaute } from '@indagatrix/tabelas';

test('lê os IDs e pais documentais sem transformar grupos artificiais em tags', async () => {
  const r = await importadorNfeLeiaute.extrair({ bytes: readFileSync(new URL('../fixtures/nfe-leiaute/bruto.html', import.meta.url)), url: importadorNfeLeiaute.url, extensao: 'html' }, { hoje: '2026-12-20', dadosDir: '' });
  const rows = r.tabelas.nfe_campo_leiaute!.map(x => nfeCampoLeiaute.esquema.parse(x.dados));
  expect(rows).toContainEqual(expect.objectContaining({ id_campo: 'A03', campo: 'Id', caminho: '/NFe/infNFe/@Id' }));
  expect(rows).toContainEqual(expect.objectContaining({ id_campo: 'YA02', campo: 'tPag', caminho: '/NFe/infNFe/pag/detPag/tPag', descricao: expect.stringContaining('Meio de pagamento') }));
  expect(rows.filter(x => x.campo === '-x-').every(x => x.tipo_ocorrencia === 'sequencia')).toBe(true);
  expect(new Set(rows.map(nfeCampoLeiaute.chave)).size).toBe(rows.length);
});
