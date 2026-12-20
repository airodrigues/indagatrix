import { z } from 'zod';
import type { Coletado } from '@indagatrix/nucleo';
import { cnae } from '@indagatrix/tabelas';
import { baixarUrl, sha256 } from '../bruto.ts';
import type { Importador } from '../tipos.ts';

export const URL_IBGE_CNAE = 'https://servicodados.ibge.gov.br/api/v2/cnae';
const URL_ATO_20 = 'https://cnae.ibge.gov.br/images/concla/documentacao/ResConcla1-2006.pdf';
const URL_ATO_23 = 'https://cnae.ibge.gov.br/images/concla/resolucoes_e_atas/res1-2018-02-2018-s2-3-20181120.pdf';
const fontes = ['secoes', 'divisoes', 'grupos', 'classes', 'subclasses'] as const;
type Fonte = typeof fontes[number];
type Nivel = ReturnType<typeof cnae.esquema.parse>['nivel'];
const descricao = z.string().min(1);
const observacoes = z.array(z.string());
const secao = z.object({ id: z.string().regex(/^[A-U]$/), descricao });
const divisao = z.object({ id: z.string().regex(/^\d{2}$/), descricao, secao });
const grupo = z.object({ id: z.string().regex(/^\d{3}$/), descricao, divisao });
const classe = z.object({ id: z.string().regex(/^\d{5}$/), descricao, grupo, observacoes });
const subclasse = z.object({ id: z.string().regex(/^\d{7}$/), descricao, classe, observacoes, atividades: z.array(z.string()) });
const catalogo = z.object({
  secoes: z.array(secao.extend({ observacoes })), divisoes: z.array(divisao.extend({ observacoes })),
  grupos: z.array(grupo.extend({ observacoes })), classes: z.array(classe), subclasses: z.array(subclasse),
});
type Catalogo = z.infer<typeof catalogo>;
type No = { id: string; descricao: string; observacoes: string[]; atividades?: string[] };
type Referencia = { id: string; descricao: string };

/** CNAE 2.0: módulo 11 acrescido de uma unidade, conferido no cadastro de classes. */
export function digitoCnae(quatro: string): string {
  if (!/^\d{4}$/.test(quatro)) throw new Error('classe CNAE precisa de quatro dígitos antes do DV');
  const resto = [...quatro].reduce((s, d, i) => s + Number(d) * (5 - i), 0) % 11;
  return String(((resto < 2 ? 0 : 11 - resto) + 1) % 10);
}

function formatar(codigo: string, nivel: Nivel): string {
  if (nivel === 'grupo') return `${codigo.slice(0, 2)}.${codigo.slice(2)}`;
  if (nivel === 'classe') return `${codigo.slice(0, 2)}.${codigo.slice(2, 4)}-${codigo[4]}`;
  if (nivel === 'subclasse') return `${codigo.slice(0, 4)}-${codigo[4]}/${codigo.slice(5)}`;
  return codigo;
}

function textos(lista: string[]): string[] {
  return lista.map(t => t.replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim()).filter(Boolean);
}

/** A API não publica o número da edição no JSON. Conferir a estrutura da publicação e o anexo de alterações. */
function conferirEdicao(dados: Catalogo): void {
  const esperados = [21, 87, 285, 673, 1332];
  for (const [i, fonte] of fontes.entries()) {
    if (dados[fonte].length !== esperados[i]) throw new Error(`quantidade de ${fonte} incompatível com a edição CNAE 2.0/Subclasses 2.3: ${dados[fonte].length}`);
  }
  const inclusoes = ['1610203', '1610204', '1610205', '4541206', '4541207', '4713004', '4713005', '5611204', '5611205'];
  const exclusoes = ['1610201', '1610202', '4541205', '4713001', '4713003', '5611202'];
  const mapa = new Map(dados.subclasses.map(r => [r.id, r.descricao]));
  const alterada = mapa.get('8720499');
  if (inclusoes.some(c => !mapa.has(c)) || exclusoes.some(c => mapa.has(c)) || !alterada?.includes('E GRUPOS SIMILARES NÃO ESPECIFICADAS ANTERIORMENTE')) {
    throw new Error('subclasses incompatíveis com as alterações da Resolução CONCLA nº 2/2018');
  }
}

