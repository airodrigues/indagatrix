import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

export const RAIZES_GRUPO5 = ['icms', 'icms-st', 'gnre', 'darf', 'simples-nacional'] as const;
const ufs = 'ac al am ap ba ce df es go ma mg ms mt pa pb pe pi pr rj rn ro rr rs sc se sp to'.split(' ');
const slug = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ferramenta = /^(?:difal|icms-st\/simulador|simples-nacional\/calculadora-ibs-cbs)$/;

export function pertenceGrupo5(caminho: string): boolean {
  return caminho === 'difal' || (RAIZES_GRUPO5 as readonly string[]).includes(caminho.split('/')[0]!);
}

type Identidade = { colecao: string; destino: string; tipo: 'ficha' | 'índice' | 'complemento' };
function identidade(caminho: string, segmentos: Map<string, string>): Identidade {
  const [raiz, segundo = '', terceiro = '', quarto = ''] = caminho.split('/');
  const item = (colecao: string, destino = caminho, tipo: Identidade['tipo'] = 'ficha'): Identidade => ({ colecao, destino, tipo });
  if (!segundo) return item(raiz + '/índice', caminho, 'índice');
  if (raiz === 'darf' && /^\d{4}$/.test(segundo)) return item('darf');
  if (raiz === 'gnre') {
    if (segundo === 'receita' && /^\d{6}$/.test(terceiro)) return item('gnre/receita');
    if (ufs.includes(segundo) && !terceiro) return item('gnre/uf', caminho, 'índice');
    if (['detalhamento','produto','documento','campo'].includes(terceiro || segundo)) return item('gnre/domínios', caminho, 'complemento');
  }
  if (raiz === 'simples-nacional' && /^anexo-(?:i|ii|iii|iv|v)$/.test(segundo)) return item('simples-nacional/anexo');
  if (raiz === 'icms' && ufs.includes(segundo) && !terceiro) return item('icms/uf', caminho, 'índice');
  if (raiz === 'icms' && segundo === 'difal') return item('icms/difal', caminho, 'índice');
  if (raiz === 'icms' && ufs.includes(segundo) && ['interestadual','fcp','beneficios','portal'].includes(terceiro))
    return item('icms/' + terceiro, caminho, 'índice');
  if (raiz === 'icms-st') {
    if (segundo === 'mva') {
      if (terceiro === 'cest' && /^\d{7}$/.test(quarto)) return item('icms-st/mva', 'icms-st/mva/' + quarto);
      if (/^\d{7}$/.test(terceiro)) return item('icms-st/mva');
      if (ufs.includes(terceiro)) return item('icms-st/mva/uf', 'icms-st/mva/uf/' + terceiro, 'índice');
      if (terceiro === 'uf' && ufs.includes(quarto)) return item(caminho.includes('/segmento/') ? 'icms-st/uf-segmento' : 'icms-st/mva/uf', caminho, 'índice');
      if (!terceiro) return item('icms-st/mva/índice', caminho, 'índice');
    }
    if (segundo === 'segmento' && /^\d{2}$/.test(terceiro)) return item('icms-st/segmento', caminho, 'índice');
    const codigo = segmentos.get(segundo);
    if (codigo && !terceiro) return item('icms-st/segmento', 'icms-st/segmento/' + codigo, 'índice');
    if (codigo && ufs.includes(terceiro)) return item('icms-st/uf-segmento', `icms-st/mva/uf/${terceiro}/segmento/${codigo}`, 'índice');
  }
  return item(raiz + '/complementos', caminho, 'complemento');
}

function existeTabela(db: DatabaseSync, tabela: string) {
  return !!db.prepare('SELECT 1 FROM sqlite_master WHERE name = ?').get(tabela);
}

function estadosDarfs(db: DatabaseSync) {
  const estados = new Map<string,string>();
  if (!existeTabela(db,'darf_receita') || !existeTabela(db,'meta')) return estados;
  const hoje = (db.prepare("SELECT valor FROM meta WHERE chave='hoje'").get() as {valor:string}|undefined)?.valor;
  if (!hoje) return estados;
  const registros = db.prepare("SELECT codigo,inicio,fim FROM darf_receita WHERE visto_ate=''").all() as {codigo:string;inicio:string;fim:string}[];
  for (const [codigo,linhas] of Map.groupBy(registros,l=>l.codigo)) {
    // O encerramento só é comprovado se todas as redações têm fim declarado anterior à referência.
    const encerrado = linhas.every(l=>/^\d{4}-\d{2}-\d{2}$/.test(l.fim)&&l.fim<hoje);
    const futuro = linhas.every(l=>/^\d{4}-\d{2}-\d{2}$/.test(l.inicio)&&l.inicio>hoje);
    estados.set(codigo, encerrado ? 'código encerrado conforme fim declarado' : futuro ? 'código futuro conforme início declarado' : 'registro na base');
  }
  return estados;
}

