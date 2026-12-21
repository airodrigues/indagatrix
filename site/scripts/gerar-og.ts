// Gera public/og/<secao>.png (1200×630), uma imagem por seção (spec 5.5). Rodar à mão: node scripts/gerar-og.ts
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { RAIZES_DOCUMENTAIS } from '@indagatrix/base';

const nomes: Record<string, string> = {
  ncm: 'NCM', tec: 'TEC — Imposto de Importação', tipi: 'TIPI — IPI', cest: 'CEST', lessin: 'LESSIN', 'producao-nacional': 'Produção nacional',
  'regime-tarifario': 'Regimes tarifários', duimp: 'Atributos da Duimp', 'correlacao-ncm': 'Correlação NCM', antidumping: 'Antidumping', medicamentos: 'Medicamentos (CMED)', geral: 'Consulta fiscal com fonte oficial',
  cfop: 'CFOP', cst: 'CST e CSOSN', cclasstrib: 'cClassTrib', cindop: 'cIndOp', ccredpres: 'cCredPres', reforma: 'Reforma tributária', 'imposto-seletivo': 'Imposto Seletivo 2027', cbenef: 'cBenef por UF',
  lc116: 'LC 116', nbs: 'NBS', ctribnac: 'cTribNac', cnae: 'CNAE', cbo: 'CBO', 'natureza-juridica': 'Natureza jurídica', iss: 'ISS por município', nfse: 'NFS-e',
  ...Object.fromEntries(Object.entries(RAIZES_DOCUMENTAIS).filter(([raiz])=>raiz!=='reforma'&&raiz!=='nfse')),
  nfe: 'NF-e e NFC-e',
};
const fonte = (f: string) => `data:font/woff2;base64,${readFileSync(`public/fontes/${f}`).toString('base64')}`;
const b = await chromium.launch(process.env.CI ? {} : { channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const somente = process.argv.slice(2);
for (const [id, nome] of Object.entries(nomes).filter(([id]) => !somente.length || somente.includes(id))) {
  await p.setContent(`<style>@font-face{font-family:G;src:url(${fonte('space-grotesk.woff2')})}@font-face{font-family:D;src:url(${fonte('dm-sans.woff2')})}
    body{margin:0;width:1200px;height:630px;background:#fff9f0;color:#392419;font-family:D;display:flex;flex-direction:column;justify-content:center;padding:0 90px;box-sizing:border-box;border-left:24px solid #b04217}
    h1{font-family:G;font-size:96px;margin:0 0 24px;letter-spacing:-2px}p{font-size:44px;margin:0;color:#705342}</style><h1>Indagatrix</h1><p>${nome}</p>`);
  await p.screenshot({ path: `public/og/${id}.png` });
}
await b.close();
