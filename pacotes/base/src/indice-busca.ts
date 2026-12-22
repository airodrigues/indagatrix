import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { LIMITE, LOTE, PARTE, codigoBusca, codigosDoResultado, formatoCodigoBusca,termos, type Resultado } from '@indagatrix/nucleo/busca';
import { catalogoDocumental,limiteFichaDocumental } from './documentos.ts';
import { SQL_DARF, resumoDarf, type LinhaDarf } from './darf.ts';
import { LIMITE_ICMS, registrosIcms, rotasIcms, UFS_ICMS } from './icms.ts';
import { cestsStBase, rotasStBase, segmentosStBase } from './icms-st.ts';
import { ANEXOS_SIMPLES, caminhoAnexoSimples, caminhoReceitaGnre, receitasGnreBase, ROTA_ALIQUOTAS_IBS_CBS } from './arrecadacao.ts';
import { caminhoOperacao, GRUPOS_FICHAS, sqlOperacoes } from './operacoes.ts';
import { ALIASES_ISS, CIDADES_MUNICIPAIS, SQL_CODIGOS_MUNICIPAIS, SQL_MUNICIPIOS, baseMunicipal, caminhoCodigoMunicipal, caminhoIss, type MunicipioPublico, type CodigoMunicipalPublico } from './municipios.ts';
export { normalizar, radical } from '@indagatrix/nucleo/busca';

// Uma entrada por destino. Nas fichas com vários itens, todas as descrições participam da busca.
const fontes = [
  ['NCM', 'ncm', 'SELECT codigo c, descricao d FROM ncm_vigente WHERE length(codigo) = 8'],
  ['CEST', 'cest', 'SELECT codigo c, descricao d FROM cest_vigente'],
  ['Seção', 'secao', 'SELECT numero c, descricao d FROM secao_vigente'],
  ['Capítulo', 'ncm/capitulo', 'SELECT codigo c, descricao d FROM ncm_vigente WHERE length(codigo) = 2'],
  ['LESSIN', 'lessin', 'SELECT ncm c, descricao d FROM lessin_vigente'],
  ['Produção nacional', 'producao-nacional', 'SELECT ncm c, descricao d FROM producao_nacional_vigente'],
  ['Regime tarifário', 'regime-tarifario', 'SELECT anexo c, descricao d FROM regime_tarifario_vigente'],
  ['Duimp', 'duimp', 'SELECT codigo c, nome d FROM atributo_duimp_vigente'],
  ['Correlação NCM', 'correlacao-ncm', "SELECT ncm_novo c, observacao d FROM correlacao_ncm_vigente WHERE ncm_novo <> ''"],
  ['Antidumping', 'antidumping', 'SELECT id c, produto d FROM antidumping_vigente'],
  ['Medicamento', 'medicamentos', "SELECT ggrem c, produto || ' — ' || apresentacao d FROM medicamento_vigente"],
  ['NESH', 'nesh', 'SELECT posicao c, texto d FROM nesh_vigente'],
  ['PIS/COFINS monofásico', 'monofasico', "SELECT ncm_prefixo c, regime || ' ' || lei || ' ' || artigo d FROM monofasico_ncm_vigente"],
  ['Zona Franca de Manaus', 'zona-franca', 'SELECT ncm c, tratamento d FROM zfm_vigente'],
] as const;

