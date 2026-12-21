import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { beneficioEstadual, beneficioEstadualManual, fcp, fcpFonte, fcpManual, fcpPortal, icmsInterno, ufsBrasil, ufsCbenef } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import { conteudoIcmsInterno, gerarIcmsInterno } from './icms-interno.ts';
import documentosIcms from './icms-interno-documentos.json' with {type:'json'};
import documentosFcp from './fcp-documentos.json' with {type:'json'};
import { regrasFcp } from './fcp-regras.ts';

type LinhaFcp = ReturnType<typeof fcp.esquema.parse>;
type LinhaBeneficio = ReturnType<typeof beneficioEstadual.esquema.parse>;
type Documento = {url:string; formato:string; encoding:string; hash:string};
const documentos: Record<string, Documento> = {...documentosIcms,...documentosFcp};
const PORTAL = 'https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas';
const PORTAL_CBENEF = 'https://www.nfe.fazenda.gov.br/portal/listaConteudo.aspx?tipoConteudo=%2FNJarYc9nus%3D';
const nomes: Record<string, typeof ufsBrasil[number]> = {
  Acre:'AC',Alagoas:'AL',Amapá:'AP',Amazonas:'AM',Bahia:'BA',Ceará:'CE','Distrito Federal':'DF',
  'Espírito Santo':'ES',Goiás:'GO',Maranhão:'MA','Mato Grosso':'MT','Mato Grosso do Sul':'MS',
  'Minas Gerais':'MG',Para:'PA',Paraíba:'PB',Paraná:'PR',Pernambuco:'PE',Piaui:'PI','Rio de Janeiro':'RJ',
  'Rio Grande do Norte':'RN','Rio Grande do Sul':'RS',Rondônia:'RO',Roraima:'RR','Santa Catarina':'SC',
  'São Paulo':'SP',Sergipe:'SE',Tocantins:'TO',
};

const pendencias: Record<string,string> = {
  AC:'Quadro DIFAL sem valor informado. Conferir incidência legal e atos sobre o fundo; ausência de preenchimento não comprova zero.',
  AL:'Completar lista vigente do art. 2º, exclusões do art. 2º-A e atos conjuntos de alimentos; monofasia com adicional específico incorporado.',
  AM:'Lei 4.454/2017 consolidada conferida, com revogações da Lei 4.519/2017. Complementar Decreto 38.006/2017, redução anual dos incisos VIII a X e alterações posteriores.',
  AP:'Quadro DIFAL sem valor informado; conferir instituição e incidência efetiva.',
  BA:'Completar as classificações do art. 16-A e modificadores relativos à essencialidade e à monofasia.',
  CE:'Completar datas históricas, regras de importação/DIFAL e condições dos optantes pelo Simples Nacional.',
  DF:'Obter consolidação dos procedimentos de recolhimento e delimitações por produto; perfumes e cosméticos têm previsão temporária.',
  ES:'Conferir alíquotas e hipóteses de ST/DIFAL e alterações de essencialidade.',
  GO:'Completar Anexo VII do CTE, Anexo XIV do RICMS e regime dos combustíveis.',
  MA:'Obter texto integral vigente da Lei 8.205/2004 com alterações; nota da PGE confirma existência do adicional, sem lista integral.',
  MG:'Conferir legislação superveniente a 31/12/2026, atos anteriores e enquadramento dos regimes especiais.',
  MS:'Completar vigências, ST e exceções de essencialidade do art. 41-A.',
  MT:'Conferir a lei consolidada, o § 9º do art. 14 e as mercadorias/serviços atuais; nota técnica não esgota hipóteses.',
  PA:'Quadro DIFAL sem valor informado; localizar ato específico e confirmar incidência efetiva.',
  PB:'Lei 7.611/2004 obtida no domínio sem www. Completar vigências individuais, regulamentação, essencialidade de energia/comunicação, monofasia e dispositivos subsequentes.',
  PE:'Completar lista de mercadorias, tratamento da monofasia e hipóteses de receita específica do fundo.',
  PI:'Portal contém percentuais distintos e histórico; localizar art. 23, § 11 e RICMS consolidado para normalizar regras.',
  PR:'Conferir art. 14-A e Anexo XII consolidado, modalidades e alterações específicas.',
  RJ:'Conferir alterações da LC 210/2023, adicional transitório de energia/comunicação e modalidades de ST/DIFAL. Tabela cBenef continua bloqueada.',
  RN:'Completar histórico, importações e operação interestadual sujeita ao FECOP.',
  RO:'Conferir histórico e disposições subsequentes à Lei 6.287/2025; preservar retirada de comunicação em seu art. 1º.',
  RR:'Portal informa não aplicação em determinadas hipóteses; falta confirmação normativa abrangente.',
  RS:'Conferir histórico até 2024, hipóteses interestaduais e condições de recolhimento.',
  SC:'Quadro DIFAL sem valor informado; localizar ato de instituição e eventual incidência tributária.',
  SE:'Consolidado retornou 404; conferir percentuais de 1% e 2% e exceções dos arts. 40-C/40-D.',
  SP:'Conferir alterações supervenientes, licitações e períodos históricos do art. 56-C.',
  TO:'Conferir exclusões do § 12, essencialidade, monofasia e atualizações das hipóteses do inciso I.',
};
const urlsCbenef: Record<string,string> = {
  DF:'https://mobile.receita.fazenda.df.gov.br/aplicacoes/UltimasNormasPublicadas/TelaSaidaDocumento.cfm?txtAno=2026&txtNumero=1&txtParte=.&txtTipo=734',
  ES:'https://sefaz.es.gov.br/codigos-de-beneficios-fiscais-cbenef',
  GO:'https://appasp.economia.go.gov.br/legislacao/arquivos/Secretario/IN/IN_1518_2022.htm',
  PR:'https://sped.fazenda.pr.gov.br/sites/sped/arquivos_restritos/files/documento/2026-07/TABELA_cbenef_PR_portal_nacional_JULHO_2026_V27_PUB.pdf',
  RJ:'https://portal.fazenda.rj.gov.br/dfe/',
  RS:'https://atendimento.receita.rs.gov.br/central-de-conteudo',
  SC:'https://www.sef.sc.gov.br/api-portal/Documento/Ver/6794',
  SP:'https://portal.fazenda.sp.gov.br/servicos/nfe/Paginas/cBenef.aspx',
  MG:documentos['mg-cbenef']!.url,
};

