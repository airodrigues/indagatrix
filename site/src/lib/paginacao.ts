export const LINHAS_FICHA = 100;
export const LINHAS_LISTA = 200;

/** Identidade pública compartilhada pela geração estática e pelo sitemap. */
export function paginasDe(base: string, total: number, limite: number) {
  const paginas = Math.max(1, Math.ceil(total / limite));
  return Array.from({ length: paginas }, (_, i) => ({
    caminho: i ? `${base}/pagina/${i + 1}` : base,
    parametro: i ? `pagina/${i + 1}` : undefined,
    pagina: i + 1,
    paginas,
  }));
}
