import { cst } from '@indagatrix/tabelas';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';
import { conferirVersoesCst } from './cst-versoes.ts';

const federais = new Map([['ipi', 14], ['pis', 33], ['cofins', 33]]);

export const manualCstFederal: DefinicaoManual<ReturnType<typeof cst.esquema.parse>> = {
  tabela: cst,
  arquivo: 'dados/manuais/cst.xlsx',
  validar: (r) => {
    if (!federais.has(r.sistema) || r.tabela !== 'situacao') return 'sistema federal ou tabela inválida';
    if (!/^\d{2}$/.test(r.codigo) || !r.descricao || r.origem || r.tributacao || !r.inicio) return 'dados do CST federal incompletos ou inválidos';
    return null;
  },
  instrucoes: ['Use os sistemas ipi, pis e cofins, com o ato legal e as datas da redação. A coluna inicio repete vigencia_inicio.'],
};

const manual = importadorManual(manualCstFederal);
export const importadorRfbCst: Importador = {
  ...manual,
  id: 'rfb-cst-manual',
  nome: 'CST IPI, PIS e COFINS — transcrição da IN RFB 1.009/2010',
  orgao: 'Receita Federal do Brasil',
  url: 'https://www.gov.br/mme/pt-br/arquivos/do-11-02-2010-s1.pdf/@@download/file',
  extrair: async (b, ctx) => {
    const r = await manual.extrair(b, ctx);
    if (r.rejeitados.length) throw new Error(`CST federal: ${r.rejeitados[0]!.motivo}`);
    const linhas = r.tabelas.cst!.map((l) => ({ ...l, dados: cst.esquema.parse(l.dados) }));
    conferirVersoesCst(linhas);
    // A planilha inicial contém as três tabelas completas da IN 1.009/2010.
    // Uma revisão dos atos deve conferir a integridade dos conjuntos antes de atualizar a planilha.
    for (const [sistema, total] of federais) {
      if (new Set(linhas.filter((l) => l.dados.sistema === sistema).map((l) => l.dados.codigo)).size < total) throw new Error(`CST federal: tabela ${sistema.toUpperCase()} incompleta`);
    }
    return r;
  },
};
