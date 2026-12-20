import { join } from 'node:path';
import { z } from 'zod';
import { lerCsv, lerFontes } from '@indagatrix/nucleo';
import { issqnManual } from '@indagatrix/tabelas';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';

export const manualIss: DefinicaoManual<ReturnType<typeof issqnManual.esquema.parse>> = {
  tabela: issqnManual, arquivo: 'dados/manuais/issqn_manual.xlsx',
  validar: r => issqnManual.esquema.safeParse(r).success ? null : 'campos ISSQN inválidos ou incompletos',
  instrucoes: [
    'Preencha somente para municípios sem qualquer registro na extração nacional já conferida.',
    'Use o código IBGE com sete dígitos, UF, código de serviço publicado no ato local e descrição oficial. O cTribNac é opcional e só pode ser preenchido quando a norma indicar esse vínculo.',
    'Informe alíquota decimal com ponto (0 somente quando expressamente publicado), início AAAA-MM-DD igual a vigencia_inicio, referência da fonte e ato legal. Não estime valores.',
  ],
};

const manual = importadorManual(manualIss);
export const importadorIssManual: Importador = {
  ...manual,
  extrair: async (b, ctx) => {
    const resultado = await manual.extrair(b, ctx);
    if (resultado.rejeitados.length) throw new Error(`ISS manual: ${resultado.rejeitados[0]!.motivo}`);
    const municipios = new Map(lerCsv(join(ctx.dadosDir,'municipio.csv')).filter(r => !r.visto_ate).map(r => [r.codigo_ibge, r.uf]));
    const codigos = new Set(lerCsv(join(ctx.dadosDir,'ctribnac.csv')).filter(r => !r.visto_ate).map(r => r.codigo));
    const fontes = lerFontes(ctx.dadosDir);
    const nacionais = new Map<string, Set<string>>();
    for (const l of resultado.tabelas.issqn_manual ?? []) {
      const r = issqnManual.esquema.parse(l.dados);
      if (municipios.get(r.codigo_ibge) !== r.uf) throw new Error(`município/UF manual desconhecido: ${r.codigo_ibge}/${r.uf}`);
      if (r.ctribnac && !codigos.has(r.ctribnac)) throw new Error(`cTribNac não encontrado: ${r.ctribnac}`);
      if (l.vigencia_inicio !== r.inicio || (l.vigencia_fim && (!z.iso.date().safeParse(l.vigencia_fim).success || l.vigencia_fim < r.inicio))) throw new Error(`vigência manual inválida: ${r.codigo_ibge}`);
      const uf = r.uf.toLowerCase();
      const fonte = fontes[`nfse-iss-${uf}`];
      if (!fonte || !['ok','sem-mudanca', 'sem-fonte'].includes(fonte.situacao) || (fonte.situacao === 'sem-fonte' && uf !== 'df')) throw new Error(`partição nacional ${uf} ainda não conferida`);
      if (!nacionais.has(uf)) nacionais.set(uf, new Set(lerCsv(join(ctx.dadosDir,`issqn-${uf}.csv`)).filter(x => !x.visto_ate).map(x => x.codigo_ibge!)));
      if (nacionais.get(uf)!.has(r.codigo_ibge)) throw new Error(`município já coberto pela fonte nacional: ${r.codigo_ibge}`);
    }
    return resultado;
  },
};
