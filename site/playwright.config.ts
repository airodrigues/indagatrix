import { defineConfig } from '@playwright/test';

// Usa o Edge instalado no Windows (canal msedge) para não baixar navegador; no CI, o Chromium do Playwright.
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  use: { baseURL: 'http://127.0.0.1:4321', ...(process.env.CI ? {} : { channel: 'msedge' }) },
  // O e2e roda sobre a base de fixture (test/base-teste.ts), não sobre os dados reais.
  webServer: { command: 'node test/preparar-e2e.ts', url: 'http://127.0.0.1:4321/esboco/capa/', reuseExistingServer: false, timeout: 180_000 },
});
