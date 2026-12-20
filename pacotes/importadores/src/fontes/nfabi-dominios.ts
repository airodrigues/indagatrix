import { dfeReferencia } from '@indagatrix/tabelas';
import { sha256 } from '../bruto.ts';
import { lerXlsx,linhas } from '../util.ts';
import publicacoes from './nfabi-dominios-publicacoes.json' with {type:'json'};
import primarios from './dce-nfabi-primarios.json' with {type:'json'};

const codigos=['modOper','natOper','detOper','espImovel','enquadramento','tpInstrumento','tpDesfaz'];
const formulas=['vOperacIndiv','vTornaIndiv','vRedAjusteIndiv','vRedSocialIndiv','vBC'];
const itRevogacao=primarios.find(x=>x.id.startsWith('NFeABI_Informe Técnico'))!;
export const publicacoesDominiosNfabi=publicacoes;

export async function extrairDominiosNfabi(p:typeof publicacoes[number],bytes:Uint8Array){
    if(sha256(bytes)!==p.hash)throw new Error(`edição da planilha alterada: ${p.edicao}`);
    const wb=await lerXlsx(bytes);
    const abas=[...codigos.filter(n=>n!=='tpDesfaz'||!p.historico),'gModNat',...formulas];
    const nomes=wb.worksheets.map(s=>s.name.trim());
    if(nomes.length!==abas.length||abas.some(n=>!nomes.includes(n)))throw new Error('abas de domínio NF-e ABI não reconhecidas');
    const conjuntos=new Map<string,Set<string>>();
    for(const campo of codigos.filter(n=>nomes.includes(n))){
      const valores=linhas(wb.worksheets.find(s=>s.name.trim()===campo)!);
      if(valores[1]?.[0]!=='Código')throw new Error(`cabeçalho de código ausente: ${campo}`);
      const linhasCodigo=valores.slice(2).filter(v=>v.some(Boolean));
      if(linhasCodigo.some(v=>!/^\d{2}$/.test(v[0]??'')||!v[1]))throw new Error(`código inválido: ${campo}`);
      const set=new Set(linhasCodigo.map(v=>v[0]!));
      if(set.size!==linhasCodigo.length)throw new Error(`código duplicado: ${campo}`);
      conjuntos.set(campo,set);
    }
    const referencias=wb.worksheets.flatMap(s=>{
      const nome=s.name.trim(),valores=linhas(s),cab=valores.slice(0,2);
      if(cab.length!==2||cab[1]?.[0]!=='Código')throw new Error(`cabeçalho desconhecido: ${s.name}`);
      return valores.slice(2).flatMap((v,i)=>{
        if(!v.some(Boolean))return [];
        const linha=i+3;
        let codigo=v[0]||`linha-${linha}`;
        if(nome==='gModNat'){
          const campos=['modOper','natOper','detOper'];
          const componentes=[v[0],v[2],v[4]??''];
          if(componentes.some((c,j)=>(j<2||c)&&(!c||!conjuntos.get(campos[j]!)?.has(c))))throw new Error(`combinação inválida: ${linha}`);
          codigo=componentes.join('/');
        }
        const tipo=nome==='gModNat'?'dominio: combinação modOper/natOper/detOper':codigos.includes(nome)?`dominio: ${nome}`:`referência documental: ${nome}`;
        return [{dados:dfeReferencia.esquema.parse({documento:'nfabi',modelo:'77',variante:'',edicao_fonte:`Tabela de Códigos NF-e ABI v${p.edicao}`,
          tipo_edicao:'documento-primario',pagina:p.id,secao:s.name,linha_fonte:`l${linha}`,evento:'',situacao_documental:p.historico?'revogada':'publicada',
          url_fonte:p.url,tipo,codigo,descricao:v.slice(1).join('\n').replace(/[ \t]+(?=\n)/g,''),dados_fonte:JSON.stringify({cabecalhos:cab,valores:v,publicacao:p.publicacao,
            ...(p.historico?{revogacao:itRevogacao.url+'#page=3'}:{})})})}];
      });
    });
    return referencias;
}
