import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { expect } from 'vitest';
import type { Importador } from '../../src/tipos.ts';

interface Esperado {
  contagens: Record<string, number>;
  registros: Record<string, unknown[]>;
  /** Trechos que devem aparecer nos motivos de rejeição (na ordem). */
  rejeitados?: string[];
}

const dirFixtures = join(import.meta.dirname, '..', 'fixtures');

/** Roda `extrair` sobre fixtures/<id>/bruto.* e confere contra fixtures/<id>/esperado.json. */
export async function conferirFixture(imp: Importador, id = imp.id) {
  const dir = join(dirFixtures, id);
  const nome = readdirSync(dir).find((n) => n.startsWith('bruto'))!;
  const bruto = { bytes: new Uint8Array(readFileSync(join(dir, nome))), url: `fixture:${id}`, extensao: extname(nome).slice(1) };
  const esperado = JSON.parse(readFileSync(join(dir, 'esperado.json'), 'utf8')) as Esperado;
  const r = await imp.extrair(bruto, { hoje: '2026-12-19', dadosDir: '' });
  const contagens = Object.fromEntries(Object.entries(r.tabelas).map(([t, l]) => [t, l.length]));
  expect(contagens).toEqual(esperado.contagens);
  for (const [tabela, registros] of Object.entries(esperado.registros)) {
    for (const reg of registros) expect(r.tabelas[tabela], `${tabela}: ${JSON.stringify(reg)}`).toContainEqual(reg);
  }
  const motivos = r.rejeitados.map((x) => x.motivo);
  expect(motivos.length).toBe((esperado.rejeitados ?? []).length);
  (esperado.rejeitados ?? []).forEach((trecho, i) => expect(motivos[i]).toContain(trecho));
  return r;
}
