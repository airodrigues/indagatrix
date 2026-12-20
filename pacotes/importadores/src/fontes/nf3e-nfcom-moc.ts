import * as cheerio from 'cheerio';
import { dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';
import { texto } from './nfe-moc.ts';
import primarios from './nf3e-nfcom-primarios.json' with {type:'json'};

export type DocumentoEnergiaComunicacao='nf3e'|'nfcom'|'nfgas'|'nfag'|'dce'|'nfabi';
const bases={nf3e:'https://moc.sped.fazenda.pr.gov.br/NF3e/',nfcom:'https://moc.sped.fazenda.pr.gov.br/NFCom/',
  nfgas:'https://moc.sped.fazenda.pr.gov.br/NFGAS/',nfag:'https://moc.sped.fazenda.pr.gov.br/NFAG/',
  dce:'https://moc.sped.fazenda.pr.gov.br/DCe/',nfabi:'https://moc.sped.fazenda.pr.gov.br/NFe_ABI/'};
const edicoes={nf3e:'MOC on-line NF3e (1.00a, NT 2026.004 v1.02)',nfcom:'MOC on-line NFCom (1.00a e atualizações)',
  nfgas:'MOC on-line NFGas (1.00f e NT 2026.004 v1.02)',nfag:'MOC on-line NFAg (1.00k e NT 2026.004 v1.02)',
  dce:'MOC on-line DC-e (1.00 e NT 2024.001 v1.40)',nfabi:'MOC on-line NF-e ABI (1.00a e atualizações)'};
const modelos={nf3e:'66',nfcom:'62',nfgas:'76',nfag:'75',dce:'99',nfabi:'77'} as const;
const modelo=(doc:DocumentoEnergiaComunicacao)=>modelos[doc];
const eventosAbi:Record<string,string>={ZZA:'112310',ZZB:'211310',ZZC:'112320'};
export const paginasEnergiaComunicacao={
  nf3e:['VisaoGeral','NF3eRecepcaoLote','NF3eRecepcao','NF3eRetRecepcao','NF3eConsulta','NF3eStatusServico','NFeConsultaCadastro',
    'RecepcaoEventoGeral','RecepcaoEventoCancelamento','EventosEspecificos','Leiaute','RegrasDeValidacao','DANF3E','QRCodeConsultaPublica','Contingencia','SCEE','TabelasEInformacoes','HistoricoDeImplantacao'],
  nfcom:['VisaoGeral','NFComRecepcao','NFComConsulta','NFComStatusServico','NFeConsultaCadastro','RecepcaoEventoGeral','RecepcaoEventoCancelamento',
    'EventoVinculacaoPagamento','EventoCancelamentoVinculacaoPagamento','Leiaute','RegrasDeValidacao','DANFECOM','QRCodeConsultaPublica','Contingencia','TabelasECodigos','HistoricoDeImplantacao'],
  nfgas:['VisaoGeral','NFGasRecepcao','NFGasConsulta','NFGasStatusServico','RecepcaoEventoGeral','RecepcaoEventoCancelamento',
    'EventosEspecificos','Leiaute','RegrasDeValidacao','DANFGas','QRCodeConsultaPublica','Contingencia','TabelasEInformacoes','HistoricoDeImplantacao'],
  nfag:['VisaoGeral','NFAgRecepcao','NFAgConsulta','NFAgStatusServico','RecepcaoEventoGeral','RecepcaoEventoCancelamento',
    'EventosEspecificos','Leiaute','RegrasDeValidacao','DANFAG','QRCodeConsultaPublica','Contingencia','TabelasEInformacoes','HistoricoDeImplantacao'],
  dce:['index','DCeAutorizacao','DCeConsultaProtocolo','DCeStatusServico','RecepcaoEventoGeral','RecepcaoEventoCancelamento',
    'DCeDistribuicaoDFe','Leiaute','RegrasDeValidacao','DACE','Credenciamento','HistoricoDeAlteracoes'],
  nfabi:['VisaoGeral','NFeAutorizacao','NFeConsultaProtocolo','NFeStatusServico','RecepcaoEventoGeral','RecepcaoEventoCancelamento',
    'EventosEspecificos','Leiaute','RegrasDeValidacao','DANFEABI','TabelasECodigos','HistoricoDeImplantacao'],
};
const TACHADO='s,strike,del,[style*="line-through"]';
const historicoLote=(pagina:string)=>['NF3eRecepcaoLote','NF3eRetRecepcao'].includes(pagina);

export function extrairMocEnergiaComunicacao(documento:DocumentoEnergiaComunicacao,pagina:string,html:string) {
  const $=cheerio.load(html),principal=$('#principal');
  if(!principal.length) throw new Error(`MOC sem conteúdo: ${documento}/${pagina}`);
  const dfe_regra:ReturnType<typeof dfeRegra.esquema.parse>[]=[];
  const dfe_mensagem:ReturnType<typeof dfeMensagem.esquema.parse>[]=[];
  const dfe_evento:ReturnType<typeof dfeEvento.esquema.parse>[]=[];
  const dfe_campo_leiaute:ReturnType<typeof dfeCampoLeiaute.esquema.parse>[]=[];
  const dfe_referencia:ReturnType<typeof dfeReferencia.esquema.parse>[]=[];
  const titulos:string[]=[];
  const dceAbi=documento==='dce'||documento==='nfabi';
  let evento='',schema='',autor='',contextoEvento='',indiceEvento=-1,nt=0,np=0;
  const origem=(linha_fonte:string,situacao_documental='publicada',grupo='')=>({
    documento,modelo:modelo(documento),variante:'',edicao_fonte:edicoes[documento],tipo_edicao:'consolidacao',pagina,
    secao:[...titulos.filter(Boolean),grupo].filter(Boolean).join(' / ')||pagina,linha_fonte,evento,situacao_documental,url_fonte:bases[documento]+pagina+'.html',
  });
  function registrarEvento(linha:string) {
    if(!evento) return;
    if(indiceEvento<0) {
      indiceEvento=dfe_evento.length;
      dfe_evento.push(dfeEvento.esquema.parse({...origem(linha),titulo:titulos.filter(Boolean).at(-1)||pagina,
        schema_fonte:schema,autor,meio:'',local_evento:'',exige_documento:'',contexto:contextoEvento}));
    } else dfe_evento[indiceEvento]={...dfe_evento[indiceEvento]!,schema_fonte:schema,autor,contexto:contextoEvento};
  }
  const registrarNota=(linha:string,t:string,grupo:string)=>dfe_referencia.push(dfeReferencia.esquema.parse({
    ...origem(linha,'publicada',grupo),tipo:'nota documental',codigo:linha,descricao:t,dados_fonte:JSON.stringify([t]),
  }));
  principal.find('h1,h2,h3,h4,h5,h6,p,li,table').filter((_,e)=>!$(e).parents('table').length).each((_,e)=>{
    const el=$(e);
    if(/^h[1-6]$/.test(e.name)) {
      const nivel=Number(e.name[1]);
      if(nivel<=2&&pagina==='EventosEspecificos'){evento='';schema='';autor='';contextoEvento='';indiceEvento=-1;}
      titulos.length=nivel-1;titulos[nivel-1]=limpar(el.text());
      return;
    }
    if(e.name!=='table') {
      const t=texto(el),linha=`p${++np}`;
      if(['EventosEspecificos','RecepcaoEventoCancelamento','EventoVinculacaoPagamento','EventoCancelamentoVinculacaoPagamento'].includes(pagina)) {
        const cod=/Código do Tipo de Evento\s*:\s*(\d{6})/i.exec(t)??(dceAbi?/(?:Código do Evento\s*:\s*|^Evento\s+)(\d{6})/i.exec(t):null);
        const sch=/Schema XML\s*:\s*([\w.]+\.xsd)/i.exec(t)??(dceAbi?/Schema XML\s*:\s*([\w.]+_v\d+\.\d+)/i.exec(t):null);
        if(/^Autor do Evento\s*:/i.test(t)) autor=t;
        if(cod){evento=cod[1]!;contextoEvento=[contextoEvento,t].filter(Boolean).join('\n');}
        if(sch&&(!dceAbi||!schema))schema=sch[1]!;
        if(/^(?:Função|Autor do Evento|Autorização do Evento)\s*:/i.test(t)) contextoEvento=[contextoEvento,t].filter(Boolean).join('\n');
        if(cod||sch)registrarEvento(linha);
      }
      // Resultados textuais explicitamente associados a cStat e desativação de lote.
      if(/(?:status de retorno|status do evento|retorno deverá|resultado do processamento)/i.test(t)) {
        for(const m of t.matchAll(/cStat\s*=\s*(\d{3,4})\b/gi)) {
          const cstat=m[1]!;
          if(!dfe_mensagem.some(x=>x.linha_fonte===linha&&x.cstat===cstat))dfe_mensagem.push(dfeMensagem.esquema.parse({...origem(linha),cstat,tipo:'resultado',mensagem:t,codigo_regra:''}));
        }
      }
      if(historicoLote(pagina)&&/cStat 998/.test(t)) registrarNota(linha,t,'Desativação do serviço assíncrono');
      return;
    }
    const numero=++nt,rows=el.find('tr').filter((_,r)=>$(r).parents('table').first().get(0)===e);
    const cab=rows.first().children('th,td').map((_,c)=>limpar($(c).text())).get();
    const segunda=rows.eq(1).children('th,td').map((_,c)=>limpar($(c).text())).get();
    const cabDuplo=documento==='nfabi'&&pagina==='TabelasECodigos'&&cab.some(x=>x.startsWith('Códigos para o campo'))&&segunda[0]==='Código';
    const colunas=cabDuplo?segunda:cab;
    const matrizAbi=cabDuplo&&cab.length===3&&cab.every(x=>x.startsWith('Códigos para o campo'));
    const credenciamento=documento==='dce'&&pagina==='Credenciamento'&&cab.includes('Verificação')&&cab.includes('Msg');
    const regra=(cab.includes('Regra de Validação')||dceAbi&&cab.includes('Regra de validação')||credenciamento)&&(cab.includes('cStat')||cab.includes('Msg'));
    const campo=cab.includes('Campo')&&cab.includes('Tipo')&&(cab.includes('Nível')||cab.includes('Pai'));
    let grupo='',notas:string[]=[];
    const grupos=new Map<string,string[]>();
    const mescladas=new Map<number,{valor:string;restantes:number}>();
    rows.slice(cabDuplo?2:1).each((j,r)=>{
      const row=$(r),cells=row.children('th,td'),linha=`t${numero}:l${j+(cabDuplo?3:2)}`;
      let valores=cells.map((_,x)=>texto($(x))).get();
      if(cabDuplo){
        const expandida:string[]=[];
        for(const [coluna,mesclada] of mescladas){
          expandida[coluna]=mesclada.valor;
          if(--mesclada.restantes===0)mescladas.delete(coluna);
        }
        let coluna=0;
        cells.each((i,c)=>{
          while(expandida[coluna]!==undefined)coluna++;
          const largura=Number($(c).attr('colspan')??1),altura=Number($(c).attr('rowspan')??1);
          for(let k=0;k<largura;k++){
            if(expandida[coluna]!==undefined||coluna>=colunas.length)throw new Error(`mesclagem irregular: ${documento}/${pagina}/${linha}`);
            expandida[coluna]=valores[i]!;
            if(altura>1)mescladas.set(coluna,{valor:valores[i]!,restantes:altura-1});
            coluna++;
          }
        });
        if(expandida.length!==colunas.length||expandida.filter(x=>x!==undefined).length!==colunas.length)throw new Error(`colunas de domínio incompletas: ${linha}`);
        valores=expandida;
      }
      if(documento==='dce'&&regra&&cells.length===2&&valores[0]==='—'&&/^Banco de dados:/.test(valores[1]??'')&&Number(cells.eq(1).attr('colspan'))===colunas.length-1){
        grupo=valores[1]!;notas=[];grupos.set(grupo,notas);registrarNota(linha,grupo,grupo);return;
      }
      if(!cabDuplo&&cells.length===1&&colunas.length>1) {
        const t=valores[0]??'';
        if(!t)return;
        if(row.hasClass('linha-grupo-validacao')||/^(?:Validações d[ao]s? |Autorização de |Consulta Situação$|Registro de Eventos$|Retorno Recepção|Outros Serviços$|Eventos d[ao]s? )/.test(t)){
          grupo=t.split('\n')[0]!;notas=grupos.get(grupo)??[];grupos.set(grupo,notas);
          if(t!==grupo) notas.push(t);
        } else {notas.push(t);grupos.set(grupo,notas);}
        registrarNota(linha,t,grupo);
        return;
      }
      if(valores.length!==colunas.length) {
        if(regra||campo) throw new Error(`linha irregular em ${documento}/${pagina}/${linha}`);
        return;
      }
      const v=(...nomes:string[])=>valores[colunas.findIndex(x=>nomes.includes(x))]??'';
      if(!valores.some(Boolean))return;
      const tachados=cells.find(TACHADO).map((_,x)=>texto($(x))).get().filter(Boolean);
      const regraTexto=v('Regra de Validação','Regra de validação','Verificação');
      const revogada=historicoLote(pagina)||row.hasClass('linha_revogada')||row.hasClass('linha-revogada')||/^\s*\(?revogad[ao]/i.test(regraTexto);
      const situacao=revogada?'revogada':tachados.length?(tachados.includes(regraTexto)?'tachada':'parcialmente-tachada'):'publicada';
      const base=origem(linha,situacao,grupo);
      if(regra) {
        if(!regraTexto)return;
        const cstat_fonte=v('cStat','Msg'),codigo_regra=valores[0]??'',cabMensagens=dceAbi?['Mensagem','Descrição do erro','Descrição Erro','Descrição do Erro',...(credenciamento?['Descrição']:[])]:['Mensagem'];
        const mensagem=v(...cabMensagens);
        let codigos=[cstat_fonte];
        if(cstat_fonte==='215 (225)'&&documento==='nf3e')codigos=['215','225'];
        else if(cstat_fonte==='XXX'&&documento==='dce')codigos=[''];
        else if(cstat_fonte&&!/^\d{3,4}$/.test(cstat_fonte))throw new Error(`cStat desconhecido em ${documento}/${pagina}/${linha}: ${cstat_fonte}`);
        for(const cstat of codigos){
          const eventoRegra=documento==='nfabi'?eventosAbi[codigo_regra.slice(0,3)]??base.evento:base.evento;
          const local={...base,evento:eventoRegra,linha_fonte:codigos.length>1?`${linha}:c${cstat}`:linha};
          dfe_regra.push(dfeRegra.esquema.parse({...local,codigo_regra,cstat,cstat_fonte,regra:regraTexto,aplicacao:v('Aplic.','Crítica'),efeito:v('Efeito'),
            mensagem,contexto:grupo,trechos_tachados:tachados.join('\n')}));
          if(!cstat||!mensagem)continue;
          const msgCell=cells.eq(colunas.findIndex(x=>cabMensagens.includes(x)));
          const anteriores=msgCell.find(TACHADO);
          if(anteriores.length&&situacao==='parcialmente-tachada'){
            const anterior=texto(anteriores.first());
            const inteiro=mensagem.startsWith(anterior)&&mensagem.slice(anterior.length).startsWith('\n');
            const atual=msgCell.clone();atual.find(TACHADO).remove();
            if(inteiro&&anterior)dfe_mensagem.push(dfeMensagem.esquema.parse({...local,linha_fonte:local.linha_fonte+':anterior',situacao_documental:'tachada',cstat,tipo:'regra',mensagem:anterior,codigo_regra}));
            const atualTexto=texto(atual);
            if(atualTexto)dfe_mensagem.push(dfeMensagem.esquema.parse({...local,linha_fonte:local.linha_fonte+':atual',situacao_documental:'publicada',cstat,tipo:'regra',mensagem:atualTexto,codigo_regra}));
          }else dfe_mensagem.push(dfeMensagem.esquema.parse({...local,cstat,tipo:'regra',mensagem,codigo_regra}));
        }
      } else if(campo) {
        if(!v('Campo'))return;
        dfe_campo_leiaute.push(dfeCampoLeiaute.esquema.parse({...base,numero:dceAbi?v('ID')||valores[0]:valores[0]??'',campo:v('Campo'),nivel:v('Nível'),pai:v('Pai'),
          descricao:v('Descrição','Descrição/Observação',...(dceAbi?['Descrição / Observação']:[])),ele:v('Ele.','Ele'),tipo:v('Tipo'),ocorrencia:v('Ocorr.','Ocor.',...(dceAbi?['Ocor','Ocorr']:[])),tamanho:v('Tamanho','Tam.',...(dceAbi?['Tam']:[])),
          dominio:v('Domínio'),expressao:v('Exp. Reg.','Exp.Reg.'),observacao:[v('Observações',...(dceAbi?['Observação']:[])),...(dceAbi&&v('#')&&v('ID')?['# '+v('#')]:[]),...tachados].filter(Boolean).join('\n')}));
      } else if((cab[0]==='Tipo de Evento'||dceAbi&&cab[0]==='tpEvento')&&/^\d{6}$/.test(valores[0]??'')) {
        dfe_evento.push(dfeEvento.esquema.parse({...base,evento:valores[0],titulo:v('Descrição','Descrição Evento','Descrição do Evento'),schema_fonte:dceAbi?v('Parte específica'):'',
          autor:v('Autor','Tipo de Autor do Evento'),meio:v('Meio','Tipo de Meio Informação','Tipo de Meio de Informação'),local_evento:'',exige_documento:v('NF3e deve existir?','NFCom deve existir?','NFGAS deve existir?','NFAg deve existir?'),
          contexto:JSON.stringify(valores)}));
      }else if(documento==='nfabi'&&pagina==='EventosEspecificos'&&cab.includes('Finalidade')){
        const cod=/\b(\d{6})\b/.exec(v('Descrição'));
        if(!cod)throw new Error('evento NF-e ABI sem código');
        dfe_evento.push(dfeEvento.esquema.parse({...base,evento:cod[1],titulo:v('Descrição'),schema_fonte:'',autor:v('Autor'),meio:'',local_evento:'',exige_documento:'',contexto:JSON.stringify(valores)}));
      }else {
        const codigo=matrizAbi?[valores[0],valores[2],valores[4]].join('/'):valores[0]||`linha-${j+2}`;
        dfe_referencia.push(dfeReferencia.esquema.parse({...base,tipo:[...cab,...(cabDuplo?segunda:[])].join(' | '),codigo,descricao:valores.slice(1).join('\n'),dados_fonte:JSON.stringify(valores)}));
        if(/^\d{3,4}$/.test(codigo)&&(cab[0]==='cStat'&&(cab[1]==='Situação'||dceAbi&&cab[1]==='Resultado')||documento==='dce'&&cab[0]==='Código'&&cab[1]==='Descrição'&&cab[2]==='Onde se aplica'))dfe_mensagem.push(dfeMensagem.esquema.parse({...base,cstat:codigo,tipo:'resultado',mensagem:valores[1],codigo_regra:''}));
      }
    });
    // Notas gerais incluídas após as regras continuam associadas ao grupo da tabela.
    for(const r of dfe_regra.filter(x=>x.linha_fonte.startsWith(`t${numero}:`))) {
      const doGrupo=grupos.get(r.contexto)??[];
      r.contexto=[r.contexto,...doGrupo].filter(Boolean).join('\n');
    }
  });
  return {dfe_regra,dfe_mensagem,dfe_evento,dfe_campo_leiaute,dfe_referencia};
}

export function criarImportadorMocEnergiaComunicacao(documento:DocumentoEnergiaComunicacao,publicacoes:typeof primarios,urlServicos?:string):Importador {
  const url=bases[documento]+paginasEnergiaComunicacao[documento][0]+'.html',docs=publicacoes.filter(d=>d.documento===documento);
  return {id:`${documento}-moc`,nome:`MOC on-line ${documento.toUpperCase()} e publicações primárias`,orgao:'SEFAZ-PR / ENCAT / SVRS',url,formato:'json',ondeRoda:'local',
    tabelas:[dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia],
    async baixar(ctx){
      const paginas:Record<string,string>={},hashes:Record<string,string>={};
      for(const pagina of paginasEnergiaComunicacao[documento]){
        const b=await baixarUrl(ctx.fetch,bases[documento]+pagina+'.html',{extensao:'html'});paginas[pagina]=new TextDecoder('utf-8',{fatal:true}).decode(b.bytes);
      }
      if(urlServicos){
        const b=await baixarUrl(ctx.fetch,urlServicos,{extensao:'html'});paginas.Servicos=new TextDecoder('utf-8',{fatal:true}).decode(b.bytes);
      }
      for(const doc of docs){
        const b=await baixarUrl(ctx.fetch,doc.url,{extensao:'pdf'}),hash=sha256(b.bytes);
        if(hash!==doc.hash)throw new Error(`publicação primária alterada: ${doc.id}`);
        hashes[doc.id]=hash;ctx.guardarBrutoAuxiliar?.(`${documento}-primarios-pdf`,hash,b);
      }
      return {bytes:Buffer.from(JSON.stringify({paginas,hashes}),'utf8'),url,extensao:'json'};
    },
    async extrair(b){
      const {paginas,hashes}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes)) as {paginas:Record<string,string>;hashes:Record<string,string>};
      const tabelas:Record<string,{dados:any}[]>={};
      for(const pagina of paginasEnergiaComunicacao[documento]){
        if(typeof paginas[pagina]!=='string')throw new Error(`página ausente: ${pagina}`);
        for(const [nome,registros] of Object.entries(extrairMocEnergiaComunicacao(documento,pagina,paginas[pagina]!)))
          (tabelas[nome]??=[]).push(...registros.map(dados=>({dados})));
      }
      if(urlServicos){
        if(typeof paginas.Servicos!=='string')throw new Error('página de ambientes SVRS ausente');
        const $=cheerio.load(paginas.Servicos);
        const servicos=$('table').filter((_,t)=>$(t).find('tr').first().text().includes('Serviço'));
        if(!servicos.length)throw new Error('relação de serviços SVRS ausente');
        servicos.each((i,t)=>{
          const ambiente=$(t).parent().prevAll('a').first().attr('name')??'';
          if(!/Produção|Homologação|Restrita/i.test(ambiente))throw new Error('ambiente SVRS não identificado');
          $(t).find('tr').slice(1).each((j,r)=>{
            const v=$(r).children().map((_,c)=>texto($(c))).get();
            if(!v[1]||!v[2]||!v[3])return;
            tabelas.dfe_referencia!.push({dados:dfeReferencia.esquema.parse({documento,modelo:modelo(documento),variante:'',
              edicao_fonte:'Relação de Serviços Web SVRS',tipo_edicao:'consolidacao',pagina:'Servicos',secao:ambiente,
              linha_fonte:`t${i+1}:l${j+2}`,evento:'',situacao_documental:'publicada',url_fonte:urlServicos,tipo:'serviço por ambiente',
              codigo:v[1],descricao:v[3],dados_fonte:JSON.stringify({ambiente,versao:v[2],url:v[3]})})});
          });
        });
      }
      for(const doc of docs){
        if(hashes[doc.id]!==doc.hash)throw new Error(`publicação primária não conferida: ${doc.id}`);
        const base={documento,modelo:modelo(documento),variante:'',edicao_fonte:doc.titulo,tipo_edicao:'documento-primario',pagina:doc.id,evento:'',
          situacao_documental:'publicada',url_fonte:doc.url};
        tabelas.dfe_referencia!.push({dados:dfeReferencia.esquema.parse({...base,secao:'Publicação oficial',linha_fonte:'documento',tipo:'publicacao',codigo:doc.id,
          descricao:doc.titulo,dados_fonte:JSON.stringify({publicacao:doc.publicacao,sha256:doc.hash})})});
        for(const r of doc.regras){
          const origem={...base,secao:`Regras de validação — página ${r.pagina}`,linha_fonte:r.linha_fonte,evento:r.evento,
            situacao_documental:r.situacao_documental,url_fonte:doc.url+'#page='+r.pagina.split('-')[0]};
          const contexto=JSON.stringify({paginas:r.pagina,coordenadas:r.coordenadas,continuacao:r.continuacao});
          tabelas.dfe_regra!.push({dados:dfeRegra.esquema.parse({...origem,codigo_regra:r.codigo_regra,cstat:r.cstat,cstat_fonte:r.cstat,
            regra:r.regra,aplicacao:r.aplicacao,efeito:r.efeito,mensagem:r.mensagem,contexto,trechos_tachados:r.trechos_tachados})});
          tabelas.dfe_mensagem!.push({dados:dfeMensagem.esquema.parse({...origem,cstat:r.cstat,tipo:'regra',mensagem:r.mensagem,codigo_regra:r.codigo_regra})});
        }
        for(const ev of doc.eventos){
          tabelas.dfe_evento!.push({dados:dfeEvento.esquema.parse({...base,secao:ev.titulo,linha_fonte:'p'+ev.pagina,evento:ev.evento,titulo:ev.titulo,
            schema_fonte:ev.schema_fonte,autor:ev.autor,meio:'',local_evento:'',exige_documento:ev.exige_documento,contexto:ev.contexto,url_fonte:doc.url+'#page='+ev.pagina})});
        }
      }
      if(!tabelas.dfe_regra?.length||!tabelas.dfe_campo_leiaute?.length||!tabelas.dfe_evento?.length)throw new Error(`MOC incompleto: ${documento}`);
      return {tabelas,rejeitados:[]};
    },
  };
}
export const importadoresMocEnergiaComunicacao:Importador[]=(['nf3e','nfcom'] as const).map(documento=>criarImportadorMocEnergiaComunicacao(documento,primarios));
