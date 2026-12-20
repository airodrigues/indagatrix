import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, test } from 'vitest';
import { z } from 'zod';
import { CAMPOS_CONTROLE, escreverCsv, gravarFontes, type DefinicaoTabela } from '@indagatrix/nucleo';
import { cst, cclasstrib, lc214Relacao, nbs, nfseCorrelacao, lc116, ctribnac, cindop, municipio, nfseMunicipio, nfseAdesao, issqn, issqnManual, servicoMunicipal, cnae, cnaeRat, cnaeGrauRisco } from '@indagatrix/tabelas';
import { nfeCampoXml, nfeCampoLeiaute, nfeCronograma, nfeDominio } from '@indagatrix/tabelas';
import { nfeMensagem, nfeRegra, dfeMensagem, cteMensagem } from '@indagatrix/tabelas';
import { gerarBase } from '../src/gerar.ts';

type Ncm = { codigo: string; descricao: string };
type Tipi = { ncm: string; ex: string; aliquota: string };
const ncm: DefinicaoTabela<Ncm> = {
  nome: 'ncm', arquivo: () => 'ncm.csv', campos: ['codigo', 'descricao'],
  esquema: z.object({ codigo: z.string(), descricao: z.string() }), chave: (r) => r.codigo,
};
const tipi: DefinicaoTabela<Tipi> = {
  nome: 'tipi', arquivo: () => 'tipi.csv', campos: ['ncm', 'ex', 'aliquota'],
  esquema: z.object({ ncm: z.string(), ex: z.string(), aliquota: z.string() }), chave: (r) => `${r.ncm}+${r.ex}`,
};

const ctl = (chave: string, extra: Record<string, string> = {}) => ({
  chave, vigencia_inicio: '', vigencia_fim: '', ato: '', visto_em: '2026-12-01', visto_ate: '', fonte: 'f', ...extra,
});

test('referências transversais preservam família, modelo e contexto tributário', () => {
  const raiz=mkdtempSync(join(tmpdir(),'indagatrix-transversal-'));
  const gravar=(def: typeof nfeMensagem | typeof nfeRegra | typeof dfeMensagem | typeof cteMensagem | typeof nfeCampoXml, arquivo:string, linhas:Record<string,string>[]) =>
    escreverCsv(join(raiz,arquivo),[...CAMPOS_CONTROLE,...def.campos],linhas);
  gravar(nfeMensagem,'nfe_mensagem.csv',[{...ctl('m'),cstat:'123',mensagem:'MOC'}]);
  gravar(nfeRegra,'nfe_regra.csv',[{...ctl('r'),cstat:'123',modelos:'65',mensagem:'Regra NFC-e'}]);
  gravar(cteMensagem,'cte_mensagem.csv',[{...ctl('c'),cstat:'123',modelos:'57/67',mensagem:'CT-e'}]);
  gravar(dfeMensagem,'dfe_mensagem-nfsvia.csv',[{...ctl('v'),documento:'nfsvia',cstat:'123',mensagem:'Erro da Via'}]);
  gravar(dfeMensagem,'dfe_mensagem-bpe.csv',[{...ctl('b'),documento:'bpe',modelo:'63',cstat:'123',mensagem:'BP-e'}]);
  gravar(nfeCampoXml,'nfe_campo_xml-010i.csv',[
    {...ctl('i'),tag:'CST',caminho:'/NFe/imposto/ICMS/CST',natureza:'elemento'},
    {...ctl('t'),tag:'CST',caminho:'/NFe/imposto/IBSCBS/CST',natureza:'elemento'},
  ]);
  const saida=join(raiz,'base.sqlite');
  gerarBase({dadosDir:raiz,saida,hoje:'2026-12-20',tabelas:[nfeMensagem,nfeRegra,dfeMensagem,cteMensagem,nfeCampoXml]});
  const db=new DatabaseSync(saida);
  expect(db.prepare('SELECT documento, modelos, chave_origem FROM dfe_cstat_referencia ORDER BY chave_origem').all()).toEqual([
    {documento:'bpe',modelos:'63',chave_origem:'b'},
    {documento:'cte',modelos:'57/67',chave_origem:'c'},
    {documento:'nfe',modelos:'',chave_origem:'m'},
    {documento:'nfe',modelos:'65',chave_origem:'r'},
  ]);
  expect(db.prepare('SELECT cstat FROM dfe_cstat').all()).toEqual([{cstat:'123'}]);
  expect(db.prepare('SELECT tag,chave_origem FROM rtc_tag_referencia').all()).toEqual([{tag:'CST',chave_origem:'t'}]);
  db.close();
});

