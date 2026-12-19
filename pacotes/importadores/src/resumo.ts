import { SITUACOES_PROBLEMA } from '@indagatrix/nucleo';
import type { ResultadoRodada } from './orquestrador.ts';

const MAX_CHAVES = 20;

function listar(chaves: string[]): string {
  if (!chaves.length) return '';
  const mostradas = chaves.slice(0, MAX_CHAVES).map((c) => `\`${c}\``).join(', ');
  const resto = chaves.length - MAX_CHAVES;
  return resto > 0 ? `${mostradas} …e mais ${resto}` : mostradas;
}

export function resumoMarkdown(r: ResultadoRodada): string {
  const l: string[] = [`# Atualização ${r.data}`, ''];
  if (!r.diffs.length && !r.estatisticas.length) l.push('Nenhum dado mudou nesta rodada.', '');
  for (const d of r.diffs) {
    l.push(`**${d.tabela}**: ${d.incluidos.length} incluídos, ${d.alterados.length} alterados, ${d.excluidos.length} excluídos${d.reabertos.length ? `, ${d.reabertos.length} reabertos` : ''}`);
    if (d.incluidos.length) l.push(`- incluídos: ${listar(d.incluidos)}`);
    if (d.alterados.length) l.push(`- alterados: ${listar(d.alterados.map((a) => `${a.chave} (${a.campos.join(', ')})`))}`);
    if (d.excluidos.length) l.push(`- excluídos: ${listar(d.excluidos)}`);
    if (d.reabertos.length) l.push(`- reabertos: ${listar(d.reabertos)}`);
    l.push('');
  }
  for (const e of r.estatisticas) l.push(`**${e.tabela}** (estatística): ${e.linhas} linhas regravadas`);
  if (r.estatisticas.length) l.push('');

  const problemas = Object.values(r.fontes).filter((f) => SITUACOES_PROBLEMA.includes(f.situacao));
  if (problemas.length) {
    l.push('## Fontes com problema', '');
    for (const f of problemas) l.push(`- **${f.id}** (${f.situacao}): ${f.mensagem ?? ''}`);
    l.push('');
  }
  const rej = Object.entries(r.rejeitados).filter(([, v]) => v.length);
  if (rej.length) {
    l.push('## Linhas rejeitadas', '');
    for (const [id, linhas] of rej) {
      l.push(`### ${id} (${linhas.length})`, '');
      for (const x of linhas.slice(0, MAX_CHAVES)) l.push(`- ${x.motivo} — \`${x.linha.slice(0, 200)}\``);
      if (linhas.length > MAX_CHAVES) l.push(`- …e mais ${linhas.length - MAX_CHAVES}`);
      l.push('');
    }
  }
  return `${l.join('\n').trimEnd()}\n`;
}
