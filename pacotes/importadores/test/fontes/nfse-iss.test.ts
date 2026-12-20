import { expect, test } from 'vitest';
import { aplicarColeta, escreverCsv, gravarFontes, type EstadoFonte } from '@indagatrix/nucleo';
import { issqn, issqnManual } from '@indagatrix/tabelas';
import { conferirZipIss, extrairIssCsv, localizarZipIss, PAGINA_ISS } from '../../src/fontes/nfse-iss.ts';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rodar } from '../../src/orquestrador.ts';
import { importadoresIss } from '../../src/fontes/nfse-iss.ts';
import { importadorIssManual } from '../../src/fontes/iss-manual.ts';
import ExcelJS from 'exceljs';

const cab = 'codigo_ibge;uf;nome_municipio;codigo_servico;incidencia;aliquota;dt_ini;dt_fim';
const linha = (a: string, i = '2026-01-01T00:00:00', f = '') => `3100104;MG;Abadia dos Dourados;01.01.01.000;01.01.01.000;${a};${i};${f}`;
const csv = (...ls: string[]) => new TextEncoder().encode('\uFEFF' + [cab, ...ls, ''].join('\r\n'));

test('localiza a extração mais recente de ISS apenas na página oficial', async () => {
  const antiga = 'aliquotas-municipios-20260903-extr1.zip';
  const nova = 'aliquotas-municipios-20261210-extr2.zip';
  const atual = `${PAGINA_ISS}/${nova}/@@download/file`;
  const html = `<a href="${antiga}">Anterior</a><a href="${nova}">Nova</a>` +
    `<a href="${PAGINA_ISS}/aliquotas-municipios-20261210-extr1.zip">Primeira</a>` +
    `<a href="https://exemplo.test/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20261220-extr1.zip">Externo</a>` +
    `<a href="aliquotas-municipios-20261301-extr1.zip">Data inválida</a>`;
  expect(localizarZipIss(html)).toEqual({ url: atual, data: '2026-12-10', extracao: 2 });
  expect(() => localizarZipIss('<a href="arquivo.zip">Sem edição identificável</a>')).toThrow(/extração.*ISS/i);
  const chamadas: string[] = [];
  const ctx = { hoje: '2026-12-20', fetch: (async (url: string) => {
    chamadas.push(url);
    return new Response(url === PAGINA_ISS ? html : 'zip inválido');
  }) as typeof fetch };
  for (const imp of importadoresIss.slice(0, 2)) await expect(imp.baixar(ctx)).rejects.toThrow();
  expect(chamadas).toEqual([PAGINA_ISS, atual]);
});

test('mantém códigos, alíquota vazia/zero, decimais, timestamps, conflitos e intervalo invertido', () => {
  const registros = extrairIssCsv(csv(linha(''), linha('0', '2026-02-01T00:00:00'), linha('2,50', '2026-03-01T00:00:00'), linha('5', '2026-04-01T00:00:00', '2026-03-31T00:00:00')), 'MG');
  expect(registros.map(r => r.dados.aliquota)).toEqual(['','0','2.50','5']);
  expect(registros[0]!.dados).toMatchObject({ codigo_ibge:'3100104', codigo_servico:'01.01.01.000', ctribnac:'010101', dt_ini:'2026-01-01T00:00:00' });
  expect(registros[3]).toMatchObject({ dados: { situacao_fonte:'intervalo-invertido' }, vigencia_inicio:'2026-04-01', vigencia_fim:'2026-03-31' });
});

test('rejeita partição de outra UF, chave duplicada, datas inválidas e CSV incompleto', () => {
  expect(() => extrairIssCsv(csv(linha('5')), 'SP')).toThrow(/UF/);
  expect(() => extrairIssCsv(csv(linha('5'),linha('2')), 'MG')).toThrow(/duplicada/);
  expect(() => extrairIssCsv(csv(linha('5','2026-02-30T00:00:00')), 'MG')).toThrow(/data/);
  expect(() => extrairIssCsv(csv('3100104;MG;Abadia'), 'MG')).toThrow(/colunas/);
});

test('confronta CSV com TXT integral, rejeitando divergência ou UF ausente', () => {
  const mg = csv(linha('5'));
  const txt = mg.subarray(3);
  expect(conferirZipIss(new Map([['MG.csv', mg], ['aliquotas-municipios-20260903.txt', txt]]), ['MG']).get('MG')).toEqual(mg);
  expect(() => conferirZipIss(new Map([['MG.csv', mg], ['aliquotas-municipios-20260903.txt', csv(linha('2')).subarray(3)]]), ['MG'])).toThrow(/diverg/);
  expect(() => conferirZipIss(new Map([['MG.csv', mg], ['aliquotas-municipios-20260903.txt', txt]]), ['SP','MG'])).toThrow(/SP/);
  expect(() => conferirZipIss(new Map([['MG.csv', mg], ['aliquotas-municipios-20260903.txt', txt]]), ['MG'], '2026-12-10')).toThrow(/edição.*diverge/);
});

