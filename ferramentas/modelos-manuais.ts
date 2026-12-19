import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarModelo, manuais } from '@indagatrix/importadores';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destinoDir = join(raiz, 'modelos-manuais');
mkdirSync(destinoDir, { recursive: true });
for (const d of manuais) {
  const destino = join(destinoDir, `${d.tabela.nome}.xlsx`);
  await gerarModelo(d, destino);
  console.log(`modelo gerado: modelos-manuais/${d.tabela.nome}.xlsx`);
}
console.log(`${manuais.length} modelo(s).`);
