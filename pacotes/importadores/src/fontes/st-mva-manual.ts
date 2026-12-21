import { join } from 'node:path';
import { lerCsv } from '@indagatrix/nucleo';
import { stMvaManual, ufsBrasil } from '@indagatrix/tabelas';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';

type Linha = ReturnType<typeof stMvaManual.esquema.parse>;

function validar(r: Linha, uf: string, dadosDir: string): string | null {
  if (r.uf !== uf) return `UF esperada: ${uf}`;
  const dado = stMvaManual.esquema.safeParse(r);
  if (!dado.success) return dado.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');
  if (r.fim && r.fim < r.inicio) return 'Intervalo de vigência invertido';
  const segmentos = lerCsv(join(dadosDir, 'st_segmento.csv'));
  if (!segmentos.some(s => s.codigo === r.segmento)) return 'Segmento não consta da publicação oficial';
  if (r.cest) {
    const mercadorias = lerCsv(join(dadosDir, 'st_mercadoria.csv'));
    if (!mercadorias.some(m => m.cest === r.cest && m.segmento === r.segmento)) return 'CEST sem referência oficial no segmento';
  }
  const percentual = r.modalidade.startsWith('mva-') || r.modalidade === 'aliquota-interna';
  if (r.unidade !== (percentual ? 'percentual' : 'BRL')) return 'Unidade incompatível com a modalidade';
  if (!r.modalidade.startsWith('mva-') && Number(r.valor) < 0) return 'Valor negativo incompatível com a modalidade';
  return null;
}

export const manuaisMva: DefinicaoManual<Linha>[] = ufsBrasil.map(uf => ({
  tabela: { ...stMvaManual, arquivo: () => stMvaManual.arquivo({ uf }) },
  id: `manual-st-mva-${uf.toLowerCase()}`,
  nomeModelo: `st-mva-${uf.toLowerCase()}`,
  arquivo: `dados/manuais/st-mva-${uf.toLowerCase()}.xlsx`,
  colunasTexto: ['segmento', 'codigo', 'cest', 'ncm_fonte', 'aliquota_referencia', 'valor', 'inicio', 'fim', 'vigencia_inicio', 'vigencia_fim'],
  validar: (r, ctx) => validar(r, uf, ctx.dadosDir),
  instrucoes: [
    `UF ${uf}: preencher uma linha por hipótese, modalidade e período comprovados. Use o código oficial de segmento do Convênio ICMS 142/2018.`,
    'Código: identidade local estável da hipótese (inclua modalidade e distinções de operação). CEST com sete dígitos quando expresso; preserve o NCM/SH exatamente como no ato, inclusive listas ou intervalos.',
    'Escopo, origem e condição: transcreva a abrangência, exceções e acordos. URL, dispositivo, ato e início legal são obrigatórios. Repita início e fim nas colunas de controle.',
    'Modalidades: mva-original, mva-ajustada, mva-especifica, mva-informada, preco-final, pmpf, pauta, aliquota-interna. Valor expresso em pontos percentuais ou BRL, com ponto decimal. Não calcule MVA. Zero somente se publicado.',
    'Sem valor comprovado mantenha a hipótese pendente. Este modelo complementa as publicações documentais; divergências e sobreposições exigem revisão do ato.',
  ],
}));

export function criarImportadorMvaManual(modelo: DefinicaoManual<Linha>): Importador {
  const manual = importadorManual(modelo);
  return {
    ...manual,
    extrair: async (bruto, ctx) => {
      const resultado = await manual.extrair(bruto, ctx);
      if (resultado.rejeitados.length) throw new Error(resultado.rejeitados[0]!.motivo);
      const chaves = new Set<string>();
      const periodos = new Map<string, Linha[]>();
      for (const linha of resultado.tabelas.st_mva_manual!) {
        const dados = stMvaManual.esquema.parse(linha.dados);
        if (dados.inicio !== linha.vigencia_inicio || dados.fim !== (linha.vigencia_fim ?? '')) throw new Error('Vigências de controle e da planilha divergem');
        const chave = stMvaManual.chave(dados);
        if (chaves.has(chave)) throw new Error('Hipótese duplicada: ' + chave);
        chaves.add(chave);
        const identidade = JSON.stringify([dados.uf, dados.codigo]);
        const grupo = periodos.get(identidade) ?? [];
        grupo.push(dados);
        periodos.set(identidade, grupo);
      }
      for (const [identidade, grupo] of periodos) {
        grupo.sort((a, b) => a.inicio.localeCompare(b.inicio));
        for (let i = 1; i < grupo.length; i++) {
          const anterior = grupo[i - 1]!;
          const atual = grupo[i]!;
          if (!anterior.fim || anterior.fim >= atual.inicio) {
            throw new Error(`Sobreposição de vigências da hipótese ${identidade}: ${anterior.inicio} e ${atual.inicio}`);
          }
        }
      }
      return resultado;
    },
  };
}

export const importadoresMvaManuais = manuaisMva.map(criarImportadorMvaManual);
