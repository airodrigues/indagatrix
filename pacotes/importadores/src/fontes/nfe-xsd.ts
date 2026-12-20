import * as cheerio from 'cheerio';
import { posix } from 'node:path';
import { nfeCampoXml } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { lerZip, limpar } from '../util.ts';

const XSD = 'http://www.w3.org/2001/XMLSchema';
const NFE = 'http://www.portalfiscal.inf.br/nfe';
type No = { nome: string; atributos: Record<string,string>; filhos: No[]; texto: string; espacos: Record<string,string>; esquema: Esquema };
type Esquema = { arquivo: string; namespace: string; elementosQualificados: boolean; atributosQualificados: boolean };
type Compositor = { tipo: string; indice: number; min: string; max: string; ref?: string };
type Faceta = { tipo: string; valor: string; documento: string };
type Campo = Omit<ReturnType<typeof nfeCampoXml.esquema.parse>, 'pacote'|'publicacao'|'notas_tecnicas'|'ambiente'|'entrada'|'evento'|'versao_entrada'|'url_fonte'>;
const filhos = (n: No, ...nomes: string[]) => n.filhos.filter(f => nomes.includes(f.nome));
const filho = (n: No, ...nomes: string[]) => filhos(n,...nomes)[0];
const doc = (n: No) => filhos(n,'annotation').flatMap(a => filhos(a,'documentation').map(d => limpar(d.texto))).filter(Boolean).join('\n');
const q = (ns: string, nome: string) => `{${ns}}${nome}`;
const minimo = (n: No) => n.atributos.minOccurs ?? '1';
const maximo = (n: No) => n.atributos.maxOccurs ?? '1';
const DECLARACOES = ['element','attribute','complexType','simpleType','group','attributeGroup'];
const PARTICULAS = ['element','attribute','sequence','choice','all','group','attributeGroup','simpleContent','complexContent','extension','restriction','any','anyAttribute'];
const FACETAS = ['enumeration','pattern','length','minLength','maxLength','minInclusive','maxInclusive','minExclusive','maxExclusive','totalDigits','fractionDigits','whiteSpace'];

