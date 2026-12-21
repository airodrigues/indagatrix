import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { difalParametro, icmsInterestadual, icmsInterestadualRegra, ufsBrasil } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { limpar } from '../util.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import fontes from './icms-interestadual-fontes.json' with { type: 'json' };

// Teses e decisões confrontadas no portal oficial do STF. O acesso pelo
// coletor local retorna HTTP 403; a conferência dessas referências é manual.
const jurisprudencia = {
  adi1600: 'https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?classe=ADI&numero=1600',
  tema1093: 'https://portal.stf.jus.br/jurisprudenciaRepercussao/verAndamentoProcesso.asp?classeProcesso=RE&incidente=5994076&numeroProcesso=1287019&numeroTema=1093',
  tema1266: 'https://portal.stf.jus.br/jurisprudenciaRepercussao/verAndamentoProcesso.asp?incidente=6590904&numeroProcesso=1426271&numeroTema=1266',
  re1618130: 'https://portal.stf.jus.br/jurisprudencia/obterInteiroTeor.asp?idDocumento=803009110',
};
type Documento = keyof typeof fontes | keyof typeof jurisprudencia;
function urlOficial(doc: Documento): string {
  return doc in fontes ? fontes[doc as keyof typeof fontes].url : jurisprudencia[doc as keyof typeof jurisprudencia];
}

const ORIGENS_REDUCAO_REGIONAL = new Set(['MG', 'PR', 'RJ', 'RS', 'SC', 'SP']);
const INICIO_DIFAL_NAO_CONTRIBUINTE = '2022-04-05';
const ATO_22 = 'Resolução do Senado nº 22/1989';
const ATO_13 = 'Resolução do Senado nº 13/2012';
const ATO_95 = 'Resolução do Senado nº 95/1996';
const ATO_87 = 'LC nº 87/1996';
const ATO_190 = 'LC nº 87/1996, redação da LC nº 190/2022';
const ATO_EC87 = 'EC nº 87/2015';
const ATO_38 = 'Convênio ICMS nº 38/2013';
const ATO_236 = 'Convênio ICMS nº 236/2021';

interface Referencia {
  codigo: string;
  tipo: string;
  descricao: string;
  doc: Documento;
  ato: string;
  inicio?: string;
  fim?: string;
  condicao?: string;
  valor?: string;
  unidade?: string;
  operador?: string;
}
interface Regra extends Referencia { grupo: string; operacao: string }
interface Parametro extends Referencia { escopo: string }

function referencia(r: Referencia) {
  return {
    dados: {
      codigo: r.codigo, tipo: r.tipo, descricao: r.descricao, condicao: r.condicao ?? '',
      valor: r.valor ?? '', unidade: r.unidade ?? '', operador: r.operador ?? '',
      inicio: r.inicio ?? '', url_fonte: urlOficial(r.doc),
    },
    ato: r.ato, vigencia_inicio: r.inicio, vigencia_fim: r.fim,
  };
}