export const importadorIbgeCnae: Importador = {
  id: 'ibge-cnae', nome: 'CNAE 2.0 e CNAE-Subclasses 2.3 — API IBGE', orgao: 'IBGE/CONCLA', url: URL_IBGE_CNAE,
  formato: 'json', ondeRoda: 'qualquer', tabelas: [cnae],
  baixar: async ctx => {
    const dados: Record<string, unknown> = {};
    for (const fonte of fontes) {
      const b = await baixarUrl(ctx.fetch, `${URL_IBGE_CNAE}/${fonte}`, { extensao: 'json' });
      ctx.guardarBrutoAuxiliar?.(`ibge-cnae-${fonte}`, sha256(b.bytes), b);
      dados[fonte] = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes));
    }
    return { bytes: new TextEncoder().encode(JSON.stringify(dados)), url: URL_IBGE_CNAE, extensao: 'json' };
  },
  extrair: async b => {
    const dados = catalogo.parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.bytes)));
    if (!b.url.startsWith('fixture:')) conferirEdicao(dados);
    const nos = new Map<string, No>();
    const coletados: Coletado<ReturnType<typeof cnae.esquema.parse>>[] = [];

    function adicionar(no: No, nivel: Nivel, fonte: Fonte, pai?: Referencia, formaPai?: z.ZodType) {
      if (nos.has(no.id)) throw new Error(`código CNAE duplicado: ${no.id}`);
      if (pai && formaPai) {
        const cadastro = nos.get(pai.id);
        if (!cadastro) throw new Error(`pai CNAE ausente: ${no.id} → ${pai.id}`);
        if (JSON.stringify(formaPai.parse(cadastro)) !== JSON.stringify(pai)) throw new Error(`hierarquia CNAE divergente: ${no.id} → ${pai.id}`);
        if (nivel !== 'divisao' && !no.id.startsWith(pai.id)) throw new Error(`prefixo de hierarquia CNAE divergente: ${no.id} → ${pai.id}`);
      }
      if (nivel === 'classe' && digitoCnae(no.id.slice(0, 4)) !== no.id[4]) throw new Error(`dígito verificador CNAE inválido: ${no.id}`);
      const ehSubclasse = nivel === 'subclasse';
      const inicio_versao = ehSubclasse ? '2019-01-01' : '2007-01-01';
      const linha = cnae.esquema.parse({ codigo: no.id, codigo_formatado: formatar(no.id, nivel), nivel, pai: pai?.id ?? '', descricao: no.descricao.trim(),
        observacoes: JSON.stringify(textos(no.observacoes)), atividades: JSON.stringify(textos(no.atividades ?? [])),
        versao_fonte: ehSubclasse ? '2.3' : '2.0', inicio_versao, url_fonte: `${URL_IBGE_CNAE}/${fonte}`, url_ato: ehSubclasse ? URL_ATO_23 : URL_ATO_20 });
      nos.set(no.id, no);
      // A edição base é de 2007, mas a API não indica a vigência individual das redações alteradas depois.
      coletados.push({ dados: linha, ato: ehSubclasse ? 'Resolução CONCLA nº 2, de 19/11/2018, arts. 2º e 3º' : 'Resoluções CONCLA nº 1/2006, art. 2º, e nº 1/2014, art. 1º', vigencia_inicio: ehSubclasse ? inicio_versao : undefined });
    }

    for (const n of dados.secoes) adicionar(n, 'secao', 'secoes');
    for (const n of dados.divisoes) adicionar(n, 'divisao', 'divisoes', n.secao, secao);
    for (const n of dados.grupos) adicionar(n, 'grupo', 'grupos', n.divisao, divisao);
    for (const n of dados.classes) adicionar(n, 'classe', 'classes', n.grupo, grupo);
    for (const n of dados.subclasses) adicionar(n, 'subclasse', 'subclasses', n.classe, classe);
    if (!coletados.length) throw new Error('catálogo CNAE vazio');
    return { tabelas: { cnae: coletados }, rejeitados: [] };
  },
};
