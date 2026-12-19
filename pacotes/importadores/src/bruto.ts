import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Bruto } from './tipos.ts';

export const USER_AGENT = 'Indagatrix-coletor/1.0';

export interface OpcoesBaixar {
  tentativas?: number;
  timeoutMs?: number;
  /** Espera antes da 2ª tentativa; dobra a cada nova tentativa. */
  esperaBaseMs?: number;
  extensao?: string;
  init?: RequestInit;
}

const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function extensaoDaUrl(url: string): string {
  const m = /\.([a-z0-9]{2,5})(?:$|[?#])/i.exec(new URL(url).pathname);
  return m?.[1]?.toLowerCase() ?? 'bin';
}

/**
 * Baixa uma URL com timeout, tentativas com espera crescente (respeitando Retry-After)
 * e User-Agent próprio. Uma requisição por vez.
 */
export async function baixarUrl(f: typeof fetch, url: string, o: OpcoesBaixar = {}): Promise<Bruto> {
  const tentativas = o.tentativas ?? 3;
  const timeoutMs = o.timeoutMs ?? 60_000;
  let espera = o.esperaBaseMs ?? 5_000;
  let ultimoErro: unknown;
  for (let i = 1; i <= tentativas; i++) {
    let retryAfterMs: number | undefined;
    try {
      const resp = await f(url, {
        ...o.init,
        headers: { 'User-Agent': USER_AGENT, ...(o.init?.headers as Record<string, string> | undefined) },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (resp.ok) {
        return { bytes: new Uint8Array(await resp.arrayBuffer()), url, extensao: o.extensao ?? extensaoDaUrl(url) };
      }
      const ra = resp.headers.get('retry-after');
      if (ra) retryAfterMs = /^\d+$/.test(ra) ? Number(ra) * 1000 : Math.max(0, Date.parse(ra) - Date.now());
      ultimoErro = new Error(`HTTP ${resp.status} em ${url}`);
      if (resp.status >= 400 && resp.status < 500 && resp.status !== 408 && resp.status !== 429) break;
    } catch (e) {
      ultimoErro = e;
    }
    if (i < tentativas) {
      await esperar(Math.max(espera, retryAfterMs ?? 0));
      espera *= 2;
    }
  }
  const msg = ultimoErro instanceof Error ? `${ultimoErro.message}${causa(ultimoErro)}` : String(ultimoErro);
  throw new Error(`falha ao baixar ${url} após ${tentativas} tentativa(s): ${msg}`);
}

function causa(e: Error): string {
  const c = (e as { cause?: { code?: string; message?: string } }).cause;
  return c ? ` (${c.code ?? c.message ?? ''})` : '';
}

export function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Grava o bruto em <brutosDir>/<id>/<hash>.<ext> e devolve o caminho. */
export function gravarBruto(brutosDir: string, id: string, hash: string, b: Bruto): string {
  const dir = join(brutosDir, id);
  mkdirSync(dir, { recursive: true });
  const caminho = join(dir, `${hash}.${b.extensao}`);
  writeFileSync(caminho, b.bytes);
  return caminho;
}

/** Bruto que parece página HTML (comum em erro com status 200). */
export function pareceHtml(bytes: Uint8Array): boolean {
  const inicio = new TextDecoder('utf-8', { fatal: false })
    .decode(bytes.subarray(0, 512))
    .replace(/^\uFEFF/, '')
    .trimStart()
    .toLowerCase();
  return inicio.startsWith('<!doctype html') || inicio.startsWith('<html');
}

/** Envia o bruto ao R2 se as variáveis R2_* existirem. Falha aqui não derruba a rodada. */
export async function enviarR2(chave: string, bytes: Uint8Array, env = process.env): Promise<'enviado' | 'sem-config' | string> {
  const { R2_BUCKET, R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = env;
  if (!R2_BUCKET || !R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) return 'sem-config';
  try {
    const { AwsClient } = await import('aws4fetch');
    const cliente = new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: 's3', region: 'auto' });
    const resp = await cliente.fetch(`${R2_ENDPOINT.replace(/\/$/, '')}/${R2_BUCKET}/${chave}`, { method: 'PUT', body: bytes });
    return resp.ok ? 'enviado' : `R2 respondeu HTTP ${resp.status}`;
  } catch (e) {
    return `R2 falhou: ${e instanceof Error ? e.message : String(e)}`;
  }
}
