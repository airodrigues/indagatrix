import * as cheerio from 'cheerio';
import { cteRegra, cteMensagem, cteEvento, cteCampoLeiaute, cteReferencia } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';
import { texto } from './nfe-moc.ts';

const BASE = 'https://moc.sped.fazenda.pr.gov.br/CTe/';
const EDICAO = 'MOC on-line CT-e (4.00a e atualizações)';
export const paginasCte = ['index','RegrasDeValidacao','Leiaute','CTeAutorizacao','GTVeAutorizacao','CTeSimplificadoAutorizacao',
  'CTeConsultaProtocolo','CTeStatusServico','CTeConsultaCadastro','RecepcaoEventoGeral','RecepcaoEventosEspecificos',
  'CTeDistribuicaoDFe','QRCodeConsultaPublica','TabelasEInformacoes','HistoricoImplantacao'] as const;
const TACHADO = 's,strike,del,[style*="line-through"]';
const NT004 = {
  url:'https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2026_004_v1.02.pdf',
  hash:'15202ce8fce854cb1bc0b5d23e97268ab51844b34a89e06fb74c9294eb7ffc84',
};
const documentosEscopo = [
  {id:'nt2025-001',url:'https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2025_001_RTC_v1.14b.pdf',hash:'c664274f51ef2efee5e9bf934fb18cf1a78289592420a6cf3efb2eba2c95ce70'},
  {id:'nt2026-001',url:'https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2026_001_RTC_VinculacaoPgto_v1.01.pdf',hash:'de3c0f85e4c55dd2c14b0e506fc96ab30e022c030bf9cc18cd2c646897787829'},
  {id:'nt2026-002',url:'https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2026_002+v1.01.pdf',hash:'604b6b61981a2f57e9c6256789c4f880f5d0b965c5bad857367583b5dd0ed473'},
  {id:'nt2026-004',...NT004},
  {id:'nt2026-005',url:'https://dfe-portal.svrs.rs.gov.br/CTE/DownloadArquivoEstatico/?sistema=CTE&tipoArquivo=3&nomeArquivo=CTe_Nota_Tecnica_2026_005_SN_v1.01.pdf',hash:'38da0893a740784df85e21e4b939ab151ce93b6da3a0b75a371b431d6b16b7f6'},
];
/** Escopo das seções consolidadas, conferido nas NTs de origem. */
const escoposNt = [
  {secao:/3\.2\. Compras Governamentais|3\.6\. Validações dos campos do IBS e CBS/,modelos:'57/67',doc:'nt2025-001',paginas:'5–6, 9–15'},
  {secao:/3\.4\. Modal Dutoviário/,modelos:'57',doc:'nt2025-001',paginas:'18; MOC Leiaute §3.5'},
  {secao:/3\.7\. Inscrição Suframa|3\.8\. Antecipação de Pagamento/,modelos:'57/67',doc:'nt2026-002',paginas:'3 (escopo da NT)'},
  {secao:/3\.9\. Vinculação com a Transação de Pagamento/,modelos:'57/67',doc:'nt2026-001',paginas:'6'},
  {secao:/Validações do ICMS Previsto em Pagamento Antecipado|Validações da Multa e Juros|Validações do indicador de Doação|Total Geral do Documento Fiscal Eletrônico|Alteração nas Formas de Emissão/,modelos:'57/67',doc:'nt2026-004',paginas:'4–10'},
  {secao:/3\.12\. Simples Nacional/,modelos:'57/67',doc:'nt2026-005',paginas:'5–12; MOC Leiaute modelos 57 e 67 (campos da NT)'},
];

