import type { Coletado } from '@indagatrix/nucleo';
import { regimeTarifario } from '@indagatrix/tabelas';
import type { Importador, Rejeicao } from '../tipos.ts';
import { baixarPeloLink, dataIso, decimal, indiceCabecalho, lerXlsx, limpar, linhas, soDigitos } from '../util.ts';
import { LINK_ANEXOS, PAGINA_TARIFAS } from './camex-tec.ts';

const vazio = (s: string) => (s === '-' || s === '–' ? '' : s);
const CODIGO = /^\d{4}(\.\d{2}){0,2}$/;

export const importadorGecexRegimeTarifario: Importador = {
  id: 'gecex-regime-tarifario',
  nome: 'Regimes tarifários e exceções à TEC (Anexos III a XI da Res. Gecex 272/2021)',
  orgao: 'Secretaria-Executiva da Camex (MDIC)',
  url: PAGINA_TARIFAS,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [regimeTarifario],
  baixar: (ctx) => baixarPeloLink(ctx.fetch, PAGINA_TARIFAS, LINK_ANEXOS, { extensao: 'xlsx' }),
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const chaves = new Set<string>();
    const incluir = (c: Coletado<Record<string, string>>, linha: string) => {
      const chave = regimeTarifario.chave(c.dados);
      if (chaves.has(chave)) return void rejeitados.push({ linha, motivo: `linha repetida: ${chave}` });
      chaves.add(chave);
      coletados.push(c);
    };
    for (const ws of wb.worksheets) {
      const m = /^Anexo\s+([IVX]+)\b/i.exec(ws.name);
      const anexo = m?.[1]?.toUpperCase();
      if (!anexo || anexo === 'I' || anexo === 'II') continue;
      const ls = linhas(ws);
      const iCab = ls.findIndex((l) => limpar(l[0] ?? '').toUpperCase() === 'NCM');
      if (iCab < 0) throw new Error(`cabeçalho não encontrado na aba ${ws.name}`);
      const atualizado = ls.slice(0, iCab).map((l) => limpar(l[0] ?? '')).find((t) => /atualizad[oa] at[ée]/i.test(t));
      const atoGeral = `Resolução Gecex nº 272/2021, Anexo ${anexo}${atualizado ? ` (${atualizado.replace(/^\*\s*/, '')})` : ''}`;

      if (ls[iCab]!.filter((c) => limpar(c).toUpperCase() === 'NCM').length > 1) {
        // Anexo III: listas de códigos em várias colunas, separadas por "TABELA n - …"
        let titulo = '';
        for (const l of ls.slice(iCab)) {
          const primeira = limpar(l[0] ?? '');
          if (/^TABELA\s+\d+/i.test(primeira)) titulo = primeira;
          for (const cel of l) {
            const t = limpar(cel);
            if (CODIGO.test(t)) incluir({ dados: { anexo, ncm: soDigitos(t), ex: '', descricao: titulo, aliquota: '', quota: '', unidade_quota: '', inicio: '' }, ato: atoGeral }, t);
          }
        }
        continue;
      }

      const col = indiceCabecalho(ls[iCab]!);
      const opc = (nome: string) => {
        try {
          return col(nome);
        } catch {
          return -1;
        }
      };
      const c = { ex: col('Nº Ex'), desc: col('Descrição'), aliq: col('Alíquota (%)'), quota: opc('Quota'), un: opc('Unidade'), ato: col('Ato de inclusão'), ini: opc('Início'), fim: opc('Término') };
      for (const l of ls.slice(iCab + 1)) {
        const t = limpar(l[0] ?? '');
        if (!CODIGO.test(t)) continue;
        const v = (i: number) => (i < 0 ? '' : vazio(limpar(l[i] ?? '')));
        const inicio = dataIso(v(c.ini));
        const fim = dataIso(v(c.fim));
        incluir(
          {
            dados: { anexo, ncm: soDigitos(t), ex: v(c.ex), descricao: v(c.desc), aliquota: decimal(v(c.aliq)), quota: v(c.quota), unidade_quota: v(c.un), inicio },
            ato: v(c.ato) || atoGeral,
            ...(inicio ? { vigencia_inicio: inicio } : {}),
            ...(fim ? { vigencia_fim: fim } : {}),
          },
          l.join(' | '),
        );
      }
    }
    return { tabelas: { regime_tarifario: coletados }, rejeitados };
  },
};