export function gerarIndice(db: DatabaseSync, destino: string): { arquivos: number; bytes: number } {
  const fichas = new Map<string, Resultado & { palavras: Set<string> }>();
  const incluir = (c: string, t: string, d: string, u: string, texto = '') => {
    fichas.set(u, { c, t, d: d.length > 90 ? d.slice(0, 89) + '…' : d, u, palavras: new Set(termos(`${c} ${t} ${d} ${texto}`)) });
  };
  for (const r of rotasIcms(db)) {
    const linhas = r.tipo === 'inicio' ? [] : registrosIcms(db, r.tipo, r.uf).slice((r.pagina - 1) * LIMITE_ICMS, r.pagina * LIMITE_ICMS);
    incluir(r.uf || 'ICMS', r.tipo === 'inicio' ? 'ICMS' : r.titulo, r.pagina === 1 ? r.titulo : `${r.titulo} — página ${r.pagina}`, r.caminho,
      linhas.map(l => `${l.descricao} ${l.condicao} ${l.ato} ${l.referencia} ${l.cbenef} ${l.csts}`).join(' '));
  }
  const cestsSt = new Map(cestsStBase(db).map(c => [c.codigo, c.descricao]));
  const segmentosSt = new Map(segmentosStBase(db).map(s => [s.codigo, s.descricao]));
  const ufsCest = Map.groupBy(db.prepare(`SELECT DISTINCT cest, uf FROM (
      SELECT cest, uf FROM st_mva_item WHERE visto_ate = '' AND cest <> ''
      UNION SELECT cest, uf FROM st_mva_manual WHERE visto_ate = '' AND cest <> '')`).all() as {cest:string;uf:string}[], l => l.cest);
  for (const r of rotasStBase(db).filter(r => r.pagina === 1)) {
    const codigo = r.codigo || 'ICMS-ST';
    const descricao = r.tipo === 'cest' ? cestsSt.get(codigo) : r.tipo === 'segmento' || r.tipo === 'uf-segmento' ? segmentosSt.get(codigo) : undefined;
    incluir(codigo, 'ICMS-ST MVA', descricao || (r.tipo === 'uf' ? r.codigo : 'Substituição tributária e margens de valor agregado'), r.caminho,
      [r.uf, ...(ufsCest.get(codigo) ?? []).map(x => x.uf)].filter(Boolean).join(' '));
  }
  incluir('GNRE', 'GNRE', 'Guia Nacional de Recolhimento de Tributos Estaduais', '/gnre/');
  for (const uf of UFS_ICMS) incluir(uf, 'GNRE por UF', uf, `/gnre/${uf.toLowerCase()}`);
  for (const r of receitasGnreBase(db)) incluir(r.codigo, 'GNRE', r.descricao, caminhoReceitaGnre(r.codigo));
  incluir('Simples', 'Simples Nacional', 'Anexos e sublimites', '/simples-nacional/');
  for (const a of ANEXOS_SIMPLES) incluir(a.codigo, 'Simples Nacional', `Anexo ${a.codigo} — ${a.nome}`, caminhoAnexoSimples(a.codigo));
  incluir('IBS CBS', 'IBS CBS', 'Alíquotas e transição da Reforma Tributária', ROTA_ALIQUOTAS_IBS_CBS);
  for (const [t, rota, sql] of fontes) {
    for (const { c, d } of db.prepare(sql + ' ORDER BY c, d').iterate() as Iterable<{ c: string; d: string }>) {
      const u = `/${rota}/${c}`;
      const ficha = fichas.get(u) ?? { c, t, d: d.length > 90 ? d.slice(0, 89) + '…' : d, u, palavras: new Set<string>() };
      for (const termo of termos(d)) ficha.palavras.add(termo);
      if (!/^\d+$/.test(c)) for (const termo of termos(c)) ficha.palavras.add(termo);
      fichas.set(u, ficha);
    }
  }
  // Um destino por código DARF, incluindo termos de redações extintas e a
  // representação numérica fornecida pelo SIEF quando os zeros são omitidos.
  for(const [c,linhas] of Map.groupBy(db.prepare(SQL_DARF).all('','') as unknown as LinhaDarf[], l=>l.codigo)) {
    const u=`/darf/${c}`, d=resumoDarf(linhas).nome;
    const palavras=new Set(termos(`DARF ${c} ${linhas.map(l=>`${l.codigo_fonte} ${l.nome}`).join(' ')}`));
    const codigosAlternativos=[...new Set(linhas.map(l=>codigoBusca(l.codigo_fonte)).filter(x=>x!==c))];
    fichas.set(u,{c,t:'DARF',d:d.length>90?d.slice(0,89)+'…':d,u,palavras,...(codigosAlternativos.length?{codigosAlternativos}:{})});
  }
  // O Grupo 2 tem fichas de normas futuras e históricas, inclusive as do IS 2027.
  for (const g of GRUPOS_FICHAS) {
    for (const { codigo_rota: c, descricao_rota: d, codigo, codigo_fonte } of db.prepare(sqlOperacoes(g)).iterate() as Iterable<{ codigo_rota: string; descricao_rota: string; codigo?: string; codigo_fonte?: string }>) {
      const u = caminhoOperacao(g, c);
      const ficha: Resultado & { palavras: Set<string> } = fichas.get(u) ?? { c, t: g.nome, d: d.length > 90 ? d.slice(0, 89) + '…' : d, u, palavras: new Set<string>() };
      for (const termo of termos(`${c} ${g.nome} ${d}`)) ficha.palavras.add(termo);
      // LC 116 preserva o zero nas chaves internas; cTribNac publica também a forma numérica da célula.
      const alternativo = g.rota === 'lc116' ? codigo : g.rota === 'ctribnac' ? codigo_fonte : undefined;
      if (alternativo && codigoBusca(alternativo) !== codigoBusca(c)) {
        ficha.codigosAlternativos = [...new Set([...(ficha.codigosAlternativos ?? []), codigoBusca(alternativo)])];
        ficha.palavras.add(codigoBusca(alternativo));
      }
      fichas.set(u, ficha);
    }
  }
  for (const { codigo, titulo } of db.prepare('SELECT codigo, titulo FROM cbo_sinonimo_vigente').iterate() as Iterable<{ codigo: string; titulo: string }>) {
    const ficha = fichas.get(`/cbo/${codigo}`);
    if (ficha) for (const t of termos(titulo)) ficha.palavras.add(t);
  }
  for (const { codigo, atividades } of db.prepare("SELECT codigo, atividades FROM cnae_vigente WHERE atividades <> ''").iterate() as Iterable<{ codigo: string; atividades: string }>) {
    const ficha = fichas.get(`/cnae/${codigo.toLowerCase()}`);
    if (ficha) for (const titulo of JSON.parse(atividades) as string[]) for (const t of termos(titulo)) ficha.palavras.add(t);
  }
  const ufs = new Map<string, MunicipioPublico>();
  for (const municipio of db.prepare(SQL_MUNICIPIOS).iterate() as Iterable<MunicipioPublico>) {
    const c = municipio.codigo_ibge;
    const u = caminhoIss(municipio);
    const d = `${municipio.nome} — ${municipio.uf}`;
    fichas.set(u, { c, t: 'ISS por município', d, u, palavras: new Set(termos(`ISS ${municipio.nome} ${municipio.uf} ${c} ${ALIASES_ISS[c] ?? ''}`)) });
    ufs.set(municipio.uf, municipio);
  }
  for (const [uf, municipio] of ufs) {
    const c = municipio.codigo_ibge.slice(0, 2);
    const u = `/iss/${uf.toLowerCase()}`;
    const d = municipio.nome_uf;
    fichas.set(u, { c, t: 'ISS por UF', d, u, palavras: new Set(termos(`ISS ${uf} ${d} ${c}`)) });
  }
  const porCidade = Map.groupBy(db.prepare(SQL_CODIGOS_MUNICIPAIS).all() as unknown as CodigoMunicipalPublico[], l => l.codigo_ibge);
  for (const cidade of CIDADES_MUNICIPAIS) {
    const u = baseMunicipal(cidade);
    const t = cidade.colecao === 'ctiss' ? 'CTISS' : 'Código de serviço';
    fichas.set(u, { c: cidade.ibge, t, d: cidade.nome, u, palavras: new Set(termos(`${t} ${cidade.nome} ${cidade.ibge}`)) });
    const grupos = Map.groupBy(porCidade.get(cidade.ibge) ?? [], l => l.codigo);
    for (const [indice, [codigo, registros]] of [...grupos].entries()) {
      const u = caminhoCodigoMunicipal(cidade, codigo, indice);
      const d = registros[0]!.descricao;
      const palavras = new Set(termos(`${t} ${cidade.nome} ${codigo} ${registros.map(l => l.descricao).join(' ')}`));
      fichas.set(u, { c: codigo, t: `${t} ${cidade.nome}`, d: d.length > 90 ? d.slice(0, 89) + '…' : d, u, palavras });
    }
  }
  const documentos=catalogoDocumental(db);
  for(const f of documentos.fichas.values()){
    const g=documentos.colecoes.get(f.grupo)!;
    const c=f.codigo,t=g.titulo,u=f.caminho;
    const d=(f.descricao||f.titulo).replace(/\s+/g,' ');
    const palavras=new Set(termos(`${c} ${t} ${u} ${f.grupo==='/nfe/rejeicoes'?'nfe nfce NF-e NFC-e rejeição':''}`));
    for(const s of new Set(f.textos))for(const palavra of termos(s))palavras.add(palavra);
    fichas.set(u,{c,t,d:d.length>90?d.slice(0,89)+'…':d,u,palavras});
  }
  // Os ajustes por UF usam o registro ancorado na página da tabela, sem multiplicar HTMLs por código.
  const ajustes=new Map<string,{codigo:string;descricao:string;uf:string}>();
  for(const tabela of ['efd_ajuste','efd_ajuste_manual']){
    if(!db.prepare("SELECT 1 FROM sqlite_master WHERE name=?").get(tabela))continue;
    for(const l of db.prepare(`SELECT rowid id,codigo,descricao,uf FROM ${tabela}`).iterate() as Iterable<{id:number;codigo:string;descricao:string;uf:string}>)
      ajustes.set(`${tabela}/${l.id}`,l);
  }
  const ajustesVistos=new Set<string>();
  for(const f of documentos.colecoes.get('/efd-icms-ipi')?.fichas??[]){
    for(const [i,ref] of f.registros.entries()){
      const l=ajustes.get(`${ref.tabela}/${ref.id}`);
      if(!l||ajustesVistos.has(`${l.uf}/${l.codigo}`))continue;
      ajustesVistos.add(`${l.uf}/${l.codigo}`);
      const pagina=Math.floor(i/limiteFichaDocumental(f.grupo))+1;
      const u=f.caminho+(pagina>1?`/pagina/${pagina}`:'')+'#ajuste-'+l.codigo.toLowerCase();
      const t=`EFD ICMS/IPI — ${l.uf}`;
      fichas.set(u,{c:l.codigo,t,d:l.descricao.slice(0,90),u,palavras:new Set(termos(`${t} ${l.codigo} ${l.descricao}`))});
    }
  }
  // Os catálogos centrais precisam aparecer mesmo quando uma sigla ocorre em muitas regras DF-e.
  const prioridade = (f: Resultado) => f.t === 'NCM' ? 0 : f.t === 'CEST' ? 1 :
    /^\/icms\/[a-z]{2}$/.test(f.u) || f.u === ROTA_ALIQUOTAS_IBS_CBS || f.u.startsWith('/simples-nacional/anexo-') ? 2 : 3;
  const ordenadas = [...fichas.values()].sort((a, b) =>
    prioridade(a) - prioridade(b) || a.c.localeCompare(b.c, 'pt-BR', { numeric: true }));
  const docs: Resultado[] = [];
  const codigos = new Map<string, Resultado[]>();
  const texto = new Map<string, Map<string, number[]>>();
  for (const { palavras, ...doc } of ordenadas) {
    const id = docs.push(doc) - 1;
    if (formatoCodigoBusca(doc.c)) {
      const chaves = codigosDoResultado(doc);
      for (const inicial of new Set(chaves.map(c => c.charAt(0)))) {
        const primeiros = codigos.get(inicial) ?? [];
        if (chaves.includes(inicial)) primeiros.unshift(doc);
        else if (primeiros.length < LIMITE) primeiros.push(doc);
        codigos.set(inicial, primeiros);
      }
      for (const prefixo of new Set(chaves.filter(c => c.length > 1).map(c => c.slice(0, 2)))) {
        const lista = codigos.get(prefixo) ?? [];
        lista.push(doc);
        codigos.set(prefixo, lista);
      }
    }
    for (const palavra of palavras) {
      const prefixo = palavra.slice(0, 3);
      const fatia = texto.get(prefixo) ?? new Map<string, number[]>();
      const ids = fatia.get(palavra) ?? [];
      ids.push(id);
      fatia.set(palavra, ids);
      texto.set(prefixo, fatia);
    }
  }

  let arquivos = 0, bytes = 0;
  for (const pasta of ['docs', 'codigo', 'texto']) {
    const dir = join(destino, pasta);
    mkdirSync(dir, { recursive: true });
    for (const nome of readdirSync(dir)) if (nome.endsWith('.json')) unlinkSync(join(dir, nome));
  }
  function salvar(nome: string, dados: unknown) {
    const json = JSON.stringify(dados);
    writeFileSync(join(destino, nome + '.json'), json, 'utf8');
    arquivos++;
    bytes += Buffer.byteLength(json);
  }
  for (let i = 0; i < docs.length; i += LOTE) salvar('docs/' + i / LOTE, docs.slice(i, i + LOTE));
  // Consultas esparsas podem atingir quase todos os lotes, mesmo com só 50 resultados.
  if (docs.length > LOTE) {
    for (let i = 0; i < docs.length; i += PARTE) salvar('docs/p' + i / PARTE, docs.slice(i, i + PARTE));
  }
  function salvarCodigos(prefixo: string, lista: Resultado[]) {
    const arquivo = 'codigo/' + prefixo;
    // Reserva espaço para as fatias anteriores e os cabeçalhos mesmo sem compressão.
    if (Buffer.byteLength(JSON.stringify(lista)) <= 250_000) {
      salvar(arquivo, lista);
      return;
    }
    const resumo = [...lista].sort((a, b) => Number(codigosDoResultado(b).includes(prefixo)) - Number(codigosDoResultado(a).includes(prefixo))).slice(0, LIMITE);
    salvar(arquivo, [{ ...resumo[0], subdividido: true }, ...resumo.slice(1)]);
    const grupos = new Map<string, Resultado[]>();
    for (const doc of lista) {
      for (const p of new Set(codigosDoResultado(doc).filter(c => c.startsWith(prefixo)).map(c => c.slice(0, prefixo.length + 1)))) {
        const itens = grupos.get(p) ?? [];
        itens.push(doc);
        grupos.set(p, itens);
      }
    }
    for (const [p, itens] of grupos) if (p !== prefixo) salvarCodigos(p, itens);
  }
  for (const [prefixo, lista] of codigos) salvarCodigos(prefixo, lista);

  // Um arquivo para o catálogo, um para a página e até 36 iniciais para prefixos raros.
  // Nomes de dispositivos do Windows não podem virar arquivos, mesmo com extensão.
  const peso = (fatia: Map<string, number[]>) => [...fatia.values()].reduce((n, ids) => n + ids.length, 0);
  const prefixos = [...texto].map(([p, f]) => ({ p, peso: peso(f) })).sort((a, b) => b.peso - a.peso);
  const vagas = 2000 - arquivos - 2 - 36;
  if (vagas < 0) throw new Error('Índice de busca excede o orçamento de arquivos');
  const proprios = prefixos.filter(({ p }) => !/^(con|prn|aux|nul)$/.test(p)).slice(0, vagas).map(({ p }) => p);
  const individuais = new Set(proprios);
  const raros = new Map<string, Map<string, number[]>>();
  for (const [p, fatia] of texto) {
    if (individuais.has(p)) salvar('texto/' + p, Object.fromEntries(fatia));
    else {
      const grupo = p.charAt(0);
      const termosGrupo = raros.get(grupo) ?? new Map<string, number[]>();
      for (const [termo, ids] of fatia) termosGrupo.set(termo, ids);
      raros.set(grupo, termosGrupo);
    }
  }
  for (const [grupo, fatia] of raros) salvar('texto/_' + grupo, Object.fromEntries(fatia));
  salvar('texto/prefixos', proprios);
  return { arquivos, bytes };
}
