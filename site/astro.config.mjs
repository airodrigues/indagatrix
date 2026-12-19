import { defineConfig } from 'astro/config';

export default defineConfig({
  // INDAGATRIX_DIST permite construir a versão de teste (base de fixture) sem tocar no dist real
  outDir: process.env.INDAGATRIX_DIST ?? './dist',
  output: 'static',
  site: process.env.PUBLIC_SITE ?? 'https://indagatrix.com.br',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
});
