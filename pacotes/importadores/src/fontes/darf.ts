import { darfFundamento, darfReceita, darfReceitaFundamento } from '@indagatrix/tabelas';
import type { Coletado } from '@indagatrix/nucleo';
import { baixarUrl } from '../bruto.ts';
import type { Importador, ResultadoExtracao } from '../tipos.ts';

export const API_DARF = 'https://siefreceitas.receita.economia.gov.br/api/receitas';
export const PORTAL_DARF = 'https://siefreceitas.receita.economia.gov.br/codigos-de-receita-de-tributos-e-contribuicoes-darf-';

type Orgao = { codigo: string | number; nome: string };
type Fundamento = { sequencial: string | number; numero?: string | number | null; tpAto: { codigo?: string | number | null; descricao: string }; data?: string | null; texto?: string | null; orgaos?: Orgao[] | null; receitas?: unknown };
type Receita = { recCd: string | number; recNm: string; dtInicioVigencia: string; dtFimVigencia?: string | null; fundamentos?: Fundamento[] | null };
type LinhaReceita = ReturnType<typeof darfReceita.esquema.parse>;
type LinhaFundamento = ReturnType<typeof darfFundamento.esquema.parse>;
type LinhaRelacao = ReturnType<typeof darfReceitaFundamento.esquema.parse>;

function codigoReceita(valor: unknown): string {
  if ((typeof valor !== 'string' && typeof valor !== 'number') || !/^\d{1,4}$/.test(String(valor))) throw new Error('Código DARF inválido');
  return String(valor).padStart(4,'0');
}

function fundamento(r: Fundamento): LinhaFundamento {
  const orgaos = (r.orgaos ?? []).map(o => ({ codigo: String(o.codigo), nome: o.nome.trim() })).sort((a,b) => a.codigo.localeCompare(b.codigo) || a.nome.localeCompare(b.nome));
  return darfFundamento.esquema.parse({ sequencial:String(r.sequencial), numero:String(r.numero ?? ''), tipo_codigo:String(r.tpAto.codigo ?? ''), tipo:r.tpAto.descricao.trim(), data:r.data ?? '', texto:r.texto ?? '', orgaos:JSON.stringify(orgaos), receitas_fonte:r.receitas == null ? '' : JSON.stringify(r.receitas), url_fonte:API_DARF });
}

/** As associações de fundamentos pertencem à redação da receita. A data
 * da base legal não substitui o período expresso no cadastro SIEF. */
export function extrairDarf(bruto: unknown): ResultadoExtracao {
  if (!Array.isArray(bruto) || bruto.length === 0) throw new Error('Catálogo SIEF inválido ou vazio');
  const receitas = new Map<string,Coletado<LinhaReceita>>();
  const fundamentos = new Map<string,Coletado<LinhaFundamento>>();
  const relacoes = new Map<string,Coletado<LinhaRelacao>>();
  for (const r of bruto as Receita[]) {
    const dados = darfReceita.esquema.parse({ codigo:codigoReceita(r.recCd), codigo_fonte:String(r.recCd), nome:r.recNm.trim(), inicio:r.dtInicioVigencia, fim:r.dtFimVigencia ?? '', url_fonte:API_DARF });
    if (dados.fim && dados.fim < dados.inicio) throw new Error(`Vigência invertida para DARF ${dados.codigo}`);
    const chave = darfReceita.chave(dados);
    const controle = { vigencia_inicio:dados.inicio, vigencia_fim:dados.fim || undefined };
    const antes = receitas.get(chave);
    if (antes && JSON.stringify(antes.dados) !== JSON.stringify(dados)) throw new Error(`Conflito de identidade DARF: ${dados.codigo}`);
    receitas.set(chave,{dados,...controle});
    for (const f of r.fundamentos ?? []) {
      const ato = fundamento(f);
      const anterior = fundamentos.get(ato.sequencial);
      if (anterior && JSON.stringify(anterior.dados) !== JSON.stringify(ato)) throw new Error(`Conflito de fundamento SIEF: ${ato.sequencial}`);
      fundamentos.set(ato.sequencial,{dados:ato});
      const relacao = darfReceitaFundamento.esquema.parse({ receita_chave:chave, codigo:dados.codigo, sequencial:ato.sequencial, url_fonte:API_DARF });
      relacoes.set(darfReceitaFundamento.chave(relacao),{dados:relacao,...controle});
    }
  }
  return { tabelas: { darf_receita:[...receitas.values()], darf_fundamento:[...fundamentos.values()], darf_receita_fundamento:[...relacoes.values()] }, rejeitados:[] };
}

export const importadorDarf: Importador = {
  id:'rfb-darf-sief', nome:'Receita Federal — códigos de receita DARF (SIEF)', orgao:'Receita Federal do Brasil', url:API_DARF, formato:'json', ondeRoda:'local', fixtureOpcional:true,
  tabelas:[darfReceita,darfFundamento,darfReceitaFundamento],
  baixar: ctx => baixarUrl(ctx.fetch,API_DARF,{extensao:'json'}),
  extrair: async b => extrairDarf(JSON.parse(new TextDecoder('utf8',{fatal:true}).decode(b.bytes))),
};
