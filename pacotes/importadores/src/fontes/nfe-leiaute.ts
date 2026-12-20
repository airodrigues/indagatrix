import * as cheerio from 'cheerio';
import { nfeCampoLeiaute } from '@indagatrix/tabelas';
import { baixarUrl } from '../bruto.ts';
import type { Importador } from '../tipos.ts';
import { limpar } from '../util.ts';
import { texto } from './nfe-moc.ts';

const URL = 'https://moc.sped.fazenda.pr.gov.br/NFe_NFCe/Leiaute.html';
const CAB = ['#','ID','Campo','Descrição','Ele','Pai','Tipo','Ocor.','Tam.','Observação'];
const TACHADO = 's,strike,del,[style*="line-through"]';
type Dados = ReturnType<typeof nfeCampoLeiaute.esquema.parse>;
type Pai = { id: string; caminho: string; secao: string; ancestrais: Pai[] };

export const importadorNfeLeiaute: Importador = {
  id:'nfe-leiaute',nome:'MOC online NF-e/NFC-e — leiaute',orgao:'SEFAZ-PR (MOC nacional)',url:URL,formato:'html',ondeRoda:'qualquer',tabelas:[nfeCampoLeiaute],
  async baixar(ctx) { return baixarUrl(ctx.fetch,URL,{extensao:'html'}); },
  async extrair(b) {
    const $ = cheerio.load(new TextDecoder('utf-8',{fatal:true}).decode(b.bytes));
    const edicao_fonte = limpar($('span,div').filter((_,e) => !$(e).children().length && /^Atualizado até/i.test(limpar($(e).text()))).first().text());
    if (!edicao_fonte || !$('#principal').length) throw new Error('edição do leiaute MOC não identificada');
    const anteriores = new Map<string,Pai[]>();
    let cadeia: Pai[] = [];
    const dados: Dados[] = [];
    const tabelas = $('#principal table').filter((_,t) => !$(t).parents('table').length);
    tabelas.each((i,e) => {
      const tabela = $(e);
      const rows = tabela.children('thead,tbody,tfoot').children('tr').add(tabela.children('tr'));
      const cab = rows.first().children('th,td').map((_,c) => limpar($(c).text())).get();
      if (cab.join('|') !== CAB.join('|')) {
        if (cab.includes('Ocor.') || cab.includes('Ele') && cab.includes('Pai')) throw new Error(`cabeçalho de leiaute desconhecido: ${cab.join('|')}`);
        return;
      }
      const secao = texto(tabela.prevAll('titulo_tabela').first()) || 'Leiaute da NF-e';
      let contexto = '';
      rows.slice(1).each((j,r) => {
        const linha = $(r), celulas = linha.children('td,th');
        if (!celulas.length && !texto(linha)) return;
        if (celulas.length === 1 && celulas.first().attr('colspan')) { contexto = texto(celulas.first()); return; }
        if (celulas.length !== CAB.length) throw new Error(`linha de leiaute desconhecida: ${i+1}:${j+2}`);
        const [numero,id_campo,campo,descricao,ele,pai,tipo,ocorrencia,tamanho,observacao] = celulas.map((_,c) => texto($(c))).get() as [string,string,string,string,string,string,string,string,string,string];
        const sequencia = campo.replace(/\s/g,'') === '-x-';
        if (!numero && !id_campo && !descricao && sequencia) return;
        if (!numero || !id_campo || !campo) throw new Error(`identidade de campo ausente: ${i+1}:${j+2}`);
        const tipo_ocorrencia = sequencia?'sequencia': ele==='RC'?'restricao':ele==='R'?'referencia':ele==='A'||ele==='ID'?'atributo':'elemento';
        const candidatos = anteriores.get(pai) ?? [];
        const direto = [...cadeia].reverse().find(x => x.id===pai);
        const locais = candidatos.filter(x => x.secao===secao);
        const unicoNaSecao = locais.length && new Set(locais.map(x => x.caminho)).size === 1 ? locais.at(-1) : undefined;
        const unico = candidatos.length && new Set(candidatos.map(x => x.caminho)).size === 1 ? candidatos.at(-1) : undefined;
        const raiz = anteriores.get('-')?.find(x => x.caminho==='/NFe');
        const superior = pai==='Raiz'?raiz:direto ?? unicoNaSecao ?? unico;
        let caminho = '';
        if (campo==='NFe' && pai==='-') caminho='/NFe';
        else if (superior?.caminho && tipo_ocorrencia==='sequencia') caminho=superior.caminho;
        else if (superior?.caminho && ['atributo','elemento'].includes(tipo_ocorrencia) && /^[A-Za-z_][\w.-]*$/.test(campo)) caminho=`${superior.caminho}/${tipo_ocorrencia==='atributo'?'@':''}${campo}`;
        const ancestral: Pai = { id:id_campo,caminho,secao,ancestrais:superior?[...superior.ancestrais,superior]:[] };
        const ocorrencias = anteriores.get(id_campo) ?? [];
        ocorrencias.push(ancestral); anteriores.set(id_campo,ocorrencias);
        cadeia=[...ancestral.ancestrais,ancestral];
        const tachados = linha.find(TACHADO).filter((_,t) => !$(t).parents(TACHADO).length).map((_,t) => texto($(t))).get().filter(Boolean);
        const campoSemTachado = celulas.eq(2).clone(); campoSemTachado.find(TACHADO).remove();
        const situacao_documental = tachados.length && !texto(campoSemTachado)?'tachada':tachados.length?'parcialmente-tachada':'publicada';
        dados.push(nfeCampoLeiaute.esquema.parse({ edicao_fonte,secao,numero,id_campo,campo,descricao,ele,pai,tipo,ocorrencia,tamanho,observacao,contexto,caminho,tipo_ocorrencia,situacao_documental,
          trechos_tachados:JSON.stringify(tachados),linha_fonte:`${i+1}:${j+2}`,url_fonte:URL }));
      });
    });
    if (!dados.length || !dados.some(x => x.caminho==='/NFe')) throw new Error('leiaute do MOC incompleto');
    return { tabelas:{nfe_campo_leiaute:dados.map(x => ({dados:x}))},rejeitados:[] };
  },
};
