import { consultar } from './dados.ts';

export const UFS_GNRE = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
export const PORTAL_GNRE = 'https://www.gnre.pe.gov.br:444/gnre/v/tabelas/index';
export const TIPOS_GUIA: Record<string,string> = { '0':'Simples', '1':'Múltiplos documentos de origem', '2':'Múltiplas receitas' };
export const DOMINIOS_GNRE = { detalhamento:'Detalhamentos de receita', produto:'Produtos', documento:'Documentos de origem', campo:'Campos adicionais' } as const;
export type DominioGnre = keyof typeof DOMINIOS_GNRE;
export const LIMITE_GNRE = 60;
type Receita = { codigo: string; descricao: string; url_fonte: string };
type Uf = { uf: string; nome: string; situacao: string; mult_doc: string; mult_rec: string; pix: string; pix_receitas: string; url_fonte: string };
type Cadastro = Receita & { uf: string; tipos: string };
type Dominio = { uf: string; tipo: string; receita: string; codigo: string; descricao: string; tipo_campo: string; obrigatorio: string; url_fonte: string };

export const receitasGnre = () => consultar<Receita>("SELECT codigo, descricao, url_fonte FROM gnre_receita WHERE visto_ate = '' ORDER BY codigo");
export const ufsGnre = () => consultar<Uf>("SELECT * FROM gnre_uf WHERE visto_ate = '' ORDER BY uf");
export const ufGnre = (uf: string) => consultar<Uf>("SELECT * FROM gnre_uf WHERE uf = ? AND visto_ate = ''", uf)[0];
export const versoesGnre = (uf: string) => consultar<{ numero: string; inicio_uf: string; fim_uf: string; habilitada: string; vigente: string }>("SELECT numero,inicio_uf,fim_uf,habilitada,vigente FROM gnre_versao WHERE uf = ? AND visto_ate = '' ORDER BY inicio_uf,numero", uf);
export const consultasGnre = (uf: string) => consultar<{ tipo: string; tipo_guia: string; situacao: string; registros_distintos: string }>("SELECT * FROM gnre_consulta WHERE uf = ? AND visto_ate = '' ORDER BY tipo,tipo_guia", uf);
export const tiposGnre = () => consultar<{ codigo: string; descricao: string; condicao: string }>("SELECT codigo,descricao,condicao FROM gnre_tipo_guia WHERE visto_ate = '' ORDER BY codigo");

export function cadastrosGnre(tipo: 'uf' | 'receita', codigo: string): Cadastro[] {
  const campo = tipo === 'uf' ? 'uf' : 'codigo';
  return consultar<Cadastro>(`SELECT uf,codigo,descricao,min(url_fonte) AS url_fonte,group_concat(tipo_guia) AS tipos FROM
    (SELECT uf,codigo,descricao,url_fonte,tipo_guia FROM gnre_receita_uf WHERE visto_ate = '' AND ${campo} = ? ORDER BY tipo_guia)
    GROUP BY uf,codigo,descricao ORDER BY uf,codigo,descricao`,codigo);
}

export const dominiosGnre = (uf: string, tipo: DominioGnre) => consultar<Dominio>("SELECT uf,tipo,receita,codigo,descricao,tipo_campo,obrigatorio,url_fonte FROM gnre_dominio WHERE uf = ? AND tipo = ? AND visto_ate = '' ORDER BY receita,descricao,codigo",uf,tipo);

export type RotaGnre = { caminho:string; tipo:'inicio'|'uf'|'receita'|'dominio'; codigo:string; dominio?:DominioGnre; pagina:number; paginas:number };
export function rotasGnre(): RotaGnre[] {
  const rotas:RotaGnre[] = [];
  const adicionar = (caminho:string,tipo:RotaGnre['tipo'],codigo='',quantidade=1,dominio?:DominioGnre) => {
    const paginas=Math.max(1,Math.ceil(quantidade/LIMITE_GNRE));
    for(let pagina=1;pagina<=paginas;pagina++)rotas.push({caminho:pagina===1?caminho:`${caminho}/pagina/${pagina}`,tipo,codigo,dominio,pagina,paginas});
  };
  adicionar('/gnre/','inicio');
  for(const uf of UFS_GNRE) adicionar(`/gnre/${uf.toLowerCase()}`,'uf',uf,cadastrosGnre('uf',uf).length);
  for(const r of receitasGnre()) adicionar(`/gnre/receita/${r.codigo}`,'receita',r.codigo,cadastrosGnre('receita',r.codigo).length);
  const dominios=consultar<{uf:string;tipo:DominioGnre;total:number}>("SELECT uf,tipo,count(*) AS total FROM gnre_dominio WHERE visto_ate = '' GROUP BY uf,tipo ORDER BY uf,tipo");
  for(const d of dominios)adicionar(`/gnre/${d.uf ? `${d.uf.toLowerCase()}/` : ''}${d.tipo}`,'dominio',d.uf,d.total,d.tipo);
  return rotas;
}