test('NF-e resolve caminho XML exato, evento expresso e código de município', () => {
  const raiz=mkdtempSync(join(tmpdir(),'indagatrix-nfe-campos-'));
  const xml=(chave:string,caminho:string,evento='')=>({...ctl(chave),caminho,tag:caminho.split('/').at(-1)!,natureza:'elemento',evento,pacote:'PL_010i_v1.02'});
  escreverCsv(join(raiz,'nfe_campo_xml-010i.csv'),[...CAMPOS_CONTROLE,...nfeCampoXml.campos],[xml('a','/NFe/infNFe/emit/CNPJ'),xml('b','/NFe/infNFe/dest/CNPJ'),xml('e','/detEvento/CNPJ','211110')]);
  escreverCsv(join(raiz,'nfe_campo_leiaute.csv'),[...CAMPOS_CONTROLE,...nfeCampoLeiaute.campos],[{...ctl('m'),campo:'CNPJ',caminho:'/NFe/infNFe/emit/CNPJ',tipo_ocorrencia:'elemento'},{...ctl('s'),campo:'CNPJ',caminho:'',tipo_ocorrencia:'elemento'}]);
  escreverCsv(join(raiz,'nfe_cronograma.csv'),[...CAMPOS_CONTROLE,...nfeCronograma.campos],[{...ctl('c'),tipo:'evento',codigo:'211110',producao:'05/04/2027'},{...ctl('r'),tipo:'regra',codigo:'211110',producao:'01/01/2026'}]);
  escreverCsv(join(raiz,'nfe_dominio-cmun.csv'),[...CAMPOS_CONTROLE,...nfeDominio.campos],[{...ctl('b'),tabela:'cmun',codigo:'5300108',descricao:'Brasília DF'},{...ctl('x'),tabela:'cmun',codigo:'0000000',descricao:'Brasília'}]);
  escreverCsv(join(raiz,'municipio.csv'),[...CAMPOS_CONTROLE,...municipio.campos],[{...ctl('5300108'),codigo_ibge:'5300108',nome:'Brasília',uf:'DF'}]);
  const saida=join(raiz,'base.sqlite');
  gerarBase({dadosDir:raiz,saida,hoje:'2026-12-20',tabelas:[nfeCampoXml,nfeCampoLeiaute,nfeCronograma,nfeDominio,municipio]});
  const db=new DatabaseSync(saida);
  expect(db.prepare('SELECT chave_leiaute,chave_xsd FROM nfe_campo_leiaute_xsd').all()).toEqual([{chave_leiaute:'m',chave_xsd:'a'}]);
  expect(db.prepare('SELECT chave_xsd,producao FROM nfe_campo_evento_cronograma').all()).toEqual([{chave_xsd:'e',producao:'05/04/2027'}]);
  expect(db.prepare('SELECT codigo,codigo_ibge,nome_ibge FROM nfe_cmun_ibge ORDER BY codigo').all()).toEqual([{codigo:'0000000',codigo_ibge:null,nome_ibge:null},{codigo:'5300108',codigo_ibge:'5300108',nome_ibge:'Brasília'}]);
  db.close();
});

