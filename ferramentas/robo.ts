import { spawnSync } from 'node:child_process';
import { appendFileSync, closeSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

type Comando = 'test' | 'base' | 'site:build' | 'orcamentos';
type Resultado = { codigo: number; log: string };

export function verificarAtualizacao(executar: (comando: Comando) => Resultado) {
  const linhas = ['', '## Verificações da atualização', ''];
  let codigo = 0;
  let baseOk = true;
  for (const comando of ['test', 'base', 'site:build', 'orcamentos'] as const) {
    if (!baseOk) {
      linhas.push('- ⚪ ' + comando + ' (etapa anterior falhou)');
      continue;
    }
    const resultado = executar(comando);
    if (!resultado.codigo) {
      linhas.push('- 🟢 ' + comando);
      continue;
    }
    codigo = 1;
    linhas.push('- 🔴 ' + comando + ' (exit ' + resultado.codigo + ')', '', '~~~text',
      resultado.log.trim().split('\n').slice(-40).join('\n'), '~~~', '');
    if (comando === 'base' || comando === 'site:build') baseOk = false;
  }
  return { codigo, resumo: linhas.join('\n') + '\n' };
}

/** Confere o desafio de Access na capa e na ficha, sem usar ou imprimir credenciais. */
export async function conferirPrevia(endereco: string, buscar = fetch) {
  const url = new URL(endereco);
  if (url.protocol !== 'https:' || !/^indagatrix\.[a-z0-9-]+\.workers\.dev$/.test(url.hostname)
    || url.pathname !== '/' || url.port || url.username || url.password || url.search || url.hash) {
    throw new Error('PREVIA_URL deve ser a raiz HTTPS do Worker indagatrix em workers.dev');
  }
  for (const rota of ['/', '/ncm/22030000/']) {
    const resposta = await buscar(new URL(rota, url), { redirect: 'manual', signal: AbortSignal.timeout(20_000) });
    const local = resposta.headers.get('location');
    await resposta.body?.cancel();
    const destino = local ? new URL(local, url) : undefined;
    const desafio = [302, 303, 307, 308].includes(resposta.status) &&
      destino?.protocol === 'https:' && destino.hostname.endsWith('.cloudflareaccess.com') &&
      destino.pathname.startsWith('/cdn-cgi/access/login');
    if (!desafio) throw new Error('Cloudflare Access não confirmou proteção em ' + rota + ' (HTTP ' + resposta.status + ')');
  }
}

function executarLocal(comando: Comando): Resultado {
  const arquivo = join('saida', 'check-' + comando.replace(':', '-') + '.log');
  const fd = openSync(arquivo, 'w');
  try {
    const r = spawnSync('pnpm', [comando], { stdio: ['ignore', fd, fd], shell: process.platform === 'win32' });
    return { codigo: r.status ?? 1, log: r.error?.message ?? readFileSync(arquivo, 'utf8') };
  } finally {
    closeSync(fd);
  }
}

if (import.meta.main) {
  const acao = process.argv[2];
  if (acao === 'verificar') {
    mkdirSync('saida', { recursive: true });
    const r = verificarAtualizacao(executarLocal);
    appendFileSync('saida/resumo.md', r.resumo, 'utf8');
    console.log(r.resumo);
    process.exitCode = r.codigo;
  } else if (acao === 'previa') {
    await conferirPrevia(process.env.PREVIA_URL ?? '');
    console.log('Cloudflare Access respondeu com o desafio de autenticação.');
  } else {
    throw new Error('Use robo.ts verificar ou previa');
  }
}
