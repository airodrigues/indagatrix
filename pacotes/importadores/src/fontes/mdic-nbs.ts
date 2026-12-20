import { join } from 'node:path';
import { lerCsv, type Coletado } from '@indagatrix/nucleo';
import { nbs, nebs, NIVEIS_NBS } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador } from '../tipos.ts';

export const URL_NBS = 'https://www.gov.br/mdic/pt-br/assuntos/sdic/comercio-e-servicos/nbs-nomenclatura-brasileira-de-servicos/arquivos/nbs2-0.csv/@@download/file';
export const URL_ANEXO_I = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/anexo_i-nbs.pdf/@@download/file';
export const URL_NEBS = 'https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/legislacao/documentos-e-arquivos/anexo_ii-notas.pdf/@@download/file';
const ATO = 'Portaria Conjunta RFB/SCS nº 2.000/2018';
const INICIO = '2019-01-01';
const FORMATO = /^1\.(?:0[1-9]|1\d|2[0-6])(?:\d{2}(?:\.\d|\.\d{2}(?:\.\d{1,2})?)?)?$/;
const HASH_NBS = '99c9ca66b58223d7c32af4079ee9443b5b6a172a18643017bb7ed9d75d2cf5b8';
const TAMANHO_PAI = { 5: 3, 6: 5, 7: 6, 8: 7, 9: 8 } as const;

// Divergências literais conferidas no Anexo I (fls. 20 e 85).
const descricoesAnexo = new Map([
  ['104021190', ['Serviços de transporte rodoviário nacional, exceto local, de passageiros, não classificados não classificados em subitens anteriores', 'Serviços de transporte rodoviário nacional, exceto local, de passageiros não classificados em subitens anteriores']],
  ['120018200', ['Serviços de manutenção e reparação de instrumentos e equipamentos médico-hospitalares, odontológicos, óticos e de precisão', 'Serviços de manutenção e reparação de instrumentos e equipamentos médicohospitalares, odontológicos, óticos e de precisão']],
]);

function codigoNormalizado(fonte: string): string {
  if (!FORMATO.test(fonte)) throw new Error(`código NBS inválido: ${fonte}`);
  return fonte.replaceAll('.', '');
}

function secao(codigo: string): string {
  const capitulo = Number(codigo.slice(1, 3));
  // Anexo I, sumário e títulos das cinco seções.
  return capitulo === 1 ? 'I' : capitulo <= 8 ? 'II' : capitulo <= 11 ? 'III' : capitulo <= 21 ? 'IV' : 'V';
}

export const importadorMdicNbs: Importador = {
  id: 'mdic-nbs', nome: 'NBS 2.0 — nomenclatura oficial', orgao: 'MDIC', url: URL_NBS, formato: 'csv', ondeRoda: 'qualquer', tabelas: [nbs],
  baixar: (ctx) => baixarUrl(ctx.fetch, URL_NBS, { extensao: 'csv' }),
  extrair: async (b) => {
    // Uma edição diferente deve ser confrontada com o Anexo I e a vigência do ato antes de receber a data de 2019.
    if (!b.url.startsWith('fixture:') && sha256(b.bytes) !== HASH_NBS) throw new Error('edição NBS alterada: conferir ato, vigência e Anexo I');
    let texto: string;
    try { texto = new TextDecoder('utf-8', { fatal: true }).decode(b.bytes); }
    catch { texto = new TextDecoder('windows-1252').decode(b.bytes); }
    const [cabecalho, ...linhas] = texto.split(/\r?\n/);
    if (cabecalho?.trim() !== 'NBS 2.0;DESCRIÇÃO') throw new Error('cabeçalho NBS 2.0 desconhecido');
    const entradas = new Map<string, { codigo_fonte: string; descricao: string }>();
    for (const linha of linhas.filter(l => l.trim())) {
      const separador = linha.indexOf(';');
      if (separador < 0) throw new Error(`linha NBS sem separador: ${linha}`);
      const codigo_fonte = linha.slice(0, separador).trim();
      const codigo = codigoNormalizado(codigo_fonte);
      const campo = linha.slice(separador + 1).trim();
      // O CSV do MDIC usa ponto e vírgula também dentro de descrições sem aspas.
      const descricao = /^"(?:[^"]|"")*"$/.test(campo) ? campo.slice(1, -1).replaceAll('""', '"') : campo;
      if (!descricao) throw new Error(`descrição NBS ausente: ${codigo_fonte}`);
      if (entradas.has(codigo)) throw new Error(`código NBS duplicado: ${codigo_fonte}`);
      entradas.set(codigo, { codigo_fonte, descricao });
    }
    const coletados: Coletado<ReturnType<typeof nbs.esquema.parse>>[] = [];
    for (const [codigo, entrada] of entradas) {
      const servico = codigo.length === 9;
      // Os zeros finais de um código completo indicam níveis sem desdobramento (Anexo I, fl. 4).
      const tamanhoNivel = servico ? 5 + codigo.slice(5).replace(/0+$/, '').length : codigo.length;
      const nivel = NIVEIS_NBS[tamanhoNivel as keyof typeof NIVEIS_NBS];
      const pai = tamanhoNivel === 3 ? '' : codigo.slice(0, TAMANHO_PAI[tamanhoNivel as keyof typeof TAMANHO_PAI]);
      if (pai && (!entradas.has(pai) || codigo.startsWith('116'))) throw new Error(`pai NBS ausente ou reservado: ${codigo}`);
      const divergencia = descricoesAnexo.get(codigo);
      if (divergencia && !divergencia.includes(entrada.descricao)) throw new Error(`descrição NBS alterada: ${codigo}`);
      const descricao = divergencia?.[1] ?? entrada.descricao;
      const dados = nbs.esquema.parse({ codigo, ...entrada, descricao, descricao_csv: descricao === entrada.descricao ? '' : entrada.descricao, nivel, tipo_registro: servico ? 'servico' : 'hierarquia', pai, secao: secao(codigo), situacao: codigo === '116' ? 'reservado' : 'normal', inicio: INICIO, url_fonte: divergencia ? URL_ANEXO_I : URL_NBS });
      coletados.push({ dados, ato: `${ATO}, Anexo I`, vigencia_inicio: INICIO });
    }
    if (!coletados.length) throw new Error('NBS vazia');
    return { tabelas: { nbs: coletados }, rejeitados: [] };
  },
};

