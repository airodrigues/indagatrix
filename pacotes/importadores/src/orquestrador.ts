import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  aplicarColeta,
  CAMPOS_CONTROLE,
  ErroEncolhimento,
  escreverCsv,
  gravarFontes,
  jsonEstavel,
  lerCsv,
  lerFontes,
  SITUACOES_PROBLEMA,
  type Coletado,
  type Data,
  type DefinicaoTabela,
  type Diff,
  type EstadoFonte,
  type Registro,
} from '@indagatrix/nucleo';
import { enviarR2, gravarBruto, pareceHtml, sha256 } from './bruto.ts';
import { resumoMarkdown } from './resumo.ts';
import { ErroSemFonte, type Importador, type Rejeicao } from './tipos.ts';

export interface OpcoesRodada {
  dadosDir: string;
  brutosDir: string;
  /** Padrão: <dadosDir>/../saida. */
  saidaDir?: string;
  hoje: Data;
  fetch: typeof fetch;
  somente?: string[];
  forcar?: boolean;
  local: boolean;
  log?: (msg: string) => void;
}

export interface ResultadoRodada {
  data: Data;
  fontes: Record<string, EstadoFonte>;
  diffs: Diff[];
  rejeitados: Record<string, Rejeicao[]>;
  /** Algum dado mudou (gera _atualizacoes/<data>.json). */
  mudou: boolean;
  /** Fontes que entraram em situação de problema nesta rodada. */
  problemasNovos: string[];
}

type Plano = { def: DefinicaoTabela<any>; registros: Registro<any>[]; arquivos: string[]; diff: Diff };

const vazio = (d: Diff) => !d.incluidos.length && !d.alterados.length && !d.excluidos.length && !d.reabertos.length;

/** Únicas chaves afetadas em cada categoria ao longo do mesmo dia. */
function somarDiffs(diffs: Diff[]): Diff[] {
  const tabelas = new Map<string, Diff>();
  const unir = (a: string[], b: string[]) => [...new Set([...a, ...b])].sort();
  for (const diff of diffs) {
    const anterior = tabelas.get(diff.tabela) ?? { tabela: diff.tabela, incluidos: [], alterados: [], excluidos: [], reabertos: [] };
    const alterados = new Map<string, string[]>();
    for (const a of [...anterior.alterados, ...diff.alterados]) {
      alterados.set(a.chave, unir(alterados.get(a.chave) ?? [], a.campos));
    }
    tabelas.set(diff.tabela, {
      tabela: diff.tabela,
      incluidos: unir(anterior.incluidos, diff.incluidos),
      alterados: [...alterados.keys()].sort().map(chave => ({ chave, campos: alterados.get(chave)! })),
      excluidos: unir(anterior.excluidos, diff.excluidos),
      reabertos: unir(anterior.reabertos, diff.reabertos),
    });
  }
  return [...tabelas.values()];
}

function gravarAtualizacao(dadosDir: string, hoje: Data, diffs: Diff[], fontes: string[], sufixo = ''): void {
  const caminho = join(dadosDir, '_atualizacoes', `${hoje}${sufixo ? `-${sufixo}` : ''}.json`);
  const existente = existsSync(caminho)
    ? (JSON.parse(readFileSync(caminho, { encoding: 'utf8' })) as { diffs: Diff[]; fontes: string[] })
    : { diffs: [], fontes: [] };
  const atualizacao = { data: hoje, diffs: somarDiffs([...existente.diffs, ...diffs]), fontes: [...new Set([...existente.fontes, ...fontes])].sort() };
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, jsonEstavel(atualizacao), { encoding: 'utf8' });
}

function rodaAqui(imp: Importador, local: boolean): boolean {
  return imp.ondeRoda === 'qualquer' || (imp.ondeRoda === 'local') === local;
}