function estadosMva(db: DatabaseSync) {
  if (!['cest','st_mercadoria','st_mva_item','st_mva_manual'].every(t=>existeTabela(db,t))) return undefined;
  const codigos = (sql:string) => new Set((db.prepare(sql).all() as {codigo:string}[]).map(l=>l.codigo));
  const catalogo=codigos('SELECT DISTINCT codigo FROM cest');
  const mercadorias=codigos("SELECT DISTINCT cest AS codigo FROM st_mercadoria WHERE cest<>''");
  const margem=codigos("SELECT DISTINCT cest AS codigo FROM st_mva_item WHERE cest<>'' UNION SELECT DISTINCT cest FROM st_mva_manual WHERE cest<>''");
  const referencias=new Set<string>();
  for (const {cests} of db.prepare("SELECT DISTINCT cests FROM st_mva_item WHERE cests<>''").all() as {cests:string}[]) {
    try {
      const lista:unknown=JSON.parse(cests);
      if (Array.isArray(lista)) for (const c of lista) if (typeof c==='string'&&/^\d{7}$/.test(c)) referencias.add(c);
    } catch { /* O campo original também pode conter texto documental. */ }
  }
  return (codigo:string) => margem.has(codigo) ? 'ocorrência documental de ST/MVA' :
    referencias.has(codigo) ? 'referência documental sem ocorrência individual' :
    catalogo.has(codigo)||mercadorias.has(codigo) ? 'CEST identificado, sem ocorrência individual de ST/MVA' :
    'sem registro identificado na base';
}

