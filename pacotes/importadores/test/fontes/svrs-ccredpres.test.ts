import { readFileSync } from 'node:fs';
import * as cheerio from 'cheerio';
import { aplicarColeta, vigenteEm } from '@indagatrix/nucleo';
import { ccredpresTributo } from '@indagatrix/tabelas';
import { expect, test } from 'vitest';
import { importadorSvrsCcredPres } from '../../src/fontes/svrs-ccredpres.ts';

const html = readFileSync(new URL('../fixtures/svrs-ccredpres/bruto.html', import.meta.url), 'utf8');
const extrair = (texto = html) => importadorSvrsCcredPres.extrair(
  { bytes: new TextEncoder().encode(texto), url: 'fixture:svrs-ccredpres', extensao: 'html' },
  { hoje: '2026-12-19', dadosDir: '' },
);

function editar(alterar: ($: cheerio.CheerioAPI) => void) {
  const $ = cheerio.load(html);
  alterar($);
  return $.html();
}

test('associa os detalhes pelo código, inclusive quando linhas são reordenadas, e conserva indicadores', async () => {
  const r = await extrair(editar(($) => { $('#mainTable tbody').append($('#detail-1')); }));
  expect(r.rejeitados).toEqual([]);
  expect(r.tabelas.ccredpres!.map((l) => l.dados.codigo)).toEqual(['1', '3', '4', '5', '8', '9']);
  expect(r.tabelas.ccredpres_tributo).toHaveLength(12);
  expect(r.tabelas.ccredpres!.find((l) => l.dados.codigo === '1')).toMatchObject({
    ato: 'Lei Complementar nº 214/2025, art. 168',
    dados: { apropria_dfe: 'nao', apropria_evento: 'sim', deduz_cred_pres: 'nao', declaracao_pagamento: 'sim', ind_nfe: 'sim', ind_nfce: 'nao', ind_cte: 'nao', ind_nfse: 'sim' },
  });
  expect(r.tabelas.ccredpres!.find((l) => l.dados.codigo === '4')?.dados).toMatchObject({ apropria_dfe: 'sim', deduz_cred_pres: 'sim', ind_nfce: 'sim' });
  expect(r.tabelas.ccredpres!.find((l) => l.dados.codigo === '5')?.dados).toMatchObject({ declaracao_pagamento: 'nao', apropria_evento: 'nao' });
});

test('preserva datas distintas por tributo, ausência de vigência e não aplicabilidade', async () => {
  const r = await extrair();
  const tributos = r.tabelas.ccredpres_tributo!;
  const porTributo = (codigo: string, tributo: string) => tributos.find((l) => l.dados.codigo === codigo && l.dados.tributo === tributo)!;
  expect(porTributo('3', 'ibs')).toMatchObject({ vigencia_inicio: '2029-01-01', dados: { aplicavel: 'sim', inicio_fonte: '01/01/2029', fim_fonte: 'Indeterminado' } });
  expect(porTributo('3', 'cbs').vigencia_inicio).toBe('2027-01-01');
  expect(porTributo('5', 'ibs')).toMatchObject({ dados: { aplicavel: 'nao', inicio_fonte: '', fim_fonte: '' } });
  expect(porTributo('5', 'ibs').vigencia_inicio).toBeUndefined();
  expect(porTributo('8', 'ibs')).toMatchObject({ dados: { aplicavel: 'sim', inicio_fonte: 'Não informado', fim_fonte: 'Indeterminado' } });
  expect(porTributo('8', 'ibs').vigencia_inicio).toBeUndefined();
  const coletados = tributos.map((l) => ({ ...l, dados: ccredpresTributo.esquema.parse(l.dados) }));
  const { registros } = aplicarColeta(ccredpresTributo, [], coletados, '2026-12-19', 'svrs-ccredpres');
  expect(vigenteEm(registros, '2027-01-01').some((l) => l.codigo === '3' && l.tributo === 'ibs')).toBe(false);
  expect(vigenteEm(registros, '2027-01-01').some((l) => l.codigo === '3' && l.tributo === 'cbs')).toBe(true);
});

test('distingue configuração vazia de Não e preserva fim declarado, sem criar percentuais', async () => {
  const r = await extrair(editar(($) => {
    $('#detail-1 p').filter((_, e) => $(e).find('small').text() === 'Declaração de Pagamento:').find('span').text('');
    $('#detail-1 .col-md-6').last().children('div').first().find('p').filter((_, e) => $(e).find('small').text() === 'Fim Vigência:').find('span').text('31/12/2027');
    $('#detail-1 .col-md-6').last().children('div').last().find('p').filter((_, e) => $(e).find('small').text() === 'Início Vigência:').html('<small>Início Vigência:</small>');
  }));
  expect(r.tabelas.ccredpres![0]?.dados.declaracao_pagamento).toBe('');
  expect(r.tabelas.ccredpres![0]?.dados.deduz_cred_pres).toBe('nao');
  expect(r.tabelas.ccredpres_tributo![0]).toMatchObject({ vigencia_fim: '2027-12-31', dados: { fim_fonte: '31/12/2027' } });
  expect(r.tabelas.ccredpres_tributo![0]?.dados).not.toHaveProperty('percentual');
  expect(r.tabelas.ccredpres_tributo![1]?.dados.inicio_fonte).toBe('');
  expect(r.tabelas.ccredpres_tributo![1]?.vigencia_inicio).toBeUndefined();
});

test('rejeita associação ambígua, detalhe ausente, código divergente e configuração contraditória', async () => {
  await expect(extrair(editar(($) => { $('#detail-1').remove(); }))).rejects.toThrow(/detalhe/i);
  await expect(extrair(editar(($) => { $('#detail-3').replaceWith($('#detail-1').clone()); }))).rejects.toThrow(/duplicad|detalhe/i);
  await expect(extrair(editar(($) => { $('[data-codigo="3"]').replaceWith($('[data-codigo="1"]').clone()); }))).rejects.toThrow(/duplicad/i);
  await expect(extrair(editar(($) => { $('#detail-1 p').first().html('<small>Código:</small> 2'); }))).rejects.toThrow(/código/i);
  await expect(extrair(editar(($) => { $('#detail-1 p').filter((_, e) => $(e).find('small').text() === 'NFe:').find('span').text('Não'); }))).rejects.toThrow(/diverg|contrad/i);
});

test('recusa mudança de leiaute, tributo ausente e data inválida ou invertida', async () => {
  await expect(extrair(editar(($) => { $('#mainTable thead th').eq(4).text('Outra coluna'); }))).rejects.toThrow(/cabeçalho/i);
  await expect(extrair(editar(($) => { $('#detail-1 .col-md-6').last().children('div').last().remove(); }))).rejects.toThrow(/tributo|CBS/i);
  await expect(extrair(html.replace('01/01/2027', '30/02/2027'))).rejects.toThrow(/data/i);
  await expect(extrair(html.replace('Indeterminado', '31/12/2026'))).rejects.toThrow(/vigência/i);
});