function mensagemDe(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/** Arquivos de uma tabela que a coleta toca (tabelas particionadas: só as partições coletadas). */
function arquivosDaTabela(def: DefinicaoTabela<any>, coletados: Coletado<any>[]): string[] {
  const s = new Set(coletados.map((c) => def.arquivo(c.dados)));
  if (s.size === 0) {
    try {
      s.add(def.arquivo({}));
    } catch {
      /* tabela particionada sem coleta: nada a ler */
    }
  }
  return [...s].sort();
}

function validar(def: DefinicaoTabela<any>, coletados: Coletado<any>[], rejeitados: Rejeicao[]): Coletado<any>[] {
  const ok: Coletado<any>[] = [];
  for (const c of coletados) {
    const r = def.esquema.safeParse(c.dados);
    if (r.success) ok.push({ ...c, dados: r.data });
    else rejeitados.push({ linha: JSON.stringify(c.dados), motivo: `${def.nome}: ${r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}` });
  }
  return ok;
}

export async function rodar(importadores: Importador[], o: OpcoesRodada): Promise<ResultadoRodada> {
  const log = o.log ?? (() => {});
  const saidaDir = o.saidaDir ?? join(o.dadosDir, '..', 'saida');
  const fontes = lerFontes(o.dadosDir);
  const resultado: ResultadoRodada = { data: o.hoje, fontes: {}, diffs: [], rejeitados: {}, mudou: false, problemasNovos: [] };
  const alteradas: string[] = [];
  const diffsComuns: Diff[] = [];
  const contextoBaixar = { fetch: o.fetch, hoje: o.hoje, guardarBrutoAuxiliar: (id: string, hash: string, bruto: Parameters<typeof gravarBruto>[3]) => { gravarBruto(o.brutosDir, id, hash, bruto); } };

  for (const imp of importadores) {
    if (o.somente && !o.somente.includes(imp.id)) continue;
    if (!rodaAqui(imp, o.local)) continue;

    const anterior = fontes[imp.id];
    const estado: EstadoFonte = {
      id: imp.id,
      nome: imp.nome,
      orgao: imp.orgao,
      url: imp.usarUrlBruto ? anterior?.url ?? imp.url : imp.url,
      formato: imp.formato,
      ultimo_hash: anterior?.ultimo_hash ?? '',
      ultima_coleta: anterior?.ultima_coleta ?? '',
      ultima_mudanca: anterior?.ultima_mudanca ?? '',
      situacao: 'ok',
      registros: anterior?.registros ?? 0,
    };
    const fechar = (situacao: EstadoFonte['situacao'], mensagem?: string) => {
      estado.situacao = situacao;
      if (mensagem) estado.mensagem = mensagem;
      fontes[imp.id] = estado;
      resultado.fontes[imp.id] = estado;
      if (SITUACOES_PROBLEMA.includes(situacao) && anterior?.situacao !== situacao) resultado.problemasNovos.push(imp.id);
      log(`${imp.id}: ${situacao}${mensagem ? ` — ${mensagem}` : ''}`);
    };

    let bruto;
    try {
      bruto = await imp.baixar(contextoBaixar);
    } catch (e) {
      fechar(e instanceof ErroSemFonte ? 'sem-fonte' : 'falhou', mensagemDe(e));
      continue;
    }
    if (bruto.bytes.length === 0) {
      fechar('falhou', 'a fonte devolveu um arquivo vazio');
      continue;
    }
    const hash = sha256(bruto.bytes);
    gravarBruto(o.brutosDir, imp.id, hash, bruto);
    if (imp.formato !== 'html' && pareceHtml(bruto.bytes)) {
      fechar('falhou', `página de erro: a fonte devolveu HTML no lugar de ${imp.formato}`);
      continue;
    }
    const r2 = await enviarR2(`brutos/${imp.id}/${hash}.${bruto.extensao}`, bruto.bytes);
    if (r2 !== 'enviado' && r2 !== 'sem-config') log(`${imp.id}: ${r2}`);

    estado.ultima_coleta = o.hoje;
    if (hash === estado.ultimo_hash && !o.forcar) {
      if (imp.usarUrlBruto) estado.url = bruto.url;
      fechar('sem-mudanca');
      continue;
    }

    let extraido;
    try {
      extraido = await imp.extrair(bruto, { hoje: o.hoje, dadosDir: o.dadosDir });
    } catch (e) {
      fechar('extracao-falhou', `documento mudou, extração falhou: revisar o extrator (${mensagemDe(e)})`);
      continue;
    }

    const rejeitados = [...extraido.rejeitados];
    const planos: Plano[] = [];
    try {
      for (const def of imp.tabelas) {
        const coletados = validar(def, extraido.tabelas[def.nome] ?? [], rejeitados);
        const arquivos = arquivosDaTabela(def, coletados);
        const atuais = arquivos.flatMap((a) => lerCsv(join(o.dadosDir, a))) as Registro<any>[];
        const { registros, diff } = aplicarColeta(def, atuais, coletados, o.hoje, imp.id);
        planos.push({ def, registros, arquivos, diff });
      }
    } catch (e) {
      if (e instanceof ErroEncolhimento) fechar('suspeita', e.message);
      else fechar('extracao-falhou', mensagemDe(e));
      continue;
    }

    // Só grava depois que todas as tabelas da fonte passaram.
    let mudouFonte = false;
    let registros = 0;
    const diffsFonte: Diff[] = [];
    for (const p of planos) {
      registros += p.registros.filter((r) => r.visto_ate === '').length;
      if (vazio(p.diff)) continue;
      mudouFonte = true;
      const diff = imp.atualizacaoSeparada ? { ...p.diff, tabela: imp.atualizacaoSeparada } : p.diff;
      resultado.diffs.push(diff);
      diffsFonte.push(diff);
      const colunas = [...CAMPOS_CONTROLE, ...p.def.campos];
      const porArquivo = new Map<string, Registro<any>[]>(p.arquivos.map((a) => [a, []]));
      for (const r of p.registros) {
        const a = p.def.arquivo(r);
        if (!porArquivo.has(a)) porArquivo.set(a, []);
        porArquivo.get(a)!.push(r);
      }
      for (const [a, linhas] of porArquivo) escreverCsv(join(o.dadosDir, a), colunas, linhas);
    }
    if (rejeitados.length) resultado.rejeitados[imp.id] = rejeitados;
    estado.ultimo_hash = hash;
    if (imp.usarUrlBruto) estado.url = bruto.url;
    estado.registros = registros;
    if (mudouFonte) {
      estado.ultima_mudanca = o.hoje;
      if (imp.atualizacaoSeparada) gravarAtualizacao(o.dadosDir, o.hoje, diffsFonte, [imp.id], imp.atualizacaoSeparada);
      else { alteradas.push(imp.id); diffsComuns.push(...diffsFonte); }
    }
    fechar(mudouFonte ? 'ok' : 'sem-mudanca');
    if (imp.atualizacaoSeparada) gravarFontes(o.dadosDir, fontes);
  }

  gravarFontes(o.dadosDir, fontes);
  resultado.mudou = resultado.diffs.length > 0;

  if (diffsComuns.length) gravarAtualizacao(o.dadosDir, o.hoje, diffsComuns, alteradas);
  if (resultado.mudou || resultado.problemasNovos.length || alteradas.length) {
    mkdirSync(saidaDir, { recursive: true });
    writeFileSync(join(saidaDir, 'resumo.md'), resumoMarkdown(resultado), { encoding: 'utf8' });
  }
  return resultado;
}
