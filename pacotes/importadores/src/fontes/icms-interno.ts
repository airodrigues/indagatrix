import * as cheerio from 'cheerio';
import type { Coletado } from '@indagatrix/nucleo';
import { icmsInterno, icmsInternoFonte, icmsInternoManual } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';
import documentos from './icms-interno-documentos.json' with { type: 'json' };
import { regrasIcmsInterno as regrasNorteCentroOeste } from './icms-interno-norte-centro-oeste.ts';
import { regrasNordeste } from './icms-interno-nordeste.ts';
import { regrasSulSudeste } from './icms-interno-sul-sudeste.ts';

const regrasIcmsInterno = { ...regrasNorteCentroOeste, ...regrasNordeste, ...regrasSulSudeste };

type Documento = { url: string; formato: string; encoding: string; hash: string };
const docs: Record<string, Documento> = documentos;
const PORTAL_DIFAL = 'https://dfe-portal.svrs.rs.gov.br/Difal/aliquotas';

interface FonteUF {
  lei: string;
  ricms: string;
  urlRicms: string;
  sefaz: string;
  sintegra: string;
  documentos: string[];
  pendencias: string;
}

// Links cadastrais extraídos do diretório oficial SINTEGRA, inclusive quando
// o endereço ali publicado ainda utiliza HTTP.
const fontes: Record<string, FonteUF> = {
  ES: { lei:'Lei 7.000/2001',ricms:'Decreto 1.090-R/2002',urlRicms:'https://sefaz.es.gov.br/legislacao-destaque',sefaz:'https://sefaz.es.gov.br/',sintegra:'http://www.sintegra.es.gov.br/',documentos:['es'],pendencias:'Conferir íntegra do RICMS atualizado, anexos VII e VIII, regimes monofásicos, classificações NBM/SH históricas e demais vigências; Lei 11.981/2023 revogada antes de produzir efeitos.' },
  MG: { lei:'Lei 6.763/1975',ricms:'Decreto 48.589/2023',urlRicms:docs.mg!.url,sefaz:'https://www.fazenda.mg.gov.br/',sintegra:'http://consultasintegra.fazenda.mg.gov.br',documentos:['mg'],pendencias:'Anexo I consolidado até Decreto 48.782/2024. Complementar tabelas referenciadas, inclusive Parte 3, histórico do RICMS anterior, monofasia e demais condições de benefícios.' },
  RJ: { lei:'Lei 2.657/1996',ricms:'Decreto 27.427/2000',urlRicms:'https://portal.fazenda.rj.gov.br/icms/',sefaz:'https://portal.fazenda.rj.gov.br/',sintegra:'https://sucief-sincad-web.fazenda.rj.gov.br/sincad-web/index.jsf',documentos:['rj','rj-lei10253'],pendencias:'Modal de 20% sem FECP. Quadro de tributação SEFAZ retornou HTML de proteção no coletor; divergências das alíquotas especiais no consolidado com Decreto 45.607/2016 e atos posteriores precisam de conferência. Complementar RICMS, essencialidade e isenções.' },
  SP: { lei:'Lei 6.374/1989',ricms:'Decreto 45.490/2000',urlRicms:docs.sp!.url,sefaz:'https://portal.fazenda.sp.gov.br/',sintegra:'https://www.cadesp.fazenda.sp.gov.br/Pages/Cadastro/Consultas/ConsultaPublica/ConsultaPublica.aspx',documentos:['sp','sp-lei'],pendencias:'Conferir complementos de carga já encerrados, alíquotas de combustíveis e comunicação, lista de equipamentos das resoluções, reduções de base e demais hipóteses e vigências. Manter NBM/SH de 1996 na descrição.' },
  PR: { lei:'Lei 11.580/1996',ricms:'Decreto 7.871/2017',urlRicms:docs['pr-5143']!.url,sefaz:'https://www.fazenda.pr.gov.br/',sintegra:'https://sintegra.paas.pr.gov.br/',documentos:['pr','pr-5143','pr-22962'],pendencias:'Complementar lista de produtos agropecuários e veículos do art. 14, regras do § 9º, datas de efeitos individuais e consolidação integral do RICMS. Observar monofasia e FECOP.' },
  RS: { lei:'Lei 8.820/1989',ricms:'Decreto 37.699/1997',urlRicms:docs.rs!.url,sefaz:'https://receita.fazenda.rs.gov.br/',sintegra:'https://www.sefaz.rs.gov.br/consultas/contribuinte',documentos:['rs','rs-manual'],pendencias:'RICMS consolidado (Decreto 59.138/2026 no índice) e manual SEPRIM de janeiro de 2026 conferidos. Complementar Seção II do Apêndice I e demais específicas, atos de essencialidade, alíquotas extintas e histórico anterior a 2016.' },
  SC: { lei:'Lei 10.297/1996',ricms:'Decreto 2.870/2001',urlRicms:docs['sc-ricms']!.url,sefaz:'https://www.sef.sc.gov.br/',sintegra:'https://sat.sef.sc.gov.br/tax.NET/Sat.Cadastro.Web/ComprovanteIE/Consulta.aspx',documentos:['sc','sc-ricms'],pendencias:'Complementar listas dos anexos, hipóteses de redução, especialidades e histórico; códigos NBM/SH conservados na descrição. Observar exceções para destinatário contribuinte e combustíveis.' },
  AL: { lei:'Lei 5.900/1996',ricms:'Decreto 35.245/1991',urlRicms:'https://www.sefaz.al.gov.br/legislacao/',sefaz:'https://www.sefaz.al.gov.br/',sintegra:'http://www.sefaz.al.gov.br/asp/sintegra/sintegra.asp?estado=AL',documentos:['al','al-8779'],pendencias:'Portal estadual em manutenção. Complementar RICMS consolidado, hipóteses de cesta, vigências e demais alíquotas; Portal DIFAL contém observação de 2023 na modal atualizada.' },
  BA: { lei:'Lei 7.014/1996',ricms:'Decreto 13.780/2012',urlRicms:'https://www.sefaz.ba.gov.br/inspetoria-eletronica/icms/comercio-exterior/',sefaz:'https://www.sefaz.ba.gov.br/',sintegra:'https://portal.sefaz.ba.gov.br/scripts/cadastro/cadastroBa/consultaBa.asp',documentos:['ba'],pendencias:'Complementar hipóteses e classificações do art. 16, RICMS consolidado e alterações posteriores à consolidação da lei.' },
  CE: { lei:'Lei 18.665/2023',ricms:'Decreto 33.327/2019',urlRicms:docs['ce-ricms']!.url,sefaz:'https://www.sefaz.ce.gov.br/',sintegra:'https://servicos.sefaz.ce.gov.br/internet/Sintegra/Sintegra.Asp?estado=CE',documentos:['ce','ce-ricms'],pendencias:'Complementar hipóteses de importação, regimes específicos, vigências anteriores à consolidação e atos posteriores.' },
  MA: { lei:'Lei 7.799/2002',ricms:'Decreto 19.714/2003',urlRicms:'https://sistemas1.sefaz.ma.gov.br/portalsefaz/pdf?codigo=1822',sefaz:'https://sistemas1.sefaz.ma.gov.br/portalsefaz/',sintegra:'http://aplicacoes.ma.gov.br/sintegra/jsp/consultaSintegra/consultaSintegraFiltro.jsf',documentos:['ma','ma-2024-modal'],pendencias:'Texto integral da lei e RICMS indisponível na coleta por erro de certificado. Modal e mudança da cesta confirmadas em boletim oficial do IMESC; demais alíquotas e histórico requerem ato vigente. Portal DIFAL de 2021 desatualizado.' },
  PB: { lei:'Lei 6.379/1996',ricms:'Decreto 18.930/1997',urlRicms:'https://sefaz.pb.gov.br/attachments/article/1472/RICMS%20SEM%20HIST%C3%93RICO%20-%20ATUALIZADO%20EM%2030.01.2026.pdf',sefaz:'https://www.sefaz.pb.gov.br/',sintegra:'https://www4.sefaz.pb.gov.br/sintegra',documentos:['pb'],pendencias:'RICMS consolidado excedeu timeout; conferir atos supervenientes, essencialidade, combustíveis e hipóteses de benefícios.' },
  PE: { lei:'Lei 15.730/2016',ricms:'Decreto 44.650/2017',urlRicms:'https://www.sefaz.pe.gov.br/Legislacao/Tributaria/',sefaz:'https://www.sefaz.pe.gov.br/',sintegra:'https://efisco.sefaz.pe.gov.br/sfi_trb_gcc/PRConsultarExtratoCadastroContribuinteSINTEGRA',documentos:['pe'],pendencias:'Complementar tabelas dos Anexos 2, 5 e 6, art. 18-A e regulamentação. Separar adicional FECEP na Tarefa 7; Portal DIFAL de 2021 desatualizado.' },
  PI: { lei:'Lei 4.257/1989',ricms:'Decreto 21.866/2023',urlRicms:'https://portaldalegislacao.sefaz.pi.gov.br/inicio',sefaz:'https://portal.sefaz.pi.gov.br/',sintegra:'http://web.sintegra.sefaz.pi.gov.br',documentos:['pi','pi-comunicado','pi-portal'],pendencias:'Lei 8.558/2024 e comunicado da cesta conferidos. Complementar histórico e demais hipóteses do art. 23 e RICMS consolidado; não confundir carga com alíquota.' },
  RN: { lei:'Lei 6.968/1996',ricms:'Decreto 31.825/2022',urlRicms:docs['rn-ricms']!.url,sefaz:'https://www.set.rn.gov.br/',sintegra:'http://www.set.rn.gov.br/uvt/consultacontribuinte.aspx',documentos:['rn','rn-decreto','rn-ricms','rn-2025-modal'],pendencias:'Modal conferida no ato de 2024 e decreto. RICMS original de 2022: conferir consolidação, vigências e demais hipóteses; Portal DIFAL de 2021 desatualizado.' },
  SE: { lei:'Lei 3.796/1996',ricms:'Decreto 21.400/2002',urlRicms:'https://legison.pge.se.gov.br/',sefaz:'https://www.sefaz.se.gov.br/',sintegra:'https://security.sefaz.se.gov.br/SIC/sintegra/index.jsp',documentos:['se','se-9577-alt'],pendencias:'Complementar histórico, dispositivos não alterados pela Lei 9.176/2023, remessas internacionais e RICMS consolidado; preservar NCM expressa na norma.' },
  AC: { lei:'LC 55/1997',ricms:'Decreto 008/1998',urlRicms:docs['ac-ricms']!.url,sefaz:'https://sefaz.ac.gov.br/',sintegra:'http://sefaznet.ac.gov.br/sefazonline/servlet/hpfsincon',documentos:['ac','ac-ricms','ac-11206'],pendencias:'Cesta básica e art. 17 do RICMS confrontados; conferir histórico individual, vigências, divergência entre Lei e RICMS e reflexos da LC 510/2026.' },
  AM: { lei:'LC 19/1997',ricms:'Decreto 20.686/1999',urlRicms:'https://sistemas.sefaz.am.gov.br/get/Normas.do?metodo=viewDoc&uuidDoc=cc3888c0-e1b9-4433-b513-3c0f29cc625a',sefaz:'https://www.sefaz.am.gov.br/',sintegra:'http://www.sefaz.am.gov.br/sintegra/sintegra0.asp',documentos:['am','am-244','am-45973'],pendencias:'Conferir enquadramento de automóveis de luxo, histórico, atos de transição da essencialidade e incentivos da ZFM.' },
  AP: { lei:'Lei 400/1997',ricms:'Decreto 2.269/1998',urlRicms:'https://sefaz.portal.ap.gov.br/conteudo/orientacoes/coordenadoria-de-tributacao-cotri',sefaz:'https://sefaz.portal.ap.gov.br/',sintegra:'http://www.sefaz.ap.gov.br/sate/seg/SEGf_AcessarFuncao.jsp?cdFuncao=CAD_011',documentos:['ap'],pendencias:'Localizar RICMS consolidado integral, datas das alterações e sobreposição de códigos/descritivos entre alíneas a, j e l.' },
  PA: { lei:'Lei 5.530/1989',ricms:'Decreto 4.676/2001',urlRicms:'https://www.sistemas.pa.gov.br/sisleis/legislacao/4755',sefaz:'https://www.sefa.pa.gov.br/',sintegra:'http://app.sefa.pa.gov.br/Sintegra/',documentos:['pa','pa-9755','pa-2949'],pendencias:'Código do portal LEGIS-PA desatualizado; localizar RICMS consolidado, lista de supérfluos e alterações posteriores ao Decreto 2.949/2023.' },
  RO: { lei:'Lei 688/1996',ricms:'Decreto 22.721/2018',urlRicms:'https://legislacao.sefin.ro.gov.br/Download?arquivo=72c9e2d5be10c850f17e2de12f8ed220.pdf&nome=D18-22721+DECRETO++NOVO+RICMS+-+Consolid.+ate+Dec.+31274-26.pdf',sefaz:'https://legislacao.sefin.ro.gov.br/',sintegra:'http://www.sefin.ro.gov.br/sint_consul.asp',documentos:['ro','ro-5634'],pendencias:'Lei consolidada até Lei 5.716/2024; Lei 5.634/2023 conferida no ato modificador. Lei 6.287/2025 altera FCP (Tarefa 7); índice novo apresentou ato diferente. Conferir essencialidade e datas históricas.' },
  RR: { lei:'Lei 59/1993',ricms:'Decreto 4.335-E/2001',urlRicms:docs['rr-ricms']!.url,sefaz:'https://www.sefaz.rr.gov.br/',sintegra:'https://portalapp.sefaz.rr.gov.br/siate/servlet/wp_siate_consultasintegra',documentos:['rr','rr-ricms'],pendencias:'Conferir efeitos de alíquotas de telecomunicação e combustíveis, em especial etanol após 2024; lei revista até maio/2025, RICMS até outubro/2026.' },
  TO: { lei:'Lei 1.287/2001',ricms:'Decreto 2.912/2006',urlRicms:'https://dtri.sefaz.to.gov.br/legislacao/ntributaria/decretos/Decreto2.912-06',sefaz:'https://www.sefaz.to.gov.br/',sintegra:'http://sintegra.sefaz.to.gov.br',documentos:['to','to-4141'],pendencias:'Conferir atos regulamentares sobre essencialidade, combustíveis e especificidades legais além do art. 27, histórico anterior a 2023.' },
  DF: { lei:'Lei 1.254/1996',ricms:'Decreto 18.955/1997',urlRicms:'https://sinj.df.gov.br/sinj/Norma/33077/exec_dec_18955_1997_rep_ret.html',sefaz:'https://www.receita.fazenda.df.gov.br/',sintegra:'https://ww1.receita.fazenda.df.gov.br/icms/sintegra-consulta',documentos:['df','df-7326','df-adi','df-7830'],pendencias:'Complementar códigos legados da NBM, dispositivos regulamentares, condições da essencialidade, remessas internacionais e histórico.' },
  GO: { lei:'Lei 11.651/1991',ricms:'Decreto 4.852/1997',urlRicms:docs.go!.url,sefaz:'https://www.economia.go.gov.br/',sintegra:'http://appasp.sefaz.go.gov.br/Sintegra/Consulta/default.asp?',documentos:['go','go-cte','go-anexo-i'],pendencias:'Anexo I conferido na NBM/SH da fonte; conversões para NCM atual não comprovadas. Conferir atos sobre combustíveis; tratamentos do Simples e FCP em tarefas específicas.' },
  MS: { lei:'Lei 1.810/1997',ricms:'Decreto 9.203/1998',urlRicms:'https://aacpdappls.net.ms.gov.br/appls/legislacao/serc/legato.nsf/7a2675fdf26e910204256b1f005348a7/d3cc39d3a6aeeda803256cc20066f1fb',sefaz:'https://www.sefaz.ms.gov.br/',sintegra:'https://servicos.efazenda.ms.gov.br/consultapublica/Home/Index',documentos:['ms'],pendencias:'Conferir vigências e hipóteses do art. 41-B, alíquotas efetivas de EHC e reflexos da Lei 6.666/2026 em regras específicas.' },
  MT: { lei:'Lei 7.098/1998',ricms:'Decreto 2.212/2014',urlRicms:'https://www.sefaz.mt.gov.br/legislacao/SubIndice.aspx?ID=23',sefaz:'https://www.sefaz.mt.gov.br/legislacao/home.aspx',sintegra:'https://www.sefaz.mt.gov.br/cadastro/emissaocartao/emissaocartaocontribuinteacessodireto',documentos:['mt','mt-708','mt-1127','mt-631','mt-13189','mt-2026','mt-portal'],pendencias:'RICMS consolidado HTML retornou ECONNRESET no coletor e lei consolidada apresentou CAPTCHA; comparação pela pesquisa web estadual, Portal DIFAL e atos modificadores locais. Conferir demais alterações de 2026, vigências e histórico.' },
};