// Os percentuais representam hipóteses normativas, não enquadramento automático
// de um produto. As exceções permanecem vinculadas ao respectivo grupo.
const REGRAS: Regra[] = [
  { codigo: 'regional', grupo: 'regional', tipo: 'aliquota', operacao: 'operações com mercadorias e prestações tributáveis',
    descricao: 'Alíquota interestadual geral, com redução regional.', condicao: '7% quando MG, PR, RJ, RS, SC ou SP destinam operação/prestação ao Norte, Nordeste, Centro-Oeste ou ES; 12% nos demais pares. Em 1989, a redução regional era de 8%. Observar regimes especiais, imunidades, não incidências e exceções.',
    doc: 'rs22', ato: ATO_22 + ', art. 1º e parágrafo único', inicio: '1989-06-01' },
  { codigo: 'regional-consumidor-antes-2016', grupo: 'regional', tipo: 'excecao', operacao: 'consumidor final não contribuinte',
    descricao: 'Antes dos efeitos da EC 87/2015, adotava-se a alíquota interna da origem para a operação destinada a consumidor final não contribuinte.', condicao: 'A matriz da Resolução 22 representa alíquotas nominais interestaduais. O enquadramento de consumidor final segue a redação constitucional aplicável ao período.',
    doc: 'adi1600', ato: 'CF, art. 155, § 2º, VII, b, redação original (referida na ADI 1600); EC nº 87/2015, art. 3º', inicio: '1989-06-01', fim: '2015-12-31' },
  { codigo: 'importado-sem-industrializacao', grupo: 'importados', tipo: 'aliquota', operacao: 'mercadoria importada',
    descricao: 'Mercadoria importada sem industrialização após o desembaraço.', condicao: 'Respeitar as exceções LESSIN, PPB e gás natural importado, além de regimes especiais. A origem estrangeira por si só não comprova a aplicação.',
    valor: '4', unidade: 'percentual', operador: '=', doc: 'rs13', ato: ATO_13 + ', art. 1º, § 1º, I, § 4º e art. 2º', inicio: '2013-01-01' },
  { codigo: 'importado-industrializado-ci', grupo: 'importados', tipo: 'criterio', operacao: 'mercadoria industrializada com conteúdo importado',
    descricao: 'Alíquota de 4% para mercadoria industrializada com conteúdo de importação superior a 40%.', condicao: 'O conteúdo é comprovado conforme a FCI e os critérios legais. Aplicam-se as mesmas exceções da Resolução 13/2012.',
    valor: '40', unidade: 'percentual', operador: '>', doc: 'rs13', ato: ATO_13 + ', art. 1º, §§ 1º, II, 2º e 4º e art. 2º', inicio: '2013-01-01' },
  { codigo: 'lessin', grupo: 'importados', tipo: 'excecao', operacao: 'mercadoria importada',
    descricao: 'Bem ou mercadoria sem similar nacional incluído na lista oficial da Camex para a Resolução 13/2012.', condicao: 'A exclusão da alíquota de 4% depende da identificação integral do produto e do período na lista oficial LESSIN. A regra regional permanece como referência, sujeita às demais condições.',
    doc: 'rs13', ato: ATO_13 + ', art. 1º, § 4º, I', inicio: '2013-01-01' },
  { codigo: 'ppb', grupo: 'importados', tipo: 'excecao', operacao: 'mercadoria industrializada',
    descricao: 'Bens produzidos em conformidade com Processo Produtivo Básico previsto nos atos indicados pela Resolução 13.', condicao: 'Comprovação de PPB nos termos do DL 288/1967 e Leis 8.248/1991, 8.387/1991, 10.176/2001 e 11.484/2007. O código NCM isolado não comprova a condição.',
    doc: 'rs13', ato: ATO_13 + ', art. 1º, § 4º, II', inicio: '2013-01-01' },
  { codigo: 'gas-natural-importado', grupo: 'importados', tipo: 'excecao', operacao: 'gás natural importado',
    descricao: 'Operação interestadual com gás natural importado excluída do âmbito da Resolução 13/2012.', condicao: 'Conferir incidência e eventual regime próprio do produto antes de utilizar a alíquota regional.',
    doc: 'rs13', ato: ATO_13 + ', art. 2º', inicio: '2013-01-01' },
  { codigo: 'ci-ate-40', grupo: 'importados', tipo: 'criterio', operacao: 'industrialização',
    descricao: 'Conteúdo de importação igual ou inferior a 40% não atende à hipótese do art. 1º, § 1º, II.',
    valor: '40', unidade: 'percentual', operador: '<=', doc: 'rs13', ato: ATO_13 + ', art. 1º, § 1º, II', inicio: '2013-01-01' },
  { codigo: 'ci-aquisicao-nacional', grupo: 'importados', tipo: 'criterio', operacao: 'aquisição no mercado nacional',
    descricao: 'Para a determinação do conteúdo de importação, considerar nacional o bem adquirido com CI até 40%.', condicao: 'Critério exclusivo da composição do conteúdo de importação previsto na cláusula quarta.',
    valor: '40', unidade: 'percentual', operador: '<=', doc: 'cv38', ato: ATO_38 + ', cláusula quarta, § 3º, I', inicio: '2013-06-11' },
  { codigo: 'ci-aquisicao-mista', grupo: 'importados', tipo: 'criterio', operacao: 'aquisição no mercado nacional',
    descricao: 'Considerar 50% nacional e 50% importado o bem adquirido cujo CI esteja acima de 40% até 70%, inclusive.', condicao: 'Critério exclusivo da determinação do conteúdo de importação, sem representar alíquota de ICMS.',
    valor: '50', unidade: 'percentual', operador: '=', doc: 'cv38', ato: ATO_38 + ', cláusula quarta, § 3º, II', inicio: '2013-06-11' },
  { codigo: 'ci-aquisicao-importada', grupo: 'importados', tipo: 'criterio', operacao: 'aquisição no mercado nacional',
    descricao: 'Considerar importado o bem adquirido cujo CI seja superior a 70%.', condicao: 'Critério exclusivo da composição do conteúdo de importação.',
    valor: '70', unidade: 'percentual', operador: '>', doc: 'cv38', ato: ATO_38 + ', cláusula quarta, § 3º, III', inicio: '2013-06-11' },
  { codigo: 'ci-recalculo', grupo: 'importados', tipo: 'criterio', operacao: 'industrialização',
    descricao: 'Reavaliar o CI se houver novo processo de industrialização. Valores dos bens excepcionados pela cláusula terceira ficam fora da parcela importada.',
    doc: 'cv38', ato: ATO_38 + ', cláusula quarta, §§ 1º e 4º', inicio: '2013-06-11' },
  { codigo: 'fci', grupo: 'importados', tipo: 'criterio', operacao: 'industrialização de importado',
    descricao: 'O industrializador preenche a Ficha de Conteúdo de Importação, com os dados do bem e da parcela importada.', condicao: 'A obrigatoriedade de entrega e informação do número na NF-e foi prorrogada para 01/10/2013 pelo Convênio 88/2013.',
    doc: 'cv38', ato: ATO_38 + ', cláusulas quinta e décima terceira; Convênio ICMS 88/2013', inicio: '2013-10-01' },
  { codigo: 'aereo-carga', grupo: 'aereo', tipo: 'aliquota', operacao: 'transporte aéreo interestadual de carga nacional e mala postal',
    descricao: 'Alíquota nominal específica de 4% prevista pela Resolução 95/1996.', condicao: 'Para prestações tributáveis de transporte aéreo de carga entre UFs; observar a ADI 1600 e eventual imunidade ou outra condição da prestação de mala postal.',
    valor: '4', unidade: 'percentual', operador: '=', doc: 'rs95', ato: ATO_95 + ', arts. 1º e 2º', inicio: '1996-12-16' },
  { codigo: 'aereo-passageiro', grupo: 'aereo', tipo: 'jurisprudencia', operacao: 'transporte aéreo de passageiros e transporte internacional de cargas',
    descricao: 'A ADI 1600 declarou inconstitucional a incidência do ICMS no transporte aéreo de passageiros e no transporte internacional de cargas. A exigência foi preservada para transporte aéreo nacional de carga.', condicao: 'A redação original da Resolução 95 inclui passageiros; a decisão do STF impede tratá-la como alíquota aplicável à prestação. Julgamento em 26/11/2001; publicação do acórdão em 20/06/2003.',
    doc: 'adi1600', ato: 'STF, ADI 1600/DF' },
  { codigo: 'energia-petroleo', grupo: 'geral', tipo: 'excecao', operacao: 'energia elétrica e petróleo, inclusive derivados especificados na LC 87',
    descricao: 'Não incidência nas operações interestaduais destinadas à industrialização ou comercialização.', condicao: 'Quando não destinados à industrialização ou comercialização, observar a incidência na entrada e a competência do destino. Verificar os regimes específicos de combustíveis.',
    doc: 'lc87', ato: ATO_87 + ', arts. 2º, § 1º, III, e 3º, III', inicio: '1996-11-01' },
  { codigo: 'combustiveis-monofasicos', grupo: 'geral', tipo: 'excecao', operacao: 'diesel, biodiesel, GLP e GLGN abrangidos pelo regime',
    descricao: 'Incidência monofásica, com alíquotas específicas uniformes nacionalmente, disciplinada por convênio próprio.', condicao: 'A matriz percentual interestadual não determina a alíquota ad rem. Conferir o produto, a vigência do convênio e as alterações da LC 192.',
    doc: 'cv199', ato: 'LC nº 192/2022, arts. 2º e 3º; Convênio ICMS nº 199/2022 e alterações', inicio: '2023-05-01' },
  { codigo: 'combustiveis-monofasicos-gasolina', grupo: 'geral', tipo: 'excecao', operacao: 'gasolina A e etanol anidro combustível',
    descricao: 'Incidência monofásica, com alíquotas específicas uniformes nacionalmente.', condicao: 'Valores ad rem pertencem ao regime específico e não podem ser obtidos pela matriz percentual.',
    doc: 'cv15', ato: 'LC nº 192/2022, arts. 2º e 3º; Convênio ICMS nº 15/2023 e alterações', inicio: '2023-06-01' },
  { codigo: 'combustiveis-correntes', grupo: 'geral', tipo: 'excecao', operacao: 'correntes de gasolina e diesel',
    descricao: 'A LC 227/2026 incluiu expressamente as correntes de gasolina e diesel na disciplina da LC 192.', condicao: 'Observar a definição de hidrocarbonetos, os requisitos de mistura mecânica e as hipóteses de suspensão por convênio previstas no art. 2º atualizado.',
    doc: 'lc192alteracao', ato: 'LC nº 227/2026, arts. 178 e 182, III, alteração da LC nº 192/2022, art. 2º', inicio: '2026-01-14' },
  { codigo: 'transferencia-mesmo-titular', grupo: 'geral', tipo: 'excecao', operacao: 'transferência entre estabelecimentos do mesmo titular',
    descricao: 'Transferência entre estabelecimentos de mesma titularidade sem ocorrência do fato gerador, com disciplina própria dos créditos.', condicao: 'Conferir eventual opção de equiparação a operação tributável e regime específico dos créditos.',
    doc: 'lc87', ato: ATO_87 + ', art. 12, § 4º, redação da LC nº 204/2023', inicio: '2024-01-01' },
  { codigo: 'transferencia-opcao-tributacao', grupo: 'geral', tipo: 'criterio', operacao: 'transferência entre estabelecimentos do mesmo titular',
    descricao: 'O contribuinte pode optar pela equiparação da transferência a operação sujeita ao fato gerador, observadas as alíquotas legais.', condicao: 'O § 5º vetado originalmente foi publicado no DOU em 13/06/2024 após deliberação do Congresso. Conferir a opção e seus efeitos conforme os atos incidentes; não atribuir automaticamente efeitos anteriores à publicação.',
    doc: 'lc87', ato: ATO_87 + ', art. 12, § 5º, redação da LC nº 204/2023' },
];

