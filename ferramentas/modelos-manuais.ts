import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarModelo, manuais } from '@indagatrix/importadores';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destinoDir = join(raiz, 'modelos-manuais');
mkdirSync(destinoDir, { recursive: true });
for (const d of manuais) {
  const nome = d.nomeModelo ?? d.tabela.nome;
  const destino = join(destinoDir, `${nome}.xlsx`);
  await gerarModelo(d, destino);
  console.log(`modelo gerado: modelos-manuais/${nome}.xlsx`);
}
console.log(`${manuais.length} modelo(s).`);