/** Cada raiz tem um escopo próprio de dependências. Includes sem namespace herdam o da inclusão. */
function escopo(arquivos: ReadonlyMap<string, Uint8Array>, entrada: string) {
  const visitados = new Map<string, No>();
  const declaracoes = new Map<string, No>();
  function ler(arquivo: string, herdado = ''): No {
    const bytes = arquivos.get(arquivo);
    if (!bytes) throw new Error(`dependência XSD ausente: ${arquivo}`);
    const xml = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error(`declaração externa no XSD: ${arquivo}`);
    const $ = cheerio.load(xml, { xmlMode: true });
    const raiz = $.root().children().first();
    if (raiz.get(0)?.name.split(':').pop() !== 'schema') throw new Error(`schema inválido: ${arquivo}`);
    const namespace = raiz.attr('targetNamespace') ?? herdado;
    if (herdado && namespace !== herdado) throw new Error(`namespace divergente no include: ${arquivo}`);
    const chave = `${arquivo}|${namespace}`;
    const existente = visitados.get(chave);
    if (existente) return existente;
    const esquema = { arquivo, namespace, elementosQualificados: raiz.attr('elementFormDefault') === 'qualified', atributosQualificados: raiz.attr('attributeFormDefault') === 'qualified' };
    const montar = (el: cheerio.Cheerio<any>, anteriores: Record<string,string>): No => {
      const atributos = el.attr() ?? {};
      const espacos = { ...anteriores };
      for (const [k,v] of Object.entries(atributos)) if (k === 'xmlns' || k.startsWith('xmlns:')) espacos[k === 'xmlns' ? '' : k.slice(6)] = v;
      return { nome: el.get(0)!.name.split(':').pop()!, atributos, espacos, esquema, texto: el.text(), filhos: el.children().toArray().map(e => montar($(e), espacos)) };
    };
    const n = montar(raiz, {});
    visitados.set(chave,n);
    for (const dep of filhos(n,'include','import')) {
      const lugar = dep.atributos.schemaLocation;
      if (!lugar || /^[a-z]+:|^[/\\]/i.test(lugar)) throw new Error(`dependência XSD externa ou sem caminho: ${arquivo}`);
      const alvo = posix.normalize(posix.join(posix.dirname(arquivo),lugar));
      const incluido = ler(alvo,dep.nome==='include'?namespace:'');
      if (dep.nome==='import' && incluido.esquema.namespace !== dep.atributos.namespace) throw new Error(`namespace divergente no import: ${alvo}`);
    }
    for (const d of n.filhos.filter(f => DECLARACOES.includes(f.nome))) {
      const nome = d.atributos.name;
      if (!nome) throw new Error(`declaração global sem nome em ${arquivo}`);
      const k = `${d.nome}|${q(namespace,nome)}`;
      if (declaracoes.has(k)) throw new Error(`declaração XSD duplicada: ${k}`);
      declaracoes.set(k,d);
    }
    return n;
  }
  const raiz = ler(entrada);
  function qualificar(n: No, nome: string): string {
    const partes = nome.split(':');
    if (partes.length === 1) return q(n.espacos[''] ?? n.esquema.namespace, nome);
    const ns = n.espacos[partes[0]!];
    if (!ns || partes.length !== 2) throw new Error(`prefixo XSD não reconhecido: ${nome} em ${n.esquema.arquivo}`);
    return q(ns,partes[1]!);
  }
  function resolver(n: No, nome: string, ...tipos: string[]): No {
    const id = qualificar(n,nome);
    for (const tipo of tipos) { const d = declaracoes.get(`${tipo}|${id}`); if (d) return d; }
    throw new Error(`tipo ou declaração XSD ausente: ${nome} (${tipos.join('/')}) em ${n.esquema.arquivo}`);
  }
  return { raiz, resolver, qualificar };
}

type InfoTipo = { tipo: string; base: string; restricoes: Faceta[]; descricao: string; arquivo: string; no?: No };

