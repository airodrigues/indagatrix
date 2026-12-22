export type LinhaDarf = { chave:string; codigo:string; codigo_fonte:string; nome:string; inicio:string; fim:string; url_fonte:string; visto_em:string; visto_ate:string; ordem:number };

/** Ordenação compartilhada por catálogo, fichas e índice de busca. As datas
 * do cadastro SIEF e as datas de observação permanecem independentes. */
export const SQL_DARF = `SELECT chave,codigo,codigo_fonte,nome,inicio,fim,url_fonte,visto_em,visto_ate,
  CASE WHEN visto_ate <> '' THEN 3
       WHEN inicio > (SELECT valor FROM meta WHERE chave='hoje') THEN 1
       WHEN fim <> '' AND fim < (SELECT valor FROM meta WHERE chave='hoje') THEN 2
       ELSE 0 END AS ordem
  FROM darf_receita WHERE (? = '' OR codigo = ?) ORDER BY codigo,ordem,inicio DESC,fim DESC,visto_em DESC,nome`;

export const ESTADOS_DARF = ['Vigente','Futura','Extinta','Observação encerrada'] as const;

export function resumoDarf(linhas: LinhaDarf[]) {
  const primeira = linhas[0]!;
  const nomes = new Set(linhas.filter(l=>l.ordem===0).map(l=>l.nome));
  return { codigo:primeira.codigo, nome:nomes.size>1?'Denominações vigentes distintas':primeira.nome, estado:ESTADOS_DARF[primeira.ordem]!, quantidade:linhas.length };
}
