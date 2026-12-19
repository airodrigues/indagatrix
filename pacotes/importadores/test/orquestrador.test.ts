import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import { lerCsv, lerFontes, type DefinicaoTabela } from '@indagatrix/nucleo';
import { baixarUrl } from '../src/bruto.ts';
import { rodar, type OpcoesRodada } from '../src/orquestrador.ts';
import { resumoMarkdown } from '../src/resumo.ts';
import { ErroSemFonte, type Importador } from '../src/tipos.ts';
import { importadorConfazCst } from '../src/fontes/confaz-cst.ts';
import { importadorRfbCst } from '../src/fontes/rfb-cst.ts';
import { importadorSvrsCclassTrib } from '../src/fontes/svrs-cclasstrib.ts';
import { importadoresCbenefXlsx } from '../src/fontes/cbenef.ts';

type Ncm = { codigo: string; descricao: string };
const tabelaNcm: DefinicaoTabela<Ncm> = {
  nome: 'ncm',
  arquivo: () => 'ncm.csv',
  campos: ['codigo', 'descricao'],
  esquema: z.object({ codigo: z.string().regex(/^\d+$/), descricao: z.string().min(1) }),
  chave: (r) => r.codigo,
};

/** fetch simulado: devolve o corpo da vez (string) ou lança (Error). */
function fetchFalso(respostas: (string | Error)[]): typeof fetch & { chamadas: number } {
  const f = (async () => {
    const r = respostas[Math.min(f.chamadas, respostas.length - 1)];
    f.chamadas++;
    if (r instanceof Error) throw r;
    return new Response(r, { status: 200 });
  }) as unknown as typeof fetch & { chamadas: number };
  f.chamadas = 0;
  return f;
}

function importadorFalso(id = 'falso', formato = 'json'): Importador {
  return {
    id,
    nome: `Fonte ${id}`,
    orgao: 'Órgão de teste',
    url: `https://exemplo.gov.br/${id}.json`,
    formato,
    ondeRoda: 'qualquer',
    tabelas: [tabelaNcm],
    baixar: async (ctx) => baixarUrl(ctx.fetch, `https://exemplo.gov.br/${id}.json`, { esperaBaseMs: 1 }),
    extrair: async (b) => {
      const linhas = JSON.parse(new TextDecoder().decode(b.bytes)) as Ncm[];
      return { tabelas: { ncm: linhas.map((dados) => ({ dados })) }, rejeitados: [] };
    },
  };
}

function opcoes(f: typeof fetch, extra: Partial<OpcoesRodada> = {}): OpcoesRodada {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-orq-'));
  return {
    dadosDir: join(raiz, 'dados'),
    brutosDir: join(raiz, '.brutos'),
    saidaDir: join(raiz, 'saida'),
    hoje: '2026-12-19',
    fetch: f,
    local: false,
    ...extra,
  };
}

const json = (linhas: Ncm[]) => JSON.stringify(linhas);
const dois = json([
  { codigo: '22030000', descricao: 'Cervejas' },
  { codigo: '22041000', descricao: 'Espumantes' },
]);

