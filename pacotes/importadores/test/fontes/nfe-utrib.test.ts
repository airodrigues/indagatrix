import { expect, test } from 'vitest';
import { importadorNfeUtrib } from '../../src/fontes/nfe-utrib.ts';
import { conferirFixture } from './fixture.ts';

test('nfe-utrib: unidade por NCM com a vigência da tabela', async () => {
  await conferirFixture(importadorNfeUtrib);
});

test('nfe-utrib: baixar guarda o cookie de sessão do portal e acha o link mais recente', async () => {
  const pedidos: { url: string; cookie: string | null }[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    const cookie = new Headers(init?.headers).get('cookie');
    pedidos.push({ url: String(url), cookie });
    if (!cookie) return new Response('', { status: 302, headers: { location: String(url), 'set-cookie': 'ASP.NET_SessionId=abc; path=/' } });
    if (String(url).includes('listaConteudo')) {
      return new Response('<a href="exibirArquivo.aspx?conteudo=NOVO=">Tabela de NCM e respectiva uTrib (Comércio Exterior) - Vigente a partir de 01/10/2026</a><a href="exibirArquivo.aspx?conteudo=VELHO=">Tabela de NCM e respectiva uTrib (Comércio Exterior) - 2025</a>');
    }
    return new Response(new Uint8Array([0x50, 0x4b, 3, 4]));
  }) as unknown as typeof fetch;
  const b = await importadorNfeUtrib.baixar({ fetch: f, hoje: '2026-12-19' });
  expect(b.extensao).toBe('xlsx');
  expect(pedidos.at(-1)).toEqual({ url: 'https://www.nfe.fazenda.gov.br/portal/exibirArquivo.aspx?conteudo=NOVO=', cookie: 'ASP.NET_SessionId=abc' });
});
