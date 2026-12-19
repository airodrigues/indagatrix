import { consultar, temFichaNcm } from './dados.ts';
import { aliquota, cest as fmtCest, data, ncm as fmtNcm } from './formato.ts';

/** Célula: texto puro (escapado na página) ou link. */
export type Celula = string | { href: string; texto: string; codigo?: boolean; externo?: boolean };
/** Uma linha de listagem: código, descrição e link. */
export interface ItemLista { codigo: string; rotulo: string; descricao: string; href: string }
/** Uma ficha genérica: cabeçalho, campos e uma tabela opcional. */
export interface Ficha {
  codigo: string;
  rotulo: string;
  titulo: string;
  campos?: [string, Celula][];
  tabela?: { cabecalho: string[]; linhas: Celula[][] };
  ato?: string;
  desde?: string;
}
export interface Secao {
  id: string;
  titulo: string;
  descricao: string;
  fontes: string[];
  /** Texto mostrado quando a lista está vazia (fonte ainda sem dado). */
  semDado?: string;
  lista: () => ItemLista[];
  fichas: () => Ficha[];
}

type L = Record<string, string>;
const q = (t: string, ...p: string[]) => consultar<L>(t, ...p);
const ncmLink = (n: string): Celula => temFichaNcm(n) ? { href: `/ncm/${n}`, texto: fmtNcm(n), codigo: true } : fmtNcm(n);
const agrupar = (linhas: L[], campo: string) => {
  const m = new Map<string, L[]>();
  for (const l of linhas) m.set(l[campo]!, [...(m.get(l[campo]!) ?? []), l]);
  return m;
};
const descricaoNcm = () => new Map(q("SELECT codigo, descricao FROM ncm WHERE length(codigo) = 8 ORDER BY visto_em").map((r) => [r.codigo!, r.descricao!]));

