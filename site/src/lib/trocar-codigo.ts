import { pt } from '../i18n/pt.ts';
import { buscar } from './busca-cliente.ts';
import { cest, ncm } from './formato.ts';

const o = pt.orbita;
const seletor = '.ceu, .nucleo, .satelite';

// A ficha gerada já contém as relações oficiais e os avisos de dados ausentes.
// Manter os fragmentos locais da ficha vinculados à página de origem.
async function carregarMapa(destino: string, signal: AbortSignal) {
  const url = new URL(destino, location.href);
  if (url.origin !== location.origin) throw new Error();
  const resposta = await fetch(url, { signal, mode: 'same-origin' });
  if (!resposta.ok) throw new Error();
  const pagina = new DOMParser().parseFromString(await resposta.text(), 'text/html');
  const mapa = pagina.querySelector('.identidade .mapa');
  const centro = mapa?.querySelector<HTMLAnchorElement>('.nucleo');
  if (!mapa || !centro) return;
  centro.setAttribute('href', destino);
  centro.title = pagina.querySelector('h1')?.textContent?.trim() || centro.innerText;
  for (const link of mapa.querySelectorAll('a.satelite')) {
    const href = link.getAttribute('href')!;
    if (href.startsWith('#')) link.setAttribute('href', url.pathname + href);
  }
  return mapa.querySelectorAll(seletor);
}

export function instalarTroca(dialogo: HTMLDialogElement) {
  const campo = dialogo.querySelector('input')!;
  const lista = dialogo.querySelector('ul')!;
  const estado = dialogo.querySelector<HTMLElement>('[role=status]')!;
  const restaurar = dialogo.querySelector<HTMLButtonElement>('.restaurar')!;
  const originais = new Map<HTMLElement, Element[]>();
  let ativo: HTMLElement;
  let timer: number;
  let pedido: AbortController | undefined;

  function cancelar() {
    window.clearTimeout(timer);
    pedido?.abort();
  }

  function mostrar(partes: Iterable<Element>) {
    ativo.querySelectorAll(seletor).forEach(el => el.remove());
    ativo.append(...partes);
    ativo.setAttribute('aria-label', o.atualizado(ativo.querySelector('.nucleo strong')!.textContent!));
    dialogo.close();
  }

  async function selecionar(destino: string) {
    cancelar();
    pedido = new AbortController();
    const { signal } = pedido;
    estado.textContent = pt.busca.carregando;
    try {
      const partes = await carregarMapa(destino, signal);
      if (signal.aborted) return;
      if (!partes) { estado.textContent = o.semMapa; return; }
      if (!originais.has(ativo)) originais.set(ativo, [...ativo.querySelectorAll(seletor)]);
      mostrar(partes);
    } catch {
      if (!signal.aborted) estado.textContent = o.falhaMapa;
    }
  }

  function pesquisar() {
    cancelar();
    lista.replaceChildren();
    estado.textContent = '';
    const q = campo.value.trim();
    if (!q) return;
    pedido = new AbortController();
    const { signal } = pedido;
    timer = window.setTimeout(async () => {
      estado.textContent = pt.busca.carregando;
      try {
        const itens = await buscar(q);
        if (signal.aborted) return;
        for (const { c, t, d, u } of itens) {
          const linha = document.createElement('li');
          const botao = document.createElement('button');
          const codigo = document.createElement('strong');
          codigo.textContent = t + ' ' + (t === 'NCM' ? ncm(c) : t === 'CEST' ? cest(c) : c);
          botao.append(codigo, d);
          botao.addEventListener('click', () => selecionar(u));
          linha.append(botao);
          lista.append(linha);
        }
        lista.scrollTop = 0;
        estado.textContent = itens.length ? pt.busca.total(itens.length) : pt.busca.vazio;
      } catch {
        if (!signal.aborted) estado.textContent = pt.busca.erro;
      }
    }, 160);
  }

  for (const botao of document.querySelectorAll<HTMLButtonElement>('.mapa .trocar')) {
    botao.hidden = false;
    botao.addEventListener('click', () => {
      ativo = botao.closest<HTMLElement>('.mapa')!;
      restaurar.hidden = !originais.has(ativo);
      campo.value = '';
      pesquisar();
      dialogo.showModal();
      campo.focus();
    });
  }
  campo.addEventListener('input', pesquisar);
  dialogo.addEventListener('keydown', e => {
    if (e.isComposing || (e.target !== campo && !lista.contains(e.target as Node))) return;
    if (e.key === 'Enter' && e.target === campo) {
      e.preventDefault();
      lista.querySelector('button')?.click();
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const opcoes = [campo, ...lista.querySelectorAll('button')];
    const i = opcoes.findIndex(el => el === e.target);
    opcoes[(i + (e.key === 'ArrowDown' ? 1 : -1) + opcoes.length) % opcoes.length]!.focus();
  });
  dialogo.addEventListener('close', cancelar);
  dialogo.addEventListener('click', e => {
    if (e.target !== dialogo) return;
    const r = dialogo.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialogo.close();
  });
  dialogo.querySelector('.fechar')!.addEventListener('click', () => dialogo.close());
  restaurar.addEventListener('click', () => {
    mostrar(originais.get(ativo)!);
    ativo.setAttribute('aria-label', o.mapa);
    originais.delete(ativo);
  });
}
