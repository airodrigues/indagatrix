// Gera a base de fixture, constrói o site em dist-teste e serve (usado pelo webServer do Playwright).
import { execSync, spawn } from 'node:child_process';
import { gerarBaseTeste } from './base-teste.ts';

const env = { ...process.env, INDAGATRIX_DB: gerarBaseTeste(), INDAGATRIX_DIST: './dist-teste' };
execSync('pnpm exec astro build', { env, stdio: 'inherit' });
spawn('pnpm exec astro preview --host 127.0.0.1 --port 4321', { env, stdio: 'inherit', shell: true });
