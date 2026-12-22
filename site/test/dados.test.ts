import { beforeAll, describe, expect, test } from 'vitest';
import { gerarBaseTeste, DIR_TESTE, BASE_TESTE } from './base-teste.ts';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gerarIndice, gerarDadosIss, normalizar, radical, consultarContextoFiscal } from '@indagatrix/base';
import { buscar } from '../src/lib/busca-cliente.ts';
import { secao } from '../src/lib/secoes.ts';
import { abrirBase, base, cestsDoNcm, filhos, fonte, futuro, historico, irmaosMesmaAliquota, usarBase, vigente } from '../src/lib/dados.ts';
import { catalogo } from '../src/lib/catalogo.ts';
import { fichaOperacao, gruposDaRaiz, rotasOperacao, paginasFicha, limiteLinhasDaFicha, documentosRaiz } from '../src/lib/operacoes.ts';
import { caminhosDaSecao } from '../src/lib/sitemap.ts';
import { fichaIss, rotasIss, rotasMunicipais } from '../src/lib/municipios.ts';
import { registrosSt, rotasSt, valorSt } from '../src/lib/icms-st.ts';
import { cadastrosGnre, rotasGnre, ufGnre } from '../src/lib/gnre.ts';
import { catalogoDarf, fichaDarf, rotasDarf } from '../src/lib/darf.ts';
import { dadosDaFicha } from '../src/lib/ficha-ncm.ts';
import { paginaIsNcm, registrosIsNcm, situacaoIsNcm } from '../src/lib/operacoes.ts';
import { consultarContextoNoSite } from '../src/lib/consulta-fiscal.ts';
import { criarControladorContexto } from '../src/lib/controlador-contexto.ts';
import { rotasIcms, registrosIcms } from '@indagatrix/base';
import { LINHAS_LISTA, paginasDe } from '../src/lib/paginacao.ts';
import { rotasAliquotasTec, rotasAliquotasTipi, rotasCapitulosNcm } from '../src/lib/listas-mercadorias.ts';
import type { ResultadoContextoFiscal } from '@indagatrix/base';

beforeAll(() => usarBase(abrirBase(gerarBaseTeste())));

test('catálogo estadual, sitemap e busca compartilham destinos e preservam ausência', async () => {
  const rotas = rotasIcms(base());
  expect(rotas.filter(r => r.tipo === 'interno' && r.pagina === 1)).toHaveLength(27);
  expect(caminhosDaSecao('geral')).toEqual(expect.arrayContaining(rotas.map(r => r.caminho)));
  expect(registrosIcms(base(), 'interno', 'AC')).toEqual([]);
  expect(registrosIcms(base(), 'interno', 'SP')).toEqual(expect.arrayContaining([
    expect.objectContaining({valor:'0', inicio:'2026-01-01'}),
    expect.objectContaining({valor:'18', fim:'2025-12-31', visto_ate:'2026-01-01'}),
  ]));
  const destino = join(DIR_TESTE, 'busca-estaduais');
  gerarIndice(base(), destino);
  const ler = async (arquivo: string) => JSON.parse(readFileSync(join(destino, arquivo), 'utf8'));
  for (const [q, caminho] of [['ICMS SP', '/icms/sp'], ['FCP SP', '/icms/sp/fcp'], ['GNRE 100056', '/gnre/receita/100056'], ['Simples anexo IV', '/simples-nacional/anexo-iv'], ['IBS CBS alíquotas', '/reforma/aliquotas'], ['MVA 0302100 SP', '/icms-st/mva/0302100']]) {
    expect((await buscar(q!, ler)).map(r => r.u)).toContain(caminho);
  }
});