type Linha = ReturnType<typeof icmsInterno.esquema.parse>;

export function validarIcmsInterno(r: Linha): string | null {
  if (!icmsInterno.esquema.safeParse(r).success) return 'registro inválido';
  const url = new URL(r.url_fonte);
  if (url.protocol !== 'https:' || !(url.hostname.endsWith('.gov.br') || url.hostname.endsWith('.leg.br'))) return 'URL oficial obrigatória';
  if (r.inicio && r.fim && r.inicio > r.fim) return 'intervalo de vigência invertido';
  if (r.natureza === 'percentual') {
    if (!r.aliquota || r.unidade !== 'percentual' || Number(r.aliquota) > 100) return 'alíquota percentual inválida';
  } else if (r.aliquota || r.unidade) return 'isenção/regime não admite percentual presumido';
  if (r.tipo === 'modal' && (r.natureza !== 'percentual' || r.ncm_fonte)) return 'modal deve ser percentual sem classificação de produto';
  if (r.ncm_fonte && !r.descricao) return 'classificação exige descrição da hipótese';
  return null;
}

export function gerarIcmsInterno(uf: string): ResultadoExtracao {
  const fonte = fontes[uf];
  const regras = regrasIcmsInterno[uf];
  if (!fonte || !regras) throw new Error(`UF sem revisão: ${uf}`);
  const linhas: Coletado<Linha>[] = regras.map(r => {
    const doc = r.doc ?? uf.toLowerCase();
    if (!fonte.documentos.includes(doc)) throw new Error(`documento não conferido para ${uf}: ${doc}`);
    const dados = icmsInterno.esquema.parse({ uf, codigo:r.codigo, tipo:r.tipo,natureza:r.natureza,
      aliquota:r.aliquota, unidade:r.natureza === 'percentual' ? 'percentual' : '', operacao:r.operacao ?? 'interna',
      descricao:r.descricao,condicao:r.condicao ?? '',ncm_fonte:r.ncm ?? '',dispositivo:r.dispositivo,
      publicacao:r.publicacao ?? '',inicio:r.inicio ?? '',fim:r.fim ?? '',url_fonte:docs[doc]!.url });
    const erro = validarIcmsInterno(dados);
    if (erro) throw new Error(`${uf}/${r.codigo}: ${erro}`);
    return { dados, ato:`${fonte.lei}; ${r.dispositivo}`, vigencia_inicio:r.inicio, vigencia_fim:r.fim };
  });
  if (new Set(linhas.map(l => icmsInterno.chave(l.dados))).size !== linhas.length) throw new Error(`duplicidade ICMS ${uf}`);
  const modais = linhas.filter(l => l.dados.tipo === 'modal');
  for (const [i, a] of modais.entries()) for (const b of modais.slice(i + 1)) {
    if ((a.vigencia_inicio ?? '') <= (b.vigencia_fim ?? '9999-12-31') && (b.vigencia_inicio ?? '') <= (a.vigencia_fim ?? '9999-12-31')) throw new Error(`modais sobrepostas: ${uf}`);
  }
  const refer = icmsInternoFonte.esquema.parse({uf,lei:fonte.lei,url_fonte:docs[uf.toLowerCase()]!.url,
    ricms:fonte.ricms,url_ricms:fonte.urlRicms,url_sefaz:fonte.sefaz,url_sintegra:fonte.sintegra,url_difal:PORTAL_DIFAL,
    documentos:JSON.stringify(fonte.documentos.map(id => ({id,...docs[id]}))),cobertura:'parcial',pendencias:fonte.pendencias});
  return {tabelas:{icms_interno:linhas,icms_interno_fonte:[{dados:refer,ato:fonte.lei}]},rejeitados:[]};
}