const modelos = (s:string) => [...new Set(s.match(/\b(?:57|64|67)\b/g) ?? [])].sort().join('/');
function modeloSecao(pagina:string, titulos:string[]) {
  if (pagina==='GTVeAutorizacao' && !titulos.some(t=>/^3\.[2-9]\./.test(t))) return '64';
  if (pagina==='CTeSimplificadoAutorizacao') return '57';
  if (['CTeConsultaProtocolo','CTeStatusServico','RecepcaoEventoGeral'].includes(pagina)) return '57/64/67';
  for (const titulo of [...titulos].reverse()) {
    if (/\bmodelos?\s+\d{2}\b/i.test(titulo)) {
      const m = modelos(titulo);
      if (m.split('/').length===1) return m;
    }
    if (/CT-?e Simplificado/i.test(titulo)) return '57';
    if (/Evento de (?:Solicitação Estorno do Evento de )?Apropriação d[eo] Crédito Presumido/i.test(titulo)) return '57';
  }
  if (pagina==='Leiaute' && titulos.some(t=>/^3\. Leiautes Específicos dos Modais/.test(t))) return '57';
  return '';
}

export function extrairMocCte(pagina:string, html:string) {
  const $ = cheerio.load(html);
  const principal = $('#principal');
  if (!principal.length) throw new Error(`MOC CT-e sem conteúdo: ${pagina}`);
  const cte_regra: ReturnType<typeof cteRegra.esquema.parse>[] = [];
  const cte_mensagem: ReturnType<typeof cteMensagem.esquema.parse>[] = [];
  const cte_evento: ReturnType<typeof cteEvento.esquema.parse>[] = [];
  const cte_campo_leiaute: ReturnType<typeof cteCampoLeiaute.esquema.parse>[] = [];
  const cte_referencia: ReturnType<typeof cteReferencia.esquema.parse>[] = [];
  const titulos:string[] = [];
  let modeloEvento='', evento='', contextoEvento='', schemaEvento='', indiceEvento=-1, tabela=0, paragrafo=0;
  const base = (linha_fonte:string, situacao_documental = 'publicada') => ({
    edicao_fonte:EDICAO,pagina,secao:titulos.filter(Boolean).join(' / ') || pagina,linha_fonte,
    modelos:modeloEvento ? modelos(modeloEvento) : modeloSecao(pagina,titulos.filter(Boolean)),
    modelo_fonte:modeloEvento || titulos.filter(Boolean).join(' / '),evento,situacao_documental,url_fonte:BASE+pagina+'.html',
  });
  function registrarEvento(linha:string) {
    if(!evento) return;
    const registro = cteEvento.esquema.parse({...base(linha,evento==='110113'?'revogada':'publicada'),titulo:titulos.filter(Boolean).at(-1) ?? pagina,
      schema_fonte:schemaEvento,autor:'',meio:'',local_evento:'',exige_documento:'',contexto:contextoEvento});
    if (indiceEvento<0) { indiceEvento=cte_evento.length; cte_evento.push(registro); }
    else cte_evento[indiceEvento] = {...cte_evento[indiceEvento]!,schema_fonte:schemaEvento,contexto:contextoEvento};
  }
  principal.find('h1,h2,h3,h4,h5,h6,p,li,table').filter((_,e)=>!$(e).parents('table').length).each((_,e)=>{
    const el=$(e);
    if (/^h[1-6]$/.test(e.name)) {
      const nivel=Number(e.name[1]);
      if(nivel<=3) { modeloEvento='';evento='';contextoEvento='';schemaEvento='';indiceEvento=-1; }
      titulos.length=nivel-1;
      titulos[nivel-1]=limpar(el.text());
      if(pagina==='RegrasDeValidacao'||pagina==='Leiaute') {
        if(/Evento de Solicitação Estorno do Evento de Apropriação de Crédito Presumido/i.test(titulos[nivel-1]!)) evento='211111';
        else if(/Evento de Apropriação d[eo] Crédito Presumido/i.test(titulos[nivel-1]!)) evento='211110';
        else if(/Evento de Cancelamento da Tributação do Simples Nacional/i.test(titulos[nivel-1]!)) evento='412141';
        else if(/Evento de Tributação do Simples Nacional/i.test(titulos[nivel-1]!)) evento='412140';
      }
      return;
    }
    if (e.name!=='table') {
      const t=texto(el), linha=`p${++paragrafo}`;
      if (pagina==='RecepcaoEventosEspecificos') {
        if (/^Modelo:/i.test(t)) { modeloEvento=t;contextoEvento=t; }
        const cod=/(?:Código do Tipo de Evento|Tipo de evento)\s*:\s*(\d{6})/i.exec(t);
        if(cod) { evento=cod[1]!;contextoEvento=[contextoEvento,t].filter(Boolean).join('\n'); }
        const schema=/(?:Schema XML|Schema)\s*:\s*([\w.]+\.xsd)/i.exec(t);
        if(schema) schemaEvento=schema[1]!;
        if(cod || schema) registrarEvento(linha);
      }
      // O texto de retorno é preservado integralmente, inclusive a condição do resultado.
      if (/(?:status de retorno|retorno do status|retorno deverá|Evento será armazenado|status de evento)/i.test(t)) {
        for (const m of t.matchAll(/cStat\s*=\s*(\d{3,4})\b/gi)) {
          const cstat=m[1]!;
          if (!cte_mensagem.some(x=>x.linha_fonte===linha&&x.cstat===cstat))
            cte_mensagem.push(cteMensagem.esquema.parse({...base(linha),cstat,tipo:'resultado',mensagem:t,codigo_regra:''}));
        }
      }
      return;
    }
    const numeroTabela=++tabela;
    const rows=el.find('tr').filter((_,r)=>$(r).parents('table').first().get(0)===e);
    const cab=rows.first().children('th,td').map((_,x)=>limpar($(x).text())).get();
    const regra=cab.includes('Regra de Validação')&&(cab.includes('cStat')||cab.includes('Msg'));
    const campo=cab.includes('Campo')&&cab.includes('Pai')&&cab.includes('Tipo');
    const referencia=!regra&&!campo&&cab.length>=2;
    if(!regra&&!campo&&!referencia) return;
    const notas=rows.slice(1).filter((_,r)=>$(r).children('td,th').length===1).map((_,r)=>texto($(r))).get();
    let contexto='';
    rows.slice(1).each((j,r)=>{
      const cells=$(r).children('td,th'), linha=`t${numeroTabela}:l${j+2}`;
      const valores=cells.map((_,x)=>texto($(x))).get();
      if(cells.length===1) { contexto=valores[0] ?? '';return; }
      if(cells.length!==cab.length) {
        if(regra||campo) throw new Error(`linha CT-e irregular: ${pagina} ${linha} (${cells.length}/${cab.length})`);
        return;
      }
      const v=(...nomes:string[])=>valores[cab.findIndex(c=>nomes.includes(c))] ?? '';
      if(!valores.some(Boolean)) return;
      const tachados=cells.find(TACHADO).map((_,x)=>texto($(x))).get().filter(Boolean);
      const revogada=evento==='110113'||/revogad[ao]s?/i.test([titulos.filter(Boolean).at(-1),valores[0],contexto].join(' '))||/^REVOGADA\b/i.test(v('Regra de Validação'));
      const situacao=revogada?'revogada':tachados.length?(tachados.includes(v('Regra de Validação'))?'tachada':'parcialmente-tachada'):'publicada';
      const origem=base(linha,situacao);
      if(regra) {
        const cstat=v('cStat','Msg'), codigo_regra=valores[0] ?? '', mensagem=v('Mensagem');
        if(!v('Regra de Validação')) return;
        const condicao=/^(?:REVOGADA\s+)?Se (?:o )?modelo(?: d[oa] CT-?e)? for (?:igual a )?(\d{2}(?:\s*\([^)]*\))?(?:\s+ou\s+\d{2})?)/i.exec(v('Regra de Validação'))
          ?? /^(?:REVOGADA\s+)?Se CT-?e \(modelo (\d{2})\)/i.exec(v('Regra de Validação'));
        if(condicao&&modelos(condicao[1]!)) {
          origem.modelos=modelos(condicao[1]!);
          origem.modelo_fonte=condicao[0];
        }
        if(cstat==='758'&&origem.secao.includes('Histórico de Regras Revogadas')&&/CT-e OS autorizado/i.test(v('Regra de Validação'))) {
          origem.modelos='67';
          origem.modelo_fonte='CT-e OS de Transporte de Valores, na condição da regra histórica 758';
        }
        cte_regra.push(cteRegra.esquema.parse({...origem,codigo_regra,cstat,regra:v('Regra de Validação'),aplicacao:v('Aplic.','Aplic','Crítica'),efeito:v('Efeito'),mensagem,
          contexto:[contexto,...notas.filter(n=>n!==contexto)].filter(Boolean).join('\n'),trechos_tachados:tachados.join('\n')}));
        if(cstat&&mensagem) cte_mensagem.push(cteMensagem.esquema.parse({...origem,cstat,tipo:'regra',mensagem,codigo_regra}));
      } else if(campo) {
        if(!v('Campo')) return;
        cte_campo_leiaute.push(cteCampoLeiaute.esquema.parse({...origem,numero:valores[0],campo:v('Campo'),nivel:v('Nível'),pai:v('Pai'),
          descricao:v('Descrição','Descrição/Observação'),ele:v('Ele.','Ele'),tipo:v('Tipo'),ocorrencia:v('Ocorr.','Ocor.'),tamanho:v('Tamanho','Tam.'),
          dominio:v('Domínio'),expressao:v('Exp. Reg.'),observacao:v('Observações')}));
      } else if(cab[0]==='Tipo de Evento'&&cab[1]==='Modelo de CT-e'&&/^\d{6}$/.test(valores[0] ?? '')) {
        const titulo=v('Descrição do Evento');
        cte_evento.push(cteEvento.esquema.parse({...origem,evento:valores[0],modelos:modelos(v('Modelo de CT-e')),modelo_fonte:v('Modelo de CT-e'),
          situacao_documental:/REVOGADO/i.test(titulo)?'revogada':'publicada',titulo,schema_fonte:'',autor:v('Tipo de Autor do Evento'),
          meio:v('Tipo de Meio de Informação'),local_evento:v('Local do Evento'),exige_documento:v('CT-e Deve Existir?'),contexto:JSON.stringify(valores)}));
      } else if(valores[0]) {
        cte_referencia.push(cteReferencia.esquema.parse({...origem,tipo:cab.join(' | '),codigo:valores[0],descricao:valores.slice(1).join('\n'),dados_fonte:JSON.stringify(Object.fromEntries(cab.map((h,k)=>[h,valores[k]])))}));
        if(/^\d{3,4}$/.test(valores[0])&&cab[0]==='Código'&&['Resultado','Motivo'].includes(cab[1]!))
          cte_mensagem.push(cteMensagem.esquema.parse({...origem,cstat:valores[0],tipo:cab[1]==='Resultado'?'resultado':'motivo',mensagem:valores[1],codigo_regra:''}));
      }
    });
  });
  return {cte_regra,cte_mensagem,cte_evento,cte_campo_leiaute,cte_referencia};
}