export function interpretarFcpPortal(raw: string): Pick<ReturnType<typeof fcpPortal.esquema.parse>, 'estado'|'percentual'|'incorporado'> {
  const s = raw.trim();
  if (!s) return {estado:'nao-informado',percentual:'',incorporado:'nao-informado'};
  if (/^n[ãa]o(?: se aplica)?\.?$/i.test(s)) return {estado:'nao-aplica',percentual:'',incorporado:'nao-informado'};
  const m = /^(\d+(?:[,.]\d+)?)\s*%(?:\s+já incluído na alíquota interna)?$/i.exec(s);
  if (m) return {estado:'percentual',percentual:String(Number(m[1]!.replace(',','.'))),
    incorporado:/já incluído/i.test(s)?'sim':'nao-informado'};
  return {estado:'texto',percentual:'',incorporado:'nao-informado'};
}

function oficial(url: string): boolean {
  const u = new URL(url);
  return u.protocol === 'https:' && (u.hostname.endsWith('.gov.br') || u.hostname.endsWith('.leg.br'));
}

export function validarFcp(r: LinhaFcp): string|null {
  if (!fcp.esquema.safeParse(r).success || !oficial(r.url_fonte)) return 'FCP inválido ou sem fonte oficial';
  if (r.inicio && r.fim && r.inicio > r.fim) return 'vigência invertida';
  const valor = Number(r.percentual);
  if (valor > 2 || (r.natureza === 'adicional' && valor <= 0) || (r.natureza === 'nao-incidencia' && valor !== 0)) return 'percentual incompatível com a natureza';
  if (r.icms_inicio && !r.icms_codigo) return 'vínculo ICMS incompleto';
  return null;
}

function validarBeneficio(r: LinhaBeneficio): string|null {
  if (!beneficioEstadual.esquema.safeParse(r).success || !oficial(r.url_fonte)) return 'benefício inválido ou sem fonte oficial';
  if (r.inicio && r.fim && r.inicio > r.fim) return 'vigência invertida';
  if (r.cbenef && !new RegExp(`^${r.uf}[0-9]{6,8}$`).test(r.cbenef)) return 'cBenef deve identificar a própria UF';
  if (r.icms_inicio && !r.icms_codigo) return 'vínculo ICMS incompleto';
  return null;
}

