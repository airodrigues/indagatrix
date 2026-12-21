import { reinfPublicacao,reinfItem,reinfAlteracao } from '@indagatrix/tabelas';
import type { Data } from '@indagatrix/nucleo';
import { baixarUrl,sha256 } from '../bruto.ts';
import { dataIso,lerXlsx,lerZip,linhas } from '../util.ts';
import type { Importador } from '../tipos.ts';

const base='https://www.gov.br/sped/pt-br/assuntos/escrituracoes-digitais/efd-reinf/documento-tecnicos/versao-atual';
const indice=base+'/tabelas';
const notas=base+'/notas-tecnicas-e-orientativas/notas-tecnicas';
const publicacoes=[
  {arquivo:'reinf-2025-09-30.zip',edicao:'2025-09-30',tipo:'zip',url:indice+'/tabelas-30092025/@@download/file'},
  {arquivo:'reinf-2026-01-15.zip',edicao:'2026-01-15',tipo:'zip',url:indice+'/tabelas-15012026/@@download/file'},
  {arquivo:'reinf-tabela01.xlsx',edicao:'editavel',tipo:'xlsx',url:indice+'/tabela-01/@@download/file'},
  {arquivo:'reinf-anexo.xlsx',edicao:'editavel',tipo:'xlsx',url:indice+'/tabela-anexo-i-mor/@@download/file'},
  {arquivo:'reinf-nt01.pdf',edicao:'nt01-2026',tipo:'pdf',url:notas+'/1-2026/@@download/file'},
  {arquivo:'reinf-nt02.pdf',edicao:'nt02-2026',tipo:'pdf',url:notas+'/nt-2-2026/@@download/file'},
  {arquivo:'reinf-nt03.pdf',edicao:'nt03-2026',tipo:'pdf',url:notas+'/3-2026/@@download/file'},
  {arquivo:'reinf-nt04.pdf',edicao:'nt04-2026',tipo:'pdf',url:notas+'/nota-tecnica-efd-reinf-4-2026.pdf/@@download/file'},
] as const;
const normalizar=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');

export function extrairLinhasReinf(matriz:string[][],edicao:string,tabela:string,arquivo_fonte:string,aba:string,url_fonte:string){
  const [cab,...registros]=matriz;
  if(!cab)throw new Error('Reinf: cabeçalho ausente');
  const pos=cab.map(normalizar);
  const localizar=(...nomes:string[])=>pos.findIndex(c=>nomes.map(normalizar).includes(c));
  const cod=localizar('Cód. da natureza do rendimento','CodNatRend');
  const desc=localizar('Natureza de rendimento','NaturezaRendimento');
  const receita=localizar('Código de receita');
  if(cod<0||desc<0||(tabela!=='01'&&receita<0))throw new Error(`Reinf: cabeçalho desconhecido ${arquivo_fonte} ${aba}`);
  function data(v:string):Data|undefined{
    if(!v)return undefined;
    const iso=dataIso(v);
    if(!iso||!Number.isFinite(Date.parse(iso))||new Date(iso).toISOString().slice(0,10)!==iso)throw new Error(`Reinf: data inválida ${v}`);
    return iso as Data;
  }
  return registros.flatMap((r,i)=>{
    if(!r.some(Boolean))return [];
    const campo=(...n:string[])=>r[localizar(...n)]??'';
    const inicio_fonte=campo('Início da vigência'),fim_fonte=campo('Fim da vigência');
    const dados=reinfItem.esquema.parse({edicao,tabela,codigo:r[cod],descricao:r[desc],grupo:campo('Grupo'),
      codigo_receita:r[receita]??'',tributo:campo('Tributo'),exterior:campo('Residência fiscal no exterior','Tributacao no Exterior'),
      classificacao_85:campo('Classificação tributária 85'),periodo_apuracao:campo('Período de apuração','Frequencia Apuracao'),
      inicio_fonte,fim_fonte,arquivo_fonte,aba,linha_fonte:String(i+2),
      dados_fonte:JSON.stringify(cab.map((c,j)=>[c,r[j]??''])),url_fonte});
    return [{dados,vigencia_inicio:data(inicio_fonte),vigencia_fim:data(fim_fonte)}];
  });
}

