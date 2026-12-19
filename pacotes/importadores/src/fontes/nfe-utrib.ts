import type { Coletado } from '@indagatrix/nucleo';
import { utrib } from '@indagatrix/tabelas';
import { baixarUrl, USER_AGENT } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { indiceCabecalho, lerXlsx, limpar, linhas, soDigitos } from '../util.ts';

export const PAGINA_UTRIB = 'https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=/NJarYc9nus=';
const LINK = /Tabela de NCM\s*e respectiva uTrib/i;

/** O portal entra em laço de redirecionamento sem cookie de sessão: pega o cookie na primeira resposta. */
async function cookieDeSessao(f: typeof fetch): Promise<string> {
  const r = await f(PAGINA_UTRIB, { redirect: 'manual', headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(60_000) });
  const lista = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : [r.headers.get('set-cookie') ?? ''];
  return lista.map((c) => c.split(';')[0]!.trim()).filter(Boolean).join('; ');
}

export const importadorNfeUtrib: Importador = {
  id: 'nfe-utrib',
  nome: 'Tabela de NCM e respectiva uTrib (comércio exterior)',
  orgao: 'Portal Nacional da NF-e',
  url: PAGINA_UTRIB,
  formato: 'xlsx',
  ondeRoda: 'qualquer',
  tabelas: [utrib],
  baixar: async (ctx) => {
    const cookie = await cookieDeSessao(ctx.fetch);
    const init = { headers: { cookie } };
    const html = new TextDecoder('utf-8').decode((await baixarUrl(ctx.fetch, PAGINA_UTRIB, { init, extensao: 'html' })).bytes);
    for (const m of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      if (LINK.test(limpar((m[2] ?? '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ')))) {
        return baixarUrl(ctx.fetch, new URL((m[1] ?? '').replace(/&amp;/g, '&'), PAGINA_UTRIB).toString(), { init, extensao: 'xlsx' });
      }
    }
    throw new Error('link da tabela NCM × uTrib não encontrado na página do Portal NF-e');
  },
  extrair: async (b) => {
    const wb = await lerXlsx(b.bytes);
    const ws = wb.worksheets[0];
    if (!ws) throw new Error('planilha sem abas');
    const v = /Vig\s*(\d{1,2})-(\d{1,2})-(\d{4})/i.exec(ws.name);
    const inicio = v ? `${v[3]}-${v[2]!.padStart(2, '0')}-${v[1]!.padStart(2, '0')}` : undefined;
    const ato = `Tabela NCM × uTrib do Portal NF-e${inicio ? `, vigência ${inicio.split('-').reverse().join('/')}` : ''}`;
    const ls = linhas(ws);
    const iCab = ls.findIndex((l) => limpar(l[0] ?? '').toUpperCase() === 'NCM');
    if (iCab < 0) throw new Error('cabeçalho com a coluna NCM não encontrado');
    const col = indiceCabecalho(ls[iCab]!);
    const cUn = col('uTrib para uso em operações de Exportação'), cDesc = col('Descrição da uTrib');
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    for (const l of ls.slice(iCab + 1)) {
      const ncm = soDigitos(l[0] ?? '');
      if (!ncm) continue;
      if (ncm.length !== 8) {
        rejeitados.push({ linha: l.join(' | '), motivo: 'NCM sem 8 dígitos' });
        continue;
      }
      coletados.push({ dados: { ncm, unidade: limpar(l[cUn] ?? ''), descricao_unidade: limpar(l[cDesc] ?? '') }, ato, ...(inicio ? { vigencia_inicio: inicio } : {}) });
    }
    return { tabelas: { utrib: coletados }, rejeitados };
  },
};