test('ISS conserva conflitos e intervalos inválidos, com precedência nacional sobre reserva manual', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-iss-base-'));
  const nacional = (chave:string, aliquota:string, extra:Record<string,string> = {}) => ({ ...ctl(chave,{ vigencia_inicio:'2026-01-01', ...extra }), codigo_ibge:'3100104', uf:'MG', nome_municipio:'Abadia', codigo_servico:'01.01.01.000', incidencia:'01.01.01.000', ctribnac:'010101', aliquota, situacao_fonte:extra.situacao_fonte ?? 'normal' });
  escreverCsv(join(raiz,'issqn-mg.csv'), [...CAMPOS_CONTROLE,...issqn.campos], [nacional('a','5'), nacional('b','2'), nacional('c',''), nacional('d','9',{visto_ate:'2026-12-18'}), nacional('e','8',{vigencia_inicio:'2027-01-01',vigencia_fim:'2026-01-01',situacao_fonte:'intervalo-invertido'}), nacional('f','3',{vigencia_inicio:'2027-01-01'})]);
  escreverCsv(join(raiz,'issqn_manual.csv'), [...CAMPOS_CONTROLE,...issqnManual.campos], ['3100104','5300108'].map(codigo_ibge=>({...ctl(codigo_ibge), codigo_ibge, uf:codigo_ibge.startsWith('31')?'MG':'DF', codigo_servico:'1.01', aliquota:'4'})));
  gerarBase({dadosDir:raiz,saida:join(raiz,'base.sqlite'),hoje:'2026-12-19',tabelas:[issqn,issqnManual]});
  const db = new DatabaseSync(join(raiz,'base.sqlite'));
  expect(db.prepare('SELECT aliquota FROM issqn_vigente ORDER BY aliquota').all().map(r=>r.aliquota)).toEqual(['','2','5']);
  expect(db.prepare('SELECT aliquota FROM issqn_futuro').get()?.aliquota).toBe('3');
  expect(db.prepare('SELECT redacoes, aliquotas_distintas, sem_aliquota FROM issqn_conflitos_vigentes').get()).toMatchObject({redacoes:3,aliquotas_distintas:2,sem_aliquota:1});
  expect(db.prepare('SELECT codigo_ibge FROM issqn_manual_vigente').all().map(r=>r.codigo_ibge)).toEqual(['5300108']);
  db.close();
});

test('relaciona somente NCMs vigentes existentes e classificações da mesma redação, inclusive prefixos', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-lc214-'));
  escreverCsv(join(raiz, 'ncm.csv'), [...CAMPOS_CONTROLE, ...ncm.campos], [
    { ...ctl('10062010'), codigo: '10062010', descricao: 'Arroz' },
    { ...ctl('10062020'), codigo: '10062020', descricao: 'Arroz' },
    { ...ctl('100620'), codigo: '100620', descricao: 'Subposição' },
    { ...ctl('10062030', { vigencia_fim: '2026-12-01' }), codigo: '10062030', descricao: 'Encerrado' },
  ]);
  escreverCsv(join(raiz, 'cclasstrib.csv'), [...CAMPOS_CONTROLE, ...cclasstrib.campos], [
    { ...ctl('200003+2026-01-01'), codigo: '200003', inicio: '2026-01-01' },
  ]);
  const rel = (chave: string, codigo: string, tipo_codigo = 'NCM', cclasstrib = '200003', inicio_classificacao = '2026-01-01') => ({
    ...ctl(chave), codigo, tipo_codigo, cclasstrib, inicio_classificacao, permissao: 'VEDADO',
  });
  escreverCsv(join(raiz, 'lc214_relacao.csv'), [...CAMPOS_CONTROLE, ...lc214Relacao.campos], [
    rel('completo', '10062010'), rel('prefixo', '100620'), rel('ausente', '10062099'), rel('nbs', '100620101', 'NBS'),
    rel('classe-ausente', '10062010', 'NCM', '200999'), rel('versao-ausente', '10062010', 'NCM', '200003', '2025-01-01'),
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [ncm, cclasstrib, lc214Relacao] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT chave, ncm, permissao FROM lc214_relacao_ncm_vigente ORDER BY chave, ncm').all()).toEqual([
      { chave: 'completo', ncm: '10062010', permissao: 'VEDADO' },
      { chave: 'prefixo', ncm: '10062010', permissao: 'VEDADO' },
      { chave: 'prefixo', ncm: '10062020', permissao: 'VEDADO' },
    ]);
    expect(db.prepare('SELECT count(*) n FROM lc214_relacao').get()?.n).toBe(6);
  } finally { db.close(); }
});