/** A NT primária publica a regra 05, ausente do MOC on-line consolidado (p.18). */
export function complementarCteNt004() {
  const origem={edicao_fonte:'NT 2026.004 v1.02',pagina:'NT 2026.004',secao:'11 Evento de Solicitação Estorno do Evento de Apropriação de Crédito Presumido',
    linha_fonte:'18:05',modelos:'57',modelo_fonte:'Modelo: CTe (modelo 57)',evento:'211111',situacao_documental:'publicada',url_fonte:NT004.url+'#page=18'};
  const mensagem='Rejeição: Estorno da Apropriação de crédito presumido permitida apenas para CTe emitido por TAC ou MEI.';
  const regra='Verificar se o CTe é do tipo de emissão Nota Fiscal Fácil (tpEmis=3), gerado pelo Provedor de Assinatura e Autorização – PAA (procEmi=4) ou se o CRT informado pelo emitente é igual a MEI (CRT=4)';
  return {regra:cteRegra.esquema.parse({...origem,codigo_regra:'05',cstat:'1089',regra,aplicacao:'Obrig.',efeito:'Rej.',mensagem,contexto:'Autorização do Evento: Exclusiva no ambiente da SVRS',trechos_tachados:''}),
    mensagem:cteMensagem.esquema.parse({...origem,cstat:'1089',tipo:'regra',mensagem,codigo_regra:'05'})};
}

