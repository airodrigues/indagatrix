import { readFileSync } from 'node:fs';
const { lerXlsx, linhas } = await import('./src/util.ts');
const [arq, aba, filtro] = process.argv.slice(2);
const wb = await lerXlsx(new Uint8Array(readFileSync(arq)));
const ls = linhas(wb.worksheets[Number(aba)]);
ls.forEach((l, i) => { const s = l.join(' | '); if (!filtro || new RegExp(filtro).test(s)) console.log(i + 1, JSON.stringify(l).slice(0, 300)); });
