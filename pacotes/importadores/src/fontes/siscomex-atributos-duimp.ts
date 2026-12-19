import type { Coletado } from '@indagatrix/nucleo';
import { atributoDuimp, atributoDuimpNcm } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { dataIso, lerZip, limpar, soDigitos } from '../util.ts';

export const URL_ATRIBUTOS = 'https://portalunico.siscomex.gov.br/cadatributos/api/atributo-ncm/download/json';

interface Json {
  versao?: number | string;
  listaNcm?: { codigoNcm: string; listaAtributos: { codigo: string; modalidade: string; obrigatorio: boolean; dataInicioVigencia?: string }[] }[];
  detalhesAtributos?: { codigo: string; nome: string; formaPreenchimento: string; dataInicioVigencia?: string; dataFimVigencia?: string; orgaos?: string[] }[];
}

export const importadorAtributosDuimp: Importador = {
  id: 'siscomex-atributos-duimp',
  nome: 'Atributos da Duimp por NCM (CADATRIBUTOS)',
  orgao: 'Portal Único Siscomex',
  url: URL_ATRIBUTOS,
  formato: 'zip',
  ondeRoda: 'qualquer',
  tabelas: [atributoDuimp, atributoDuimpNcm],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_ATRIBUTOS, { extensao: 'zip' }),
  extrair: async (b) => {
    const arquivos = [...lerZip(b.bytes)].filter(([n]) => n.toLowerCase().endsWith('.json'));
    if (arquivos.length !== 1) throw new Error(`esperado 1 JSON no zip, veio ${arquivos.length}`);
    const j = JSON.parse(new TextDecoder('utf-8').decode(arquivos[0]![1]).replace(/^\uFEFF/, '')) as Json;
    if (!Array.isArray(j.listaNcm) || !Array.isArray(j.detalhesAtributos)) throw new Error('JSON sem listaNcm/detalhesAtributos');
    const rejeitados: Rejeicao[] = [];
    const attrs: Coletado<Record<string, string>>[] = j.detalhesAtributos.map((a) => ({
      dados: { codigo: a.codigo, nome: limpar(a.nome ?? ''), forma_preenchimento: a.formaPreenchimento ?? '', orgaos: (a.orgaos ?? []).join(', ') },
      ...(dataIso(a.dataInicioVigencia ?? '') ? { vigencia_inicio: dataIso(a.dataInicioVigencia ?? '') } : {}),
      ...(dataIso(a.dataFimVigencia ?? '') ? { vigencia_fim: dataIso(a.dataFimVigencia ?? '') } : {}),
    }));
    const vinc: Coletado<Record<string, string>>[] = [];
    const chaves = new Set<string>();
    for (const n of j.listaNcm) {
      const ncm = soDigitos(n.codigoNcm ?? '');
      for (const a of n.listaAtributos ?? []) {
        const dados = { ncm, codigo: a.codigo, modalidade: a.modalidade, obrigatorio: a.obrigatorio ? 'sim' : 'nao' };
        const chave = atributoDuimpNcm.chave(dados);
        if (chaves.has(chave)) {
          rejeitados.push({ linha: JSON.stringify(a), motivo: `vínculo repetido: ${chave}` });
          continue;
        }
        chaves.add(chave);
        vinc.push({ dados, ...(dataIso(a.dataInicioVigencia ?? '') ? { vigencia_inicio: dataIso(a.dataInicioVigencia ?? '') } : {}) });
      }
    }
    return { tabelas: { atributo_duimp: attrs, atributo_duimp_ncm: vinc }, rejeitados };
  },
};