/** HTML: digest do texto legal. PDF: digest dos bytes. A alteração de um
 * documento exige revisão da transcrição antes de substituir observações. */
export function conteudoIcmsInterno(bytes: Uint8Array, doc: Documento): Uint8Array {
  if (doc.formato === 'pdf') return bytes;
  const $ = cheerio.load(new TextDecoder(doc.encoding).decode(bytes));
  $('script,style,noscript,iframe').remove();
  return Buffer.from($('body').text().replace(/\s+/gu,' ').trim(),'utf8');
}

export const importadoresIcmsInterno: Importador[] = Object.entries(fontes).map(([uf, fonte]) => ({
  id:`icms-interno-${uf.toLowerCase()}`, nome:`ICMS interno ${uf} — legislação estadual`, orgao:`Fisco e legislação estadual ${uf}`,
  url:docs[uf.toLowerCase()]!.url, formato:'json', ondeRoda:'qualquer', fixtureOpcional:true,
  tabelas:[icmsInterno,icmsInternoFonte], atualizacaoSeparada:`icms-interno-${uf.toLowerCase()}`,
  baixar:async ctx => {
    const hashes: Record<string,string> = {};
    for (const id of fonte.documentos) {
      const doc = docs[id]!;
      const b = await baixarUrl(ctx.fetch,doc.url,{extensao:doc.formato});
      ctx.guardarBrutoAuxiliar?.(`icms-interno-${id}`,sha256(b.bytes),b);
      hashes[id] = sha256(conteudoIcmsInterno(b.bytes,doc));
    }
    return {bytes:Buffer.from(JSON.stringify(hashes),'utf8'),url:docs[uf.toLowerCase()]!.url,extensao:'json'};
  },
  extrair:async b => {
    const hashes = JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes)) as Record<string,unknown>;
    for (const id of fonte.documentos) if (hashes[id] !== docs[id]!.hash) throw new Error(`Documento ${id} ausente ou alterado. Revisar dispositivos, condições e vigências antes de importar.`);
    return gerarIcmsInterno(uf);
  },
}));

