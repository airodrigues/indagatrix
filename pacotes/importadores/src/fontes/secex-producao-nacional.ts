import type { Coletado } from '@indagatrix/nucleo';
import { producaoNacional } from '@indagatrix/tabelas';
import type { Importador, Rejeicao } from '../tipos.ts';
import { baixarPeloLink, indiceCabecalho, lerOds, limpar, soDigitos } from '../util.ts';

export const PAGINA_IMPORTACAO = 'https://www.gov.br/siscomex/pt-br/informacoes/importacao';

export const importadorSecexProducaoNacional: Importador = {
  id: 'secex-producao-nacional',
  nome: 'Resultados das apurações de produção nacional (Portaria Secex 249/2023, art. 42)',
  orgao: 'Secex/Decex (MDIC)',
  url: PAGINA_IMPORTACAO,
  formato: 'ods',
  ondeRoda: 'qualquer',
  tabelas: [producaoNacional],
  baixar: (ctx) => baixarPeloLink(ctx.fetch, PAGINA_IMPORTACAO, /Relacao_dos_resultados_das_apuracoes[^"]*\.ods/i, { extensao: 'ods', timeoutMs: 180_000 }),
  extrair: async (b) => {
    const abas = lerOds(b.bytes);
    const ls = abas.get('Lista_Consolidada') ?? [...abas.values()][0];
    if (!ls) throw new Error('aba Lista_Consolidada não encontrada');
    const iCab = ls.findIndex((l) => l.some((c) => limpar(c).toUpperCase() === 'NCM') && l.some((c) => /consulta p[úu]blica/i.test(c)));
    if (iCab < 0) throw new Error('cabeçalho não encontrado');
    const col = indiceCabecalho(ls[iCab]!);
    const c = { ncm: col('NCM'), desc: col('Descrição da Mercadoria'), fab: col('Fabricante'), marca: col('Marca'), modelo: col('Modelo'), nac: col('Fabricante Nacional'), cp: col('Consulta Pública') };
    const coletados: Coletado<Record<string, string>>[] = [];
    const rejeitados: Rejeicao[] = [];
    const chaves = new Set<string>();
    for (const l of ls.slice(iCab + 1)) {
      const t = limpar(l[c.ncm] ?? '');
      if (!/^\d{4}\.?\d{2}\.?\d{2}$/.test(t)) continue;
      const v = (i: number) => limpar(l[i] ?? '');
      // "Fabricante Nacional" traz nome, e-mail e telefone de pessoa de contato: não é republicado
      const dados = { ncm: soDigitos(t), descricao: v(c.desc), fabricante: v(c.fab), marca: v(c.marca), modelo: v(c.modelo), fabricante_nacional: v(c.nac) ? 'sim' : '', consulta_publica: v(c.cp) };
      const chave = producaoNacional.chave(dados);
      if (chaves.has(chave)) {
        rejeitados.push({ linha: `${t} | ${dados.modelo} | ${dados.consulta_publica}`, motivo: `linha repetida: ${chave}` });
        continue;
      }
      chaves.add(chave);
      coletados.push({ dados });
    }
    return { tabelas: { producao_nacional: coletados }, rejeitados };
  },
};
