export type Data = string; // 'AAAA-MM-DD'

const formatoBrasilia = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Data de hoje no fuso de Brasília, no formato AAAA-MM-DD. */
export function hojeBrasilia(agora: Date = new Date()): Data {
  return formatoBrasilia.format(agora);
}

/** Dia anterior a uma data AAAA-MM-DD (calendário gregoriano, sem fuso). */
export function diaAnterior(d: Data): Data {
  const dt = new Date(`${d}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) throw new Error(`data inválida: ${d}`);
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}
