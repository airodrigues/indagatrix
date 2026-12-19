import { defineConfig } from 'astro/config';
import { gerarIndice } from '@indagatrix/base';
import { abrirBase } from './src/lib/dados.ts';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  publicDir: process.env.INDAGATRIX_PUBLIC ?? './public',
  integrations: [{
    name: 'indice-busca',
    hooks: {
      'astro:config:setup'({ command, config, logger }) {
        if (command !== 'build' && command !== 'dev') return;
        const db = abrirBase();
        try {
          const { arquivos, bytes } = gerarIndice(db, fileURLToPath(new URL('busca/', config.publicDir)));
          logger.info(`${arquivos} arquivos, ${bytes} bytes`);
        } finally {
          db.close();
        }
      },
    },
  }],
  // INDAGATRIX_DIST permite construir a versão de teste (base de fixture) sem tocar no dist real
  outDir: process.env.INDAGATRIX_DIST ?? './dist',
  output: 'static',
  site: process.env.PUBLIC_SITE ?? 'https://indagatrix.com.br',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