test('consulta fiscal preserva evidência, período, EX, zero, NT e o caminho inverso',()=>{
  const ncm=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'2203.00.00',data:'2026-12-22',uf:'SP'});
  expect(ncm.contexto.codigo).toBe('22030000');
  expect(ncm.colecoes.find(c=>c.tabela==='is_ncm')?.registros).toEqual(expect.arrayContaining([
    expect.objectContaining({dados:expect.objectContaining({aliquota_ad_valorem:'0'}),vigencia:expect.objectContaining({estado:'futuro'}),valores:expect.objectContaining({aliquota_ad_valorem:'zero'})}),
  ]));
  expect(ncm.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cest',codigo:'0302100'}),estado:'catalogado',href:'/cest/0302100'})]));
  expect(ncm.colecoes.find(c=>c.tabela==='cest')?.registros).toEqual(expect.arrayContaining([expect.objectContaining({dados:expect.objectContaining({codigo:'0302100',segmento:'03',descricao:'Cerveja'})})]));
  expect(ncm.colecoes.find(c=>c.tabela==='cclasstrib')?.registros).toEqual(expect.arrayContaining([expect.objectContaining({dados:expect.objectContaining({codigo:'000001',inicio:'2025-05-01'}),valores:expect.objectContaining({reducao_ibs:'zero'})})]));
  expect(ncm.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:{tipo:'tipi-aliquota',codigo:'5'},estado:'catalogado',href:undefined})]));
  const taxa=consultarContextoFiscal(base(),{tipo:'tipi-aliquota',codigo:'5',data:'2027-01-01'});
  expect(taxa.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:{tipo:'ncm',codigo:'22030000'},href:'/ncm/22030000'})]));
  const cest=consultarContextoFiscal(base(),{tipo:'cest',codigo:'03.021.00',data:'2026-12-22',uf:'SP'});
  expect(cest.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'ncm',codigo:'22030000'}),estado:'catalogado'})]));
  expect(cest.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'ncm',codigo:'99999999'}),estado:'sem-destino',href:undefined})]));
  expect(cest.colecoes.find(c=>c.tabela==='st_mva_valor')?.registros[0]?.valores.valor).toBe('zero');
  expect(cest.colecoes.find(c=>c.tabela==='st_mva_valor')?.registros[0]?.selecionadoPor).toEqual(['cest-publicado']);
  const uf=consultarContextoFiscal(base(),{tipo:'uf',codigo:'SP',data:'2026-12-22'});
  expect(uf.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cest',codigo:'0302100'})})]));
  expect(uf.colecoes.filter(c=>c.tabela.startsWith('st_mva')).flatMap(c=>c.registros).every(r=>r.dados.uf==='SP')).toBe(true);
  const outro=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22021000',data:'2026-12-22'});
  expect(outro.colecoes.find(c=>c.tabela==='tipi')?.registros).toEqual(expect.arrayContaining([expect.objectContaining({valores:expect.objectContaining({aliquota:'nao-tributado'})})]));
  expect(outro.colecoes.find(c=>c.tabela==='is_ncm')?.registros).toEqual([]);
});

