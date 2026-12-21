// Gera a base de fixture, constrói o site em dist-teste e serve (usado pelo webServer do Playwright).
import { execSync, spawn } from 'node:child_process';
import { cpSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { DIR_TESTE, gerarBaseTeste } from './base-teste.ts';

const env = { ...process.env, INDAGATRIX_DB: gerarBaseTeste(), INDAGATRIX_DIST: './dist-teste', INDAGATRIX_PUBLIC: join(DIR_TESTE, 'public') };
cpSync('public', env.INDAGATRIX_PUBLIC, { recursive: true, filter: caminho => basename(caminho) !== 'busca' && !(basename(caminho) === 'iss' && basename(dirname(caminho)) === 'dados') });
execSync('pnpm exec astro build', { env, stdio: 'inherit' });
spawn('pnpm exec astro preview --ignore-lock --host 127.0.0.1 --port 4321', { env, stdio: 'inherit', shell: true });
