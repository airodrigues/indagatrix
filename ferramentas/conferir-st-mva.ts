import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { escreverCsv, lerCsv } from '@indagatrix/nucleo';
import { stMvaDocumento, stMvaItem, stMvaManual, stMvaValor, ufsBrasil } from '../pacotes/tabelas/src/index.ts';

const { values } = parseArgs({ options: {
  dados: { type: 'string', default: 'dados' },
  saida: { type: 'string', default: 'saida/conferencia-st-mva.json' },
  hoje: { type: 'string', default: '2026-12-21' },
} });

type Campos = keyof ReturnType<typeof stMvaManual.esquema.parse> | keyof ReturnType<typeof stMvaDocumento.esquema.parse> |
  keyof ReturnType<typeof stMvaItem.esquema.parse> | keyof ReturnType<typeof stMvaValor.esquema.parse> |
  'chave' | 'fonte' | 'ato' | 'estado_documental' | 'visto_ate' | 'vigencia_inicio' | 'vigencia_fim' | 'ncm_prefixo' | 'url_estadual' | 'pendencias';
type Linha = Record<Campos, string>;
const ler = (arquivo: string) => lerCsv(join(values.dados, arquivo)) as Linha[];
const abertas = (linhas: Linha[]) => linhas.filter(l => !l.visto_ate);
const chave = (...partes: string[]) => JSON.stringify(partes);
const identidade = (l: Linha, campo: 'codigo' | 'documento' | 'item_codigo' = 'codigo') => chave(l.uf, l.tipo_fonte, l[campo]);
const agrupar = (linhas: Linha[], f: (l: Linha) => string) => {
  const mapa = new Map<string, Linha[]>();
  for (const l of linhas) {
    const k = f(l);
    const grupo = mapa.get(k) ?? [];
    grupo.push(l);
    mapa.set(k, grupo);
  }
  return mapa;
};
const erros: string[] = [];
function colecao(tabela: { arquivos: string[]; nome: string }) {
  const linhas = tabela.arquivos.flatMap(ler);
  const registros = abertas(linhas);
  const grupos = agrupar(registros, l => l.chave);
  for (const [k, g] of grupos) if (g.length > 1) erros.push(`${tabela.nome}: chave aberta duplicada ${k}`);
  return { linhas, registros };
}

const docs = colecao(stMvaDocumento);
const itens = colecao(stMvaItem);
const valores = colecao(stMvaValor);
const manuais = colecao(stMvaManual);
const fontes = abertas(ler('st_mva_fonte.csv'));
const segmentos = abertas(ler('st_segmento.csv'));
const mercadorias = abertas(ler('st_mercadoria.csv'));
const catalogo = new Map(abertas(ler('cest.csv')).map(l => [l.codigo, l]));
const classificacoes = agrupar(abertas(ler('cest_ncm.csv')), l => l.cest);
const documentos = new Map(docs.registros.map(l => [identidade(l), l]));
const itensPorId = new Map(itens.registros.map(l => [identidade(l), l]));
const segmentosOficiais = new Set(segmentos.map(l => l.codigo));
const referencias = new Set(mercadorias.map(l => chave(l.cest, l.segmento)));

if (segmentosOficiais.size !== 25) erros.push(`Segmentos oficiais: ${segmentosOficiais.size}`);
for (const uf of ufsBrasil) if (fontes.filter(l => l.uf === uf).length !== 1) erros.push(`Referência estadual ausente ou duplicada: ${uf}`);

const cestAusente: { uf: string; cest: string; item: string; fonte: string; referenciaHistorica: boolean }[] = [];
const classificacaoDivergente: { uf: string; cest: string; item: string; ncmFonte: string; prefixos: string[]; url: string; referenciasHistoricas: { ncm: string; estado: string; ato: string; inicio: string; fim: string; url: string }[] }[] = [];
const mercadoriasPorCest = agrupar(mercadorias, m => m.cest);
for (const i of itens.registros) {
  if (!documentos.has(identidade(i, 'documento'))) erros.push(`Documento ausente: ${i.chave}`);
  if (i.segmento && !segmentosOficiais.has(i.segmento)) erros.push(`Segmento não catalogado: ${i.chave}`);
  if (!i.cest) continue;
  const c = catalogo.get(i.cest);
  if (!c) cestAusente.push({ uf: i.uf, cest: i.cest, item: i.codigo, fonte: i.url_fonte, referenciaHistorica: referencias.has(chave(i.cest, i.segmento)) });
  else if (c.segmento !== i.segmento) erros.push(`Segmento divergente do CEST: ${i.chave}`);
  const ncm = /^(?:\d{4,8}|\d{4}(?:\.\d{1,2}){1,2})$/.test(i.ncm_fonte) ? i.ncm_fonte.replaceAll('.', '') : '';
  const prefixos = (classificacoes.get(i.cest) ?? []).map(l => l.ncm_prefixo);
  if (ncm && prefixos.length && !prefixos.some(p => ncm.startsWith(p) || p.startsWith(ncm))) {
    const referenciasHistoricas = (mercadoriasPorCest.get(i.cest) ?? [])
      .filter(m => m.estado_documental !== 'lista-principal' && m.ncm_fonte.split(/[\s;,]+/).some(token => /^(?:\d{4,8}|\d{4}(?:\.\d{1,2}){1,2})$/.test(token) && token.replaceAll('.', '') === ncm))
      .map(m => ({ ncm: m.ncm_fonte, estado: m.estado_documental, ato: m.ato, inicio: m.inicio, fim: m.fim, url: m.url_fonte }));
    classificacaoDivergente.push({ uf: i.uf, cest: i.cest, item: i.codigo, ncmFonte: i.ncm_fonte, prefixos, url: i.url_fonte, referenciasHistoricas });
  }
}