export const SECOES: Secao[] = [
  {
    id: 'lessin',
    titulo: 'LESSIN — Lista de Bens sem Similar Nacional',
    descricao: 'NCMs habilitadas na LESSIN (Res. Gecex nº 553/2024), com alíquota de II aplicada e vigência por item.',
    fontes: ['gecex-lessin'],
    lista: () => {
      const d = descricaoNcm();
      return q('SELECT ncm, count(*) AS n FROM lessin_vigente GROUP BY ncm ORDER BY ncm').map((r) => ({ codigo: r.ncm!, rotulo: fmtNcm(r.ncm!), descricao: `${d.get(r.ncm!) ?? ''} (${r.n} ${Number(r.n) > 1 ? 'itens' : 'item'})`, href: `/lessin/${r.ncm}` }));
    },
    fichas: () => {
      const d = descricaoNcm();
      return [...agrupar(q('SELECT * FROM lessin_vigente ORDER BY ncm, ex, efetivo_inicio'), 'ncm')].map(([ncm, ls]) => ({
        codigo: ncm, rotulo: 'LESSIN', titulo: `${fmtNcm(ncm)} — ${d.get(ncm) ?? ''}`,
        campos: [['NCM', ncmLink(ncm)]],
        tabela: { cabecalho: ['Ex', 'Descrição', 'Alíquota II', 'Quota', 'Vigência', 'Fundamento', 'Ato'], linhas: ls.map((l) => [l.ex!, l.descricao!, aliquota(l.aliquota_ii!), [l.quota, l.unidade_quota].filter(Boolean).join(' '), `${data(l.efetivo_inicio!)}${l.vigencia_fim ? ` a ${data(l.vigencia_fim)}` : ''}`, l.fundamento!, l.ato!]) },
      }));
    },
  },
  {
    id: 'producao-nacional',
    titulo: 'Produção nacional — resultados das apurações',
    descricao: 'Apurações de produção nacional publicadas pela Secex (Portaria Secex nº 249/2023, art. 42).',
    fontes: ['secex-producao-nacional'],
    lista: () => {
      const d = descricaoNcm();
      return q('SELECT ncm, count(*) AS n FROM producao_nacional_vigente GROUP BY ncm ORDER BY ncm').map((r) => ({ codigo: r.ncm!, rotulo: fmtNcm(r.ncm!), descricao: `${d.get(r.ncm!) ?? ''} (${r.n})`, href: `/producao-nacional/${r.ncm}` }));
    },
    fichas: () => {
      const d = descricaoNcm();
      return [...agrupar(q('SELECT * FROM producao_nacional_vigente ORDER BY ncm, consulta_publica, modelo'), 'ncm')].map(([ncm, ls]) => ({
        codigo: ncm, rotulo: 'Produção nacional', titulo: `${fmtNcm(ncm)} — ${d.get(ncm) ?? ''}`,
        campos: [['NCM', ncmLink(ncm)]],
        tabela: { cabecalho: ['Consulta pública', 'Mercadoria', 'Fabricante', 'Marca', 'Modelo', 'Há fabricante nacional'], linhas: ls.map((l) => [l.consulta_publica!, l.descricao!.length > 240 ? `${l.descricao!.slice(0, 240)}…` : l.descricao!, l.fabricante!, l.marca!, l.modelo!, l.fabricante_nacional === 'sim' ? 'sim' : '']) },
      }));
    },
  },
  {
    id: 'regime-tarifario',
    titulo: 'Regimes tarifários e exceções à TEC',
    descricao: 'Anexos III a XI da Res. Gecex nº 272/2021: setor aeronáutico, desabastecimento, LETEC, LEBITBK, concessões OMC, DCC, ACE-14.',
    fontes: ['gecex-regime-tarifario'],
    lista: () => q('SELECT anexo, count(*) AS n FROM regime_tarifario_vigente GROUP BY anexo').map((r) => ({ codigo: r.anexo!, rotulo: `Anexo ${r.anexo}`, descricao: `${r.n} linhas em vigor`, href: `/regime-tarifario/${r.anexo}` })),
    fichas: () => [...agrupar(q('SELECT * FROM regime_tarifario_vigente ORDER BY anexo, ncm, ex, efetivo_inicio'), 'anexo')].map(([anexo, ls]) => ({
      codigo: anexo, rotulo: 'Regime tarifário', titulo: `Anexo ${anexo} da Res. Gecex nº 272/2021`,
      tabela: { cabecalho: ['NCM', 'Ex', 'Descrição', 'Alíquota', 'Quota', 'Vigência', 'Ato'], linhas: ls.map((l) => [l.ncm!.length === 8 ? ncmLink(l.ncm!) : fmtNcm(l.ncm!), l.ex!, l.descricao!, aliquota(l.aliquota!), [l.quota, l.unidade_quota].filter(Boolean).join(' '), l.efetivo_inicio ? `${data(l.efetivo_inicio)}${l.vigencia_fim ? ` a ${data(l.vigencia_fim)}` : ''}` : '', l.ato!]) },
    })),
  },
  {
    id: 'duimp',
    titulo: 'Atributos da Duimp',
    descricao: 'Atributos do cadastro do Portal Único Siscomex, com as NCMs que os exigem na importação ou na exportação.',
    fontes: ['siscomex-atributos-duimp'],
    lista: () => q('SELECT * FROM atributo_duimp_vigente ORDER BY nome').map((r) => ({ codigo: r.codigo!, rotulo: r.codigo!, descricao: `${r.nome} (${r.orgaos})`, href: `/duimp/${r.codigo}` })),
    fichas: () => {
      const usos = agrupar(q('SELECT codigo, ncm, modalidade, obrigatorio FROM atributo_duimp_ncm_vigente ORDER BY ncm'), 'codigo');
      return q('SELECT * FROM atributo_duimp_vigente').map((a) => {
        const u = usos.get(a.codigo!) ?? [];
        return {
          codigo: a.codigo!, rotulo: 'Atributo da Duimp', titulo: `${a.codigo} — ${a.nome}`, desde: a.efetivo_inicio,
          campos: [['Forma de preenchimento', a.forma_preenchimento!], ['Órgãos', a.orgaos!], ['NCMs que usam', String(u.length)]],
          tabela: { cabecalho: ['NCM', 'Modalidade', 'Obrigatório'], linhas: u.map((l) => [ncmLink(l.ncm!), l.modalidade!, l.obrigatorio === 'sim' ? 'sim' : 'não']) },
        };
      });
    },
  },
  {
    id: 'correlacao-ncm',
    titulo: 'Correlação NCM 2022 × NCM 2017',
    descricao: 'Tabela de correlação publicada pela Camex para a NCM baseada no SH-2022.',
    fontes: ['gecex-correlacao'],
    lista: () => q("SELECT ncm_novo, count(*) AS n FROM correlacao_ncm_vigente WHERE ncm_novo <> '' GROUP BY ncm_novo ORDER BY ncm_novo").map((r) => ({ codigo: r.ncm_novo!, rotulo: fmtNcm(r.ncm_novo!), descricao: `${r.n} correspondência(s) na NCM 2017`, href: `/correlacao-ncm/${r.ncm_novo}` })),
    fichas: () => [...agrupar(q("SELECT * FROM correlacao_ncm_vigente WHERE ncm_novo <> '' ORDER BY ncm_novo, ncm_antigo"), 'ncm_novo')].map(([n, ls]) => ({
      codigo: n, rotulo: 'Correlação NCM', titulo: `${fmtNcm(n)} (NCM 2022)`,
      campos: [['NCM 2022', ncmLink(n)]],
      tabela: { cabecalho: ['NCM 2017', 'Parcial ("ex")', 'Observação da fonte'], linhas: ls.map((l) => [l.ncm_antigo ? fmtNcm(l.ncm_antigo) : '', l.parcial === 'sim' ? 'sim' : 'não', l.observacao!]) },
    })),
  },
  {
    id: 'antidumping',
    titulo: 'Antidumping e medidas de defesa comercial',
    descricao: 'Medidas em vigor publicadas pelo MDIC. A lista oficial não informa os NCMs de cada medida.',
    fontes: ['mdic-antidumping'],
    lista: () => q('SELECT * FROM antidumping_vigente ORDER BY produto').map((r) => ({ codigo: r.id!, rotulo: r.produto!, descricao: `${r.direito} — ${r.paises}`, href: `/antidumping/${r.id}` })),
    fichas: () => q('SELECT * FROM antidumping_vigente').map((a) => ({
      codigo: a.id!, rotulo: 'Defesa comercial', titulo: a.produto!,
      campos: [['Medida', a.direito!], ['Origem', a.paises!], ['Prazo de vigência', a.prazo!], ['Página oficial da medida', { href: `https://www.gov.br/mdic/pt-br/assuntos/comercio-exterior/defesa-comercial-e-interesse-publico/medidas-em-vigor/medidas-em-vigor/${a.id}`, texto: 'gov.br/mdic', externo: true }]],
    })),
  },
  {
    id: 'medicamentos',
    titulo: 'Medicamentos — preços CMED',
    descricao: 'Lista de preços máximos ao consumidor (PMC) da CMED/Anvisa, com a lista de PIS/COFINS de cada apresentação.',
    fontes: ['anvisa-cmed'],
    lista: () => q('SELECT ggrem, produto, apresentacao FROM medicamento_vigente ORDER BY produto, apresentacao').map((r) => ({ codigo: r.ggrem!, rotulo: r.produto!, descricao: r.apresentacao!, href: `/medicamentos/${r.ggrem}` })),
    fichas: () => q('SELECT * FROM medicamento_vigente').map((m) => ({
      codigo: m.ggrem!, rotulo: 'Medicamento', titulo: `${m.produto} — ${m.apresentacao}`,
      campos: [
        ['Substância', m.substancia!], ['Laboratório', m.laboratorio!], ['Registro Anvisa', m.registro!], ['EAN (GTIN)', m.ean!], ['Código GGREM', m.ggrem!],
        ['Tipo', m.tipo!], ['Regime de preço', m.regime_preco!], ['Lista PIS/COFINS', m.lista_pis_cofins!], ['Tarja', m.tarja!],
      ],
      tabela: { cabecalho: ['ICMS', 'PMC (R$)'], linhas: [['0%', m.pmc_0!], ['17%', m.pmc_17!], ['18%', m.pmc_18!], ['20%', m.pmc_20!]].map(([a, v]) => [a!, v ? v.replace('.', ',') + (m.nota_pmc ? ` ${m.nota_pmc}` : '') : 'sem preço publicado']) },
    })),
  },
  {
    id: 'nesh',
    titulo: 'NESH — Notas Explicativas do Sistema Harmonizado',
    descricao: 'Texto oficial das notas explicativas, por posição.',
    fontes: ['manual-nesh'],
    semDado: 'O texto oficial das NESH ainda não foi carregado.',
    lista: () => q('SELECT * FROM nesh_vigente ORDER BY posicao').map((r) => ({ codigo: r.posicao!, rotulo: fmtNcm(r.posicao!), descricao: r.texto!.slice(0, 120), href: `/nesh/${r.posicao}` })),
    fichas: () => q('SELECT * FROM nesh_vigente').map((r) => ({ codigo: r.posicao!, rotulo: 'NESH', titulo: `Posição ${fmtNcm(r.posicao!)}`, campos: [['Texto', r.texto!]], ato: r.ato, desde: r.efetivo_inicio })),
  },
  {
    id: 'monofasico',
    titulo: 'PIS/COFINS monofásico',
    descricao: 'Regimes de PIS/COFINS por NCM (tabelas 4.3.10 a 4.3.17 da EFD-Contribuições).',
    fontes: ['manual-monofasico_ncm'],
    semDado: 'As tabelas 4.3.10 a 4.3.17 da EFD-Contribuições ainda não foram carregadas.',
    lista: () => [...agrupar(q('SELECT * FROM monofasico_ncm_vigente ORDER BY ncm_prefixo, regime'), 'ncm_prefixo')].map(([ncm, ls]) => ({
      codigo: ncm, rotulo: fmtNcm(ncm), descricao: ls.map(l => l.regime).join(', '), href: `/monofasico/${ncm}`,
    })),
    fichas: () => [...agrupar(q('SELECT * FROM monofasico_ncm_vigente ORDER BY ncm_prefixo, regime'), 'ncm_prefixo')].map(([ncm, ls]) => ({
      codigo: ncm, rotulo: 'PIS/COFINS monofásico', titulo: fmtNcm(ncm),
      campos: [['NCM ou prefixo', ncmLink(ncm)]],
      tabela: { cabecalho: ['Regime', 'Lei', 'Artigo', 'Ato', 'Vigência'], linhas: ls.map(l => [l.regime!, l.lei!, l.artigo!, l.ato!, `${data(l.efetivo_inicio!)}${l.efetivo_fim ? ` a ${data(l.efetivo_fim)}` : ''}`]) },
    })),
  },
  {
    id: 'zona-franca',
    titulo: 'Zona Franca de Manaus',
    descricao: 'Listas oficiais de produtos da ZFM.',
    fontes: ['manual-zfm'],
    semDado: 'As listas oficiais em vigor ainda não foram carregadas.',
    lista: () => q('SELECT * FROM zfm_vigente ORDER BY ncm').map(r => ({
      codigo: r.ncm!, rotulo: fmtNcm(r.ncm!), descricao: r.tratamento!, href: `/zona-franca/${r.ncm}`,
    })),
    fichas: () => q('SELECT * FROM zfm_vigente ORDER BY ncm').map(r => ({
      codigo: r.ncm!, rotulo: 'Zona Franca de Manaus', titulo: fmtNcm(r.ncm!),
      campos: [['NCM', ncmLink(r.ncm!)], ['Tratamento', r.tratamento!]], ato: r.ato, desde: r.efetivo_inicio,
    })),
  },
  {
    id: 'dirbi',
    titulo: 'DIRBI — benefícios fiscais',
    descricao: 'Anexo Único da DIRBI (DOU de 07/12/2026).',
    fontes: ['manual-dirbi'],
    semDado: 'O Anexo Único só existe em PDF e ainda não foi carregado.',
    lista: () => [],
    fichas: () => [],
  },
];

export const secao = (id: string) => SECOES.find((s) => s.id === id)!;
export const POR_PAGINA = 200;
export { fmtCest };
