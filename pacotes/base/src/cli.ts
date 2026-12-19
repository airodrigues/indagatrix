import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { hojeBrasilia } from '@indagatrix/nucleo';
import { importadores } from '@indagatrix/importadores';
import { gerarBase } from './gerar.ts';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { values } = parseArgs({ options: { dados: { type: 'string' }, saida: { type: 'string' }, hoje: { type: 'string' } } });
const saida = resolve(values.saida ?? join(raiz, 'saida', 'indagatrix.sqlite'));
const hoje = values.hoje ?? hojeBrasilia();
gerarBase({
  dadosDir: resolve(values.dados ?? join(raiz, 'dados')),
  saida,
  hoje,
  tabelas: importadores.flatMap((i) => i.tabelas),
  estatisticaDir: join(raiz, 'saida', 'estatistica'),
});
console.log(`base gerada: ${saida} (hoje = ${hoje})`);