/** Extrai estrutura documental, sem executar as expressões ou validar instâncias XML. */
export function extrairCamposXsd(arquivos: ReadonlyMap<string,Uint8Array>, entrada: string): Campo[] {
  const { raiz, resolver, qualificar } = escopo(arquivos,entrada);
  const campos: Campo[] = [];
  function infoNome(n: No, nome: string, visitados = new Set<No>()): InfoTipo {
    const id = qualificar(n,nome);
    if (id.startsWith(`{${XSD}}`)) return { tipo:nome, base:id, restricoes:[], descricao:'', arquivo:'' };
    const d = resolver(n,nome,'simpleType','complexType');
    return { ...infoNo(d,visitados), tipo: nome };
  }
  function infoNo(n: No, visitados = new Set<No>()): InfoTipo {
    if (visitados.has(n)) throw new Error(`ciclo de tipos XSD em ${n.esquema.arquivo}`);
    const vistos = new Set([...visitados,n]);
    const conteudo = filho(n,'simpleContent','complexContent') ?? n;
    const derivacao = filho(conteudo,'restriction','extension');
    const base = derivacao?.atributos.base ? infoNome(derivacao,derivacao.atributos.base,vistos) : undefined;
    const facetas = derivacao ? derivacao.filhos.filter(f => FACETAS.includes(f.nome)).map(f => ({ tipo:f.nome, valor:f.atributos.value ?? '', documento:doc(f) })) : [];
    const listaOuUniao = filho(n,'list','union');
    if (listaOuUniao) facetas.push({ tipo:listaOuUniao.nome, valor:JSON.stringify(listaOuUniao.atributos), documento:doc(listaOuUniao) });
    return { tipo:n.atributos.name ?? n.nome, base:base?.base ?? '', restricoes:[...(base?.restricoes ?? []),...facetas],
      descricao:[doc(n),base?.descricao].filter(Boolean).join('\n'), arquivo:n.esquema.arquivo, no:n };
  }
  function tipo(n: No): InfoTipo {
    if (n.atributos.type) return infoNome(n,n.atributos.type);
    const t = filho(n,'simpleType','complexType');
    return t ? infoNo(t) : { tipo:'xs:anyType',base:q(XSD,'anyType'),restricoes:[],descricao:'',arquivo:'' };
  }
  function identidade(n: No) {
    return filhos(n,'unique','key','keyref').map(c => ({ tipo:c.nome, ...c.atributos,
      seletores:filhos(c,'selector').map(s => s.atributos.xpath), campos:filhos(c,'field').map(f => f.atributos.xpath) }));
  }
  type Contexto = { caminho: string; namespaces: string[]; compositores: Compositor[]; tiposAtivos: Set<No> };
  function ocorrencia(n: No, ctx: Contexto, global = false): void {
    const atributo = n.nome === 'attribute';
    const curinga = n.nome === 'any' || n.nome === 'anyAttribute';
    const d = n.atributos.ref ? resolver(n,n.atributos.ref,atributo?'attribute':'element') : n;
    const tag = curinga ? '*' : d.atributos.name;
    if (!tag) throw new Error(`campo XSD sem nome em ${n.esquema.arquivo}`);
    const qualificado = n.atributos.form ? n.atributos.form === 'qualified' : (atributo ? n.esquema.atributosQualificados : n.esquema.elementosQualificados);
    const ns = curinga ? n.atributos.namespace ?? '##any' : global || n.atributos.ref ? d.esquema.namespace : qualificado ? n.esquema.namespace : '';
    const caminho = `${ctx.caminho}/${atributo || n.nome === 'anyAttribute' ? '@' : ''}${tag}`;
    const namespaces = [...ctx.namespaces,ns];
    const t = curinga ? { tipo:'',base:'',restricoes:[],descricao:'',arquivo:'' } as InfoTipo : tipo(d);
    const uso = n.atributos.use ?? d.atributos.use ?? 'optional';
    campos.push({ caminho, namespace_caminho:JSON.stringify(namespaces), tag, namespace:ns, natureza:curinga?'curinga':atributo?'atributo':'elemento',
      min_ocorre: atributo ? uso==='required'?'1':'0' : minimo(n), max_ocorre: atributo ? uso==='prohibited'?'0':'1' : maximo(n),
      compositores:JSON.stringify(ctx.compositores), tipo:t.tipo, tipo_base:t.base, restricoes:JSON.stringify(t.restricoes), descricao:doc(d), descricao_tipo:t.descricao,
      valor_padrao:n.atributos.default ?? d.atributos.default ?? '', valor_fixo:n.atributos.fixed ?? d.atributos.fixed ?? '', nillable:d.atributos.nillable ?? '',
      identidades:JSON.stringify(identidade(d)), arquivo_declaracao:n.esquema.arquivo, arquivo_tipo:t.arquivo });
    if (t.no && !atributo) {
      if (ctx.tiposAtivos.has(t.no)) throw new Error(`tipo recursivo XSD não expansível: ${caminho}`);
      percorrer(t.no,{caminho,namespaces,compositores:ctx.compositores,tiposAtivos:new Set([...ctx.tiposAtivos,t.no])});
    }
  }
  function percorrer(n: No, ctx: Contexto): void {
    for (const [indice,f] of n.filhos.entries()) {
      if (!PARTICULAS.includes(f.nome)) continue;
      if (['element','attribute','any','anyAttribute'].includes(f.nome)) {
        const min = f.nome==='attribute' ? f.atributos.use==='required'?'1':'0' : minimo(f);
        const max = f.nome==='attribute' ? f.atributos.use==='prohibited'?'0':'1' : maximo(f);
        ocorrencia(f,{...ctx,compositores:[...ctx.compositores,{tipo:f.nome,indice,min,max,ref:f.atributos.name ?? f.atributos.ref}]});
        continue;
      }
      if (['group','attributeGroup'].includes(f.nome) && f.atributos.ref) {
        const d = resolver(f,f.atributos.ref,f.nome);
        percorrer(d,{...ctx,compositores:[...ctx.compositores,{tipo:f.nome,indice,min:minimo(f),max:maximo(f),ref:f.atributos.ref}]});
        continue;
      }
      if (f.nome==='extension' && f.atributos.base) {
        const base = infoNome(f,f.atributos.base);
        if (base.no) {
          if (ctx.tiposAtivos.has(base.no)) throw new Error(`extensão recursiva: ${ctx.caminho}`);
          percorrer(base.no,{...ctx,tiposAtivos:new Set([...ctx.tiposAtivos,base.no])});
        }
      }
      const compositores = ['sequence','choice','all'].includes(f.nome) ? [...ctx.compositores,{tipo:f.nome,indice,min:minimo(f),max:maximo(f)}] : ctx.compositores;
      percorrer(f,{...ctx,compositores});
    }
  }
  for (const e of filhos(raiz,'element')) ocorrencia(e,{caminho:'',namespaces:[],compositores:[],tiposAtivos:new Set()},true);
  if (!campos.length) throw new Error(`entrada XSD sem elementos: ${entrada}`);
  return campos;
}

