import { naturezaJuridica } from '@indagatrix/tabelas';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';

const URL_ATO_2016 = 'https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/Resolu%C3%A7%C3%A3o%20CONCLA%2001_2016.pdf';
const URL_ATO_2017 = 'https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=15%2F02%2F2017&jornal=1&pagina=55';
const BASE_IBGE = 'https://cnae.ibge.gov.br/images/concla/documentacao/';
export const URL_DREI_EIRELI = 'https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/arquivos/oficios-circulares-drei/2022/SEI_30141120_Oficio_Circular_4856.pdf/@@download/file';

export const edicoesNaturezaJuridica = {
  '2016': { inicio: '2016-05-02', fim: '2017-02-14', url: URL_ATO_2016, ato: URL_ATO_2016, quantidades: [26, 28, 20, 6, 3] },
  '2016-retificada': { inicio: '2017-02-15', fim: '2018-11-19', url: `${BASE_IBGE}Tabela%20de%20Natureza%20Jur%C3%ADdica%202016.pdf`, ato: URL_ATO_2017, quantidades: [26, 28, 20, 6, 3] },
  '2018': { inicio: '2018-11-20', fim: '2021-11-16', url: `${BASE_IBGE}CONCLA-TNJ2018-EstruturaDetalhada.pdf`,
    ato: 'https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/res1-2018-02-2018-s2-3-20181120.pdf', quantidades: [32, 28, 20, 6, 3] },
  '2021': { inicio: '2021-11-17', fim: '', url: `${BASE_IBGE}CONCLA-TNJ2021-EstruturaDetalhada.pdf`,
    ato: 'https://pesquisa.in.gov.br/imprensa/servlet/INPDFViewer?captchafield=firstAccess&data=17%2F11%2F2021&jornal=515&pagina=30', quantidades: [32, 30, 21, 6, 3] },
} as const;

const grupos = ['Administração Pública', 'Entidades Empresariais', 'Entidades sem Fins Lucrativos', 'Pessoas Físicas', 'Organizações Internacionais e Outras Instituições Extraterritoriais'];
const acrescidos2021 = ['2348', '2356', '3328'];
type Linha = ReturnType<typeof naturezaJuridica.esquema.parse>;
type Edicao = keyof typeof edicoesNaturezaJuridica;

/** Módulo 11 dos três algarismos, com pesos 4, 3 e 2. */
export function digitoNaturezaJuridica(tres: string): string {
  if (!/^\d{3}$/.test(tres)) throw new Error('natureza jurídica precisa de três algarismos antes do dígito');
  const resto = [...tres].reduce((s, d, i) => s + Number(d) * (4 - i), 0) % 11;
  return String(resto < 2 ? 0 : 11 - resto);
}

function validar(r: Linha): string | null {
  if (!naturezaJuridica.esquema.safeParse(r).success) return 'campos da natureza jurídica inválidos';
  const edicao = edicoesNaturezaJuridica[r.versao_fonte as Edicao];
  const tres = r.codigo.slice(0, 3);
  // A Resolução CONCLA 1/2017 corrigiu estes dois DVs da publicação original de 2016.
  const digito = r.versao_fonte === '2016' && tres === '330' ? '6'
    : r.versao_fonte === '2016' && tres === '412' ? '4' : digitoNaturezaJuridica(tres);
  if (r.codigo_formatado !== `${tres}-${digito}` || r.codigo !== `${tres}${digito}`) return 'código ou dígito verificador inválido para a edição';
  if (r.grupo !== r.codigo[0] || r.descricao_grupo !== grupos[Number(r.grupo) - 1]) return 'grupo divergente do código ou da denominação oficial';
  const ato = r.versao_fonte === '2021' && !acrescidos2021.includes(r.codigo) ? edicoesNaturezaJuridica['2018'].ato : edicao.ato;
  if (r.url_fonte !== edicao.url || r.url_ato !== ato) return 'fonte ou ato incompatível com a edição';
  const eireli = r.versao_fonte === '2021' && ['2305', '2313'].includes(r.codigo);
  if (eireli) {
    if (r.data_transformacao_eireli !== '2021-08-27' || r.data_atualizacao_cnpj !== '2022-12-10' || r.url_situacao_cnpj !== URL_DREI_EIRELI) return 'datas ou referência oficial EIRELI ausentes ou divergentes';
  } else if (r.data_transformacao_eireli || r.data_atualizacao_cnpj || r.url_situacao_cnpj) return 'situação EIRELI fora dos códigos correspondentes da edição 2021';
  return null;
}

export const manualNaturezaJuridica: DefinicaoManual<Linha> = {
  tabela: naturezaJuridica, id: 'manual-natureza-juridica', nomeModelo: 'natureza-juridica', arquivo: 'dados/manuais/natureza-juridica.xlsx', validar,
  instrucoes: ['Transcrição das estruturas oficiais CONCLA de 2016, 2016 retificada em 2017, 2018 e 2021. Preserve o código e dígito publicados em cada edição, o grupo, as denominações e as referências.',
    'Vigências referem-se à edição da tabela. As datas da EIRELI documentam separadamente a transformação legal e a atualização dos cadastros CNPJ. Consulte docs/fontes/ibge-natureza-juridica.md.'],
};

const manual = importadorManual(manualNaturezaJuridica);
export const importadorNaturezaJuridica: Importador = {
  ...manual,
  extrair: async (b, ctx) => {
    const resultado = await manual.extrair(b, ctx);
    if (resultado.rejeitados.length) throw new Error(`${manual.id}: ${resultado.rejeitados[0]!.motivo}`);
    const linhas = resultado.tabelas.natureza_juridica!;
    if (!linhas.length) throw new Error('natureza jurídica: tabela vazia');
    const chaves = new Set<string>();
    for (const l of linhas) {
      const dados = naturezaJuridica.esquema.parse(l.dados);
      const edicao = edicoesNaturezaJuridica[dados.versao_fonte as Edicao];
      if (l.vigencia_inicio !== edicao.inicio || (l.vigencia_fim ?? '') !== edicao.fim) throw new Error(`vigência divergente da edição: ${dados.codigo_formatado}`);
      const chave = naturezaJuridica.chave(dados);
      if (chaves.has(chave)) throw new Error(`código duplicado na edição: ${chave}`);
      chaves.add(chave);
    }
    if (!b.url.startsWith('fixture:')) {
      for (const [versao, edicao] of Object.entries(edicoesNaturezaJuridica)) {
        for (const [i, quantidade] of edicao.quantidades.entries()) {
          const n = linhas.filter(l => l.dados.versao_fonte === versao && l.dados.grupo === String(i + 1)).length;
          if (n !== quantidade) throw new Error(`quantidade divergente na edição ${versao}, grupo ${i + 1}: ${n}`);
        }
      }
    }
    return resultado;
  },
};