// Transcrição da NT 04/2026, páginas 1 e 2, conferida com o PDF identificado pelo hash.
const judicial='Decorrente de Decisão da Justiça dos Estados/Distrito Federal pagos por Estados/Municípios com IRRF pertencente à União';
const plataformas='Importâncias a título de comissões, corretagens e demais remunerações pagas ou creditadas por pessoas jurídicas a plataformas digitais pela representação comercial ou pela mediação na realização de negócios civis e comerciais';
const cabNatureza=['Grupo','Cód. da natureza do rendimento','Natureza de rendimento','FCI','13o','RRA','Deduções','Rendim. isento','País exterior PF','País exterior PJ','Declarante','Tributo','Início da Vigência','Fim da Vigência'];
const cabEvento=['Cód. da natureza do rendimento','Natureza de rendimento'];
const fimEvento=['Código de receita','Período de apuração','Início da vigência','Fim da vigência'];
const nt04=[
  {tabela:'01',pagina:'1',matriz:[cabNatureza,
    ['Grupo 11 - Rendimento decorrente de Decisão Judicial','11009',judicial,'Não','Sim','Sim','1, 2, 3, 4, 5, 7, 8','1, 6, 10, 99','F','F','PF/PJ','IR','01/01/2024',''],
    ['Grupo 20 - Rendimentos a Pessoa Jurídica – Retenção no recebimento','20011',plataformas,'Não','Não','Não','','','N/A','N','PJ','IR','01/10/2026','']]},
  {tabela:'R-4010',pagina:'1',matriz:[[...cabEvento,'Residência fiscal no exterior','Tributo',...fimEvento],
    ['11009',judicial,'Sim','IRPF','047305','Diário','01/01/2024',''],
    ['11009',judicial,'Não','RRA','188904','Mensal','01/01/2024',''],
    ['11009',judicial,'Não','IRPF','189502','Mensal','01/01/2024','']]},
  {tabela:'R-4020',pagina:'1',matriz:[[...cabEvento,'Residência fiscal no exterior','Tributo','Classificação tributária 85',...fimEvento],
    ['11009',judicial,'Sim','IRPJ','N/A','047305','Diário','01/01/2024',''],
    ['11009',judicial,'Não','IRPJ','N/A','189502','Mensal','01/01/2024','']]},
  {tabela:'R-4080',pagina:'2',matriz:[[...cabEvento,...fimEvento],['20011',plataformas,'804507','Mensal','01/10/2026','']]},
];
const isencao12='12 - Lucros e dividendos distribuídos nos termos do § 3º do art. 6º-A da Lei nº 9.250/1995';
const nt02=[
  {tabela:'R-4010',codigo:'',campo:'tpIsencao',operacao:'inclusao',valor:isencao12,vigencia_fonte:'',pagina:'1'},
  {tabela:'01',codigo:'10001',campo:'Rendim. isento',operacao:'exclusao',valor:'5 - Valores pagos a titular ou sócio de microempresa ou empresa de pequeno porte, exceto pró-labore, alugueis e serviços prestados',vigencia_fonte:'05/2026',pagina:'1'},
  {tabela:'01',codigo:'12001',campo:'Rendim. isento',operacao:'inclusao',valor:isencao12,vigencia_fonte:'01/2026',pagina:'2'},
];
const hashesNotas:Record<string,string>={
  'nt02-2026':'5e39d987baa08ee86e1cc7969ae50242f13bbab475ccb23c1564b44aaedf694b',
  'nt04-2026':'b134a322cc903b450d69b035dd37161bacdd69e9924ee4904b788deb2d226da5',
};

export const importadorReinf:Importador={
  id:'reinf-tabelas',nome:'EFD-Reinf — Natureza de rendimentos e códigos de receita',orgao:'SPED',url:indice,formato:'zip/xlsx/pdf',
  ondeRoda:'local',tabelas:[reinfPublicacao,reinfItem,reinfAlteracao],fixtureOpcional:true,
  async baixar(ctx){
    const arquivos=[];
    for(const p of publicacoes){
      const b=await baixarUrl(ctx.fetch,p.url,{extensao:p.tipo});
      ctx.guardarBrutoAuxiliar?.('reinf-tabelas',sha256(b.bytes),b);
      arquivos.push({arquivo:p.arquivo,conteudo:Buffer.from(b.bytes).toString('base64')});
    }
    return {bytes:Buffer.from(JSON.stringify(arquivos)),url:indice,extensao:'json'};
  },
  async extrair(b){
    const arquivos=JSON.parse(Buffer.from(b.bytes).toString('utf8')) as {arquivo:string;conteudo:string}[];
    const fontes=[],itens=[],alteracoes=[];
    if(arquivos.length!==publicacoes.length)throw new Error('Reinf: publicações incompletas');
    for(const p of publicacoes){
      const a=arquivos.find(x=>x.arquivo===p.arquivo);
      if(!a)throw new Error(`Reinf: arquivo ausente ${p.arquivo}`);
      const bytes=Buffer.from(a.conteudo,'base64'),hash=sha256(bytes);
      fontes.push({dados:reinfPublicacao.esquema.parse({edicao:p.edicao,versao:p.arquivo==='reinf-anexo.xlsx'?'2.1.2.1':'2.1.2',tipo:p.tipo,arquivo_fonte:p.arquivo,sha256:hash,url_fonte:p.url})});
      if(p.tipo==='pdf'){
        if(hashesNotas[p.edicao]&&hash!==hashesNotas[p.edicao])throw new Error(`Reinf: ${p.edicao} mudou; conferir transcrição`);
        if(p.edicao==='nt02-2026')alteracoes.push(...nt02.map(r=>({dados:reinfAlteracao.esquema.parse({...r,nota:p.edicao,url_fonte:p.url})})));
        if(p.edicao==='nt04-2026')for(const t of nt04)itens.push(...extrairLinhasReinf(t.matriz,p.edicao,t.tabela,p.arquivo,`página ${t.pagina}`,p.url));
        continue;
      }
      const planilhas=p.tipo==='zip'?[...lerZip(bytes)].filter(([n])=>n.toLowerCase().endsWith('.xlsx')):[[p.arquivo,bytes] as const];
      if(p.tipo==='zip'&&planilhas.length!==5)throw new Error('Reinf: pacote de tabelas incompleto');
      for(const [nome,conteudo] of planilhas){
        const wb=await lerXlsx(conteudo);
        for(const ws of wb.worksheets){
          const evento=/R-(40[1248]0)/.exec(nome)?.[1]??(/^40[1248]0$/.test(ws.name)?ws.name:'');
          const tabela=evento?`R-${evento}`:'01';
          if(!evento&&!/Tabela 01|tabela01/i.test(nome))throw new Error(`Reinf: tabela desconhecida ${nome}`);
          itens.push(...extrairLinhasReinf(linhas(ws),p.edicao,tabela,nome,ws.name,p.url));
        }
      }
    }
    return {tabelas:{reinf_publicacao:fontes,reinf_item:itens,reinf_alteracao:alteracoes},rejeitados:[]};
  }
};