test('relaciona NBS completos da LC 214 somente por identidade vigente e conserva variantes e condições', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-nbs-'));
  escreverCsv(join(raiz, 'nbs.csv'), [...CAMPOS_CONTROLE, ...nbs.campos], [
    { ...ctl('115021000'), codigo: '115021000', codigo_fonte: '1.1502.10.00', tipo_registro: 'servico' },
    { ...ctl('11502'), codigo: '11502', codigo_fonte: '1.1502', tipo_registro: 'hierarquia' },
    { ...ctl('115022000', { vigencia_fim: '2026-12-01' }), codigo: '115022000', codigo_fonte: '1.1502.20.00', tipo_registro: 'servico' },
  ]);
  escreverCsv(join(raiz, 'cclasstrib.csv'), [...CAMPOS_CONTROLE, ...cclasstrib.campos], [{ ...ctl('200043+2026-01-01'), codigo: '200043', inicio: '2026-01-01' }]);
  const rel = (chave: string, codigo: string, extra = {}) => ({ ...ctl(chave), codigo, tipo_codigo: 'NBS', cclasstrib: '200043', inicio_classificacao: '2026-01-01', permissao: '', condicao: '', ...extra });
  escreverCsv(join(raiz, 'lc214_relacao.csv'), [...CAMPOS_CONTROLE, ...lc214Relacao.campos], [
    rel('completo', '115021000', { condicao: 'Condição oficial' }), rel('pontuado', '1.1502.10.00', { permissao: 'VEDADO' }), rel('prefixo', '11502'),
    rel('ausente', '115029999'), rel('encerrado', '115022000'), rel('outra-redacao', '115021000', { inicio_classificacao: '2025-01-01' }), rel('ncm', '115021000', { tipo_codigo: 'NCM' }),
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [nbs, cclasstrib, lc214Relacao] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT chave,nbs,permissao,condicao FROM lc214_relacao_nbs_vigente ORDER BY chave').all()).toEqual([
      { chave: 'completo', nbs: '115021000', permissao: '', condicao: 'Condição oficial' },
      { chave: 'pontuado', nbs: '115021000', permissao: 'VEDADO', condicao: '' },
    ]);
    expect(db.prepare('SELECT count(*) n FROM lc214_relacao').get()?.n).toBe(7);
  } finally { db.close(); }
});

test('mantém todas as correlações referenciais e resolve somente destinos vigentes existentes', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-correlacao-'));
  escreverCsv(join(raiz, 'lc116.csv'), [...CAMPOS_CONTROLE, ...lc116.campos], [{ ...ctl('01.01'), codigo: '01.01' }]);
  escreverCsv(join(raiz, 'ctribnac.csv'), [...CAMPOS_CONTROLE, ...ctribnac.campos], [{ ...ctl('990101'), codigo: '990101' }]);
  escreverCsv(join(raiz, 'nbs.csv'), [...CAMPOS_CONTROLE, ...nbs.campos], [{ ...ctl('115021000'), codigo: '115021000', tipo_registro: 'servico' }]);
  escreverCsv(join(raiz, 'cindop.csv'), [...CAMPOS_CONTROLE, ...cindop.campos], [{ ...ctl('050101'), codigo: '050101' }]);
  escreverCsv(join(raiz, 'cclasstrib.csv'), [...CAMPOS_CONTROLE, ...cclasstrib.campos], [{ ...ctl('000001'), codigo: '000001', ind_nfse: 'nao' }]);
  escreverCsv(join(raiz, 'nfse_correlacao.csv'), [...CAMPOS_CONTROLE, ...nfseCorrelacao.campos], [
    { ...ctl('legal-1'), lc116_codigo: '01.01', nbs: '115021000', cindop: '050101', cclasstrib: '000001' },
    { ...ctl('legal-2'), lc116_codigo: '01.01', nbs: '115021000', cindop: '050101', cclasstrib: '200043' },
    { ...ctl('tecnico'), ctribnac_codigo: '990101' },
    { ...ctl('ausente'), ctribnac_codigo: '990501', nbs: '110031000', cindop: '100999', cclasstrib: '200999' },
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [lc116, ctribnac, nbs, cindop, cclasstrib, nfseCorrelacao] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT chave,lc116_destino,ctribnac_destino,nbs_destino,cindop_destino,cclasstrib_destino FROM nfse_correlacao_destinos_vigentes ORDER BY chave').all()).toEqual([
      { chave: 'ausente', lc116_destino: '', ctribnac_destino: '', nbs_destino: '', cindop_destino: '', cclasstrib_destino: '' },
      { chave: 'legal-1', lc116_destino: '01.01', ctribnac_destino: '', nbs_destino: '115021000', cindop_destino: '050101', cclasstrib_destino: '000001' },
      { chave: 'legal-2', lc116_destino: '01.01', ctribnac_destino: '', nbs_destino: '115021000', cindop_destino: '050101', cclasstrib_destino: '' },
      { chave: 'tecnico', lc116_destino: '', ctribnac_destino: '990101', nbs_destino: '', cindop_destino: '', cclasstrib_destino: '' },
    ]);
  } finally { db.close(); }
});