const PARAMETROS: Parametro[] = [
  { codigo: 'responsavel-contribuinte', escopo: 'contribuinte', tipo: 'responsabilidade',
    descricao: 'Na operação ou prestação interestadual destinada a consumidor final contribuinte, o destinatário responde pelo diferencial.', valor: 'destinatario',
    doc: 'ec87', ato: ATO_EC87 + ', art. 1º, CF art. 155, § 2º, VII e VIII, a', inicio: '2016-01-01' },
  { codigo: 'responsavel-nao-contribuinte', escopo: 'nao-contribuinte', tipo: 'responsabilidade',
    descricao: 'Remetente do bem ou mercadoria ou prestador do serviço responde pelo diferencial destinado a consumidor final não contribuinte.', valor: 'remetente-ou-prestador',
    condicao: 'Regra geral desde a produção de efeitos da LC 190, sujeita à legislação da UF de destino e à modulação do Tema 1266 do STF.',
    doc: 'lc190', ato: ATO_190 + ', art. 4º, § 2º, II', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'responsavel-nao-contribuinte', escopo: 'nao-contribuinte', tipo: 'responsabilidade',
    descricao: 'Responsabilidade constitucional do remetente ou prestador pelas operações a consumidor final não contribuinte.', valor: 'remetente-ou-prestador',
    condicao: 'Período histórico sujeito à disciplina da época, às decisões e à modulação do Tema 1093, inclusive quanto ao Simples Nacional.',
    doc: 'ec87', ato: ATO_EC87 + ', CF art. 155, § 2º, VII e VIII, b', inicio: '2016-01-01', fim: '2021-12-31' },
  { codigo: 'fato-gerador-uso-consumo-ativo', escopo: 'contribuinte', tipo: 'fato-gerador',
    descricao: 'Entrada no território da UF de bem ou mercadoria de outra UF, adquirida para uso, consumo ou ativo imobilizado.', doc: 'lc190', ato: ATO_190 + ', art. 12, XV', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'fato-gerador-servico-contribuinte', escopo: 'contribuinte', tipo: 'fato-gerador',
    descricao: 'Utilização de serviço iniciado em outro Estado, sem vínculo com operação ou prestação subsequente.', doc: 'lc87original', ato: ATO_87 + ', art. 12, XIII', inicio: '1996-11-01' },
  { codigo: 'fato-gerador-saida', escopo: 'nao-contribuinte', tipo: 'fato-gerador',
    descricao: 'Saída de bem ou mercadoria para consumidor final não contribuinte localizado em outra UF.', doc: 'lc190', ato: ATO_190 + ', art. 12, XVI', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'fato-gerador-servico-nao-contribuinte', escopo: 'nao-contribuinte', tipo: 'fato-gerador',
    descricao: 'Início de prestação de transporte interestadual não vinculada a operação ou prestação subsequente, quando o tomador é não contribuinte na UF de destino.', doc: 'lc190', ato: ATO_190 + ', art. 12, XIV', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'local-contribuinte', escopo: 'contribuinte', tipo: 'local',
    descricao: 'Estabelecimento do destinatário ou tomador contribuinte.', valor: 'estabelecimento-destinatario', doc: 'lc190', ato: ATO_190 + ', art. 11, V, a', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'local-nao-contribuinte', escopo: 'nao-contribuinte', tipo: 'local',
    descricao: 'Estabelecimento do remetente ou local de início da prestação para definição do estabelecimento responsável. UF credora do DIFAL é a de destino.', valor: 'remetente-ou-inicio-prestacao', doc: 'lc190', ato: ATO_190 + ', art. 11, V, b', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'destino-fisico', escopo: 'nao-contribuinte', tipo: 'local',
    descricao: 'Se a entrada física da mercadoria ou o fim do serviço ocorrer em UF diversa do domicílio do adquirente ou tomador, essa UF efetiva recebe o DIFAL.', valor: 'entrada-fisica-ou-fim-prestacao',
    doc: 'lc190', ato: ATO_190 + ', art. 11, § 7º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'base-contribuinte', escopo: 'contribuinte', tipo: 'base',
    descricao: 'Bases da operação/prestação na origem e no destino, com as respectivas alíquotas para estabelecê-las.', valor: 'origem-e-destino', doc: 'lc190', ato: ATO_190 + ', art. 13, IX e § 6º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'base-contribuinte-servico-historica', escopo: 'contribuinte', tipo: 'base',
    descricao: 'Redação original da base vinculada ao art. 12, XIII: valor da prestação de serviço na UF de origem.', valor: 'valor-prestacao-origem',
    condicao: 'Registro histórico específico da prestação de serviço prevista no inciso XIII; verificar a legislação vigente para bens e mercadorias no período.',
    doc: 'lc87original', ato: ATO_87 + ', art. 13, IX e § 3º, redação original', inicio: '1996-11-01', fim: '2022-04-04' },
  { codigo: 'base-nao-contribuinte', escopo: 'nao-contribuinte', tipo: 'base',
    descricao: 'Base única, correspondente ao valor da operação ou preço do serviço, estabelecida com a alíquota interna do destino.', valor: 'unica', doc: 'lc190', ato: ATO_190 + ', art. 13, X e § 7º; Convênio ICMS 236/2021, cláusula segunda, § 1º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'base-proprio-imposto', escopo: 'ambos', tipo: 'base',
    descricao: 'O próprio ICMS integra a base de cálculo; o destaque é indicador de controle.', valor: 'inclui', doc: 'lc87', ato: ATO_87 + ', art. 13, § 1º, I', inicio: '1996-11-01' },
  { codigo: 'base-encargos', escopo: 'ambos', tipo: 'base',
    descricao: 'Seguros, juros, outras importâncias debitadas/recebidas, descontos condicionais e frete CIF cobrado separadamente integram a base.', valor: 'inclui', doc: 'lc87', ato: ATO_87 + ', art. 13, § 1º, II', inicio: '1996-11-01' },
  { codigo: 'base-ipi-excecao', escopo: 'ambos', tipo: 'base',
    descricao: 'IPI excluído da base somente quando a operação entre contribuintes envolver produto destinado à industrialização ou comercialização e configurar fato gerador dos dois impostos.', valor: 'exclui-condicional',
    doc: 'lc87', ato: ATO_87 + ', art. 13, § 2º', inicio: '1996-11-01' },
  { codigo: 'base-inclui-is', escopo: 'ambos', tipo: 'base',
    descricao: 'Inclusão do valor do Imposto Seletivo na base do ICMS quando houver IS aplicável à operação.', valor: 'inclui',
    condicao: 'Data legal expressa em 01/01/2027. A existência de IS depende da incidência e dos efeitos próprios desse tributo.',
    doc: 'lc87', ato: ATO_87 + ', art. 13, § 1º, III, acrescido pela LC nº 227/2026', inicio: '2027-01-01' },
  { codigo: 'referencia-aliquota-interestadual', escopo: 'ambos', tipo: 'referencia',
    descricao: 'Alíquota interestadual depende da UF de origem, destino e hipótese tributária.', valor: 'icms_interestadual',
    condicao: 'Consultar a matriz nominal com a regra e exceções aplicáveis, sem determinar a incidência pela NCM isolada.',
    doc: 'lc87', ato: ATO_87 + ', art. 13, § 3º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'referencia-aliquota-interna', escopo: 'ambos', tipo: 'referencia',
    descricao: 'Alíquota interna da UF de destino para a operação ou prestação específica.', valor: 'legislacao-uf-destino',
    condicao: 'Depende dos atos estaduais, do produto, serviço, operação e vigência. Dados das UFs serão coletados nas tarefas seguintes.',
    doc: 'lc190', ato: ATO_190 + ', arts. 4º, § 2º, e 13, § 3º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'portal-nacional-difal', escopo: 'nao-contribuinte', tipo: 'referencia',
    descricao: 'Portal nacional de informações sobre obrigações, alíquotas, benefícios e legislação por UF.', valor: 'https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas',
    condicao: 'Conferir a data de atualização do registro estadual e o ato indicado. O art. 24-A, § 4º, contém regra de adaptação tecnológica para os dispositivos expressamente indicados.',
    doc: 'lc190', ato: ATO_190 + ', art. 24-A e §§ 1º a 5º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'fcp-limite', escopo: 'nao-contribuinte', tipo: 'fcp',
    descricao: 'Adicional do FCP de até dois pontos percentuais, quando instituído pela legislação de destino.', valor: '2', unidade: 'pontos-percentuais', operador: '<=',
    condicao: 'Valor máximo previsto na regra do convênio. Consultar a incidência, produto e alíquota estadual próprios; não é percentual automático.',
    doc: 'cv236', ato: ATO_236 + ', cláusula segunda, § 4º; ADCT art. 82, § 1º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'beneficios', escopo: 'nao-contribuinte', tipo: 'beneficio',
    descricao: 'Redução de base e isenção autorizadas por convênio e implementadas nas UFs de origem ou destino devem ser consideradas conforme a disciplina do Convênio 153/2015.',
    condicao: 'Conferir o benefício, condições legais e o período, sem presumir percentual de redução ou incidência por NCM.',
    doc: 'cv236', ato: ATO_236 + ', cláusula segunda, § 5º; Convênio ICMS 153/2015 e alterações', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'credito-origem', escopo: 'nao-contribuinte', tipo: 'credito',
    descricao: 'Créditos de operações e prestações anteriores deduzidos do débito devido à UF de origem.', valor: 'origem',
    doc: 'lc190', ato: ATO_190 + ', art. 20-A', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'transporte-passageiros', escopo: 'nao-contribuinte', tipo: 'excecao',
    descricao: 'Transporte interestadual de passageiros com tomador não contribuinte é tratado pela alíquota interna do Estado do fato gerador.', condicao: 'Passageiro é consumidor final. Observar local de início da prestação ou situação irregular, conforme a lei. Para transporte aéreo de passageiros, verificar a ADI 1600.',
    doc: 'lc190', ato: ATO_190 + ', art. 11, § 8º; Convênio ICMS 236/2021, cláusula primeira, § 3º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'transporte-cif', escopo: 'nao-contribuinte', tipo: 'excecao',
    descricao: 'O recolhimento do DIFAL da prestação de transporte previsto no convênio não se aplica ao transporte realizado pelo remetente ou por sua conta e ordem.', condicao: 'Cláusula CIF. A distinção refere-se à prestação de transporte.',
    doc: 'cv236', ato: ATO_236 + ', cláusula segunda, § 3º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'guia-por-operacao', escopo: 'nao-contribuinte', tipo: 'recolhimento',
    descricao: 'Recolhimento na saída da mercadoria ou início da prestação mediante GNRE ou documento previsto pela UF de destino.', valor: 'GNRE-ou-documento-UF',
    condicao: 'Verificar inscrição estadual, prazos especiais e a exigência de guia específica para FCP conforme a UF.',
    doc: 'cv236', ato: ATO_236 + ', cláusula quinta', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'recolhimento-inscrito', escopo: 'nao-contribuinte', tipo: 'recolhimento',
    descricao: 'Contribuinte inscrito na UF de destino recolhe até dia 15 do mês seguinte, observadas as condições do convênio.', valor: '15', unidade: 'dia-mes',
    condicao: 'A critério da legislação da UF de destino; inscrição como substituto tributário pode implicar o prazo do ato de ST; inadimplência pode exigir guia por operação.',
    doc: 'cv236', ato: ATO_236 + ', cláusula sexta, §§ 2º a 5º', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'documento-fiscal-eletronico', escopo: 'nao-contribuinte', tipo: 'referencia',
    descricao: 'Operações e prestações acobertadas por documento fiscal eletrônico conforme Ajustes SINIEF.', doc: 'cv236', ato: ATO_236 + ', cláusula quarta', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'partilha-destino', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de destino (2016).', valor: '40', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, II', inicio: '2016-01-01', fim: '2016-12-31' },
  { codigo: 'partilha-origem', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de origem (2016).', valor: '60', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, II', inicio: '2016-01-01', fim: '2016-12-31' },
  { codigo: 'partilha-destino', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de destino (2017).', valor: '60', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, III', inicio: '2017-01-01', fim: '2017-12-31' },
  { codigo: 'partilha-origem', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de origem (2017).', valor: '40', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, III', inicio: '2017-01-01', fim: '2017-12-31' },
  { codigo: 'partilha-destino', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de destino (2018).', valor: '80', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, IV', inicio: '2018-01-01', fim: '2018-12-31' },
  { codigo: 'partilha-origem', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela do DIFAL destinada à UF de origem (2018).', valor: '20', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, IV', inicio: '2018-01-01', fim: '2018-12-31' },
  { codigo: 'partilha-destino', escopo: 'nao-contribuinte', tipo: 'partilha', descricao: 'Parcela integral do DIFAL destinada à UF de destino.', condicao: 'A regra constitucional de 100% desde 2019 é parâmetro de partilha, sujeito à exigibilidade em cada período e à modulação judicial.', valor: '100', unidade: 'percentual', doc: 'ec87', ato: ATO_EC87 + ', ADCT art. 99, V', inicio: '2019-01-01' },
  { codigo: 'tema-1093', escopo: 'nao-contribuinte', tipo: 'jurisprudencia',
    descricao: 'STF exigiu lei complementar de normas gerais para o DIFAL introduzido pela EC 87 e modulou a declaração relativa ao Convênio 93/2015.',
    condicao: 'Efeitos gerais a partir de 2022; cláusula nona relativa ao Simples desde a cautelar na ADI 5464. Conferir ações em curso em 24/02/2021 e atos estaduais.',
    doc: 'tema1093', ato: 'STF, Tema 1093, RE 1.287.019 e ADI 5469', inicio: '2021-02-24' },
  { codigo: 'lacuna-2022', escopo: 'nao-contribuinte', tipo: 'vigencia',
    descricao: 'Intervalo sem exigibilidade geral do DIFAL após o término da modulação do Tema 1093 e antes dos efeitos da LC 190.',
    condicao: 'Aplicar somente ao DIFAL de consumidor final não contribuinte. A data de início da cobrança em 05/04/2022 está explicitada nos julgados posteriores ao Tema 1266.',
    doc: 're1618130', ato: 'STF, Temas 1093 e 1266, RE 1.618.130 AgR-ED', inicio: '2022-01-01', fim: '2022-04-04' },
  { codigo: 'tema-1266', escopo: 'nao-contribuinte', tipo: 'jurisprudencia',
    descricao: 'Efeitos da LC 190/2022 após anterioridade nonagesimal, com exigibilidade geral a partir de 05/04/2022. Leis estaduais editadas entre EC 87 e LC 190 podem produzir efeitos conforme a lei complementar.',
    doc: 're1618130', ato: 'STF, Tema 1266; RE 1.618.130 AgR-ED, julgado em 11/11/2026', inicio: INICIO_DIFAL_NAO_CONTRIBUINTE },
  { codigo: 'modulacao-tema-1266', escopo: 'nao-contribuinte', tipo: 'jurisprudencia',
    descricao: 'Exceção à exigibilidade do DIFAL exclusivamente no exercício de 2022, para contribuintes que tenham ajuizado ação judicial até 29/11/2023 e deixado de recolher o tributo naquele exercício.',
    condicao: 'Conferir a situação individual, inclusive depósito judicial e os esclarecimentos em embargos de declaração. O resultado não é inferido pela UF.',
    doc: 'tema1266', ato: 'STF, Tema 1266, RE 1.426.271 e embargos de declaração', inicio: '2022-01-01', fim: '2022-12-31' },
  { codigo: 'simples-nacional', escopo: 'nao-contribuinte', tipo: 'excecao',
    descricao: 'A cláusula nona do Convênio 93/2015, que estendia a sistemática aos optantes pelo Simples, foi declarada inconstitucional. A regra do regime depende da disciplina legal e do contexto.',
    condicao: 'Consultar LC 123, normas do CGSN, UF e jurisprudência aplicável. Não atribuir exigibilidade universal a optantes do Simples.',
    doc: 'tema1093', ato: 'STF, ADIs 5469 e 5464; RE 1.287.019, Tema 1093' },
];

