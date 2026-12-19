import { expect, test } from 'vitest';
import { verificarAtualizacao, conferirPrevia } from '../robo.ts';

test('o robô registra falhas dos checks e mantém a sequência possível', () => {
  const chamadas: string[] = [];
  const r = verificarAtualizacao(comando => {
    chamadas.push(comando);
    return { codigo: comando === 'test' || comando === 'base' ? 1 : 0, log: 'resultado de ' + comando };
  });
  expect(chamadas).toEqual(['test', 'base']);
  expect(r.codigo).toBe(1);
  expect(r.resumo).toContain('🔴 test');
  expect(r.resumo).toContain('resultado de base');
  expect(r.resumo).toContain('⚪ site:build');
  expect(r.resumo).toContain('⚪ orcamentos');
});

test('uma coleta que passa nos checks registra os quatro verdes', () => {
  const r = verificarAtualizacao(() => ({ codigo: 0, log: 'ok' }));
  expect(r.codigo).toBe(0);
  expect(r.resumo.match(/🟢/g)).toHaveLength(4);
});

test('valida Access sem seguir redirecionamentos nem aceitar uma prévia pública', async () => {
  const url = 'https://indagatrix.exemplo.workers.dev';
  const fetchRedirect = async (_url: unknown, init?: RequestInit) => {
    expect(init?.redirect).toBe('manual');
    return new Response(null, { status: 302, headers: { Location: 'https://equipe.cloudflareaccess.com/cdn-cgi/access/login/previa' } });
  };
  await expect(conferirPrevia(url, fetchRedirect as typeof fetch)).resolves.toBeUndefined();
  await expect(conferirPrevia(url, async () => new Response('conteúdo', { status: 200 }))).rejects.toThrow(/Access/);
  await expect(conferirPrevia(url, async () => new Response(null, { status: 302, headers: { Location: 'https://exemplo.com/login' } }))).rejects.toThrow(/Access/);
  await expect(conferirPrevia('https://indagatrix.com.br', fetchRedirect as typeof fetch)).rejects.toThrow(/workers.dev/);
});