test('retificação da mesma identidade conserva a data legal anterior e fecha sua observação', () => {
  const antes = aplicarColeta(issqn, [], extrairIssCsv(csv(linha('5')), 'MG'), '2026-12-19', 'nfse-iss-mg');
  const depois = aplicarColeta(issqn, antes.registros, extrairIssCsv(csv(linha('2')), 'MG'), '2026-12-20', 'nfse-iss-mg');
  expect(depois.registros).toHaveLength(2);
  expect(depois.registros[0]).toMatchObject({ aliquota:'5', vigencia_fim:'', visto_ate:'2026-12-20' });
  expect(depois.registros[1]).toMatchObject({ aliquota:'2', vigencia_fim:'', visto_ate:'' });
});

test('coletas estaduais independentes preservam a outra UF e a atualização do dia', async () => {
  const raiz = mkdtempSync(join(tmpdir(), 'indagatrix-iss-'));
  const o = { dadosDir:join(raiz,'dados'), brutosDir:join(raiz,'brutos'), hoje:'2026-12-19', local:true, fetch };
  const mg = importadoresIss.find(i => i.id === 'nfse-iss-mg')!;
  const sp = importadoresIss.find(i => i.id === 'nfse-iss-sp')!;
  const impMg = { ...mg, baixar: async () => ({ bytes:csv(linha('5')), url:'fixture:mg', extensao:'csv' }) };
  const impSp = { ...sp, baixar: async () => ({ bytes:csv('3550308;SP;São Paulo;01.01.01.000;01.01.01.000;2;2026-01-01T00:00:00;'), url:'fixture:sp', extensao:'csv' }) };
  await rodar([impMg,impSp],o);
  const arquivo = join(o.dadosDir,'issqn-sp.csv');
  const antes = readFileSync(arquivo);
  expect(existsSync(join(o.dadosDir,'_atualizacoes','2026-12-19-issqn-mg.json'))).toBe(true);
  expect(existsSync(join(o.dadosDir,'_atualizacoes','2026-12-19-issqn-sp.json'))).toBe(true);
  const r = await rodar([{ ...impMg, baixar: impSp.baixar }],{...o,forcar:true});
  expect(r.fontes[mg.id]?.situacao).toBe('extracao-falhou');
  expect(readFileSync(arquivo)).toEqual(antes);
  expect((await rodar([impMg,impSp],{...o,forcar:true})).mudou).toBe(false);
  const novaUrl = 'https://www.gov.br/nfse/pt-br/biblioteca/aliquotas/aliquotas-municipios-20261210-extr2.zip/@@download/file';
  const nova = { ...impMg, baixar: async () => ({ bytes:csv(linha('5')), url:novaUrl, extensao:'csv' }) };
  expect((await rodar([nova],o)).fontes[mg.id]?.url).toBe(novaUrl);
  const rejeitada = { ...nova, baixar: async () => ({ bytes:csv('inválido'), url:`${novaUrl}-nao-aceita`, extensao:'csv' }) };
  expect((await rodar([rejeitada],o)).fontes[mg.id]).toMatchObject({ url:novaUrl, situacao:'extracao-falhou' });
});

test('reserva manual exige município sem linha nacional, ato, início e alíquota explícita', async () => {
  const dadosDir = mkdtempSync(join(tmpdir(),'indagatrix-iss-manual-'));
  escreverCsv(join(dadosDir,'municipio.csv'),['codigo_ibge','uf','visto_ate'],[{codigo_ibge:'3100104',uf:'MG',visto_ate:''},{codigo_ibge:'5300108',uf:'DF',visto_ate:''}]);
  escreverCsv(join(dadosDir,'issqn-mg.csv'),['codigo_ibge','visto_ate'],[{codigo_ibge:'3100104',visto_ate:''}]);
  const f = (id:string,situacao:EstadoFonte['situacao']):EstadoFonte => ({id,nome:id,orgao:'NFS-e',url:'https://gov.br',formato:'csv',ultimo_hash:'',ultima_coleta:'2026-12-19',ultima_mudanca:'2026-12-19',situacao,registros:0});
  gravarFontes(dadosDir,{'nfse-iss-mg':f('nfse-iss-mg','ok'),'nfse-iss-df':f('nfse-iss-df','sem-fonte')});
  const bruto = async (codigo_ibge:string, uf:string, ato:string) => {
    const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet('dados');
    const colunas = [...issqnManual.campos,'ato','vigencia_inicio','vigencia_fim'];
    const dados:Record<string,string> = {codigo_ibge,uf,codigo_servico:'1.01',aliquota:'0',descricao:'Serviço de teste',inicio:'2026-01-01',referencia_fonte:'Ato de teste',ato,vigencia_inicio:'2026-01-01'};
    ws.addRow(colunas);ws.addRow(colunas.map(c=>dados[c]??''));
    return {bytes:new Uint8Array(await wb.xlsx.writeBuffer()),url:'fixture:manual',extensao:'xlsx'};
  };
  const ctx = {dadosDir,hoje:'2026-12-19'};
  const ok = await importadorIssManual.extrair(await bruto('5300108','DF','Ato de teste'),ctx);
  expect(ok.tabelas.issqn_manual?.[0]?.dados.aliquota).toBe('0');
  await expect(importadorIssManual.extrair(await bruto('3100104','MG','Ato de teste'),ctx)).rejects.toThrow(/já coberto/);
  await expect(importadorIssManual.extrair(await bruto('5300108','DF',''),ctx)).rejects.toThrow(/ato legal/);
});
