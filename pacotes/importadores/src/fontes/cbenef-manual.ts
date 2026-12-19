import { cbenef } from '@indagatrix/tabelas';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import { conferirCbenef, registroCbenef } from './cbenef.ts';

const UFS = ['DF', 'PR', 'SC', 'RJ'] as const;

export const manuaisCbenef: DefinicaoManual<ReturnType<typeof cbenef.esquema.parse>>[] = UFS.map((uf) => ({
  tabela: cbenef,
  id: `manual-cbenef-${uf.toLowerCase()}`,
  nomeModelo: `cbenef-${uf.toLowerCase()}`,
  arquivo: `dados/manuais/cbenef-${uf.toLowerCase()}.xlsx`,
  validar: (r) => {
    if (r.uf !== uf) return `UF esperada: ${uf}`;
    try {
      const url = new URL(r.url_fonte);
      if (url.protocol !== 'https:' || !url.hostname.endsWith('.gov.br')) return 'URL oficial obrigatória';
      const esperado = registroCbenef(uf, {
        codigo: r.codigo, descricao: r.descricao, baseLegal: r.base_legal, observacao: r.observacao,
        indicadores: JSON.parse(r.cst_indicadores), inicioNormalizado: r.inicio,
      }, r.url_fonte).dados;
      if (r.csts !== esperado.csts || r.tipo_registro !== esperado.tipo_registro) return 'tipo de registro ou indicadores CST divergentes';
      cbenef.esquema.parse(r);
      return null;
    } catch (e) { return String(e); }
  },
  instrucoes: [`UF ${uf}, uma linha por código e início de vigência. Inclua marcadores oficiais em registros próprios.`,
    'Informe a URL oficial e a versão, os CSTs afirmativos separados por ponto e vírgula e todos os indicadores publicados em JSON (ex.: {"00":"SIM","10":""}).',
    'Preserve as datas originais em inicio_fonte e fim_fonte; a coluna inicio repete a vigencia_inicio. Registre divergências na nota_vigencia com referência oficial.'],
}));

export const importadoresCbenefManuais = manuaisCbenef.map((d, i) => {
  const manual = importadorManual(d);
  const uf = UFS[i]!;
  return {
    ...manual,
    nome: `Tabela cBenef × CST ${uf} — transcrição oficial`,
    extrair: async (b: Parameters<typeof manual.extrair>[0], ctx: Parameters<typeof manual.extrair>[1]) => {
      const r = await manual.extrair(b, ctx);
      if (r.rejeitados.length) throw new Error(`cBenef ${uf}: ${r.rejeitados[0]!.motivo}`);
      const linhas = r.tabelas.cbenef!.map((l) => ({ ...l, dados: cbenef.esquema.parse(l.dados) }));
      conferirCbenef(linhas, uf);
      for (const l of linhas) {
        if ((l.vigencia_inicio ?? '') !== l.dados.inicio) throw new Error(`início divergente no cBenef ${l.dados.codigo}`);
        registroCbenef(uf, { codigo: l.dados.codigo, descricao: l.dados.descricao, baseLegal: l.dados.base_legal,
          observacao: l.dados.observacao, indicadores: JSON.parse(l.dados.cst_indicadores), inicioNormalizado: l.dados.inicio,
          fimNormalizado: l.vigencia_fim ?? '' }, l.dados.url_fonte);
      }
      return r;
    },
  };
});