export function gerarIcmsInterestadual(): ResultadoExtracao {
  const regras = REGRAS.map(r => {
    const ref = referencia(r);
    return { ...ref, dados: icmsInterestadualRegra.esquema.parse({ ...ref.dados, grupo: r.grupo, operacao: r.operacao }) };
  });
  const parametros = PARAMETROS.map(r => {
    const ref = referencia(r);
    return { ...ref, dados: difalParametro.esquema.parse({ ...ref.dados, escopo: r.escopo }) };
  });
  const matriz: Coletado<ReturnType<typeof icmsInterestadual.esquema.parse>>[] = [];
  const incluir = (origem: string, destino: string, regra: string, aliquota: string, inicio: string, fim?: string) => {
    const r = REGRAS.find(item => item.codigo === regra)!;
    const ato = regra === 'regional' ? `${ATO_22}, art. 1º${aliquota === '7' ? ', parágrafo único, II' : aliquota === '8' ? ', parágrafo único, I' : ', caput'}` : r.ato;
    matriz.push({ dados: icmsInterestadual.esquema.parse({ origem, destino, regra, operacao: r.operacao, aliquota, inicio, url_fonte: urlOficial(r.doc) }), ato, vigencia_inicio: inicio, vigencia_fim: fim });
  };
  for (const origem of ufsBrasil) {
    for (const destino of ufsBrasil) {
      if (origem === destino) continue;
      if (ORIGENS_REDUCAO_REGIONAL.has(origem) && !ORIGENS_REDUCAO_REGIONAL.has(destino)) {
        incluir(origem, destino, 'regional', '8', '1989-06-01', '1989-12-31');
        incluir(origem, destino, 'regional', '7', '1990-01-01');
      } else incluir(origem, destino, 'regional', '12', '1989-06-01');
      incluir(origem, destino, 'importado-sem-industrializacao', '4', '2013-01-01');
      incluir(origem, destino, 'importado-industrializado-ci', '4', '2013-01-01');
      incluir(origem, destino, 'aereo-carga', '4', '1996-12-16');
    }
  }
  return { tabelas: { icms_interestadual: matriz, icms_interestadual_regra: regras, difal_parametro: parametros }, rejeitados: [] };
}