export const manualNebs: DefinicaoManual<ReturnType<typeof nebs.esquema.parse>> = {
  tabela: nebs, arquivo: 'dados/manuais/nebs.xlsx',
  validar: (r) => {
    if (!r.texto || r.url_fonte !== URL_NEBS || !/^\d+$/.test(r.pagina_inicio) || !/^\d+$/.test(r.pagina_fim) || Number(r.pagina_inicio) < 1 || Number(r.pagina_fim) > 346 || Number(r.pagina_fim) < Number(r.pagina_inicio)) return 'texto, fonte ou páginas NEBS inválidos';
    if (r.escopo === 'secao') return /^(I|II|III|IV|V)$/.test(r.codigo) && r.codigo === r.codigo_fonte ? null : 'seção NEBS inválida';
    if (r.escopo === 'geral') return r.codigo === 'RGS' && r.codigo_fonte === 'RGS' ? null : 'regra geral NEBS inválida';
    if (r.escopo !== 'codigo') return 'escopo NEBS inválido';
    const abreviado = codigoNormalizado(r.codigo_fonte);
    return r.codigo === abreviado || r.codigo === abreviado.padEnd(9, '0') ? null : 'vínculo NEBS incompatível com o código da nota';
  },
  instrucoes: ['Transcreva o Anexo II da Portaria Conjunta RFB/SCS nº 2.000/2018. Preserve a grafia do cabeçalho, as páginas e o texto da nota; associe somente o código existente na NBS.'],
};

const manual = importadorManual(manualNebs);
export const importadorRfbNebs: Importador = {
  ...manual, id: 'rfb-nebs-manual', nome: 'NEBS 2.0 — transcrição do Anexo II', orgao: 'Receita Federal do Brasil', url: URL_NEBS,
  extrair: async (b, ctx) => {
    const resultado = await manual.extrair(b, ctx);
    if (resultado.rejeitados.length) throw new Error(`NEBS: ${resultado.rejeitados[0]!.motivo}`);
    const linhas = resultado.tabelas.nebs!;
    const codigos = new Set(lerCsv(join(ctx.dadosDir, 'nbs.csv')).filter(r => !r.visto_ate && !r.vigencia_fim).map(r => r.codigo));
    const chaves = new Set<string>();
    for (const linha of linhas) {
      const dados = nebs.esquema.parse(linha.dados);
      const chave = nebs.chave(dados);
      if (chaves.has(chave)) throw new Error(`NEBS duplicada: ${chave}`);
      if (dados.escopo === 'codigo') {
        const abreviado = codigoNormalizado(dados.codigo_fonte);
        const esperado = codigos.has(abreviado) ? abreviado : abreviado.padEnd(9, '0');
        if (!codigos.has(dados.codigo) || dados.codigo !== esperado) throw new Error(`vínculo NEBS não encontrado: ${dados.codigo}`);
      }
      if (linha.vigencia_inicio !== INICIO || linha.vigencia_fim || linha.ato !== `${ATO}, Anexo II`) throw new Error(`ato ou vigência NEBS não reconhecidos: ${chave}`);
      chaves.add(chave);
    }
    if (!linhas.length) throw new Error('NEBS vazia');
    return resultado;
  },
};
