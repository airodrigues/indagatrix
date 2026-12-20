import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { getCACertificates, setDefaultCACertificates } from 'node:tls';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { hojeBrasilia, SITUACOES_PROBLEMA } from '@indagatrix/nucleo';
import { rodar } from './orquestrador.ts';
import { importadores } from './registro.ts';
import { resumoMarkdown } from './resumo.ts';
import { ErroSemFonte, type Importador } from './tipos.ts';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const fixtures = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'test', 'fixtures');

/** Cadeias extras em certs/*.pem (ex.: ICP-Brasil), somadas às confiáveis do Node. */
function carregarCertificados(): void {
  const dir = join(raiz, 'certs');
  if (!existsSync(dir)) return;
  const extras = readdirSync(dir)
    .filter((n) => n.endsWith('.pem'))
    .map((n) => readFileSync(join(dir, n), { encoding: 'utf8' }));
  if (extras.length) setDefaultCACertificates([...getCACertificates('default'), ...extras]);
}

/** --offline: lê o primeiro arquivo bruto* da fixture no lugar do download. */
function offline(imp: Importador): Importador {
  return {
    ...imp,
    baixar: async () => {
      const dir = join(fixtures, imp.id);
      const nome = existsSync(dir) ? readdirSync(dir).sort().find((n) => n.startsWith('bruto')) : undefined;
      if (!nome && (imp.id.startsWith('manual-') || imp.fixtureOpcional)) throw new ErroSemFonte('fonte sem fixture offline');
      if (!nome) throw new Error(`sem fixture bruto* em ${dir}`);
      return { bytes: new Uint8Array(readFileSync(join(dir, nome))), url: `fixture:${imp.id}/${nome}`, extensao: extname(nome).slice(1) || 'bin' };
    },
  };
}

const { values } = parseArgs({
  options: {
    fonte: { type: 'string' },
    forcar: { type: 'boolean', default: false },
    local: { type: 'boolean', default: false },
    offline: { type: 'boolean', default: false },
    dados: { type: 'string' },
  },
});

carregarCertificados();
const dadosDir = resolve(values.dados ?? join(raiz, 'dados'));
const somente = values.fonte?.split(',').map((s) => s.trim()).filter(Boolean).flatMap(s => s === 'nfse-iss' ? importadores.filter(i => i.id.startsWith('nfse-iss-')).map(i => i.id) : [s]);
if (somente) {
  const desconhecidas = somente.filter((id) => !importadores.some((i) => i.id === id));
  if (desconhecidas.length) {
    console.error(`fonte(s) desconhecida(s): ${desconhecidas.join(', ')}`);
    process.exit(2);
  }
}
const lista = values.offline ? importadores.map(offline) : importadores;
const r = await rodar(lista, {
  dadosDir,
  brutosDir: join(raiz, '.brutos'),
  saidaDir: values.dados ? join(dadosDir, '..', 'saida') : join(raiz, 'saida'),
  hoje: hojeBrasilia(),
  fetch: globalThis.fetch,
  somente,
  forcar: values.forcar,
  local: values.local,
  log: (m) => console.error(m),
});
console.log(resumoMarkdown(r));
if (values.offline && Object.values(r.fontes).some(f => SITUACOES_PROBLEMA.includes(f.situacao))) process.exitCode = 1;