function dadosEstaduais(db: DatabaseSync): string[] {
  const tabelas = ['icms_interno', 'icms_interno_manual', 'icms_interestadual', 'icms_interno_fonte', 'fcp', 'fcp_manual',
    'fcp_portal', 'fcp_fonte', 'beneficio_estadual', 'beneficio_estadual_manual', 'st_mva_item', 'st_mva_manual',
    'st_mva_fonte', 'gnre_uf', 'gnre_receita_uf', 'simples_sublimite'];
  if (!tabelas.every(t => existeTabela(db, t))) return [];
  // Cada contagem é documental; os indicadores de cobertura vêm de tabelas próprias da fonte.
  const contagens = new Map(tabelas.filter(t => !t.endsWith('_fonte') && t !== 'gnre_uf').map(t => [
    t, new Map((db.prepare(`SELECT ${t === 'icms_interestadual' ? 'origem' : 'uf'} AS uf, count(*) AS n FROM ${t} WHERE visto_ate = '' GROUP BY uf`).all() as {uf:string;n:number}[]).map(r => [r.uf, r.n])),
  ]));
  const quantidade = (uf:string, ...ts:string[]) => ts.reduce((n,t) => n + (contagens.get(t)?.get(uf) ?? 0),0);
  const fonte = (t:string,campo:string,uf:string) => (db.prepare(`SELECT ${campo} AS valor FROM ${t} WHERE uf=? AND visto_ate='' ORDER BY visto_em DESC LIMIT 1`).get(uf) as {valor:string}|undefined)?.valor || 'sem fonte registrada';
  const linhas = ['### Dados e situação das fontes por UF (independentes da existência de página)', '',
    '| UF | ICMS interno | Cobertura ICMS | Interestadual | FCP legal | FCP Portal | Cobertura FCP | Benefícios | ST/MVA | PNST | Combustíveis | Fonte estadual ST | GNRE cadastros | GNRE situação | Sublimites |',
    '|---|---:|---|---:|---:|---:|---|---:|---:|---|---|---|---:|---|---:|'];
  for (const sigla of ufs) {
    const uf = sigla.toUpperCase();
    linhas.push('| ' + [uf, quantidade(uf,'icms_interno','icms_interno_manual'), fonte('icms_interno_fonte','cobertura',uf),
      quantidade(uf,'icms_interestadual'), quantidade(uf,'fcp','fcp_manual'), quantidade(uf,'fcp_portal'), fonte('fcp_fonte','cobertura',uf),
      quantidade(uf,'beneficio_estadual','beneficio_estadual_manual'), quantidade(uf,'st_mva_item','st_mva_manual'),
      fonte('st_mva_fonte','situacao_pnst',uf), fonte('st_mva_fonte','situacao_combustivel',uf), fonte('st_mva_fonte','situacao_estadual',uf),
      quantidade(uf,'gnre_receita_uf'), fonte('gnre_uf','situacao',uf), quantidade(uf,'simples_sublimite')].join(' | ') + ' |');
  }
  if (existeTabela(db,'st_segmento')) {
    const segmentos = (db.prepare("SELECT DISTINCT codigo FROM st_segmento WHERE visto_ate='' ORDER BY codigo").all() as {codigo:string}[]).map(r=>r.codigo);
    const ocorrencias = db.prepare(`SELECT uf,segmento,cest FROM st_mva_item WHERE visto_ate=''
      UNION SELECT uf,segmento,cest FROM st_mva_manual WHERE visto_ate=''`).all() as {uf:string;segmento:string;cest:string}[];
    const porUf = Map.groupBy(ocorrencias,l=>l.uf);
    linhas.push('', '### Matriz de segmentos ST por UF', '', '| UF | Segmentos do catálogo | Segmentos com ocorrência literal | Segmentos sem ocorrência literal | Segmentos com CEST para navegação |',
      '|---|---:|---:|---|---:|');
    for (const sigla of ufs) {
      const uf=sigla.toUpperCase(), itens=porUf.get(uf)??[];
      const observados = new Set(itens.map(l=>l.segmento));
      const porCest = new Set(itens.filter(l=>l.cest).map(l=>l.cest.slice(0,2)));
      const ausentes=segmentos.filter(s=>!observados.has(s));
      linhas.push(`| ${uf} | ${segmentos.length} | ${segmentos.length-ausentes.length} | ${ausentes.join(', ')||'nenhum'} | ${segmentos.filter(s=>porCest.has(s)).length} |`);
    }
  }
  if (existeTabela(db,'simples_anexo')) {
    const anexos = db.prepare("SELECT anexo,count(*) AS total,count(DISTINCT inicio) AS periodos FROM simples_anexo WHERE visto_ate='' GROUP BY anexo ORDER BY anexo").all() as {anexo:string;total:number;periodos:number}[];
    linhas.push('', '### Anexos do Simples Nacional na base', '', '| Anexo | Tabelas documentais | Inícios de vigência distintos |','|---|---:|---:|',
      ...['I','II','III','IV','V'].map(a=>{
        const item=anexos.find(l=>l.anexo===a);
        return `| ${a} | ${item?.total??0} | ${item?.periodos??0} |`;
      }));
  }
  return [...linhas,''];
}

