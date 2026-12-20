import type { ArquivoIss, LinhaIss } from '@indagatrix/base';
import { normalizar } from '@indagatrix/nucleo/busca';
import { data } from './formato.ts';
import { dataIss, estadoIssTexto, origemIssTexto, percentualIss } from './iss-apresentacao.ts';

/** Carrega a partição apenas quando a pessoa filtra ou avança. */
export function instalarTabelaIss(raiz: HTMLElement): void {
  const filtro = raiz.querySelector<HTMLInputElement>('[data-filtro]')!;
  const estado = raiz.querySelector<HTMLSelectElement>('[data-estado]')!;
  const corpo = raiz.querySelector<HTMLTableSectionElement>('[data-linhas]')!;
  const info = raiz.querySelector<HTMLElement>('[data-info]')!;
  const anterior = raiz.querySelector<HTMLButtonElement>('[data-anterior]')!;
  const proxima = raiz.querySelector<HTMLButtonElement>('[data-proxima]')!;
  const tamanho = Number(raiz.dataset.tamanho);
  let pagina = 1, arquivo: Promise<ArquivoIss> | undefined, solicitacao = 0;
  filtro.disabled = estado.disabled = false;
  proxima.disabled = Number(raiz.dataset.total) <= tamanho;

  function carregar() {
    return arquivo ??= fetch(raiz.dataset.url!).then(async resposta => {
      if (!resposta.ok) throw new Error(String(resposta.status));
      return await resposta.json() as ArquivoIss;
    }).catch(erro => { arquivo = undefined; throw erro; });
  }
  function celula(tr: HTMLTableRowElement, texto: string) {
    const td = tr.insertCell(); td.textContent = texto; return td;
  }
  function link(td: HTMLTableCellElement, href: string, texto: string, externo = false) {
    const a = document.createElement('a'); a.href = href; a.textContent = texto;
    if (externo) a.rel = 'external'; else a.className = 'codigo';
    td.append(a);
  }
  function renderizar(linhas: LinhaIss[], servicos: Record<string, string>) {
    corpo.replaceChildren();
    for (const l of linhas) {
      const tr = corpo.insertRow();
      celula(tr, l.codigo_servico).className = 'codigo';
      celula(tr, l.incidencia || 'Não informada').className = 'codigo';
      const nacional = celula(tr, '');
      if (Object.hasOwn(servicos, l.ctribnac)) {
        link(nacional, `/ctribnac/${l.ctribnac}`, l.ctribnac);
        nacional.append(` — ${servicos[l.ctribnac]}`);
      } else nacional.textContent = l.ctribnac || l.descricao || 'Não informado';
      celula(tr, percentualIss(l)); celula(tr, dataIss(l.dt_ini)); celula(tr, dataIss(l.dt_fim)); celula(tr, estadoIssTexto(l));
      const origem = celula(tr, origemIssTexto(l));
      if (l.referencia_fonte) {
        origem.append(' · ');
        if (/^(https?):\/\//i.test(l.referencia_fonte)) link(origem, l.referencia_fonte, 'Referência municipal', true);
        else origem.append(l.referencia_fonte);
      }
      origem.append(document.createElement('br'));
      const observacao = document.createElement('span'); observacao.className = 'mudo';
      observacao.textContent = `Observado em ${data(l.visto_em)}${l.visto_ate ? ` até ${data(l.visto_ate)}` : ''}`;
      origem.append(observacao);
    }
  }
  async function atualizar(paginaPedida: number) {
    const pedido = ++solicitacao;
    info.textContent = 'Carregando registros…';
    try {
      const dados = await carregar();
      if (pedido !== solicitacao) return;
      const municipio = dados.municipios[raiz.dataset.codigo!];
      if (!municipio) throw new Error('Município ausente na partição');
      const termo = normalizar(filtro.value.trim());
      const linhas = municipio.linhas.filter(l => (estado.value === 'todos' || l.estado === estado.value) &&
        (!termo || normalizar(`${l.codigo_servico} ${l.incidencia} ${l.ctribnac} ${dados.servicos[l.ctribnac] ?? ''} ${l.descricao}`).includes(termo)));
      const paginas = Math.max(1, Math.ceil(linhas.length / tamanho));
      pagina = Math.max(1, Math.min(paginaPedida, paginas));
      const inicio = (pagina - 1) * tamanho;
      const parte = linhas.slice(inicio, inicio + tamanho);
      renderizar(parte, dados.servicos);
      anterior.disabled = pagina === 1; proxima.disabled = pagina >= paginas;
      info.textContent = linhas.length ? `Mostrando ${inicio + 1}–${inicio + parte.length} de ${linhas.length.toLocaleString('pt-BR')} registros.` : 'Nenhum registro para esta consulta.';
    } catch {
      if (pedido === solicitacao) info.textContent = 'Não foi possível carregar os registros. Tente novamente ou consulte os dados integrais.';
    }
  }
  filtro.addEventListener('input', () => { void atualizar(1); });
  estado.addEventListener('change', () => { void atualizar(1); });
  anterior.addEventListener('click', () => { void atualizar(pagina - 1); });
  proxima.addEventListener('click', () => { void atualizar(pagina + 1); });
}