const valoresComContexto: Linha[] = [];
for (const v of valores.registros) {
  const i = itensPorId.get(identidade(v, 'item_codigo'));
  if (!i) { erros.push(`Item ausente: ${v.chave}`); continue; }
  if (i.cest !== v.cest || i.segmento !== v.segmento) erros.push(`Classificação do valor divergente do item: ${v.chave}`);
  if ((v.estado === 'numerico') !== (v.valor !== '')) erros.push(`Estado incompatível com valor: ${v.chave}`);
  valoresComContexto.push({ ...v, documento: i.documento, aba: i.aba, linha: i.linha, ncm_fonte: i.ncm_fonte, descricao: i.descricao, interna_fonte: i.interna_fonte, acordos_fonte: i.acordos_fonte });
}
for (const m of manuais.registros) {
  if (m.inicio !== m.vigencia_inicio || m.fim !== m.vigencia_fim || (m.fim && m.fim < m.inicio)) erros.push(`Vigência manual inválida: ${m.chave}`);
  if (!segmentosOficiais.has(m.segmento) || (m.cest && !referencias.has(chave(m.cest, m.segmento)))) erros.push(`Classificação manual desconhecida: ${m.chave}`);
}

const periodosManuais = agrupar(manuais.registros, m => chave(m.uf, m.codigo));
const sobreposicoesManuais = [...periodosManuais.values()].flatMap(grupo => grupo.flatMap((a, i) =>
  grupo.slice(i + 1).filter(b => (!a.fim || b.inicio <= a.fim) && (!b.fim || a.inicio <= b.fim))
    .map(b => ({ primeira: a.chave, segunda: b.chave, valores: [a.valor, b.valor], fontes: [a.url_fonte, b.url_fonte] }))));

// A coincidência ampla sugere revisão, não igualdade de incidência nem conflito legal.
const candidatos = agrupar([...valoresComContexto.filter(v => v.estado === 'numerico'), ...manuais.registros].filter(v => v.cest),
  v => chave(v.uf, v.segmento, v.cest, v.modalidade, v.aliquota_referencia));
const sobreposicoes = [...candidatos].flatMap(([escopo, grupo]) => {
  if (grupo.length < 2) return [];
  const fontesDistintas = new Set(grupo.map(g => g.fonte));
  const valoresDistintos = new Set(grupo.map(g => chave(g.valor, g.unidade)));
  if (fontesDistintas.size === 1 && valoresDistintos.size === 1) return [];
  return [{ escopo: JSON.parse(escopo), fontesDistintas: fontesDistintas.size, valoresDistintos: valoresDistintos.size,
    ocorrencias: grupo.map(g => ({ codigo: g.codigo, fonte: g.fonte, url: g.url_fonte, valor: g.valor, unidade: g.unidade,
      ncm: g.ncm_fonte, descricao: g.descricao, condicao: g.condicao, origem: g.origem ?? g.acordos_fonte,
      inicio: g.inicio ?? g.inicio_fonte, fim: g.fim ?? '', tipo: g.tipo_fonte ?? 'manual' })) }];
});

// Comparação mais restrita: conserva edição, âmbito, rótulo, descrição e
// condições. Diferenças dentro do mesmo contexto ainda exigem ler o ato.
const contextos = agrupar(valoresComContexto.filter(v => v.estado === 'numerico' && v.cest),
  v => chave(v.uf, v.cest, v.modalidade, v.aliquota_referencia, v.tipo_fonte, v.url_fonte, v.versao, v.inicio_fonte,
    v.ncm_fonte, v.descricao, v.interna_fonte, v.acordos_fonte, v.condicao, v.rotulo));
