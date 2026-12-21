import * as cheerio from 'cheerio';
import { efdAjuste, efdAjusteFonte, efdAjusteManual } from '@indagatrix/tabelas';
import type { Data } from '@indagatrix/nucleo';
import { sha256, USER_AGENT } from '../bruto.ts';
import type { Importador, ContextoBaixar } from '../tipos.ts';
import { importadorManual, type DefinicaoManual } from '../manual.ts';

const url='https://www.sped.fazenda.gov.br/spedtabelas/AppConsulta/publico/aspx/ConsultaTabelasExternas.aspx?CodSistema=SpedFiscal';
const pacotes={AC:'7',AL:'8',AM:'9',AP:'10',BA:'11',CE:'12',DF:'13',ES:'14',GO:'15',MA:'16',MG:'19',MS:'18',MT:'17',PA:'20',PB:'21',PE:'22',PI:'24',PR:'23',RJ:'25',RN:'26',RO:'29',RR:'28',RS:'27',SC:'30',SE:'32',SP:'31',TO:'33',GENERICA:'2'};
type Arquivo={uf:string;pacote:string;id:string;titulo:string;arquivo:string;conteudo:string;estado:'obtido'|'sem-tabela'};

function data(valor:string):Data|undefined{
  if(!valor)return undefined;
  if(!/^\d{8}$/.test(valor))throw new Error(`data inválida: ${valor}`);
  const iso=`${valor.slice(4)}-${valor.slice(2,4)}-${valor.slice(0,2)}`;
  const d=new Date(iso+'T00:00:00Z');
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==iso)throw new Error(`data inválida: ${valor}`);
  return iso as Data;
}

export function extrairAjustesEfd(bytes:Uint8Array,uf:string,tabela_id:string,arquivo_fonte:string){
  let texto:string;
  try{texto=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch{texto=new TextDecoder('windows-1252').decode(bytes);}
  const [cab,...registros]=texto.trimEnd().split(/\r?\n/);
  const versao=/^versão=(\d+)\s+COD_AJUR, DESC_AJUR, DT_INI, DT_FIM$/i.exec(cab?.trim()??'')?.[1];
  if(!versao||!registros.length)throw new Error(`cabeçalho ou tabela vazia: ${uf}`);
  const chaves=new Set<string>();
  const linhas=registros.filter(Boolean).map(l=>{
    const [codigo,descricao,inicio_fonte,fim_fonte,...resto]=l.split('|');
    if(resto.length||fim_fonte===undefined||!codigo?.startsWith(uf==='GENERICA'?'UF':uf))throw new Error(`registro inválido: ${uf}: ${l}`);
    const dados=efdAjuste.esquema.parse({uf,codigo,descricao,inicio_fonte,fim_fonte,versao,tabela_id,arquivo_fonte,url_fonte:url});
    const chave=efdAjuste.chave(dados);
    if(chaves.has(chave))throw new Error(`ajuste repetido: ${chave}`);
    chaves.add(chave);
    return {dados,vigencia_inicio:data(inicio_fonte!),vigencia_fim:data(fim_fonte)};
  });
  return {versao,linhas};
}

const ddlPacote='ctl00$ContentPlaceHolder1$ddlPacotes',ddlTabela='ctl00$ContentPlaceHolder1$ddlTabelas';
const botao='ctl00$ContentPlaceHolder1$btnBaixarTabela';
async function obterArquivo(ctx:ContextoBaixar,uf:string,pacote:string):Promise<Arquivo>{
  const cookies=new Map<string,string>();
  async function requisitar(body?:URLSearchParams){
    const headers:Record<string,string>={'User-Agent':USER_AGENT};
    if(cookies.size)headers.Cookie=[...cookies.values()].join('; ');
    if(body)headers['Content-Type']='application/x-www-form-urlencoded';
    const r=await ctx.fetch(url,{method:body?'POST':'GET',headers,body,signal:AbortSignal.timeout(60_000)});
    if(!r.ok)throw new Error(`SPED ${uf}: HTTP ${r.status}`);
    for(const cookie of r.headers.getSetCookie()){
      const par=cookie.split(';')[0]!;
      cookies.set(par.split('=')[0]!,par);
    }
    return r;
  }
  function formulario(html:string,target:string,tabela:string){
    const $=cheerio.load(html);
    const form=new URLSearchParams();
    $('input[type=hidden][name]').each((_,e)=>{form.set($(e).attr('name')!,$(e).attr('value')??'');});
    if(!form.has('__VIEWSTATE'))throw new Error('SPED: formulário não reconhecido');
    form.set('__EVENTTARGET',target);form.set('__EVENTARGUMENT','');
    form.set(ddlPacote,pacote);form.set(ddlTabela,tabela);
    return form;
  }
  const inicial=await (await requisitar()).text();
  const indice=await (await requisitar(formulario(inicial,ddlPacote,''))).text();
  const $=cheerio.load(indice);
  const opcoes=$(`select[name="${ddlTabela}"] option`).toArray();
  const tabelas=opcoes.filter(e=>/^\s*5\s*\.\s*1\s*\.\s*1\b/.test($(e).text()));
  const base={uf,pacote,id:'',titulo:'',arquivo:'',conteudo:''};
  if(!tabelas.length){
    if(!opcoes.length)throw new Error(`SPED ${uf}: índice não reconhecido`);
    return {...base,estado:'sem-tabela'};
  }
  if(tabelas.length!==1)throw new Error(`SPED ${uf}: mais de uma tabela 5.1.1`);
  const id=$(tabelas[0]!).attr('value')!,titulo=$(tabelas[0]!).text().trim();
  const pagina=await (await requisitar(formulario(indice,ddlTabela,id))).text();
  const detalhe=cheerio.load(pagina);
  if(!detalhe('table[id*="grdConteudo"]').length||!detalhe(`input[name="${botao}"]`).length)throw new Error(`SPED ${uf}: tabela não reconhecida`);
  const form=formulario(pagina,'',id);form.set(botao,'Baixar tabela');
  const r=await requisitar(form);
  const arquivo=/filename="?([^";]+)"?/i.exec(r.headers.get('content-disposition')??'')?.[1];
  if(!arquivo||!/^tb\d+\.txt$/i.test(arquivo))throw new Error(`SPED ${uf}: arquivo não reconhecido`);
  const bytes=new Uint8Array(await r.arrayBuffer());
  extrairAjustesEfd(bytes,uf,id,arquivo);
  ctx.guardarBrutoAuxiliar?.('sped-efd-ajustes',sha256(bytes),{bytes,url,extensao:'txt'});
  return {uf,pacote,id,titulo,arquivo,conteudo:Buffer.from(bytes).toString('base64'),estado:'obtido'};
}