test('consulta fiscal mantém vínculos de serviço e classificação sem fabricar destino',()=>{
  const nbs=consultarContextoFiscal(base(),{tipo:'nbs',codigo:'1.0101.11.00',data:'2026-12-22'});
  expect(nbs.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'lc116',codigo:'01.01'}),href:'/lc116/1-01'})]));
  const lc=consultarContextoFiscal(base(),{tipo:'lc116',codigo:'1-01',data:'2026-12-22'});
  expect(lc.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'nbs',codigo:'999999999'}),estado:'sem-destino',href:undefined})]));
  const cst=consultarContextoFiscal(base(),{tipo:'cst',codigo:'000',sistema:'ibs-cbs',data:'2026-12-22'});
  expect(cst.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cclasstrib',codigo:'000001'})})]));
  const cclass=consultarContextoFiscal(base(),{tipo:'cclasstrib',codigo:'000001',data:'2026-12-22'});
  expect(cclass.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cst',codigo:'000',sistema:'ibs-cbs'})})]));
  const beneficio=consultarContextoFiscal(base(),{tipo:'cbenef',codigo:'SP010010',uf:'SP',data:'2026-12-22'});
  expect(beneficio.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cst',codigo:'40',sistema:'icms'})})]));
  const cstIcms=consultarContextoFiscal(base(),{tipo:'cst',sistema:'icms',codigo:'40',uf:'SP',data:'2026-12-22'});
  expect(cstIcms.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cbenef',codigo:'SP010010',uf:'SP'})})]));
  for (const r of [cst, cclass]) {
    expect(r.colecoes.find(c=>c.tabela==='ibs_cbs_parametro'&&c.escopo==='contexto-geral')?.registros).toEqual([
      expect.objectContaining({dados:expect.objectContaining({codigo:'ibs-teste',natureza:'aliquota-nominal'}),valores:{valor:'zero'}}),
    ]);
  }
});

test('consulta fiscal aplica EX expresso e mantém operação e regime sem enquadramento automático',()=>{
  const r=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22021000',data:'2026-12-22',ex:'01',operacao:'Venda',regime:'Normal'});
  expect(r.colecoes.find(c=>c.tabela==='tipi')?.registros).toEqual([expect.objectContaining({dados:expect.objectContaining({ex:'01'}),valores:{aliquota:'zero'}})]);
  expect(r.contextoNaoResolvido).toEqual(['operacao','regime']);
  expect(r.colecoes.find(c=>c.tabela==='is_ncm')).toMatchObject({disponibilidade:'sem-registros',fontes:['nfe-ncmis']});
  expect(()=>consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22030000',produto:'01022110',data:'2026-12-22'})).toThrow();
  expect(()=>consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22030000',data:'2026-02-30'})).toThrow();
});

test('consultas de ICMS e FCP separam hipótese por NCM, UF, vigência e escopo geral', () => {
  const sp=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22030000',data:'2026-12-22',uf:'SP'});
  expect(sp.colecoes.find(c=>c.tabela==='icms_interno'&&c.escopo==='relacao-oficial')?.registros).toEqual([
    expect.objectContaining({dados:expect.objectContaining({uf:'SP',codigo:'produto',condicao:'Condição de teste'}),vigencia:expect.objectContaining({estado:'vigente'})}),
  ]);
  expect(sp.colecoes.find(c=>c.tabela==='icms_interno'&&c.escopo==='contexto-uf')?.registros).toEqual(expect.arrayContaining([
    expect.objectContaining({dados:expect.objectContaining({codigo:'modal'}),valores:{aliquota:'zero'}}),
  ]));
  expect(sp.colecoes.filter(c=>c.tabela==='fcp').flatMap(c=>c.registros)).toEqual([]);
  const mg=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'22030000',data:'2026-12-22',uf:'MG'});
  expect(mg.colecoes.filter(c=>c.tabela==='icms_interno').flatMap(c=>c.registros)).toEqual([]);
  expect(mg.colecoes.find(c=>c.tabela==='fcp'&&c.escopo==='relacao-oficial')?.registros).toEqual([
    expect.objectContaining({dados:expect.objectContaining({uf:'MG',incorporado:'nao'}),vigencia:expect.objectContaining({estado:'futuro'}),valores:{percentual:'numerico'}}),
  ]);
  const outro=consultarContextoFiscal(base(),{tipo:'ncm',codigo:'01022110',data:'2027-01-01',uf:'MG'});
  expect(outro.colecoes.filter(c=>c.tabela==='fcp').flatMap(c=>c.registros)).toEqual([]);
});

test('consulta por CEST central sinaliza produto sem vínculo e não mistura resultados de outro CEST', () => {
  const incompat = consultarContextoFiscal(base(), {tipo:'cest',codigo:'0301000',produto:'22030000',uf:'SP',data:'2026-12-22'});
  expect(incompat.contextoNaoResolvido).toContain('produto-cest');
  expect(incompat.colecoes.filter(c=>c.tabela.startsWith('st_mva_')).flatMap(c=>c.registros).every(r=>r.dados.cest==='0301000')).toBe(true);
  expect(incompat.colecoes.find(c=>c.tabela==='icms_interno'&&c.escopo==='relacao-oficial')?.registros).toEqual([]);
  expect(incompat.colecoes.find(c=>c.tabela==='icms_interno'&&c.escopo==='contexto-uf')?.registros.every(r=>!r.dados.ncm_fonte)).toBe(true);
  const vinculado = consultarContextoFiscal(base(), {tipo:'cest',codigo:'0302100',produto:'22030000',uf:'SP',data:'2026-12-22'});
  expect(vinculado.contextoNaoResolvido).not.toContain('produto-cest');
  expect(vinculado.colecoes.find(c=>c.tabela==='st_mva_item')?.registros).toEqual([
    expect.objectContaining({dados:expect.objectContaining({cest:'0302100'}),selecionadoPor:['cest-publicado','ncm-publicado']}),
  ]);
});

test('a evidência da consulta IS respeita o EX solicitado', () => {
  const r=consultarContextoFiscal(base(),{tipo:'is-ncm',codigo:'22030000',ex:'01',data:'2026-12-22'});
  const registros=r.colecoes.find(c=>c.tabela==='is_ncm'&&c.escopo==='central')!.registros;
  expect(registros).toHaveLength(1);
  expect(r.vinculos.find(v=>v.destino.tipo==='ncm')?.evidencia.map(e=>e.chave)).toEqual(registros.map(l=>l.dados.chave));
  const ausente=consultarContextoFiscal(base(),{tipo:'is-ncm',codigo:'22030000',ex:'99',data:'2026-12-22'});
  expect(ausente.colecoes.find(c=>c.tabela==='is_ncm')?.registros).toEqual([]);
  expect(ausente.vinculos).toEqual([]);
});

test('fundamentos DARF históricos exigem interseção das três observações', () => {
  const anterior=base(), db=new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE meta(chave TEXT,valor TEXT); INSERT INTO meta VALUES ('hoje','2026-12-22');
    CREATE TABLE darf_receita(chave TEXT,codigo TEXT,codigo_fonte TEXT,nome TEXT,inicio TEXT,fim TEXT,url_fonte TEXT,visto_em TEXT,visto_ate TEXT);
    INSERT INTO darf_receita VALUES ('r','0013','13','Histórico','2025-01-01','','','2026-01-01','2026-02-01');
    CREATE TABLE darf_receita_fundamento(receita_chave TEXT,sequencial TEXT,visto_em TEXT,visto_ate TEXT);
    INSERT INTO darf_receita_fundamento VALUES ('r','1','2026-01-01','2026-01-15'),('r','2','2026-02-01','');
    CREATE TABLE darf_fundamento(sequencial TEXT,numero TEXT,tipo TEXT,data TEXT,orgaos TEXT,texto TEXT,url_fonte TEXT,visto_em TEXT,visto_ate TEXT);
    INSERT INTO darf_fundamento VALUES ('1','1','Ato','2025-01-01','[]','Antigo','','2026-01-01','2026-01-15'),
      ('1','2','Ato','2025-01-01','[]','Posterior ao vínculo','','2026-01-15','2026-02-01'),
      ('2','3','Ato','2025-01-01','[]','Posterior à receita','','2026-02-01','');
  `);
  try {
    usarBase(db);
    expect(fichaDarf('0013')[0]?.fundamentos.map(f=>f.texto)).toEqual(['Antigo']);
  } finally { usarBase(anterior); db.close(); }
});

test('CFOP e regra DF-e se referenciam nos dois sentidos apenas quando expressos no documento',()=>{
  const cfop=consultarContextoNoSite({tipo:'cfop',codigo:'5.102',data:'2026-12-22'});
  expect(cfop.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'regra-dfe',codigo:'TESTE01',documento:'nfe'}),estado:'catalogado',href:'/nfe/rejeicoes/539'})]));
  const regra=consultarContextoNoSite({tipo:'regra-dfe',codigo:'TESTE01',documento:'nfe',data:'2026-12-22'});
  expect(regra.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cfop',codigo:'5102'}),href:'/cfop/5102'})]));
  expect(regra.vinculos).toEqual(expect.arrayContaining([expect.objectContaining({destino:expect.objectContaining({tipo:'cfop',codigo:'6102'}),estado:'sem-destino',href:undefined})]));
});

test('controle concorrente da seleção troca NCM, serviço e classificações sem reutilizar resultados anteriores',async()=>{
  const pendentes=new Map<string,()=>void>();
  const controlador=criarControladorContexto(e=>new Promise(resolve=>{
    pendentes.set(e.codigo,()=>resolve(consultarContextoNoSite(e)));
  }));
  const primeira=controlador.selecionar({tipo:'ncm',codigo:'22030000',data:'2026-12-22',uf:'SP'});
  const segunda=controlador.selecionar({tipo:'ncm',codigo:'01022110',data:'2027-02-02',uf:'MG'});
  expect(controlador.estado()).toMatchObject({situacao:'carregando',contexto:{codigo:'01022110',uf:'MG'}});
  pendentes.get('01022110')!();
  expect(await segunda).toMatchObject({contexto:{codigo:'01022110'}});
  pendentes.get('22030000')!();
  expect(await primeira).toBeUndefined();
  expect(controlador.estado()).toMatchObject({situacao:'pronto',resultado:{contexto:{codigo:'01022110',uf:'MG'}}});
  expect((controlador.estado() as {resultado:ResultadoContextoFiscal}).resultado.resumo.colecoes.find(c=>c.tabela==='is_ncm')?.total).toBe(0);
  for(const [tipo,codigo] of [['cfop','5102'],['cest','0302100'],['nbs','101011100'],['lc116','01.01']] as const){
    const p=controlador.selecionar({tipo,codigo,data:'2026-12-22'});
    pendentes.get(codigo)!();
    expect(await p).toMatchObject({contexto:{tipo,codigo}});
  }
  const respostaErrada:ResultadoContextoFiscal=consultarContextoNoSite({tipo:'ncm',codigo:'22030000',data:'2026-12-22'});
  const outro=criarControladorContexto(async()=>respostaErrada);
  expect(await outro.selecionar({tipo:'ncm',codigo:'01022110',data:'2026-12-22'})).toBeUndefined();
  expect(outro.estado()).toMatchObject({situacao:'erro',contexto:{codigo:'01022110'}});
});

test('ficha NCM retorna todas as redações do IS, preserva ausência, zero, EX, observação e paginação',()=>{
  const linhas=dadosDaFicha('22030000').impostoSeletivo;
  expect(linhas).toHaveLength(9);
  expect(linhas).toEqual(registrosIsNcm('22030000'));
  expect(linhas.find(l=>l.ex_tipi==='01')).toMatchObject({aliquota_ad_valorem:'',aliquota_especifica:'3.5',unidade_tributavel:'20UN',regra_aliquota:'Critério variável de teste',regra_base_calculo:'VR-TESTE',vigencia_fim:'2027-12-31'});
  expect(linhas.find(l=>!l.ex_tipi&&!l.visto_ate)?.aliquota_ad_valorem).toBe('0');
  expect(situacaoIsNcm(linhas.find(l=>!!l.visto_ate)!)).toBe('Observação encerrada');
  expect(situacaoIsNcm(linhas.find(l=>!l.visto_ate)!)).toBe('Futuro');
  const primeira=paginaIsNcm(linhas,1),segunda=paginaIsNcm(linhas,2);
  expect(primeira.paginas).toBe(2);
  expect(primeira.linhas).toHaveLength(8);
  expect([...primeira.linhas,...segunda.linhas]).toEqual(linhas);
  const grupo=gruposDaRaiz('imposto-seletivo').find(g=>g.tabela==='is_ncm')!;
  expect(fichaOperacao(grupo,'22030000').versoes.map(v=>v.registro)).toEqual(linhas);
  expect(dadosDaFicha('99999999').impostoSeletivo).toEqual([]);
});

test('busca por sigla e código colados preserva códigos alfanuméricos oficiais',async()=>{
  const destino=join(DIR_TESTE,'busca-colada');
  const db=abrirBase(BASE_TESTE);gerarIndice(db,destino);db.close();
  const ler=async(arquivo:string)=>{
    const p=join(destino,arquivo);
    return existsSync(p)?JSON.parse(readFileSync(p,'utf8')):null;
  };
  expect((await buscar('cst000',ler)).map(r=>r.u)).toContain('/cst/ibs-cbs/000');
  expect(await buscar('cst000',ler)).toEqual(await buscar('CST 000',ler));
  expect(await buscar('cfop5102',ler)).toEqual(await buscar('CFOP 5102',ler));
  expect((await buscar('cfop5102',ler)).map(r=>r.u)).toContain('/cfop/5102');
  expect((await buscar('SP010010',ler)).map(r=>r.u)).toContain('/cbenef/sp/sp010010');
});

test('DARF preserva redações e histórico, com busca pelo código textual e denominações', async () => {
  expect(catalogoDarf()).toEqual([expect.objectContaining({codigo:'0013',nome:'Tributo específico de teste'})]);
  const ficha=fichaDarf('0013');
  expect(ficha).toHaveLength(2);
  expect(ficha[0]).toMatchObject({nome:'Tributo específico de teste',estado:'Vigente',fundamentos:[{numero:'7'}]});
  expect(ficha[1]).toMatchObject({nome:'Taxa antiga de teste',estado:'Extinta',fundamentos:[]});
  expect(rotasDarf().map(r=>r.caminho)).toEqual(['/darf/','/darf/0013']);
  expect(caminhosDaSecao('geral')).toContain('/darf/0013');
  const destino=join(DIR_TESTE,'busca-darf');
  const db=abrirBase(BASE_TESTE); gerarIndice(db,destino); db.close();
  const ler=async (arquivo:string)=>JSON.parse(readFileSync(join(destino,arquivo),'utf8'));
  for(const q of ['0013','13','DARF tributo específico','DARF taxa antiga']) expect((await buscar(q,ler)).map(r=>r.u)).toContain('/darf/0013');
});

test('GNRE separa código de receita e cadastro por UF, incluindo UF fora do portal', () => {
  expect(cadastrosGnre('receita', '100056')).toEqual(expect.arrayContaining([
    expect.objectContaining({ uf: 'PE', descricao: 'ICMS Importação', tipos: '0,1' }),
    expect.objectContaining({ uf: 'PE', descricao: 'ICMS Importação (Courier)', tipos: '1' }),
  ]));
  expect(ufGnre('ES')?.situacao).toBe('fora-portal');
  const rotas = rotasGnre().map(r => r.caminho);
  expect(rotas).toEqual(expect.arrayContaining(['/gnre/', '/gnre/es', '/gnre/pe', '/gnre/receita/100056', '/gnre/pe/produto']));
  expect(rotas.filter(r => /^\/gnre\/[a-z]{2}$/.test(r))).toHaveLength(27);
  expect(caminhosDaSecao('geral')).toEqual(expect.arrayContaining(rotas));
});

test('ICMS-ST separa hipótese legal histórica e observação, preserva zero e ausência', () => {
  const linhas = registrosSt('cest', '0302100');
  expect(linhas).toHaveLength(3);
  expect(linhas.filter(l => l.tipo === 'manual')).toMatchObject([{ inicio: '2020-01-01', fim: '2020-12-31', valor: '12' }]);
  expect(linhas.filter(l => l.tipo === 'pnst').map(valorSt)).toEqual(['0%', 'Sem valor informado']);
  expect(registrosSt('uf', 'SP').map(l => l.descricao)).toEqual(['Referência coletiva']);
  expect(rotasSt().map(r => r.caminho)).toEqual(expect.arrayContaining(['/icms-st/', '/icms-st/mva/', '/icms-st/mva/0302100', '/icms-st/mva/uf/sp', '/icms-st/segmento/03', '/icms-st/mva/uf/sp/segmento/03']));
  expect(registrosSt('cest', '0301000')).toEqual([]);
});

test('fichas com duas tabelas grandes dividem o orçamento entre as relações', () => {
  const grupo = gruposDaRaiz('cclasstrib')[0]!;
  for (const codigo of ['200052', '820007']) {
    const ficha = fichaOperacao(grupo, codigo);
    const limite = limiteLinhasDaFicha(ficha);
    expect(ficha.tabelas).toHaveLength(2);
    expect(ficha.tabelas.reduce((s, tabela) => s + Math.min(limite, tabela.linhas.length), 0)).toBeLessThanOrEqual(72);
    expect(paginasFicha(ficha)).toBe(Math.max(...ficha.tabelas.map(t => Math.ceil(t.linhas.length / limite))));
    for (const tabela of ficha.tabelas) {
      const linhas = Array.from({ length: paginasFicha(ficha) }, (_, i) => tabela.linhas.slice(i * limite, (i + 1) * limite)).flat();
      expect(linhas).toEqual(tabela.linhas);
    }
  }
  expect(limiteLinhasDaFicha(fichaOperacao(grupo, '000001'))).toBe(60);
});

test('o sitemap inclui as continuações das fichas genéricas', () => {
  const caminhos = caminhosDaSecao('regime-tarifario');
  expect(caminhos).toContain('/regime-tarifario/VI');
  expect(caminhos).toContain('/regime-tarifario/VI/pagina/2');
  expect(caminhos).not.toContain('/regime-tarifario/VI/pagina/3');
});

test('lista de capítulo e alíquota compartilha a identidade das continuações', () => {
  expect(paginasDe('/tec/aliquota/0', LINHAS_LISTA + 1, LINHAS_LISTA).map(p => p.caminho)).toEqual([
    '/tec/aliquota/0', '/tec/aliquota/0/pagina/2',
  ]);
  for (const [secao, rotas] of [['ncm', rotasCapitulosNcm()], ['tec', rotasAliquotasTec()], ['tipi', rotasAliquotasTipi()]] as const) {
    expect(rotas.length).toBeGreaterThan(0);
    expect(caminhosDaSecao(secao)).toEqual(expect.arrayContaining(rotas.map(r => r.caminho)));
  }
});

test('ISS preserva vigências concorrentes, alíquota vazia, histórico e precedência nacional', () => {
  const ro = fichaIss('1100015');
  expect(ro.resumo).toMatchObject({ total: 69, vigentes: 65, conflitos: 1, semAliquota: 1 });
  expect(ro.linhas.some(l => l.estado === 'intervalo-invertido')).toBe(true);
  expect(ro.linhas.some(l => l.estado === 'reserva-suplantada')).toBe(true);
  expect(fichaIss('2400208').resumo.vigentes).toBe(1);
  expect(fichaIss('3550308').resumo.total).toBe(0);
  const dir = join(DIR_TESTE, 'dados-iss');
  const db = abrirBase(BASE_TESTE);
  expect(gerarDadosIss(db, dir).linhas).toBe(70);
  db.close();
  const arquivo = JSON.parse(readFileSync(join(dir, '1100.json'), 'utf8'));
  expect(arquivo.municipios['1100015'].linhas).toHaveLength(69);
});

test('rotas municipais e busca preservam a identidade IBGE, o código local e o alias oficial', async () => {
  expect(rotasIss().find(r => r.caminho === '/iss/rn/acu')?.destino).toBe('/iss/rn/assu');
  expect(caminhosDaSecao('iss')).toContain('/iss/rn/assu');
  expect(caminhosDaSecao('iss')).not.toContain('/iss/rn/acu');
  const municipais = rotasMunicipais().map(r => r.caminho);
  expect(municipais).toContain('/nfse/codigo-de-servico/sao-paulo/01015');
  expect(municipais).toContain('/nfse/ctiss/belo-horizonte');
  expect(municipais).toContain('/nfse/ctiss/belo-horizonte/correlacoes');
  const destino = join(DIR_TESTE, 'busca-municipal');
  const db = abrirBase(BASE_TESTE); gerarIndice(db, destino); db.close();
  const ler = async (arquivo: string) => JSON.parse(readFileSync(join(destino, arquivo), 'utf8'));
  expect((await buscar('ISS Assu', ler)).map(r => r.u)).toContain('/iss/rn/assu');
  expect((await buscar('ISS São Paulo', ler)).map(r => r.u)).toEqual(expect.arrayContaining(['/iss/sp/sao-paulo', '/iss/sp']));
  expect((await buscar('01015', ler)).map(r => r.u)).toContain('/nfse/codigo-de-servico/sao-paulo/01015');
  expect((await buscar('0101-0/01-88', ler)).map(r => r.u)).toContain('/nfse/ctiss/belo-horizonte#codigo-0101-0%2F01-88');
});

test('Grupo 3 compartilha caminhos do catálogo, fichas, sitemap e busca', async () => {
  const exemplos = { lc116: '/lc116/1-01', nbs: '/nbs/101011100', ctribnac: '/ctribnac/010101', cnae: '/cnae/0111301', cbo: '/cbo/010105', 'natureza-juridica': '/natureza-juridica/230-5' } as const;
  for (const [raiz, caminho] of Object.entries(exemplos)) {
    expect(catalogo().find(s => s.href === `/${raiz}/`)?.ok).toBe(true);
    expect(rotasOperacao(raiz).map(r => r.caminho)).toContain(caminho);
    expect(caminhosDaSecao(raiz as keyof typeof exemplos)).toContain(caminho);
  }
  expect(rotasOperacao('nbs').map(r => r.caminho)).toContain('/nbs/capitulo/01');
  expect(rotasOperacao('cnae').map(r => r.caminho)).toContain('/cnae/divisao/01');
  expect(rotasOperacao('cnae').map(r => r.caminho)).toContain('/cnae/grau-de-risco/3');
  const destino = join(DIR_TESTE, 'busca-grupo3');
  const db = abrirBase(BASE_TESTE);
  expect(gerarIndice(db, destino).arquivos).toBeLessThanOrEqual(2000);
  db.close();
  const ler = async (arquivo: string) => JSON.parse(readFileSync(join(destino, arquivo), 'utf8'));
  for (const [consulta, caminho] of [['1.01', exemplos.lc116], ['01.01', exemplos.lc116], ['cTribNac 10101', exemplos.ctribnac], ['10101', exemplos.ctribnac], ['0101-05', exemplos.cbo], ['230-5', exemplos['natureza-juridica']], ['0111-3/01', exemplos.cnae], ['brigadeiro', exemplos.cbo]]) {
    expect((await buscar(consulta!, ler)).map(x => x.u)).toContain(caminho);
  }
});

test('fichas do Grupo 3 preservam relações, risco, notas e situação cadastral', () => {
  const ficha = (raiz: string, codigo: string) => fichaOperacao(gruposDaRaiz(raiz)[0]!, codigo);
  const lc = ficha('lc116', '1-01');
  expect(JSON.stringify(lc.tabelas)).toContain('/nbs/101011100');
  expect(JSON.stringify(lc.tabelas)).not.toContain('/nbs/999999999');
  expect(JSON.stringify(ficha('nbs', '101011100').tabelas)).toContain('Nota oficial de teste');
  expect(JSON.stringify(ficha('nbs', '101011100').tabelas)).toContain('/reforma/anexo/i');
  expect(JSON.stringify(ficha('cbo', '010105').tabelas)).toContain('Brigadeiro');
  expect(JSON.stringify(ficha('cnae', '0111301').tabelas)).toContain('3%');
  expect(JSON.stringify(ficha('natureza-juridica', '230-5').versoes)).toContain('10/12/2022');
});

test('correlações encerradas ficam identificadas e documentos gerais permanecem acessíveis', () => {
  const ficha = fichaOperacao(gruposDaRaiz('cindop')[0]!, '010101');
  const relacoes = ficha.tabelas.find(t => t.titulo.startsWith('Correlações oficiais'))!;
  expect(relacoes.linhas.some(l => l.some(c => typeof c === 'string' && c.includes('Observação encerrada') && c.includes('01/06/2025')))).toBe(true);
  expect(relacoes.linhas.some(l => l.some(c => typeof c === 'string' && c.includes('Observação aberta')))).toBe(true);
  expect(JSON.stringify(documentosRaiz('nbs'))).toContain('Regra geral de teste');
  expect(JSON.stringify(documentosRaiz('nbs'))).toContain('Nota de seção de teste');
  expect(JSON.stringify(documentosRaiz('cindop'))).toContain('Regra documental de teste');
  expect(JSON.stringify(ficha.tabelas)).toContain('Regra documental de teste');
});

test('normalização e plurais da busca', () => {
  expect(normalizar('2203.00.00')).toBe('22030000');
  expect(normalizar('Cervéja')).toBe('cerveja');
  for (const [plural, singular] of [['cervejas', 'cerveja'], ['animais', 'animal'], ['produtores', 'produtor'], ['avioes', 'aviao']] as const)
    expect(radical(plural)).toBe(radical(singular));
});

test('índice da fixture ordena tabelas e cruza radicais', async () => {
  const destino = join(DIR_TESTE, 'busca');
  const db = abrirBase(BASE_TESTE);
  expect(gerarIndice(db, destino).arquivos).toBeLessThanOrEqual(2000);
  db.close();
  const ler = async (arquivo: string) => JSON.parse(readFileSync(join(destino, arquivo), 'utf8'));
  const resultados = await buscar('CERVEJA', ler);
  expect(resultados.map(r => r.t).slice(0, 2)).toEqual(['NCM', 'CEST']);
  expect(await buscar('cervejas', ler)).toEqual(resultados);
  expect(await buscar('cerveja malte', ler)).toEqual([resultados[0]]);
  expect((await buscar('2203.00', ler))[0]?.u).toBe('/ncm/22030000');
  expect((await buscar('alimentares', ler))[0]?.u).toBe('/secao/IV');
  expect((await buscar('22', ler)).some(r => r.c === '22049999')).toBe(false);
  expect((await buscar('regime teste', ler)).some(r => r.u === '/monofasico/2202')).toBe(true);
  expect((await buscar('tratamento teste', ler)).some(r => r.u === '/zona-franca/22021000')).toBe(true);
});

test('as seções mostram as planilhas carregadas e mantêm referências sem ficha como texto', () => {
  expect(secao('monofasico').lista()[0]?.href).toBe('/monofasico/2202');
  expect(secao('zona-franca').fichas()[0]?.codigo).toBe('22021000');
  const semFicha = secao('producao-nacional').fichas().find(f => f.codigo === '99999999');
  expect(semFicha?.campos?.[0]?.[1]).toBe('9999.99.99');
});

test('desce só pelo prefixo pedido quando a fatia de código é grande', async () => {
  const acessos: string[] = [];
  const ler = async (arquivo: string) => {
    acessos.push(arquivo);
    return arquivo === 'codigo/50.json' ? [{ c: '500', subdividido: true }] : [{ c: '509123' }];
  };
  expect((await buscar('5091', ler))[0]?.c).toBe('509123');
  expect(acessos).toEqual(['codigo/50.json', 'codigo/509.json']);
});

test('limita depois de cruzar os termos e lê só as partes necessárias', async () => {
  const acessos: string[] = [];
  const encontrados = await buscar('teste malte', async arquivo => {
    acessos.push(arquivo);
    if (arquivo === 'texto/prefixos.json') return ['tes', 'mal'];
    if (arquivo === 'texto/tes.json') return { teste: Array.from({ length: 2100 }, (_, i) => i) };
    if (arquivo === 'texto/mal.json') return { malte: Array.from({ length: 100 }, (_, i) => i + 1999) };
    const inicio = arquivo === 'docs/p19.json' ? 1900 : 2000;
    return Array.from({ length: 100 }, (_, i) => ({ c: String(inicio + i) }));
  });
  expect(encontrados).toHaveLength(50);
  expect(encontrados[0]?.c).toBe('1999');
  expect(encontrados.at(-1)?.c).toBe('2048');
  expect(acessos.filter(a => a.startsWith('docs/'))).toEqual(['docs/p19.json', 'docs/p20.json']);
});

describe('dados do site', () => {
  test('cestsDoNcm casa por prefixo sem duplicar', () => {
    expect(cestsDoNcm('22021000')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
    expect(cestsDoNcm('22029900')).toEqual([{ codigo: '0301000', descricao: 'Refrigerante em vidro' }]);
  });
  test('vigente e futuro: TEC de hoje e a de 2027', () => {
    expect(vigente<{ aliquota_ii: string }>('tec', '22030000')?.aliquota_ii).toBe('20');
    expect(futuro<{ aliquota_ii: string; vigencia_inicio: string }>('tec', '22030000')).toMatchObject({ aliquota_ii: '16', vigencia_inicio: '2027-01-01' });
    expect(futuro<{ aliquota: string }>('tipi', '22030000+')?.aliquota).toBe('5');
    expect(futuro('tec', '22021000')).toBeUndefined();
  });
  test('histórico em ordem cronológica', () => {
    expect(historico('tec', '22030000').map((r) => r.aliquota_ii)).toEqual(['20', '16']);
  });
  test('fonte, filhos e irmãos com a mesma alíquota', () => {
    expect(fonte('camex-tec').nome).toBe('Tarifa Externa Comum');
    expect(() => fonte('nao-existe')).toThrow();
    expect(filhos('22').map((f) => f.codigo)).toEqual(['2202', '22030000']);
    expect(filhos('2202').map((f) => f.codigo)).toEqual(['22021000', '22029900']);
    expect(irmaosMesmaAliquota('22021000', 5)).toEqual(['22030000']);
  });
  test('código extinto não está vigente mas tem histórico', () => {
    expect(vigente('ncm', '22049999')).toBeUndefined();
    expect(historico('ncm', '22049999')).toHaveLength(1);
  });
});