/** Isenções e reduções expressas já revisadas nas Tarefas 4–6. */
function beneficiosUf(uf: string): Coletado<LinhaBeneficio>[] {
  const rows: Coletado<LinhaBeneficio>[] = [];
  for (const linha of gerarIcmsInterno(uf).tabelas.icms_interno!) {
    const r = linha.dados as ReturnType<typeof icmsInterno.esquema.parse>;
    const reducao = (uf === 'AC' && r.codigo === 'cesta-regime') || (uf === 'AL' && r.codigo === 'cesta-reducao');
    if (r.natureza !== 'isencao' && !reducao) continue;
    const dados = beneficioEstadual.esquema.parse({uf,codigo:`icms-${r.codigo}`,tipo:reducao?'reducao-base':'isencao',
      descricao:r.descricao,condicao:r.condicao,ncm_fonte:r.ncm_fonte,icms_codigo:r.codigo,icms_inicio:r.inicio,
      cbenef:'',csts:'',dispositivo:r.dispositivo,inicio:r.inicio,fim:r.fim,url_fonte:r.url_fonte});
    rows.push({dados,ato:linha.ato,vigencia_inicio:linha.vigencia_inicio,vigencia_fim:linha.vigencia_fim});
  }
  if (uf === 'MG') {
    const dados = beneficioEstadual.esquema.parse({uf,codigo:'diesel-transporte-publico',tipo:'credito-presumido',
      descricao:'Crédito presumido na saída interna de mistura de óleo diesel A com biodiesel por distribuidor para prestador de transporte rodoviário público de passageiros.',
      condicao:'Consumo no transporte urbano, metropolitano ou intermunicipal; concessão ou permissão vigente, distribuidor e prestador credenciados, demais requisitos do art. 447. O distribuidor abate o benefício do preço e informa o código no cBenef da NF-e.',
      ncm_fonte:'',icms_codigo:'',icms_inicio:'',cbenef:'MG10000009',csts:'',dispositivo:'RICMS/MG, Anexo VIII, Parte 1, art. 447, IV, b; Decreto 48.802/2024',
      inicio:'2024-06-01',fim:'',url_fonte:documentos['mg-cbenef']!.url});
    rows.push({dados,ato:'Decreto 48.802/2024; RICMS/MG, art. 447',vigencia_inicio:dados.inicio});
  }
  for (const l of rows) {
    const erro = validarBeneficio(l.dados);
    if (erro) throw new Error(`${uf}/${l.dados.codigo}: ${erro}`);
  }
  return rows;
}

export function gerarFcpUf(uf: string): ResultadoExtracao {
  const icms = gerarIcmsInterno(uf).tabelas.icms_interno!;
  const linhas: Coletado<LinhaFcp>[] = [];
  for (const regra of regrasFcp[uf] ?? []) {
    if (regra.icmsCodigo && !icms.some(l=>l.dados.codigo===regra.icmsCodigo && l.dados.inicio===(regra.icmsInicio??''))) throw new Error(`Vínculo ICMS ausente em ${uf}/${regra.codigo}`);
    for (const [modalidade,condicao] of Object.entries(regra.escopos)) {
      const dados = fcp.esquema.parse({uf,codigo:regra.codigo,fundo:regra.fundo,modalidade,natureza:regra.percentual==='0'?'nao-incidencia':'adicional',
        percentual:regra.percentual,incorporado:regra.incorporado??'nao',descricao:regra.descricao,condicao,ncm_fonte:regra.ncm??'',
        icms_codigo:regra.icmsCodigo??'',icms_inicio:regra.icmsInicio??'',dispositivo:regra.dispositivo,publicacao:'',
        inicio:regra.inicio??'',fim:regra.fim??'',url_fonte:documentos[regra.doc]!.url});
      const erro = validarFcp(dados);
      if (erro) throw new Error(`${uf}/${regra.codigo}: ${erro}`);
      linhas.push({dados,ato:regra.dispositivo,vigencia_inicio:regra.inicio,vigencia_fim:regra.fim});
    }
  }
  if (new Set(linhas.map(l=>fcp.chave(l.dados))).size!==linhas.length) throw new Error(`Duplicidade FCP ${uf}`);
  return {tabelas:{fcp:linhas,beneficio_estadual:beneficiosUf(uf)},rejeitados:[]};
}

