import * as cheerio from 'cheerio';
import { dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia } from '@indagatrix/tabelas';
import { baixarUrl,sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';
import { texto } from './nfe-moc.ts';
import primarios from './mdfe-bpe-primarios.json' with {type:'json'};

export type DocumentoTransporte='mdfe'|'bpe';
const bases={mdfe:'https://moc.sped.fazenda.pr.gov.br/MDFe/',bpe:'https://moc.sped.fazenda.pr.gov.br/BPe/'};
const edicoes={mdfe:'MOC on-line MDF-e (3.00b e atualizações)',bpe:'MOC on-line BP-e (1.00b e atualizações)'};
export const paginasTransporte={
  mdfe:['VisaoGeral','MDFeRecepcaoSinc','MDFeConsulta','MDFeConsultaNaoEncerrados','MDFeStatusServico','NFeConsultaCadastro','MDFeDistribuicaoDFe',
    'RecepcaoEventoGeral','RecepcaoEventoCancelamento','EventosEspecificos','Leiaute','RegrasDeValidacao','DAMDFE','QRCodeConsultaPublica','Contingencia','TabelasEInformacoes','HistoricoDeImplantacao'],
  bpe:['VisaoGeral','BPeRecepcao','BPeTMRecepcao','BPeTARecepcao','BPeConsulta','BPeStatusServico','NFeConsultaCadastro',
    'RecepcaoEventoGeral','RecepcaoEventoCancelamento','EventosEspecificos','Leiaute','RegrasDeValidacao','DABPE','QRCodeConsultaPublica','Contingencia','TabelasEInformacoes','HistoricoDeImplantacao'],
};
const TACHADO='s,strike,del,[style*="line-through"]';
const modelo=(doc:DocumentoTransporte)=>doc==='mdfe'?'58':'63';
function variante(doc:DocumentoTransporte,pagina:string,titulos:string[]) {
  const secao=titulos.join(' / ');
  if(doc==='mdfe') {
    for(const [nome,id] of [['Rodoviário','rodoviario'],['Aéreo','aereo'],['Ferroviário','ferroviario'],['Aquaviário','aquaviario']])
      if(secao.includes('Modal '+nome)) return id!;
    return '';
  }
  if(pagina==='BPeTMRecepcao'||/Leiaute do BP-e Transporte Metropolitano|Regras de Negócio do BP-e Transporte Metropolitano/i.test(secao)) return 'tm';
  if(pagina==='BPeTARecepcao'||/Leiaute do BP-e Transporte Aéreo|Regras de Negócio do BP-e Transporte Aéreo|Evento de Ajuste do BP-e TA/i.test(secao)) return 'ta';
  if(pagina==='BPeRecepcao'||/\b2\. (?:Leiaute|Regras de Negócio) do BP-e(?:\s*\/|$)/i.test(secao)) return 'regular';
  if(pagina==='RegrasDeValidacao'&&secao.includes('4.3. Totais do IBS e da CBS')) return 'tm';
  if(pagina==='RegrasDeValidacao'&&secao.includes('4.6. Validações da Multa e Juros')) return 'regular/ta';
  return '';
}
const variantesEventoBpe:Record<string,string>={'112130':'ta','112140':'regular/ta','110130':'regular/ta','110131':'regular/ta'};
function mensagemNaRegra(regra:string) {
  const linhas=regra.split('\n');
  const inicio=linhas.findIndex(l=>/^Rejeição\s*:/i.test(l.trim()));
  if(inicio<0) return '';
  const fim=linhas.findIndex((l,i)=>i>inicio&&/^(?:Observaç|Exceção|Obs\.?\s*:|Nota:|IMPORTANTE:)/i.test(l.trim()));
  return linhas.slice(inicio,fim<0?undefined:fim).join('\n').trim();
}

export function extrairMocTransporte(documento:DocumentoTransporte,pagina:string,html:string) {
  const $=cheerio.load(html),principal=$('#principal');
  if(!principal.length) throw new Error(`MOC sem conteúdo: ${documento}/${pagina}`);
  const dfe_regra:ReturnType<typeof dfeRegra.esquema.parse>[]=[];
  const dfe_mensagem:ReturnType<typeof dfeMensagem.esquema.parse>[]=[];
  const dfe_evento:ReturnType<typeof dfeEvento.esquema.parse>[]=[];
  const dfe_campo_leiaute:ReturnType<typeof dfeCampoLeiaute.esquema.parse>[]=[];
  const dfe_referencia:ReturnType<typeof dfeReferencia.esquema.parse>[]=[];
  const titulos:string[]=[];
  let evento='',schema='',contextoEvento='',indiceEvento=-1,nt=0,np=0;
  const origem=(linha_fonte:string,situacao_documental='publicada')=>({
    documento,modelo:modelo(documento),variante:variante(documento,pagina,titulos.filter(Boolean)),
    edicao_fonte:edicoes[documento],tipo_edicao:'consolidacao',pagina,secao:titulos.filter(Boolean).join(' / ')||pagina,
    linha_fonte,evento,situacao_documental,url_fonte:bases[documento]+pagina+'.html',
  });
  function registrarEvento(linha:string) {
    if(!evento) return;
    if(indiceEvento<0) {
      indiceEvento=dfe_evento.length;
      const base=origem(linha);
      if(documento==='bpe'&&variantesEventoBpe[evento]) base.variante=variantesEventoBpe[evento]!;
      dfe_evento.push(dfeEvento.esquema.parse({...base,titulo:titulos.filter(Boolean).at(-1)||pagina,
        schema_fonte:schema,autor:'',meio:'',local_evento:'',exige_documento:'',contexto:contextoEvento}));
    } else dfe_evento[indiceEvento]={...dfe_evento[indiceEvento]!,schema_fonte:schema,contexto:contextoEvento};
  }
  principal.find('h1,h2,h3,h4,h5,h6,p,li,table').filter((_,e)=>!$(e).parents('table').length).each((_,e)=>{
    const el=$(e);
    if(/^h[1-6]$/.test(e.name)) {
      const n=Number(e.name[1]);
      if(n<=2&&pagina!=='RecepcaoEventoCancelamento'){evento='';schema='';contextoEvento='';indiceEvento=-1;}
      titulos.length=n-1;titulos[n-1]=limpar(el.text());
      return;
    }
    if(e.name!=='table') {
      const t=texto(el),linha=`p${++np}`;
      if(['EventosEspecificos','RecepcaoEventoCancelamento'].includes(pagina)) {
        const cod=/(?:Código do Tipo de Evento|Tipo do evento|Tipo de evento)\s*:\s*(\d{6})/i.exec(t);
        const sch=/Schema(?: XML| específico)?\s*:\s*([\w.]+\.xsd)/i.exec(t);
        if(cod) {evento=cod[1]!;contextoEvento=[contextoEvento,t].filter(Boolean).join('\n');}
        if(sch) schema=sch[1]!;
        if(/^(?:Função|Autor|Autorização do Evento|Condição|Aplicação)\s*:/i.test(t)) contextoEvento=[contextoEvento,t].filter(Boolean).join('\n');
        if(cod||sch||indiceEvento>=0&&/^(?:Autor|Autorização do Evento)\s*:/i.test(t)) registrarEvento(linha);
      }
      if(/(?:status de retorno|status do evento|retorno deverá|resultado do processamento)/i.test(t)) {
        for(const m of t.matchAll(/cStat\s*=\s*(\d{3,4})\b/gi)) {
          const cstat=m[1]!;
          if(!dfe_mensagem.some(x=>x.linha_fonte===linha&&x.cstat===cstat)) dfe_mensagem.push(dfeMensagem.esquema.parse({...origem(linha),cstat,tipo:'resultado',mensagem:t,codigo_regra:''}));
        }
      }
      return;
    }
    const numero=++nt,rows=el.find('tr').filter((_,r)=>$(r).parents('table').first().get(0)===e);
    const cab=rows.first().children('th,td').map((_,c)=>limpar($(c).text())).get();
    const regra=cab.includes('Regra de Validação')&&(cab.includes('cStat')||cab.includes('Msg'));
    const campo=cab.includes('Campo')&&cab.includes('Tipo')&&(cab.includes('Nível')||cab.includes('Pai'));
    const notas=rows.slice(1).filter((_,r)=>$(r).children('th,td').length===1&&cab.length>1).map((_,r)=>texto($(r))).get();
    rows.slice(1).each((j,r)=>{
      const cells=$(r).children('th,td'),linha=`t${numero}:l${j+2}`;
      const valores=cells.map((_,c)=>texto($(c))).get();
      if(cells.length===1&&cab.length>1) return;
      if(cells.length!==cab.length) {
        if(regra||campo) throw new Error(`linha de MOC irregular em ${documento}/${pagina}/${linha}`);
        return;
      }
      const v=(...nomes:string[])=>valores[cab.findIndex(x=>nomes.includes(x))]??'';
      if(!valores.some(Boolean)) return;
      const tachados=cells.find(TACHADO).map((_,x)=>texto($(x))).get().filter(Boolean);
      const revogada=/^\s*\(?revogad[ao]/i.test([valores[0],v('Regra de Validação')].join(' '))||/^\s*revogad[ao]/i.test(v('Regra de Validação'));
      const base=origem(linha,revogada?'revogada':tachados.length?(tachados.includes(v('Regra de Validação'))?'tachada':'parcialmente-tachada'):'publicada');
      if(regra) {
        const regra=v('Regra de Validação'),cstat_fonte=v('cStat','Msg');
        const cstat=cstat_fonte.split('\n')[0]?.trim()??'';
        if(cstat&&!/^\d{3,4}$/.test(cstat)) throw new Error(`cStat desconhecido em ${documento}/${pagina}/${linha}: ${cstat_fonte}`);
        if(!regra) return;
        if(documento==='bpe'&&cstat==='1054'&&/Total Líquido do BPeTM/i.test(regra)) base.variante='tm';
        if(documento==='bpe'&&evento&&variantesEventoBpe[evento]) base.variante=variantesEventoBpe[evento]!;
        const mensagem=v('Mensagem')||mensagemNaRegra(regra),codigo_regra=valores[0]??'';
        dfe_regra.push(dfeRegra.esquema.parse({...base,codigo_regra,cstat,cstat_fonte,regra,aplicacao:v('Aplic.','Crítica'),efeito:v('Efeito'),mensagem,
          contexto:[v('Serviço'),...notas].filter(Boolean).join('\n'),trechos_tachados:tachados.join('\n')}));
        if(cstat&&mensagem) dfe_mensagem.push(dfeMensagem.esquema.parse({...base,cstat,tipo:'regra',mensagem,codigo_regra}));
      } else if(campo) {
        if(!v('Campo')) return;
        dfe_campo_leiaute.push(dfeCampoLeiaute.esquema.parse({...base,numero:valores[0]??'',campo:v('Campo'),nivel:v('Nível'),pai:v('Pai'),
          descricao:v('Descrição','Descrição/Observação'),ele:v('Ele.','Ele'),tipo:v('Tipo'),ocorrencia:v('Ocorr.','Ocor.'),tamanho:v('Tamanho','Tam.'),
          dominio:v('Domínio'),expressao:v('Exp. Reg.'),observacao:v('Observações')}));
      } else if(/^\d{6}$/.test(valores[0]??'')&&(cab.includes('Meio de informação')||cab.includes('Evento')&&cab.includes('Autor'))) {
        const codigo=valores[0]!;
        if(documento==='bpe'&&variantesEventoBpe[codigo]) base.variante=variantesEventoBpe[codigo]!;
        dfe_evento.push(dfeEvento.esquema.parse({...base,evento:codigo,titulo:v('Evento','Descrição'),schema_fonte:'',autor:v('Autor'),
          meio:v('Meio de informação'),local_evento:'',exige_documento:v('MDF-e deve existir?'),contexto:v('Origem/observação')||JSON.stringify(valores)}));
      } else {
        const codigo=valores[0]||`linha-${j+2}`;
        dfe_referencia.push(dfeReferencia.esquema.parse({...base,tipo:cab.join(' | '),codigo,descricao:valores.slice(1).join('\n'),dados_fonte:JSON.stringify(valores)}));
        if(/^\d{3,4}$/.test(codigo)&&(cab[0]==='cStat'&&cab[1]==='Situação'||cab[0]==='Código'&&cab[1]==='Resultado'))
          dfe_mensagem.push(dfeMensagem.esquema.parse({...base,cstat:codigo,tipo:'resultado',mensagem:valores[1],codigo_regra:''}));
      }
    });
  });
  return {dfe_regra,dfe_mensagem,dfe_evento,dfe_campo_leiaute,dfe_referencia};
}

export const importadoresMocTransporte:Importador[]=(['mdfe','bpe'] as const).map(documento=>{
  const url=bases[documento]+'VisaoGeral.html',docs=primarios.filter(d=>d.documento===documento);
  return {id:`${documento}-moc`,nome:`MOC on-line ${documento.toUpperCase()} e publicações primárias`,orgao:'SEFAZ-PR / ENCAT / SVRS',url,formato:'json',ondeRoda:'local',
    tabelas:[dfeRegra,dfeMensagem,dfeEvento,dfeCampoLeiaute,dfeReferencia],
    async baixar(ctx) {
      const paginas:Record<string,string>={},hashes:Record<string,string>={};
      for(const pagina of paginasTransporte[documento]) {
        const b=await baixarUrl(ctx.fetch,bases[documento]+pagina+'.html',{extensao:'html'});
        paginas[pagina]=new TextDecoder('utf-8',{fatal:true}).decode(b.bytes);
      }
      for(const d of docs) {
        const bruto=await baixarUrl(ctx.fetch,d.url,{extensao:'pdf'}),hash=sha256(bruto.bytes);
        if(hash!==d.hash) throw new Error(`publicação primária alterada: ${d.id}`);
        hashes[d.id]=hash;ctx.guardarBrutoAuxiliar?.(`${documento}-primarios-pdf`,hash,bruto);
      }
      return {bytes:Buffer.from(JSON.stringify({paginas,hashes}),'utf8'),url,extensao:'json'};
    },
    async extrair(b) {
      const {paginas,hashes}=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes)) as {paginas:Record<string,string>;hashes:Record<string,string>};
      const tabelas:Record<string,{dados:any}[]>={};
      for(const pagina of paginasTransporte[documento]) {
        if(typeof paginas[pagina]!=='string') throw new Error(`página ausente: ${pagina}`);
        for(const [nome,registros] of Object.entries(extrairMocTransporte(documento,pagina,paginas[pagina]!)))
          (tabelas[nome]??=[]).push(...registros.map(dados=>({dados})));
      }
      for(const d of docs) {
        if(hashes[d.id]!==d.hash) throw new Error(`publicação primária não conferida: ${d.id}`);
        const base={documento,modelo:modelo(documento),edicao_fonte:d.titulo,tipo_edicao:'documento-primario',pagina:d.id,
          evento:'',situacao_documental:'publicada',url_fonte:d.url,variante:''};
        tabelas.dfe_referencia!.push({dados:dfeReferencia.esquema.parse({...base,secao:'Publicação oficial',linha_fonte:'documento',tipo:'publicacao',
          codigo:d.id,descricao:d.titulo,dados_fonte:JSON.stringify({publicacao:d.publicacao,sha256:d.hash})})});
        for(const [i,m] of d.mensagens.entries()) {
          tabelas.dfe_mensagem!.push({dados:dfeMensagem.esquema.parse({...base,...m,linha_fonte:`p${m.pagina}:${i+1}`,pagina:d.id,url_fonte:d.url+'#page='+m.pagina.split('-')[0],codigo_regra:''})});
        }
        if(d.id==='BPe_Nota_Tecnica_2025_002_BPeTA_v2.00.pdf') {
          // NT 2025.002 v2.00, páginas 62–63, seção 7. A tabela não imprime um identificador de regra.
          const origem={...base,secao:'7. Alterações no Serviço de Recepção de BPe e BPeTM',linha_fonte:'p63:1',
            variante:'regular/tm',url_fonte:d.url+'#page=63',cstat:'470',codigo_regra:''};
          const mensagem='Rejeição: O BPe substituído não pode ser do modal aéreo';
          tabelas.dfe_regra!.push({dados:dfeRegra.esquema.parse({...origem,cstat_fonte:'470',
            regra:'Se Tipo do BPe = 3 (Substituição):\n- O BPe substituído NÃO PODE ser do modal = 2 (Transporte Aéreo)',
            aplicacao:'Obrig.',efeito:'Rej.',mensagem,contexto:'',trechos_tachados:''})});
          tabelas.dfe_mensagem!.push({dados:dfeMensagem.esquema.parse({...origem,tipo:'regra',mensagem})});
        }
      }
      if(!tabelas.dfe_regra?.length||!tabelas.dfe_campo_leiaute?.length||!tabelas.dfe_evento?.length) throw new Error(`MOC incompleto: ${documento}`);
      // A variante do evento é expressa no catálogo ou na especificação, quando disponível.
      const eventos=tabelas.dfe_evento.map(x=>x.dados);
      for(const {dados:r} of [...tabelas.dfe_regra,...tabelas.dfe_mensagem!,...tabelas.dfe_campo_leiaute]) {
        if(r.variante||!r.evento) continue;
        const ev=eventos.find(x=>x.evento===r.evento&&x.variante);
        if(ev) r.variante=ev.variante;
      }
      return {tabelas,rejeitados:[]};
    },
  };
});
