import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

test('importação offline de planilha manual sem fixture registra sem-fonte', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-offline-'));
  try {
    const dados = join(raiz, 'dados');
    const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url));
    const resultado = spawnSync(process.execPath, [cli, '--offline', '--fonte', 'manual-tipi', '--dados', dados], { encoding: 'utf8' });
    expect(resultado.status, resultado.stderr).toBe(0);
    const fontes = JSON.parse(readFileSync(join(dados, '_fontes.json'), 'utf8'));
    expect(fontes['manual-tipi'].situacao).toBe('sem-fonte');
  } finally {
    rmSync(raiz, { recursive: true, force: true });
  }
});