export const importadorEfdAjustes:Importador={
  id:'sped-efd-ajustes',nome:'SPED — Tabelas 5.1.1 de ajustes da apuração de ICMS',orgao:'SPED',url,formato:'txt',ondeRoda:'local',
  tabelas:[efdAjuste,efdAjusteFonte],fixtureOpcional:true,
  async baixar(ctx){
    const arquivos:Arquivo[]=[];
    for(const [uf,pacote] of Object.entries(pacotes))arquivos.push(await obterArquivo(ctx,uf,pacote));
    return {bytes:Buffer.from(JSON.stringify(arquivos)),url,extensao:'json'};
  },
  async extrair(b){
    const arquivos=JSON.parse(Buffer.from(b.bytes).toString('utf8')) as Arquivo[];
    if(arquivos.length!==Object.keys(pacotes).length||new Set(arquivos.map(a=>a.uf)).size!==arquivos.length)throw new Error('SPED: inventário de pacotes incompleto');
    const ajustes=[],fontes=[];
    for(const a of arquivos){
      if(pacotes[a.uf as keyof typeof pacotes]!==a.pacote)throw new Error('SPED: pacote divergente');
      const bytes=Buffer.from(a.conteudo,'base64');
      const r=a.estado==='obtido'?extrairAjustesEfd(bytes,a.uf,a.id,a.arquivo):{versao:'',linhas:[]};
      ajustes.push(...r.linhas);
      fontes.push({dados:efdAjusteFonte.esquema.parse({uf:a.uf,pacote:a.pacote,tabela_id:a.id,titulo:a.titulo,estado:a.estado,
        versao:r.versao,arquivo_fonte:a.arquivo,sha256:bytes.length?sha256(bytes):'',quantidade:String(r.linhas.length),url_fonte:url})});
    }
    return {tabelas:{efd_ajuste:ajustes,efd_ajuste_fonte:fontes},rejeitados:[]};
  }
};

export const manualEfdRr:DefinicaoManual<ReturnType<typeof efdAjusteManual.esquema.parse>>={
  tabela:efdAjusteManual,id:'manual-efd-ajuste-rr',nomeModelo:'efd-ajuste-rr',arquivo:'dados/manuais/efd-ajuste-rr.xlsx',
  validar:r=>efdAjusteManual.esquema.safeParse(r).success&&r.url_fonte.startsWith('https://')&&new URL(r.url_fonte).hostname.endsWith('.gov.br')?null:'UF, código, descrição ou URL oficial inválidos',
  instrucoes:['Transcreva somente a tabela 5.1.1 oficial de Roraima ou código com ato legal expresso. Informe vigência e ato; inicio repete vigencia_inicio. Não reutilize os códigos genéricos como estaduais.']
};
const manual=importadorManual(manualEfdRr);
export const importadorEfdManual:Importador={...manual,async extrair(b,ctx){
  const r=await manual.extrair(b,ctx);
  if(r.rejeitados.length)throw new Error(r.rejeitados[0]!.motivo);
  for(const l of r.tabelas.efd_ajuste_manual!)if(l.dados.inicio!==l.vigencia_inicio)throw new Error('RR: início de vigência divergente');
  return r;
}};
