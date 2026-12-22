import { pt } from '../i18n/pt.ts';
import { aliquota, cest, ncm } from './formato.ts';
import { dadosDaFicha } from './ficha-ncm.ts';
import { linkFicha } from './operacoes.ts';

export interface Ponto {
  titulo: string;
  valor: string;
  href: string;
  icone: 'produto' | 'operacao' | 'servico' | 'livro' | 'etiqueta' | 'globo' | 'ipi' | 'reforma' | 'nota' | 'doc' | 'local' | 'empresa' | 'mapa' | 'relogio';
}
export interface Rede { centro: Ponto; pontos: Ponto[] }
const o = pt.orbita;
export function mapaNcm(d: ReturnType<typeof dadosDaFicha>, capa = false): Rede {
  const codigo = ncm(d.codigo);
  const base = capa ? '/ncm/' + d.codigo : '';
  const cap = d.codigo.slice(0, 2);
  const ausente = pt.ficha.semDado;
  const capitulo: Ponto = {
    titulo: capa ? o.capitulo + ' ' + cap : o.capitulo,
    valor: capa ? d.capitulo?.descricao?.split(',')[0] ?? ausente : cap,
    icone: 'livro', href: d.capitulo ? '/ncm/capitulo/' + cap : '/ncm/',
  };
  const relacionado = d.cests[0];
  const etiqueta: Ponto = {
    titulo: o.etiqueta, valor: relacionado ? cest(relacionado.codigo) : ausente,
    icone: 'etiqueta', href: relacionado && capa ? '/cest/' + relacionado.codigo : base + '#t-cest',
  };
  const ii = d.tec?.aliquota_aplicada || d.tec?.aliquota_ii;
  const ipi = d.tipi.find(t => !t.ex)?.aliquota;
  return {
    centro: {
      titulo: capa ? d.atual?.descricao?.replace(/\.$/, '') ?? ausente : codigo,
      valor: capa ? 'NCM ' + codigo : 'NCM', href: capa ? base : '#conteudo', icone: capa ? 'produto' : 'mapa',
    },
    pontos: [
      capa ? capitulo : etiqueta, capa ? etiqueta : capitulo,
      { titulo: 'II', valor: ii ? aliquota(ii) : ausente, icone: 'globo', href: base + '#t-ii' },
      { titulo: 'IPI', valor: ipi ? aliquota(ipi) : ausente, icone: 'ipi', href: base + '#t-ipi' },
      d.impostoSeletivo.length ? { titulo: o.reforma, valor: o.imposto, icone: 'reforma', href: base + '#t-reforma' }
        : { titulo: o.unidade, valor: d.utrib?.unidade || ausente, icone: 'produto', href: base + '#t-utrib' },
    ],
  };
}

// As outras abas são atalhos de navegação, sem presumir enquadramentos tributários.
function destino(raiz: string, codigo: string, nome: string, icone: Ponto['icone']): Ponto {
  const link = linkFicha(raiz, codigo);
  return typeof link === 'string'
    ? { titulo: nome, valor: pt.ficha.semDado, href: '/' + raiz + '/', icone }
    : { titulo: nome, valor: raiz.toUpperCase() + ' ' + codigo.replace('-', '.'), href: link.href, icone };
}
export function mapasCapa(): Rede[] {
  const produto = mapaNcm(dadosDaFicha('22030000'), true);
  return [
    produto,
    { centro: destino('cfop', '5102', o.operacao, 'operacao'), pontos: [
      { titulo: 'CFOP', valor: 'Operações', href: '/cfop/', icone: 'operacao' },
      { titulo: 'CST', valor: 'Tributação', href: '/cst/', icone: 'nota' },
      { titulo: 'NF-e', valor: 'Documentos', href: '/nfe/', icone: 'doc' },
      { titulo: 'cBenef', valor: 'Por UF', href: '/cbenef/', icone: 'local' },
      { titulo: o.reforma, valor: 'LC 214', href: '/reforma/', icone: 'reforma' },
    ] },
    { centro: destino('lc116', '1-01', o.servico, 'servico'), pontos: [
      { titulo: 'LC 116', valor: 'Serviços', href: '/lc116/', icone: 'livro' },
      { titulo: 'NBS', valor: 'Classificação', href: '/nbs/', icone: 'servico' },
      { titulo: 'ISS', valor: 'Municípios', href: '/iss/', icone: 'local' },
      { titulo: 'NFS-e', valor: 'Documentos', href: '/nfse/', icone: 'doc' },
      { titulo: 'CNAE', valor: 'Atividades', href: '/cnae/', icone: 'empresa' },
    ] },
  ];
}
