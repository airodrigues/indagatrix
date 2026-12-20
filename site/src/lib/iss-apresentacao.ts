import type { LinhaIss, EstadoIss } from '@indagatrix/base';
import { aliquota, data } from './formato.ts';

export const ESTADOS_ISS: Record<EstadoIss, string> = {
  vigente: 'Vigente', futuro: 'Futuro', encerrado: 'Encerrado',
  'intervalo-invertido': 'Intervalo invertido na fonte', 'observacao-encerrada': 'Observação encerrada',
  'reserva-suplantada': 'Reserva manual suplantada pela fonte nacional',
};
export function dataIss(s: string): string {
  if (!s) return 'Não informada';
  const [dia, hora] = s.split('T');
  return `${data(dia!)}${hora ? ` ${hora}` : ''}`;
}
export const percentualIss = (l: LinhaIss) => l.aliquota === '' ? 'Não informada' : aliquota(l.aliquota);
export const estadoIssTexto = (l: LinhaIss) => `${ESTADOS_ISS[l.estado]}${l.conflito ? ' — redações simultâneas' : ''}`;
export const origemIssTexto = (l: LinhaIss) => `${l.tipo === 'nacional' ? 'NFS-e Nacional' : 'Reserva manual'}${l.ato ? ` — ${l.ato}` : ' — ato individual não informado'}`;
