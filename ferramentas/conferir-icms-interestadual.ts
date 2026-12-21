import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { load } from 'cheerio';
import { lerCsv, efetivo, type Controle } from '@indagatrix/nucleo';

// Conferência independente com as quatro hipóteses publicadas no Portal
// Nacional do DIFAL (SVRS). A coluna de alíquota interna de cada UF fica fora
// deste confronto, pois tem vigência e âmbito próprios.
const grupoNNeCoEs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MT','MS','PA','PB','PE','PI','RN','RO','RR','SE','TO'];
const grupoSulSudeste = ['MG','PR','RJ','RS','SC','SP'];
const ufs = [...grupoNNeCoEs, ...grupoSulSudeste];

const { values } = parseArgs({ options: {
  portal: { type: 'string' }, dados: { type: 'string', default: 'dados' },
  saida: { type: 'string', default: 'saida/conferencia-icms-interestadual.json' },
  hoje: { type: 'string', default: '2026-12-21' },
} });
if (!values.portal) throw new Error('Informe --portal com o HTML oficial baixado');
const $ = load(readFileSync(values.portal, 'utf8'));
const tabela = $('table').filter((_i, el) => $(el).find('tr').first().text().includes('Alíquotas interestaduais'));
if (tabela.length !== 1) throw new Error('Quadro de alíquotas interestaduais do Portal DIFAL não identificado');
const linhas = tabela.find('tr').toArray().slice(1).map(tr =>
  $(tr).find('td').map((_i, td) => $(td).text().replace(/\s+/g, ' ').trim()).get());
const padroes = [
  ['4%', /mercadoria importada ou com conteúdo de importação superior a 40%/],
  ['7%', /S, SE, exceto ES, para CO, N, NE, ES/],
  ['12%', /CO, N, NE, ES para demais UF.*S, SE, exceto ES, para S e SE, exceto ES/],
  ['4%', /transporte aéreo interestadual de passageiro, carga e mala postal/],
] as const;
if (linhas.length !== padroes.length || !padroes.every(([taxa, texto], i) => linhas[i]?.[0] === taxa && texto.test(linhas[i]?.[1] ?? ''))) {
  throw new Error('Quadro oficial alterado; conferir a legislação antes de comparar');
}

const registros = lerCsv(join(values.dados, 'icms_interestadual.csv'));
const regras = new Set(lerCsv(join(values.dados, 'icms_interestadual_regra.csv')).map(r => r.codigo));
const erros: string[] = [];
let combinacoes = 0;
for (const dia of ['1989-06-01', '1990-01-01', '2013-01-01', values.hoje]) {
  const ativos = registros.filter(r => {
    const e = efetivo(r as Controle);
    return e.inicio <= dia && (!e.fim || dia <= e.fim);
  });
  const mapa = new Map<string, string>();
  for (const r of ativos) {
    const chave = `${r.origem}+${r.destino}+${r.regra}`;
    if (mapa.has(chave)) erros.push(`${dia}: duplicado ${chave}`);
    if (!regras.has(r.regra!)) erros.push(`${dia}: regra sem referência ${chave}`);
    mapa.set(chave, r.aliquota!);
  }
  const comparar = (origem: string, destino: string, regra: string, taxa: string) => {
    const chave = `${origem}+${destino}+${regra}`;
    if (mapa.get(chave) !== taxa) erros.push(`${dia}: ${chave} esperado ${taxa}, encontrado ${mapa.get(chave) ?? 'ausente'}`);
    mapa.delete(chave);
    combinacoes++;
  };
  for (const origem of ufs) {
    for (const destino of ufs) {
      if (origem === destino) continue;
      const reduzida = grupoNNeCoEs.includes(destino) && !grupoNNeCoEs.includes(origem);
      comparar(origem, destino, 'regional', reduzida ? (dia === '1989-06-01' ? '8' : '7') : '12');
      if (dia >= '2013-01-01') {
        comparar(origem, destino, 'importado-sem-industrializacao', '4');
        comparar(origem, destino, 'importado-industrializado-ci', '4');
      }
      if (dia >= '1996-12-16') comparar(origem, destino, 'aereo-carga', '4');
    }
  }
  for (const chave of mapa.keys()) erros.push(`${dia}: combinação extra ${chave}`);
}
const relatorio = { fonte: 'https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas', linhasPortal: linhas, registros: registros.length, combinacoes, erros };
mkdirSync(dirname(values.saida), { recursive: true });
writeFileSync(values.saida, JSON.stringify(relatorio, null, 2) + '\n', 'utf8');
console.log(`${combinacoes} comparações em quatro datas, ${erros.length} divergências`);
if (erros.length) process.exitCode = 1;