function documentosUf(uf: string): string[] {
  const ids = new Set((regrasFcp[uf]??[]).flatMap(r=>[r.doc,...(r.documentosComplementares??[])]));
  for (const l of beneficiosUf(uf)) {
    const id = Object.keys(documentos).find(k=>documentos[k]!.url===l.dados.url_fonte);
    if (!id) throw new Error(`Fonte do benefício ausente: ${uf}/${l.dados.codigo}`);
    ids.add(id);
  }
  if (uf==='MG') ids.add('mg-cbenef-ricms');
  return [...ids];
}

export function extrairFcpPortal(html:string): ResultadoExtracao {
  const $ = cheerio.load(html);
  const quadro = $('table').filter((_i,el)=>$(el).find('tr').first().text().trim()==='UF');
  if (quadro.length!==1) throw new Error('Quadro nacional de alíquotas ausente ou ambíguo');
  const rows = quadro.children('tbody').children('tr').toArray();
  if (rows.length!==ufsBrasil.length*2) throw new Error('Quadro nacional incompleto');
  const observacoes: Coletado<ReturnType<typeof fcpPortal.esquema.parse>>[] = [];
  const fontes: Coletado<ReturnType<typeof fcpFonte.esquema.parse>>[] = [];
  const vistas = new Set<string>();
  for (let i=0;i<rows.length;i+=2) {
    const uf = nomes[$(rows[i]).children('td').last().text().trim()];
    if (!uf || vistas.has(uf)) throw new Error('UF desconhecida ou repetida no Portal DIFAL');
    vistas.add(uf);
    const tr = $(rows[i+1]).find('table').first().children('tbody').children('tr').toArray();
    if (!tr.length || tr.length%2) throw new Error(`Quadro de ${uf} ausente ou incompleto`);
    const chaves = new Map<string,number>();
    for (let j=0;j<tr.length;j+=2) {
      const descricao = $(tr[j]).children('td').last().text().trim();
      const dados = Object.fromEntries($(tr[j+1]).find('tr').toArray().map(t=>$(t).children('td').map((_i,td)=>$(td).text().replace(/\s+/g,' ').trim()).get()).filter(c=>c.length===2));
      for (const chave of ['NCM/SH (se aplicável)','Alíquota interna','Fundo de Combate à Pobreza','Observação','Data da atualização']) if (!(chave in dados)) throw new Error(`Coluna ${chave} ausente em ${uf}`);
      const classificacao = dados['NCM/SH (se aplicável)']!;
      const raw = dados['Fundo de Combate à Pobreza']!;
      const base = sha256(Buffer.from(JSON.stringify([descricao,classificacao,dados.Observação]),'utf8')).slice(0,24);
      const ordem = (chaves.get(base)??0)+1;
      chaves.set(base,ordem);
      observacoes.push({dados:fcpPortal.esquema.parse({uf,codigo:`${base}-${ordem}`,descricao,classificacao_fonte:classificacao,
        aliquota_interna_fonte:dados['Alíquota interna'],fcp_fonte:raw,...interpretarFcpPortal(raw),observacao:dados.Observação,
        data_atualizacao_fonte:dados['Data da atualização'],url_fonte:PORTAL}),ato:''});
    }
    const cbenefEstado = uf==='RJ'?'tabela-bloqueada':uf==='MG'?'codigo-especifico':(ufsCbenef as readonly string[]).includes(uf)?'tabela-importada':'sem-tabela-indicada';
    fontes.push({dados:fcpFonte.esquema.parse({uf,cobertura:regrasFcp[uf]?.length?'parcial':'pendente',linhas_portal:String(tr.length/2),
      documentos:JSON.stringify([...documentosUf(uf), ...(uf==='MA'?['ma-fumacop']:[])].map(id=>({id,...documentos[id]}))),
      cbenef_estado:cbenefEstado,url_cbenef:urlsCbenef[uf]??PORTAL_CBENEF,pendencias:pendencias[uf],url_fonte:PORTAL}),
    ato:''});
  }
  return {tabelas:{fcp_portal:observacoes,fcp_fonte:fontes},rejeitados:[]};
}

