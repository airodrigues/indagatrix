import type { Coletado } from '@indagatrix/nucleo';
import { NIVEIS, ncm } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador, Rejeicao } from '../tipos.ts';
import { dataIso, soDigitos } from '../util.ts';

export const URL_NCM = 'https://portalunico.siscomex.gov.br/classif/api/publico/nomenclatura/download/json';

interface No {
  Codigo: string;
  Descricao: string;
  Data_Inicio: string;
  Data_Fim: string;
  Tipo_Ato_Ini?: string;
  Numero_Ato_Ini?: string;
  Ano_Ato_Ini?: string;
}

export const importadorSiscomexNcm: Importador = {
  id: 'siscomex-ncm',
  nome: 'Nomenclatura Comum do Mercosul (Portal Único Siscomex)',
  orgao: 'Secretaria-Executiva da Camex / Portal Único Siscomex',
  url: URL_NCM,
  formato: 'json',
  ondeRoda: 'qualquer',
  tabelas: [ncm],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_NCM, { extensao: 'json' }),
  extrair: async (b) => {
    const j = JSON.parse(new TextDecoder('utf-8').decode(b.bytes).replace(/^\uFEFF/, '')) as { Nomenclaturas?: No[] };
    if (!Array.isArray(j.Nomenclaturas)) throw new Error('JSON sem a lista "Nomenclaturas"');
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    for (const n of j.Nomenclaturas) {
      const codigo = soDigitos(n.Codigo ?? '');
      const nivel = NIVEIS[codigo.length as keyof typeof NIVEIS];
      if (!nivel) {
        rejeitados.push({ linha: JSON.stringify(n), motivo: `código com ${codigo.length} dígitos` });
        continue;
      }
      const fim = dataIso(n.Data_Fim ?? '');
      const ato = [n.Tipo_Ato_Ini, n.Numero_Ato_Ini && n.Ano_Ato_Ini ? `${n.Numero_Ato_Ini}/${n.Ano_Ato_Ini}` : n.Numero_Ato_Ini].filter(Boolean).join(' ');
      coletados.push({
        dados: { codigo, descricao: (n.Descricao ?? '').replace(/^[\s-]+/, '').trim(), nivel },
        vigencia_inicio: dataIso(n.Data_Inicio ?? '') || undefined,
        vigencia_fim: fim && fim !== '9999-12-31' ? fim : undefined,
        ...(ato ? { ato } : {}),
      });
    }
    return { tabelas: { ncm: coletados }, rejeitados };
  },
};