export const importadorCteMoc:Importador = {
  id:'cte-moc',nome:'MOC on-line CT-e, CT-e OS e GTV-e',orgao:'SEFAZ-PR (MOC nacional)',url:BASE+'index.html',
  formato:'json',ondeRoda:'local',tabelas:[cteRegra,cteMensagem,cteEvento,cteCampoLeiaute,cteReferencia],
  async baixar(ctx) {
    const paginas:Record<string,string>={};
    for(const pagina of paginasCte) {
      const bruto=await baixarUrl(ctx.fetch,BASE+pagina+'.html',{extensao:'html'});
      paginas[pagina]=new TextDecoder('utf-8',{fatal:true}).decode(bruto.bytes);
    }
    for(const doc of documentosEscopo) {
      const bruto=await baixarUrl(ctx.fetch,doc.url,{extensao:'pdf'});
      const hash=sha256(bruto.bytes);
      if(hash!==doc.hash) throw new Error(`NT ${doc.id} alterada: conferir escopo e transcrições antes de atualizar`);
      ctx.guardarBrutoAuxiliar?.('cte-nt-complementares-pdf',hash,bruto);
      paginas[doc.id]=hash;
    }
    return {bytes:new TextEncoder().encode(JSON.stringify(paginas)),url:BASE+'index.html',extensao:'json'};
  },
  async extrair(b) {
    const paginas=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes)) as Record<string,string>;
    const tabelas:Record<string,{dados:any}[]>={};
    for(const pagina of paginasCte) {
      if(typeof paginas[pagina]!=='string') throw new Error(`página CT-e ausente: ${pagina}`);
      const extraido=extrairMocCte(pagina,paginas[pagina]!);
      for(const [nome,registros] of Object.entries(extraido)) (tabelas[nome] ??= []).push(...registros.map(dados=>({dados})));
    }
    if(!tabelas.cte_regra?.length||!tabelas.cte_campo_leiaute?.length||!tabelas.cte_evento?.length) throw new Error('MOC CT-e incompleto');
    for(const doc of documentosEscopo) if(paginas[doc.id]!==doc.hash) throw new Error(`NT não conferida: ${doc.id}`);
    const complemento=complementarCteNt004();
    tabelas.cte_regra.push({dados:complemento.regra});
    tabelas.cte_mensagem!.push({dados:complemento.mensagem});
    // Os grupos gerais são associados aos modelos pelas tabelas de serviço da própria edição.
    const grupos=tabelas.cte_referencia!.map(r=>r.dados).filter(r=>r.tipo==='Grupo | Descrição'&&r.modelos);
    const catalogo=tabelas.cte_evento!.map(r=>r.dados).filter(r=>r.pagina==='index');
    for(const linha of [...tabelas.cte_regra,...tabelas.cte_mensagem!,...tabelas.cte_campo_leiaute!,...tabelas.cte_evento!]) {
      const r=linha.dados;
      const ev=catalogo.find(e=>e.evento===r.evento);
      if(ev&&!r.modelos) { r.modelos=ev.modelos;r.modelo_fonte=`index ${ev.linha_fonte}: ${ev.modelo_fonte}`; }
    }
    for(const linha of [...tabelas.cte_regra,...tabelas.cte_mensagem!]) {
      const r=linha.dados;
      if(r.pagina==='RegrasDeValidacao'&&!r.modelos) {
        const escopo=escoposNt.find(e=>e.secao.test(r.secao));
        if(escopo) {
          r.modelos=escopo.modelos;
          r.modelo_fonte=`${documentosEscopo.find(d=>d.id===escopo.doc)!.url} (p. ${escopo.paginas})`;
        }
      }
      const grupo=/Grupo ([A-E](?:-\d)?):/.exec(r.secao)?.[1];
      if(r.pagina!=='RegrasDeValidacao'||r.modelos||!grupo) continue;
      const fontes=grupos.filter(g=>g.codigo===grupo);
      if(fontes.length) {
        r.modelos=modelos(fontes.map(g=>g.modelos).join('/'));
        r.modelo_fonte=fontes.map(g=>`${g.pagina} ${g.linha_fonte}: ${g.modelos}`).join('\n');
      }
    }
    return {tabelas,rejeitados:[]};
  }
};
