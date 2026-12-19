import { defineConfig } from '@playwright/test';

// Usa o Edge instalado no Windows (canal msedge) para não baixar navegador; no CI, o Chromium do Playwright.
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  use: { baseURL: 'http://127.0.0.1:4321', ...(process.env.CI ? {} : { channel: 'msedge' }) },
  webServer: { command: 'pnpm exec astro preview --host 127.0.0.1 --port 4321', url: 'http://127.0.0.1:4321/esboco/capa/', reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