test('gera índices pelo cadastro IBGE e preserva ausência de Anexo A ou adesão', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-municipios-'));
  escreverCsv(join(raiz, 'municipio.csv'), [...CAMPOS_CONTROLE, ...municipio.campos], [
    { ...ctl('5101837'), codigo_ibge: '5101837', nome: 'Boa Esperança do Norte', uf: 'MT', codigo_uf: '51', nome_uf: 'Mato Grosso', chave_indice: 'mt/boa-esperanca-do-norte' },
    { ...ctl('5300108'), codigo_ibge: '5300108', nome: 'Brasília', uf: 'DF', codigo_uf: '53', nome_uf: 'Distrito Federal', chave_indice: 'df/brasilia' },
  ]);
  escreverCsv(join(raiz, 'nfse_municipio.csv'), [...CAMPOS_CONTROLE, ...nfseMunicipio.campos], [{ ...ctl('5300108'), codigo_ibge: '5300108', nome_fonte: 'Brasília' }]);
  escreverCsv(join(raiz, 'nfse_adesao.csv'), [...CAMPOS_CONTROLE, ...nfseAdesao.campos], [
    { ...ctl('5101837'), codigo_ibge: '5101837', status_convenio: 'Conveniado Ativo', inicio_vigencia_convenio: '2025-01-01' },
    { ...ctl('pendente'), codigo_ibge: '', nome_fonte: 'Cidade não associada', status_convenio: 'Conveniado Ativo' },
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [municipio, nfseMunicipio, nfseAdesao] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT codigo_ibge, chave_indice, codigo_anexo_a, codigo_adesao, status_convenio FROM municipio_adesao_vigente ORDER BY codigo_ibge').all()).toEqual([
      { codigo_ibge: '5101837', chave_indice: 'mt/boa-esperanca-do-norte', codigo_anexo_a: '', codigo_adesao: '5101837', status_convenio: 'Conveniado Ativo' },
      { codigo_ibge: '5300108', chave_indice: 'df/brasilia', codigo_anexo_a: '5300108', codigo_adesao: '', status_convenio: '' },
    ]);
    expect(db.prepare('SELECT uf,chave_indice,municipios FROM municipio_uf_vigente ORDER BY uf').all()).toEqual([
      { uf: 'DF', chave_indice: 'df', municipios: 1 }, { uf: 'MT', chave_indice: 'mt', municipios: 1 },
    ]);
    expect(db.prepare('SELECT count(*) n FROM nfse_adesao_vigente').get()?.n).toBe(2);
  } finally { db.close(); }
});

test('gera uma única tabela CST a partir de partições independentes, preservando códigos coincidentes', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-cst-'));
  const dadosDir = join(raiz, 'dados');
  for (const sistema of ['ipi', 'pis']) {
    const dados = cst.esquema.parse({ sistema, tabela: 'situacao', codigo: '01', descricao: sistema, texto: '', origem: '', tributacao: '', inicio: '2010-04-01', nota: '' });
    escreverCsv(join(dadosDir, cst.arquivo(dados)), [...CAMPOS_CONTROLE, ...cst.campos], [{ ...ctl(cst.chave(dados)), ...dados }]);
  }
  const saida = join(raiz, 'saida', 'indagatrix.sqlite');
  gerarBase({ dadosDir, saida, hoje: '2026-12-19', tabelas: [cst] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT sistema,codigo FROM cst_vigente ORDER BY sistema').all()).toEqual([{ sistema: 'ipi', codigo: '01' }, { sistema: 'pis', codigo: '01' }]);
  } finally { db.close(); }
});