const divergenciasMesmoContexto = [...contextos.values()].filter(g => new Set(g.map(v => chave(v.valor, v.unidade))).size > 1)
  .map(g => ({ uf: g[0]!.uf, cest: g[0]!.cest, modalidade: g[0]!.modalidade, rotulo: g[0]!.rotulo,
    url: g[0]!.url_fonte, versao: g[0]!.versao, condicao: g[0]!.condicao,
    mesmaLinha: new Set(g.map(v => v.item_codigo)).size === 1,
    ocorrencias: g.map(v => ({ codigo: v.codigo, valor: v.valor, unidade: v.unidade, item: v.item_codigo, documento: v.documento, aba: v.aba, linha: v.linha, coluna: v.coluna })) }));

const porSegmento = (linhas: Linha[]) => agrupar(linhas, l => chave(l.uf, l.segmento));
const itensSegmento = porSegmento(itens.registros);
const valoresSegmento = porSegmento(valores.registros);
const manuaisSegmento = porSegmento(manuais.registros);
const matriz = ufsBrasil.flatMap(uf => segmentos.map(s => {
  const k = chave(uf, s.codigo);
  const i = itensSegmento.get(k) ?? [];
  const v = valoresSegmento.get(k) ?? [];
  const m = manuaisSegmento.get(k) ?? [];
  const f = fontes.find(l => l.uf === uf)!;
  return { uf, segmento: s.codigo, descricao: s.descricao, itens_pnst: i.filter(l => l.tipo_fonte === 'pnst').length,
    itens_estaduais: i.filter(l => l.tipo_fonte === 'estadual').length, itens_combustiveis: i.filter(l => l.tipo_fonte === 'combustivel').length,
    valores_mva_numericos: v.filter(l => l.estado === 'numerico' && l.modalidade.startsWith('mva-')).length,
    hipoteses_manuais: m.length, situacao: i.length || m.length ? 'ocorrencias-localizadas-revisar-escopo-vigencia' : 'sem-ocorrencia-normalizada',
    url_estadual: f?.url_estadual ?? '', modelo: `modelos-manuais/st-mva-${uf.toLowerCase()}.xlsx`, pendencias: f?.pendencias ?? 'Fonte estadual ausente' };
}));

const resumo = { documentos: docs.registros.length, itens: itens.registros.length, campos: valores.registros.length,
  historicoObservacional: { documentos: docs.linhas.length - docs.registros.length, itens: itens.linhas.length - itens.registros.length, valores: valores.linhas.length - valores.registros.length },
  manuais: manuais.registros.length, manuaisEncerradas: manuais.registros.filter(m => m.fim && m.fim < values.hoje).length,
  manuaisFuturas: manuais.registros.filter(m => m.inicio > values.hoje).length,
  sobreposicoesManuais: sobreposicoesManuais.length,
  mvaNumericas: valores.registros.filter(v => v.estado === 'numerico' && v.modalidade.startsWith('mva-')).length,
  mvaAjustadas: valores.registros.filter(v => v.estado === 'numerico' && v.modalidade === 'mva-ajustada').length,
  semCestIndividual: itens.registros.filter(i => !i.cest).length, cestAusente: cestAusente.length,
  classificacaoDivergente: classificacaoDivergente.length, sobreposicoes: sobreposicoes.length,
  classificacaoComReferenciaHistorica: classificacaoDivergente.filter(c => c.referenciasHistoricas.length).length,
  cestComReferenciaHistorica: cestAusente.filter(c => c.referenciaHistorica).length,
  divergenciasMesmoContexto: divergenciasMesmoContexto.length,
  divergenciasNaMesmaLinha: divergenciasMesmoContexto.filter(r => r.mesmaLinha).length,
  pares: matriz.length, paresSemOcorrencia: matriz.filter(r => r.situacao === 'sem-ocorrencia-normalizada').length };
const porUf = ufsBrasil.map(uf => ({ uf, fonte: fontes.find(f => f.uf === uf),
  segmentosSemOcorrencia: matriz.filter(r => r.uf === uf && r.situacao === 'sem-ocorrencia-normalizada').length,
  documentos: docs.registros.filter(d => d.uf === uf).length,
  classificacoesDivergentes: classificacaoDivergente.filter(r => r.uf === uf).length,
  cestAusentes: cestAusente.filter(r => r.uf === uf).length,
  sobreposicoes: sobreposicoes.filter(r => r.escopo[0] === uf).length,
  divergenciasMesmoContexto: divergenciasMesmoContexto.filter(r => r.uf === uf).length,
  hipotesesLegaisManuais: manuais.registros.filter(r => r.uf === uf).length }));
mkdirSync(dirname(values.saida), { recursive: true });
writeFileSync(values.saida, JSON.stringify({ data: values.hoje, resumo, porUf, matriz, cestAusente, classificacaoDivergente, sobreposicoes, divergenciasMesmoContexto, sobreposicoesManuais, erros }, null, 2) + '\n', 'utf8');
escreverCsv(join(dirname(values.saida), 'matriz-uf-segmento.csv'), Object.keys(matriz[0]!), matriz.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v)]))));
console.log(JSON.stringify({ ...resumo, erros: erros.length }, null, 2));
if (erros.length) process.exitCode = 1;
