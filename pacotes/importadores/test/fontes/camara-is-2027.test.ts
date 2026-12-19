import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { importadorCamaraIs2027 } from '../../src/fontes/camara-is-2027.ts';

const html = readFileSync(new URL('../fixtures/camara-is-2027/bruto.html', import.meta.url), 'utf8');
const extrair = (texto = html) => importadorCamaraIs2027.extrair({ bytes: new TextEncoder().encode(texto), url: 'fixture:camara-is-2027', extensao: 'html' }, { hoje: '2026-12-19', dadosDir: '' });

test('importa anexos I a VI como parâmetros legais sem calcular alíquotas', async () => {
  const r = await extrair();
  const linhas = r.tabelas.is_anexo_2027!;
  expect(linhas).toHaveLength(83);
  const linha = (anexo: string, ordem: string, criterio = '') => linhas.find((l) => l.dados.anexo === anexo && l.dados.linha === ordem && l.dados.criterio === criterio)!;
  expect(linha('I', '1')).toMatchObject({ vigencia_inicio: '2027-02-02', dados: { aliquota_inicial: '6.3' } });
  expect(linha('II', '1', '1').dados.ajuste_pp).toBe('-2');
  expect(linha('IV', '10').dados).toMatchObject({ aliquota_ad_valorem: '66.7', aliquota_especifica: '3.5', unidade_especifica: 'vintena', fator_conversao: '1' });
  expect(linha('V', '1').dados).toMatchObject({ aliquota_ad_valorem: '', regra_aliquota: 'AI × 1,21', fator_conversao: '1.21', regra_inicial: '6,3 + Ajustes de alíquotas' });
  expect(linha('VI', '1')).toMatchObject({ vigencia_fim: '2027-12-31', dados: { percentual_reducao: '40', descricao: 'Até 50.000' } });
});

test('rejeita ato ou efeitos divergentes e estrutura incompleta', async () => {
  await expect(extrair(html.replace('LEI Nº 15.588, DE 15 DE DEZEMBRO DE 2026', 'LEI Nº 15.999'))).rejects.toThrow(/15.588/i);
  await expect(extrair(html.replace(/2 de fevereiro de 2027/, '1 de janeiro de 2027'))).rejects.toThrow(/efeitos|vigência/i);
});
