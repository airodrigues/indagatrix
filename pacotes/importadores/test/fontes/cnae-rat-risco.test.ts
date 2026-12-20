import { readFileSync } from 'node:fs';
import ExcelJS from 'exceljs';
import { expect, test } from 'vitest';
import { cnaeRat, cnaeGrauRisco } from '@indagatrix/tabelas';
import { importadorCamaraRat, importadorRatHistorico, importadorNr04 } from '../../src/fontes/cnae-rat-risco.ts';
import { digitoCnae } from '../../src/fontes/ibge-cnae.ts';

const html = readFileSync(new URL('../fixtures/camara-rat/bruto.html', import.meta.url), 'utf8');
const ctx = { hoje: '2026-12-20', dadosDir: '' };
const extrair = (texto = html, url = 'fixture:camara-rat/bruto.html') => importadorCamaraRat.extrair({ bytes: new TextEncoder().encode(texto), url, extensao: 'html' }, ctx);

test('RAT conserva percentual por subclasse, zeros e a data da inclusão legal de 2020', async () => {
  const r = await extrair();
  const linhas = r.tabelas.cnae_rat!;
  expect(linhas).toHaveLength(5);
  expect(linhas[0]).toMatchObject({ dados: { codigo: '0111301', codigo_fonte: '0111-3/01', aliquota: '3', inicio: '2020-07-01' }, vigencia_inicio: '2020-07-01' });
  expect(linhas[3]).toMatchObject({ dados: { codigo: '5812302', aliquota: '2', inicio: '2020-09-24' }, vigencia_inicio: '2020-09-24' });
  expect(linhas[2]!.dados.inicio).toBe('2020-07-01');
  expect(linhas[4]!.dados.inicio).toBe('2020-07-01');
  expect(cnaeRat.chave(linhas[0]!.dados)).not.toBe(cnaeRat.chave({ ...linhas[0]!.dados, inicio: '2010-01-01' }));
});

test('rejeita graus indevidos, código de classe, duplicatas, tabela parcial real e perda da anotação', async () => {
  await expect(extrair(html.replace('<td>3</td>', '<td>4</td>'))).rejects.toThrow(/alíquota/i);
  await expect(extrair(html.replace('0111-3/01', '01.11-3'))).rejects.toThrow(/código/i);
  await expect(extrair(html.replace('0111-3/03', '0111-3/01'))).rejects.toThrow(/duplicado/i);
  await expect(extrair(html, importadorCamaraRat.url)).rejects.toThrow(/quantidade/i);
  await expect(extrair(html.replace(/<tr><td colspan="3">\(Atividade acima acrescida[^<]+<\/td><td><\/td><\/tr>/, ''))).rejects.toThrow(/anotação/i);
});

test('uma tabela consolidada com a mesma quantidade e anotação exige conferência da edição legal', async () => {
  const linhas = Array.from({ length: 1331 }, (_, i) => {
    const classe = String(i + 1).padStart(4, '0');
    return `<tr><td>${classe}-${digitoCnae(classe)}/01</td><td>Atividade de teste ${i}</td><td>2</td></tr>`;
  });
  const tabela = `<table><tr><td>CNAE 2.3</td><td>Descrição</td><td>Alíquota (%)</td></tr>${linhas.join('')}` +
    '<tr><td>5812-3/02</td><td>Atividade incluída de teste</td><td>2</td></tr>' +
    '<tr><td colspan="3">(Atividade acima acrescida pelo Decreto nº 10.491, de 23/9/2020)</td></tr></table>';
  await expect(extrair(tabela, importadorCamaraRat.url)).rejects.toThrow(/edição.*Anexo V|Anexo V.*edição/i);
});

async function manual(imp: typeof importadorNr04, tabela: typeof cnaeRat | typeof cnaeGrauRisco, dados: Record<string, string>) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('dados');
  const cab = [...tabela.campos, 'ato', 'artigo', 'vigencia_inicio', 'vigencia_fim'];
  ws.addRow(cab);
  ws.addRow(cab.map(c => dados[c] ?? ''));
  return imp.extrair({ bytes: new Uint8Array(await wb.xlsx.writeBuffer()), url: 'fixture:manual', extensao: 'xlsx' }, ctx);
}

test('NR-04 aceita grau 4 em uma classe, sem percentual; histórico RAT conserva intervalo e partição', async () => {
  const classe = { codigo: '02209', codigo_fonte: '02.20-9', descricao: 'Produção florestal - florestas nativas', grau_risco: '4',
    inicio: '2022-11-09', versao_fonte: '2.0', url_fonte: 'https://www.gov.br/trabalho-e-emprego/nr04.pdf', url_ato: 'https://www.gov.br/trabalho-e-emprego/portaria2318.pdf', ato: 'Portaria MTP nº 2.318/2022', vigencia_inicio: '2022-11-09' };
  const r = await manual(importadorNr04, cnaeGrauRisco, classe);
  expect(r.tabelas.cnae_grau_risco![0]!.dados).toMatchObject({ codigo: '02209', grau_risco: '4' });
  expect(r.tabelas.cnae_grau_risco![0]!.dados).not.toHaveProperty('aliquota');
  await expect(manual(importadorNr04, cnaeGrauRisco, { ...classe, codigo: '0220901' })).rejects.toThrow(/código/i);
  await expect(manual(importadorNr04, cnaeGrauRisco, { ...classe, grau_risco: '0' })).rejects.toThrow();
  await expect(manual(importadorNr04, cnaeGrauRisco, { ...classe, ato: '' })).rejects.toThrow(/ato legal/i);
  const hist = { codigo: '1610201', codigo_fonte: '1610-2/01', descricao: 'Serrarias com desdobramento de madeira', aliquota: '3',
    inicio: '2010-01-01', fim: '2020-06-30', versao_fonte: '2.0', url_fonte: 'https://www2.camara.leg.br/legin/anexo.pdf', url_ato: 'https://www2.camara.leg.br/legin/decreto.html', ato: 'Decreto nº 6.957/2009', vigencia_inicio: '2010-01-01', vigencia_fim: '2020-06-30' };
  const h = await manual(importadorRatHistorico, cnaeRat, hist);
  expect(h.tabelas.cnae_rat![0]).toMatchObject({ vigencia_inicio: '2010-01-01', vigencia_fim: '2020-06-30' });
  expect(cnaeRat.arquivo(h.tabelas.cnae_rat![0]!.dados)).not.toBe(cnaeRat.arquivo({ inicio: '2020-07-01' }));
  await expect(manual(importadorRatHistorico, cnaeRat, { ...hist, vigencia_fim: '' })).rejects.toThrow(/vigência/i);
});