export const manuaisIcmsInterno: DefinicaoManual<Linha>[] = Object.keys(fontes).map(uf => ({
  tabela:icmsInternoManual, id:`manual-icms-interno-${uf.toLowerCase()}`, nomeModelo:`icms-interno-${uf.toLowerCase()}`,
  arquivo:`dados/manuais/icms-interno-${uf.toLowerCase()}.xlsx`,
  validar:r => r.uf !== uf ? `UF esperada: ${uf}` : validarIcmsInterno(r),
  instrucoes:[`UF ${uf}: uma hipótese por linha, ato e artigo obrigatórios.`,
    'Preserve descrição e condição conjuntamente com o código ou intervalo NCM expresso no ato legal. NBM/SH permanece na descrição.',
    'Isenções e regimes sem percentual usam alíquota e unidade vazias. Repita as vigências declaradas nas colunas inicio e fim. O modelo complementa a fonte em tabela separada, sujeita a conferência de sobreposição.'],
}));

export const importadoresIcmsInternoManuais = manuaisIcmsInterno.map(modelo => {
  const manual = importadorManual(modelo);
  return {...manual, extrair:async (b: Parameters<typeof manual.extrair>[0],ctx: Parameters<typeof manual.extrair>[1]) => {
    const r = await manual.extrair(b,ctx);
    if (r.rejeitados.length) throw new Error(r.rejeitados[0]!.motivo);
    for (const linha of r.tabelas.icms_interno_manual!) {
      if (linha.dados.inicio !== (linha.vigencia_inicio ?? '') || linha.dados.fim !== (linha.vigencia_fim ?? '')) throw new Error('Vigências de controle e da planilha divergem');
    }
    return r;
  }};
});