test('preserva códigos municipais encerrados sem data declarada no histórico, fora do catálogo vigente', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-servico-municipal-'));
  const codigo_ibge = '3304557';
  const tabela = 'prestado';
  escreverCsv(join(raiz, servicoMunicipal.arquivo({ codigo_ibge })), [...CAMPOS_CONTROLE, ...servicoMunicipal.campos], [
    { ...ctl('a'), codigo_ibge, tabela, codigo: '01.01.01', situacao_fonte: '' },
    { ...ctl('b'), codigo_ibge, tabela, codigo: '07.02.02', situacao_fonte: 'encerrado' },
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [servicoMunicipal] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT codigo FROM servico_municipal_vigente').all()).toEqual([{ codigo: '01.01.01' }]);
    expect(db.prepare('SELECT count(*) n FROM servico_municipal').get()?.n).toBe(2);
  } finally { db.close(); }
});

test('RAT usa a subclasse exata e a NR-04 usa a classe publicada, sem preencher ausências ou aplicar versão encerrada', () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-cnae-riscos-'));
  escreverCsv(join(raiz, 'cnae.csv'), [...CAMPOS_CONTROLE, ...cnae.campos], [
    { ...ctl('022'), codigo: '022', nivel: 'grupo', pai: '02' },
    { ...ctl('02209'), codigo: '02209', nivel: 'classe', pai: '022' },
    { ...ctl('0220901'), codigo: '0220901', nivel: 'subclasse', pai: '02209' },
    { ...ctl('0220902'), codigo: '0220902', nivel: 'subclasse', pai: '02209' },
    { ...ctl('0111301'), codigo: '0111301', nivel: 'subclasse', pai: '01113' },
  ]);
  escreverCsv(join(raiz, 'cnae-rat-2010.csv'), [...CAMPOS_CONTROLE, ...cnaeRat.campos], [
    { ...ctl('0220901+2010-01-01', { vigencia_inicio: '2010-01-01', vigencia_fim: '2020-06-30' }), codigo: '0220901', aliquota: '2', inicio: '2010-01-01', fim: '2020-06-30' },
  ]);
  escreverCsv(join(raiz, 'cnae-rat.csv'), [...CAMPOS_CONTROLE, ...cnaeRat.campos], [
    { ...ctl('0220901+2020-07-01', { vigencia_inicio: '2020-07-01' }), codigo: '0220901', aliquota: '3', inicio: '2020-07-01' },
    { ...ctl('0111301+2020-07-01', { vigencia_inicio: '2020-07-01' }), codigo: '0111301', aliquota: '1', inicio: '2020-07-01' },
  ]);
  escreverCsv(join(raiz, 'cnae_grau_risco.csv'), [...CAMPOS_CONTROLE, ...cnaeGrauRisco.campos], [
    { ...ctl('02209+2022-11-09', { vigencia_inicio: '2022-11-09' }), codigo: '02209', grau_risco: '4', inicio: '2022-11-09' },
    { ...ctl('01113+2022-11-09', { vigencia_inicio: '2022-11-09' }), codigo: '01113', grau_risco: '3', inicio: '2022-11-09' },
  ]);
  const saida = join(raiz, 'base.sqlite');
  gerarBase({ dadosDir: raiz, saida, hoje: '2026-12-19', tabelas: [cnae, cnaeRat, cnaeGrauRisco] });
  const db = new DatabaseSync(saida, { readOnly: true });
  try {
    expect(db.prepare('SELECT codigo, rat_aliquota, nr04_codigo, nr04_grau FROM cnae_riscos_vigentes ORDER BY codigo').all()).toEqual([
      { codigo: '0111301', rat_aliquota: '1', nr04_codigo: '', nr04_grau: '' },
      { codigo: '02209', rat_aliquota: '', nr04_codigo: '02209', nr04_grau: '4' },
      { codigo: '0220901', rat_aliquota: '3', nr04_codigo: '02209', nr04_grau: '4' },
      { codigo: '0220902', rat_aliquota: '', nr04_codigo: '02209', nr04_grau: '4' },
    ]);
    expect(db.prepare('SELECT count(*) n FROM cnae_rat WHERE codigo = ?').get('0220901')?.n).toBe(2);
  } finally { db.close(); }
});

