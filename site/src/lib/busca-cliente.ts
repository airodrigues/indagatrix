import { LIMITE, LOTE, PARTE, codigoBusca, codigosDoResultado, formatoCodigoBusca,termos, type Resultado } from '@indagatrix/nucleo/busca';

const cache = new Map<string, Promise<unknown>>();
function carregar(arquivo: string): Promise<unknown> {
  const salvo = cache.get(arquivo);
  if (salvo) return salvo;
  const pedido = fetch('/busca/' + arquivo).then(async resposta => {
    if (resposta.status === 404 && !arquivo.startsWith('docs/')) return null;
    if (!resposta.ok) throw new Error(String(resposta.status));
    return resposta.json();
  }).catch(erro => {
    cache.delete(arquivo);
    throw erro;
  });
  cache.set(arquivo, pedido);
  return pedido;
}

export async function buscar(consulta: string, ler = carregar): Promise<Resultado[]> {
  const q = consulta.trim();
  if (formatoCodigoBusca(q) || /^[\d.\/-]*$/.test(q)) {
    const codigo = codigoBusca(q);
    if (!codigo) return [];
    let prefixo = codigo.slice(0, 2);
    for (;;) {
      const lista = await ler('codigo/' + prefixo + '.json') as (Resultado & { subdividido?: boolean })[] | null;
      if (!lista?.length) break;
      if (!lista[0]!.subdividido || prefixo === codigo) {
        const encontrados = lista.filter(doc => codigosDoResultado(doc).some(c => c.startsWith(codigo)));
        if(encontrados.length)return encontrados.sort((a, b) => Number(codigosDoResultado(b).includes(codigo)) - Number(codigosDoResultado(a).includes(codigo))).slice(0, LIMITE);
        break;
      }
      prefixo = codigo.slice(0, prefixo.length + 1);
    }
    if(/^[\d.\/-]*$/.test(q))return [];
  }

  // Ex.: CST000 e CFOP5102. A busca direta tem prioridade sobre o texto.
  const texto=q.replace(/^([a-z]+)-?(\d+(?:[.\/-]\d+)*)$/i,'$1 $2');
  const palavras = termos(texto);
  if (!palavras.length) return [];
  const prefixos = new Set(await ler('texto/prefixos.json') as string[]);
  const listas = await Promise.all(palavras.map(async palavra => {
    const p = palavra.slice(0, 3);
    const nome = prefixos.has(p) ? p : '_' + p[0];
    const fatia = await ler('texto/' + nome + '.json') as Record<string, number[]> | null;
    return fatia && Object.hasOwn(fatia, palavra) ? fatia[palavra]! : [];
  }));
  // Os IDs já seguem a ordem final. Limitar só depois da intersecção.
  listas.sort((a, b) => a.length - b.length);
  const demais = listas.slice(1).map(ids => new Set(ids));
  const ids = listas[0]!.filter(id => demais.every(s => s.has(id))).slice(0, LIMITE);
  if (!ids.length) return [];
  const esparsa = Math.floor(ids[0]! / LOTE) !== Math.floor(ids.at(-1)! / LOTE);
  const tamanho = esparsa ? PARTE : LOTE;
  const blocos = new Map<number, Resultado[]>();
  await Promise.all([...new Set(ids.map(id => Math.floor(id / tamanho)))].map(async bloco => {
    blocos.set(bloco, await ler('docs/' + (esparsa ? 'p' : '') + bloco + '.json') as Resultado[]);
  }));
  return ids.map(id => blocos.get(Math.floor(id / tamanho))![id % tamanho]!);
}