export const importadorIcmsInterestadual: Importador = {
  id: 'icms-interestadual-nacional',
  nome: 'ICMS interestadual e DIFAL — atos nacionais',
  orgao: 'Senado Federal, Câmara dos Deputados e CONFAZ (referências STF)',
  url: fontes.rs22.url, formato: 'json', ondeRoda: 'qualquer',
  tabelas: [icmsInterestadual, icmsInterestadualRegra, difalParametro],
  fixtureOpcional: true,
  baixar: async ctx => {
    const documentos: Record<string, string> = {};
    for (const [id, fonte] of Object.entries(fontes)) {
      const bruto = await baixarUrl(ctx.fetch, fonte.url, { extensao: 'html' });
      ctx.guardarBrutoAuxiliar?.(`icms-interestadual-${id}`, sha256(bruto.bytes), bruto);
      const $ = cheerio.load(new TextDecoder('utf-8', { fatal: true }).decode(bruto.bytes));
      const corpo = $(fonte.seletor);
      if (corpo.length !== 1) throw new Error(`documento ${id}: conteúdo oficial ausente ou ambíguo`);
      corpo.find('script,style,iframe').remove();
      documentos[id] = limpar(corpo.text());
    }
    return { bytes: Buffer.from(JSON.stringify(documentos), 'utf8'), url: fontes.rs22.url, extensao: 'json' };
  },
  extrair: async bruto => {
    const documentos = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bruto.bytes)) as Record<string, unknown>;
    for (const [id, fonte] of Object.entries(fontes)) {
      const texto = documentos[id];
      if (typeof texto !== 'string' || sha256(Buffer.from(texto, 'utf8')) !== fonte.hash) {
        throw new Error(`documento ${id} ausente ou alterado; conferir conteúdo, atos e vigências`);
      }
    }
    return gerarIcmsInterestadual();
  },
};