function preparar() {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-base-'));
  const dados = join(raiz, 'dados');
  escreverCsv(join(dados, 'ncm.csv'), [...CAMPOS_CONTROLE, 'codigo', 'descricao'], [
    { ...ctl('22030000'), codigo: '22030000', descricao: 'Cervejas' },
    { ...ctl('22041000'), codigo: '22041000', descricao: 'Espumantes' },
    { ...ctl('22042100', { visto_ate: '2026-12-10' }), codigo: '22042100', descricao: 'Extinto' },
  ]);
  escreverCsv(join(dados, 'tipi.csv'), [...CAMPOS_CONTROLE, 'ncm', 'ex', 'aliquota'], [
    { ...ctl('22030000+', { vigencia_fim: '2026-12-31', visto_ate: '2026-12-19' }), ncm: '22030000', ex: '', aliquota: '3.9' },
    { ...ctl('22030000+', { vigencia_inicio: '2027-01-01', visto_em: '2026-12-19' }), ncm: '22030000', ex: '', aliquota: '5' },
    { ...ctl('22041000+', { vigencia_inicio: '2027-02-01', vigencia_fim: '2027-01-01' }), ncm: '22041000', ex: '', aliquota: '4' },
  ]);
  mkdirSync(join(dados, '_atualizacoes'));
  writeFileSync(join(dados, '_atualizacoes', '2026-12-19.json'), JSON.stringify({
    data: '2026-12-19', fontes: ['f'],
    diffs: [
      { tabela: 'ncm', incluidos: ['22030000'], alterados: [], excluidos: ['22042100'], reabertos: [] },
      { tabela: 'tipi', incluidos: [], alterados: [{ chave: '22030000+', campos: ['aliquota'] }], excluidos: [], reabertos: [] },
    ],
  }));
  gravarFontes(dados, { f: { id: 'f', nome: 'F', orgao: 'O', url: 'u', formato: 'json', ultimo_hash: 'h', ultima_coleta: '2026-12-19', ultima_mudanca: '2026-12-19', situacao: 'falhou', mensagem: 'HTTP 503', registros: 2 } });
  const saida = join(raiz, 'saida', 'indagatrix.sqlite');
  gerarBase({ dadosDir: dados, saida, hoje: '2026-12-19', tabelas: [ncm, tipi] });
  return new DatabaseSync(saida, { readOnly: true });
}

describe('gerarBase', () => {
  const db = preparar();
  const um = (sql: string) => Object.values(db.prepare(sql).get() as object)[0];

  test('visão vigente conta só as versões em vigor hoje', () => {
    expect(um('SELECT count(*) FROM ncm_vigente')).toBe(2);
    expect(um('SELECT count(*) FROM ncm')).toBe(3);
  });

  test('vigência futura aparece em _futuro e não em _vigente', () => {
    expect(um("SELECT aliquota FROM tipi_vigente WHERE chave = '22030000+'")).toBe('3.9');
    expect(um("SELECT aliquota FROM tipi_futuro WHERE chave = '22030000+'")).toBe('5');
    expect(um('SELECT count(*) FROM tipi_futuro')).toBe(1);
    expect(um("SELECT count(*) FROM tipi WHERE chave = '22041000+'")).toBe(1);
  });

  test('colunas efetivas calculadas', () => {
    expect(db.prepare("SELECT efetivo_inicio, efetivo_fim FROM ncm WHERE chave = '22042100'").get()).toEqual({ efetivo_inicio: '2026-12-01', efetivo_fim: '2026-12-09' });
  });

  test('atualizacoes tem uma linha por tabela do JSON', () => {
    expect(db.prepare('SELECT data, tabela, incluidos, alterados, excluidos FROM atualizacoes ORDER BY tabela').all()).toEqual([
      { data: '2026-12-19', tabela: 'ncm', incluidos: 1, alterados: 0, excluidos: 1 },
      { data: '2026-12-19', tabela: 'tipi', incluidos: 0, alterados: 1, excluidos: 0 },
    ]);
  });

  test('fontes e meta carregadas', () => {
    expect(db.prepare('SELECT id, situacao, mensagem FROM fontes').get()).toEqual({ id: 'f', situacao: 'falhou', mensagem: 'HTTP 503' });
    expect(um("SELECT valor FROM meta WHERE chave = 'hoje'")).toBe('2026-12-19');
  });
});
