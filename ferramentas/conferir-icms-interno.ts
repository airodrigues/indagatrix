import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { load } from 'cheerio';
import { lerCsv, type Controle, efetivo } from '@indagatrix/nucleo';

const {values} = parseArgs({options:{portal:{type:'string'},dados:{type:'string',default:'dados'},
  saida:{type:'string',default:'saida/conferencia-icms-interno.json'},hoje:{type:'string',default:'2026-12-21'},
  regiao:{type:'string',default:'norte-centro-oeste'}}});
if (!values.portal) throw new Error('Informe --portal com o HTML oficial baixado');
const norteCentroOeste = {AC:'Acre',AM:'Amazonas',AP:'Amapá',PA:'Para',RO:'Rondônia',RR:'Roraima',TO:'Tocantins',DF:'Distrito Federal',GO:'Goiás',MS:'Mato Grosso do Sul',MT:'Mato Grosso'};
const nordeste = {AL:'Alagoas',BA:'Bahia',CE:'Ceará',MA:'Maranhão',PB:'Paraíba',PE:'Pernambuco',PI:'Piaui',RN:'Rio Grande do Norte',SE:'Sergipe'};
const sulSudeste = {ES:'Espírito Santo',MG:'Minas Gerais',RJ:'Rio de Janeiro',SP:'São Paulo',PR:'Paraná',RS:'Rio Grande do Sul',SC:'Santa Catarina'};
const regioes: Record<string, Record<string, string>> = {'norte-centro-oeste':norteCentroOeste,nordeste,'sul-sudeste':sulSudeste,todas:{...norteCentroOeste,...nordeste,...sulSudeste}};
const ufs = regioes[values.regiao!];
if (!ufs) throw new Error('Região desconhecida');
const $ = load(readFileSync(values.portal,'utf8'));
const quadro = $('table').filter((_i,el)=>$(el).find('tr').first().text().trim()==='UF');
if (quadro.length !== 1) throw new Error('Quadro por UF do Portal DIFAL não identificado');
const rows = quadro.children('tbody').children('tr').toArray();
const erros: string[] = [];
const resumo = [];
for (const [uf,nome] of Object.entries(ufs)) {
  const indice = rows.findIndex(tr=>$(tr).children('td').last().text().trim()===nome);
  if (indice < 0) throw new Error(`UF não encontrada no portal: ${uf}`);
  const tr = $(rows[indice+1]).find('table').first().children('tbody').children('tr').toArray();
  const portal = [];
  for(let i=0;i<tr.length;i+=2) {
    const descricao = $(tr[i]).children('td').last().text().trim();
    const dados = Object.fromEntries($(tr[i+1]).find('tr').toArray().map(t => $(t).children('td').map((_i,td) => $(td).text().replace(/\s+/g,' ').trim()).get()).filter(c=>c.length===2));
    portal.push({descricao,aliquota:dados['Alíquota interna']??'',data:dados['Data da atualização']??'',observacao:dados.Observação??'',classificacao:dados['NCM/SH (se aplicável)']??''});
  }
  const candidatasModal = portal.filter(r=>/regra geral|alíquota modal|^demais mercadorias$|^demais operações e prestações de serviço$|^alíquota padrão para operações ou prestações internas$/i.test(r.descricao));
  // PI publica três períodos explícitos da modal; selecione o aplicável à data.
  const modalPortal = uf === 'PI' ? candidatasModal.find(r=>{
    if (r.descricao.includes('01/04/2025')) return values.hoje >= '2025-04-01';
    if (r.descricao.includes('08/03/2023')) return values.hoje >= '2023-03-08' && values.hoje <= '2025-03-31';
    return values.hoje <= '2023-03-07';
  }) : candidatasModal[0];
  if(!modalPortal) throw new Error(`Modal ausente no portal: ${uf}`);
  const r = lerCsv(join(values.dados,`icms_interno-${uf.toLowerCase()}.csv`)).filter(l=>!l.visto_ate);
  const fontes = lerCsv(join(values.dados,`icms_interno_fonte-${uf.toLowerCase()}.csv`)).filter(l=>!l.visto_ate);
  const vigentes = r.filter(l=>{const e=efetivo(l as Controle);return e.inicio<=values.hoje&&(!e.fim||e.fim>=values.hoje);});
  const modais=vigentes.filter(l=>l.tipo==='modal');
  if (modais.length!==1) erros.push(`${uf}: esperada uma única modal vigente, obtidas ${modais.length}`);
  if (fontes.length!==1||fontes[0]?.uf!==uf||!fontes[0]?.url_ricms||!fontes[0]?.url_sintegra) erros.push(`${uf}: referências incompletas`);
  if (r.some(l=>l.uf!==uf||!l.ato||!l.dispositivo||!l.url_fonte||l.inicio!==l.vigencia_inicio||l.fim!==l.vigencia_fim)) erros.push(`${uf}: origem ou vigência inconsistente`);
  if (new Set(r.map(l=>l.chave)).size!==r.length) erros.push(`${uf}: chaves abertas duplicadas`);
  const modal=modais[0];
  const percentualPortal=modalPortal.aliquota.replace('%','').replace(',','.').trim();
  const coincidePortal = !!modal?.aliquota && /^\d+(?:\.\d+)?$/.test(percentualPortal) &&
    Number(modal.aliquota) === Number(percentualPortal);
  const candidatasNcm = vigentes.filter(l=>l.ncm_fonte);
  const sobreposicoes = candidatasNcm.flatMap((a,i)=>candidatasNcm.slice(i+1).filter(b=>a.ncm_fonte===b.ncm_fonte).map(b=>({codigo:a.ncm_fonte,hipoteses:[a.codigo,b.codigo]})));
  resumo.push({uf,modal:modal?.aliquota??'',atoModal:modal?.ato??'',inicioModal:modal?.inicio??'',portalModal:modalPortal,
    coincidePortal,portalRegistros:portal.length,registros:r.length,vigentes:vigentes.length,
    historicos:r.filter(l=>l.fim&&l.fim<values.hoje).length,futuros:r.filter(l=>l.inicio&&l.inicio>values.hoje).length,
    semInicioDeclarado:r.filter(l=>!l.inicio).length,ncmExpresso:r.filter(l=>l.ncm_fonte).length,isencoes:r.filter(l=>l.natureza==='isencao').length,
    sobreposicoesClassificacaoLiteral:sobreposicoes,cobertura:fontes[0]?.cobertura,pendencias:fontes[0]?.pendencias,portal});
}
const relatorio={data:values.hoje,ufs:resumo,erros};
mkdirSync(dirname(values.saida),{recursive:true});
writeFileSync(values.saida,JSON.stringify(relatorio,null,2)+'\n','utf8');
console.table(resumo.map(({uf,modal,portalModal,coincidePortal,registros,vigentes,historicos,futuros,ncmExpresso})=>({uf,modal,portal:portalModal.aliquota,coincidePortal,registros,vigentes,historicos,futuros,ncmExpresso})));
console.log(`${resumo.length} UFs, ${resumo.reduce((s,l)=>s+l.registros,0)} registros, ${erros.length} erros estruturais`);
if(erros.length)process.exitCode=1;
