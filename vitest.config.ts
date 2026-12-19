import { defineConfig } from 'vitest/config';

// Vitest 4+ não lê mais vitest.workspace.ts: os projetos ficam aqui (ver docs/ARQUITETURA.md).
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'ferramentas', root: './ferramentas', include: ['test/**/*.test.ts'] } },
      { test: { name: 'nucleo', root: './pacotes/nucleo', include: ['test/**/*.test.ts'] } },
      { test: { name: 'base', root: './pacotes/base', include: ['test/**/*.test.ts'] } },
      { test: { name: 'site', root: './site', include: ['test/**/*.test.ts'] } },
      { test: { name: 'importadores', root: './pacotes/importadores', include: ['test/**/*.test.ts'], testTimeout: 30000 } },
    ],
  },
});