const PAGINA = 'https://dfe-portal.svrs.rs.gov.br/NFe/Documentos';
const dadosPacote = [
  { id:'010i', pacote:'PL_010i_v1.02', arquivo:'PL_010i_v1.02.zip', publicacao:'2026-12-07', notas_tecnicas:'NT 2025.002 v1.60; NT 2026.011 v1.00' },
  { id:'010c', pacote:'PL_010c_NT2022_002v1.30', arquivo:'PL_010c_NT2022_002v1.30.zip', publicacao:'2026-03-20', notas_tecnicas:'NT 2022.002 v1.30' },
] as const;

export const importadoresNfeXsd: Importador[] = dadosPacote.map(p => {
  const url = `https://dfe-portal.svrs.rs.gov.br/NFE/DownloadArquivoEstatico/?${new URLSearchParams({sistema:'NFE',tipoArquivo:'2',nomeArquivo:p.arquivo})}`;
  return { id:`nfe-xsd-${p.id}`,nome:`Schemas NF-e/NFC-e ${p.pacote}`,orgao:'ENCAT / SVRS',url,formato:'zip',ondeRoda:'qualquer',tabelas:[nfeCampoXml],
    async baixar(ctx) { return baixarUrl(ctx.fetch,url,{extensao:'zip'}); },
    async extrair(b) {
      const arquivos = lerZip(b.bytes);
      const entradas = [...arquivos.keys()].filter(f => /(?:^|\/)(?:nfe_v4\.00|e\d{6}_v\d+\.\d+)\.xsd$/.test(f));
      if (!entradas.some(f => f.endsWith('/nfe_v4.00.xsd')) || entradas.some(f => !f.startsWith(`${p.pacote}/`))) throw new Error(`pacote XSD não identificado: ${p.pacote} (${PAGINA})`);
      const dados = entradas.flatMap(entrada => {
        const evento = /\/e(\d{6})_v/.exec(entrada)?.[1] ?? '';
        const versao_entrada = /_v(\d+\.\d+)\.xsd$/.exec(entrada)?.[1] ?? '';
        return extrairCamposXsd(arquivos,entrada).map(c => ({ dados:nfeCampoXml.esquema.parse({ ...c,pacote:p.pacote,publicacao:p.publicacao,notas_tecnicas:p.notas_tecnicas,ambiente:'',entrada,evento,versao_entrada,url_fonte:url }) }));
      });
      if (!dados.some(c => c.dados.namespace === NFE)) throw new Error('namespace NF-e não encontrado');
      const ids = new Set(dados.map(c => nfeCampoXml.chave(c.dados)));
      if (ids.size !== dados.length) throw new Error('ocorrências XSD com identidade duplicada');
      return { tabelas:{ nfe_campo_xml:dados },rejeitados:[] };
    },
  };
});