describe('rodar', () => {
  test('cBenef isola as partições estaduais inclusive quando uma fonte falha', async () => {
    const fonte = (uf: string) => {
      const bytes = readFileSync(new URL(`./fixtures/sefaz-${uf}-cbenef/bruto.xlsx`, import.meta.url));
      const imp = importadoresCbenefXlsx.find((i) => i.id === `sefaz-${uf}-cbenef`)!;
      return { ...imp, baixar: async () => ({ bytes, url: `fixture:${uf}`, extensao: 'xlsx' }) };
    };
    const sp = fonte('sp'), es = fonte('es');
    const o = opcoes(fetchFalso([]), { local: true });
    await rodar([sp], o);
    const spCsv = join(o.dadosDir, 'cbenef-sp.csv');
    const antes = readFileSync(spCsv);
    const r = await rodar([es], o);
    expect(r.fontes[es.id]?.situacao).toBe('ok');
    const esCsv = join(o.dadosDir, 'cbenef-es.csv');
    const antesEs = readFileSync(esCsv);
    expect(readFileSync(spCsv)).toEqual(antes);
    const falha = await rodar([{ ...sp, baixar: es.baixar }], { ...o, hoje: '2026-12-20' });
    expect(falha.fontes[sp.id]?.situacao).toBe('extracao-falhou');
    expect(readFileSync(spCsv)).toEqual(antes);
    expect(readFileSync(esCsv)).toEqual(antesEs);
  });
  test('SVRS grava CST, detalhes e cClassTrib sem alterar os cinco sistemas anteriores', async () => {
    const confaz = readFileSync(new URL('./fixtures/confaz-cst/bruto.html', import.meta.url), 'utf8');
    const svrs = readFileSync(new URL('./fixtures/svrs-cclasstrib/bruto.html', import.meta.url), 'utf8');
    const bytes = readFileSync(new URL('./fixtures/rfb-cst-manual/bruto.xlsx', import.meta.url));
    const federal = { ...importadorRfbCst, baixar: async () => ({ bytes, url: 'fixture:rfb-cst', extensao: 'xlsx' }) };
    const o = opcoes(fetchFalso([confaz, svrs]), { local: true });
    await rodar([federal, importadorConfazCst], o);
    const arquivos = ['icms', 'csosn', 'ipi', 'pis', 'cofins'].map((s) => join(o.dadosDir, `cst-${s}.csv`));
    const antes = arquivos.map((a) => readFileSync(a));
    const r = await rodar([importadorSvrsCclassTrib], o);
    expect(r.fontes['svrs-cclasstrib']).toMatchObject({ situacao: 'ok', registros: 23 });
    expect(arquivos.map((a) => readFileSync(a))).toEqual(antes);
    const novos = ['cst-ibs-cbs.csv', 'cst_ibs_cbs.csv', 'cclasstrib.csv', 'lc214_relacao.csv'].map((a) => join(o.dadosDir, a));
    expect(novos.map((a) => lerCsv(a).length)).toEqual([5, 5, 9, 4]);
    const originais = novos.map((a) => readFileSync(a));
    const falha = await rodar([importadorSvrsCclassTrib], { ...o, hoje: '2026-12-20', fetch: fetchFalso([svrs.replace('"IndNfe": true', '"IndNfe": 1')]) });
    expect(falha.fontes['svrs-cclasstrib']?.situacao).toBe('extracao-falhou');
    expect(novos.map((a) => readFileSync(a))).toEqual(originais);
    expect(arquivos.map((a) => readFileSync(a))).toEqual(antes);
  });

  test('fontes CST independentes preservam as partições dos outros sistemas em nova coleta', async () => {
    const html = readFileSync(new URL('./fixtures/confaz-cst/bruto.html', import.meta.url), 'utf8');
    const bytes = readFileSync(new URL('./fixtures/rfb-cst-manual/bruto.xlsx', import.meta.url));
    const federal = { ...importadorRfbCst, baixar: async () => ({ bytes, url: 'fixture:rfb-cst', extensao: 'xlsx' }) };
    const o = opcoes(fetchFalso([html]), { local: true });
    await rodar([federal, importadorConfazCst], o);
    const ipi = readFileSync(join(o.dadosDir, 'cst-ipi.csv'));
    const icms = readFileSync(join(o.dadosDir, 'cst-icms.csv'));
    const resultado = await rodar([importadorConfazCst], { ...o, hoje: '2026-12-20', fetch: fetchFalso([html.replace('Tributada integralmente</p>', 'Tributada integralmente (teste)</p>')]) });
    expect(resultado.fontes['confaz-cst']?.situacao).toBe('ok');
    expect(readFileSync(join(o.dadosDir, 'cst-icms.csv'))).not.toEqual(icms);
    expect(readFileSync(join(o.dadosDir, 'cst-ipi.csv'))).toEqual(ipi);
    expect(lerCsv(join(o.dadosDir, 'cst-pis.csv'))).toHaveLength(33);
    expect(lerCsv(join(o.dadosDir, 'cst-cofins.csv'))).toHaveLength(33);
  });

  test('rodada nova grava CSV, bruto e _fontes.json com situação ok', async () => {
    const o = opcoes(fetchFalso([dois]));
    const r = await rodar([importadorFalso()], o);
    expect(lerCsv(join(o.dadosDir, 'ncm.csv'))).toHaveLength(2);
    const fontes = lerFontes(o.dadosDir);
    expect(fontes.falso).toMatchObject({ situacao: 'ok', registros: 2, ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19' });
    expect(fontes.falso?.ultimo_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(existsSync(join(o.brutosDir, 'falso', `${fontes.falso?.ultimo_hash}.json`))).toBe(true);
    expect(r.mudou).toBe(true);
    expect(existsSync(join(o.dadosDir, '_atualizacoes', '2026-12-19.json'))).toBe(true);
    expect(existsSync(join(o.saidaDir!, 'resumo.md'))).toBe(true);
  });

  test('segunda rodada com o mesmo bruto → sem-mudanca, CSV intacto, sem _atualizacoes', async () => {
    const o = opcoes(fetchFalso([dois]));
    await rodar([importadorFalso()], o);
    const antes = readFileSync(join(o.dadosDir, 'ncm.csv'));
    const o2 = { ...o, hoje: '2026-12-20' };
    const r = await rodar([importadorFalso()], o2);
    expect(lerFontes(o.dadosDir).falso?.situacao).toBe('sem-mudanca');
    expect(readFileSync(join(o.dadosDir, 'ncm.csv'))).toEqual(antes);
    expect(r.mudou).toBe(false);
    expect(existsSync(join(o.dadosDir, '_atualizacoes', '2026-12-20.json'))).toBe(false);
  });

  test('duas rodadas no mesmo dia preservam o diff das duas coletas', async () => {
    const o = opcoes(fetchFalso([json([{ codigo: '22030000', descricao: 'Cervejas' }])]));
    await rodar([importadorFalso()], o);
    await rodar([importadorFalso()], { ...o, fetch: fetchFalso([json([
      { codigo: '22030000', descricao: 'Cervejas de malte' },
      { codigo: '22041000', descricao: 'Espumantes' },
    ])]) });
    const atualizacao = JSON.parse(readFileSync(join(o.dadosDir, '_atualizacoes', '2026-12-19.json'), 'utf8'));
    expect(atualizacao.diffs).toEqual([{
      tabela: 'ncm', incluidos: ['22030000', '22041000'], alterados: [{ chave: '22030000', campos: ['descricao'] }],
      excluidos: [], reabertos: [],
    }]);
  });

  test('sem mudança nenhuma → não cria _atualizacoes/', async () => {
    const o = opcoes(fetchFalso([json([])]));
    const r = await rodar([importadorFalso()], o);
    expect(r.mudou).toBe(false);
    expect(existsSync(join(o.dadosDir, '_atualizacoes'))).toBe(false);
  });

  test('fetch que rejeita → falhou, CSV intacto, outras fontes seguem', async () => {
    const o = opcoes(fetchFalso([dois]));
    await rodar([importadorFalso()], o);
    const antes = readFileSync(join(o.dadosDir, 'ncm.csv'));
    const quebrado = importadorFalso();
    quebrado.baixar = async () => {
      throw new Error('conexão recusada');
    };
    const outro = importadorFalso('outra');
    outro.tabelas = [{ ...tabelaNcm, nome: 'outra', arquivo: () => 'outra.csv' }];
    outro.extrair = async () => ({ tabelas: { outra: [{ dados: { codigo: '01', descricao: 'x' } }] }, rejeitados: [] });
    const r = await rodar([quebrado, outro], { ...o, hoje: '2026-12-20' });
    expect(r.fontes.falso).toMatchObject({ situacao: 'falhou', mensagem: expect.stringContaining('conexão recusada') });
    expect(readFileSync(join(o.dadosDir, 'ncm.csv'))).toEqual(antes);
    expect(r.fontes.outra?.situacao).toBe('ok');
    expect(lerCsv(join(o.dadosDir, 'outra.csv'))).toHaveLength(1);
  });

  test('fetch falha 2 vezes e acerta na 3ª → grava normalmente', async () => {
    const f = fetchFalso([new Error('timeout'), new Error('timeout'), dois]);
    const o = opcoes(f);
    const r = await rodar([importadorFalso()], o);
    expect(f.chamadas).toBe(3);
    expect(r.fontes.falso?.situacao).toBe('ok');
    expect(lerCsv(join(o.dadosDir, 'ncm.csv'))).toHaveLength(2);
  });

  test('página de erro HTML para formato json → falhou', async () => {
    const o = opcoes(fetchFalso(['\n<!DOCTYPE html><html><body>Erro</body></html>']));
    const r = await rodar([importadorFalso()], o);
    expect(r.fontes.falso).toMatchObject({ situacao: 'falhou', mensagem: expect.stringContaining('página de erro') });
    expect(existsSync(join(o.dadosDir, 'ncm.csv'))).toBe(false);
  });

  test('ErroSemFonte em baixar → sem-fonte, fora dos problemas', async () => {
    const imp = importadorFalso();
    imp.baixar = async () => {
      throw new ErroSemFonte('planilha manual ainda não preenchida');
    };
    const r = await rodar([imp], opcoes(fetchFalso([dois])));
    expect(r.fontes.falso?.situacao).toBe('sem-fonte');
    expect(r.problemasNovos).toEqual([]);
  });

  test('arquivo vazio → falhou', async () => {
    const o = opcoes(fetchFalso(['']));
    const r = await rodar([importadorFalso()], o);
    expect(r.fontes.falso?.situacao).toBe('falhou');
  });

  test('exceção em extrair → extracao-falhou, CSV intacto', async () => {
    const o = opcoes(fetchFalso(['não é json']));
    const r = await rodar([importadorFalso()], o);
    expect(r.fontes.falso?.situacao).toBe('extracao-falhou');
    expect(existsSync(join(o.dadosDir, 'ncm.csv'))).toBe(false);
  });

  test('encolhimento de 50% → suspeita, CSV intacto', async () => {
    const o = opcoes(fetchFalso([dois]));
    await rodar([importadorFalso()], o);
    const antes = readFileSync(join(o.dadosDir, 'ncm.csv'));
    const o2 = { ...o, hoje: '2026-12-20', fetch: fetchFalso([json([{ codigo: '22030000', descricao: 'Cervejas' }])]) };
    const r = await rodar([importadorFalso()], o2);
    expect(r.fontes.falso?.situacao).toBe('suspeita');
    expect(readFileSync(join(o.dadosDir, 'ncm.csv'))).toEqual(antes);
  });

  test('linha que não passa no esquema vira rejeição', async () => {
    const o = opcoes(fetchFalso([json([{ codigo: '22030000', descricao: 'Cervejas' }, { codigo: 'abc', descricao: 'x' }])]));
    const r = await rodar([importadorFalso()], o);
    expect(lerCsv(join(o.dadosDir, 'ncm.csv'))).toHaveLength(1);
    expect(r.rejeitados.falso).toHaveLength(1);
  });

  test('somente e ondeRoda filtram importadores', async () => {
    const local = importadorFalso('local');
    local.ondeRoda = 'local';
    const o = opcoes(fetchFalso([dois]), { somente: ['falso', 'local'] });
    const r = await rodar([importadorFalso(), local, importadorFalso('fora')], o);
    expect(Object.keys(r.fontes).sort()).toEqual(['falso']);
  });

});

describe('resumoMarkdown', () => {
  test('lista tabela alterada e fontes com problema', async () => {
    const o = opcoes(fetchFalso([json([{ codigo: '22030000', descricao: 'Cervejas' }])]));
    const quebrado = importadorFalso('quebrada');
    quebrado.baixar = async () => {
      throw new Error('HTTP 503');
    };
    const r = await rodar([importadorFalso(), quebrado], o);
    const md = resumoMarkdown(r);
    expect(md).toContain('# Atualização 2026-12-19');
    expect(md).toContain('**ncm**: 1 incluídos');
    expect(md).toContain('Fontes com problema');
    expect(md).toContain('HTTP 503');
  });

  test('lista até 20 chaves e resume o resto', async () => {
    const linhas = Array.from({ length: 25 }, (_, i) => ({ codigo: String(i).padStart(8, '0'), descricao: `d${i}` }));
    const r = await rodar([importadorFalso()], opcoes(fetchFalso([json(linhas)])));
    expect(resumoMarkdown(r)).toContain('…e mais 5');
  });
});
