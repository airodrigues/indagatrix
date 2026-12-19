/** AAAA-MM-DD → DD/MM/AAAA. */
export const data = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split('-').reverse().join('/') : d);
/** 22030000 → 2203.00.00; 2203 → 22.03; 220300 → 2203.00. */
export function ncm(c: string): string {
  if (c.length === 2) return c;
  if (c.length === 4) return `${c.slice(0, 2)}.${c.slice(2)}`;
  return [c.slice(0, 4), c.slice(4, 6), c.slice(6, 8)].filter(Boolean).join('.');
}
/** 0302100 → 03.021.00 */
export const cest = (c: string) => `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5)}`;
/** 3.9 → 3,9% ; NT → NT */
export const aliquota = (a: string) => (a === 'NT' || a === '' ? a : `${a.replace('.', ',')}%`);