export function verificarGrupo5(caminhos: Set<string>, dist: string, motivos: Map<string,string>, db?: DatabaseSync) {
  if (!caminhos.size) return { pendentes: 0, linhas: [] as string[] };
  const segmentos = new Map<string,string>();
  if (db && existeTabela(db,'st_segmento')) {
    const linhas = db.prepare("SELECT codigo, descricao FROM st_segmento WHERE visto_ate=''").all() as {codigo:string;descricao:string}[];
    // Uma denominação ambígua não autoriza uma associação.
    const porSlug = Map.groupBy(linhas, l => slug(l.descricao));
    for (const [nome, registros] of porSlug) if (new Set(registros.map(r=>r.codigo)).size === 1) segmentos.set(nome, registros[0]!.codigo);
  }
  const gerados = new Set<string>();
  for (const raiz of RAIZES_GRUPO5) {
    const pasta = join(dist, raiz);
    if (!existsSync(pasta)) continue;
    for (const f of readdirSync(pasta, {recursive:true,withFileTypes:true})) {
      if (f.isFile() && f.name === 'index.html') gerados.add([raiz, relative(pasta,f.parentPath).replaceAll('\\','/')].filter(Boolean).join('/'));
    }
  }
  const temDarfs = db && existeTabela(db,'darf_receita');
  const darfs = temDarfs ? estadosDarfs(db) : new Map<string,string>();
  const mvas = db ? estadosMva(db) : undefined;
  const detalhes: { origem:string; destino:string; situacao:string; colecao:string; tipo:Identidade['tipo']; coberto:boolean; justificado:boolean; dados:string }[] = [];
  const fora: string[] = [];
  for (const origem of [...caminhos].sort()) {
    if (ferramenta.test(origem)) { fora.push(origem); continue; }
    const {colecao,destino,tipo} = identidade(origem,segmentos);
    const coberto = gerados.has(destino);
    const motivo = motivos.get(origem);
    const justificado = !coberto && !!motivo;
    let situacao = coberto ? 'gerado' : 'destino não gerado';
    if (!coberto && colecao === 'icms-st/uf-segmento' && db && existeTabela(db,'st_mva_item') && existeTabela(db,'st_mva_manual')) {
      const partes = destino.split('/');
      const uf = partes[3]!.toUpperCase(), segmento = partes[5]!;
      const sql = "SELECT 1 FROM st_mva_item WHERE uf=? AND substr(cest,1,2)=? AND visto_ate='' UNION ALL SELECT 1 FROM st_mva_manual WHERE uf=? AND substr(cest,1,2)=? AND visto_ate='' LIMIT 1";
      if (!db.prepare(sql).get(uf,segmento,uf,segmento)) situacao = 'lacuna documental';
    }
    if (!coberto && colecao.endsWith('/complementos')) situacao = 'página complementar pendente';
    const dados = colecao === 'darf' && temDarfs
      ? darfs.get(destino.split('/')[1]!) ?? 'sem registro identificado na base'
      : colecao === 'icms-st/mva' && mvas ? mvas(destino.split('/').at(-1)!)
      : situacao === 'lacuna documental' ? 'sem ocorrência CEST no segmento e UF' : '';
    detalhes.push({ origem, destino, situacao:justificado?`justificado — ${motivo}`:situacao, colecao,tipo,coberto,justificado,dados });
  }
  const previstos = new Set(detalhes.map(d => d.destino));
  const continuacoes = [...gerados].filter(r => /\/pagina\/\d+$/.test(r));
  const extras = [...gerados].filter(r => !previstos.has(r) && !/\/pagina\/\d+$/.test(r));
  const extrasPorColecao = Map.groupBy(extras, r => identidade(r,segmentos).colecao);
  const grupos = Map.groupBy(detalhes,d=>d.colecao);
  const linhas = ['## Grupo 5: estaduais e arrecadação', '',
    'Contagem de destinos de consulta, índices e complementos do inventário. Uma rota gerada não comprova a existência de dados fiscais. As ferramentas da fase 2 ficam em lista própria.', '',
    '| Coleção | Cobertos | Ausentes | Extras | Justificados | Pendentes |','|---|---:|---:|---:|---:|---:|'];
  let pendentes=0;
  for (const colecao of [...new Set([...grupos.keys(),...extrasPorColecao.keys()])].sort()) {
    const itens=grupos.get(colecao)??[];
    const cobertos=itens.filter(d=>d.coberto).length, ausentes=itens.length-cobertos;
    const justificados=itens.filter(d=>d.justificado).length;
    pendentes+=ausentes-justificados;
    linhas.push(`| ${colecao} | ${cobertos} | ${ausentes} | ${extrasPorColecao.get(colecao)?.length??0} | ${justificados} | ${ausentes-justificados} |`);
  }
  linhas.push(`| **Total do Grupo 5** | ${detalhes.filter(d=>d.coberto).length} | ${detalhes.filter(d=>!d.coberto).length} | ${extras.length} | ${detalhes.filter(d=>d.justificado).length} | ${pendentes} |`, '',
    `Continuações paginadas: ${continuacoes.length}. Total de páginas geradas nas cinco seções: ${gerados.size}.`, '',
    '### Identidades e destinos do Grupo 5', '', '| Inventário | Destino canônico | Situação | Tipo | Estado documental |','|---|---|---|---|---|',
    ...detalhes.map(d=>`| /${d.origem} | /${d.destino} | ${d.situacao} | ${d.tipo} | ${d.dados} |`),'',
    '### Ferramentas reservadas para a fase 2', '', '| Rota | Situação |','|---|---|',
    ...fora.map(r=>`| /${r} | ferramenta fora do produto |`),'',
    '### Destinos adicionais (sem continuações)', '', ...extras.sort().map(r=>'- /'+r),'');
  if (darfs.size) {
    linhas.push('### Situação documental dos códigos DARF', '', '| Estado | Códigos na base |','|---|---:|',
      ...[...Map.groupBy([...darfs.values()],s=>s)].sort(([a],[b])=>a.localeCompare(b)).map(([estado,lista])=>`| ${estado} | ${lista.length} |`),'');
  }
  if (db) linhas.push(...dadosEstaduais(db));
  else linhas.push('Base SQLite não fornecida: a equivalência de segmentos e as situações documentais por UF não foram verificadas.','');
  return {pendentes,linhas};
}