export const importadorFcpPortal: Importador = {
  id:'fcp-portal-difal',nome:'FCP — quadro por UF do Portal DIFAL',orgao:'SVRS',url:PORTAL,formato:'html',
  ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[fcpPortal,fcpFonte],
  baixar:ctx=>baixarUrl(ctx.fetch,PORTAL,{extensao:'html'}),
  extrair:async b=>extrairFcpPortal(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)),
};

export const importadoresFcp: Importador[] = ufsBrasil.flatMap(uf=>{
  const ids = documentosUf(uf);
  if (!ids.length) return [];
  const url = documentos[ids[0]!]!.url;
  return [{
    id:`fcp-beneficios-${uf.toLowerCase()}`,nome:`FCP e benefícios ${uf} — atos estaduais`,orgao:`Fisco estadual ${uf}`,
    url,formato:'json',ondeRoda:'qualquer',fixtureOpcional:true,tabelas:[fcp,beneficioEstadual],atualizacaoSeparada:`fcp-beneficios-${uf.toLowerCase()}`,
    baixar:async ctx=>{
      const hashes:Record<string,string> = {};
      for (const id of ids) {
        const doc=documentos[id]!;
        const b=await baixarUrl(ctx.fetch,doc.url,{extensao:doc.formato});
        ctx.guardarBrutoAuxiliar?.(`fcp-${id}`,sha256(b.bytes),b);
        hashes[id]=sha256(conteudoIcmsInterno(b.bytes,doc));
      }
      return {bytes:Buffer.from(JSON.stringify(hashes),'utf8'),url,extensao:'json'};
    },
    extrair:async b=>{
      const hashes=JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as Record<string,unknown>;
      for(const id of ids) if(hashes[id]!==documentos[id]!.hash) throw new Error(`Documento ${id} ausente ou alterado; revisar FCP e benefícios.`);
      return gerarFcpUf(uf);
    },
  }];
});

export const manuaisFcp: DefinicaoManual<LinhaFcp>[] = ufsBrasil.map(uf=>({
  tabela:fcpManual,id:`manual-fcp-${uf.toLowerCase()}`,nomeModelo:`fcp-${uf.toLowerCase()}`,
  arquivo:`dados/manuais/fcp-${uf.toLowerCase()}.xlsx`,
  validar:r=>r.uf!==uf?`UF esperada: ${uf}`:validarFcp(r),
  instrucoes:['Uma hipótese por modalidade. Adicional em pontos percentuais; zero somente para não incidência expressa.',
    'Indicar se o valor está incorporado ao ICMS, condições, classificação expressa e ato. Repita as vigências nas colunas de controle.'],
}));
export const manuaisBeneficioEstadual: DefinicaoManual<LinhaBeneficio>[] = ufsBrasil.map(uf=>({
  tabela:beneficioEstadualManual,id:`manual-beneficio-estadual-${uf.toLowerCase()}`,nomeModelo:`beneficio-estadual-${uf.toLowerCase()}`,
  arquivo:`dados/manuais/beneficio-estadual-${uf.toLowerCase()}.xlsx`,
  validar:r=>r.uf!==uf?`UF esperada: ${uf}`:validarBeneficio(r),
  instrucoes:['Uma hipótese com fundamento oficial por linha. Preencher cBenef e CST apenas quando o ato oficial estabelecer o vínculo.',
    'Preservar descrição, condições e vigência. Repita as vigências nas colunas de controle.'],
}));
export const importadoresFcpManuais = [...manuaisFcp,...manuaisBeneficioEstadual].map(modelo=>{
  const manual=importadorManual(modelo as DefinicaoManual<Record<string,string>>);
  return {...manual,extrair:async (b:Parameters<typeof manual.extrair>[0],ctx:Parameters<typeof manual.extrair>[1])=>{
    const r=await manual.extrair(b,ctx);
    if (r.rejeitados.length) throw new Error(r.rejeitados[0]!.motivo);
    for(const l of r.tabelas[modelo.tabela.nome]!) {
      if(l.dados.inicio!==(l.vigencia_inicio??'')||l.dados.fim!==(l.vigencia_fim??'')) throw new Error('Vigências de controle e da planilha divergem');
    }
    return r;
  }};
});
