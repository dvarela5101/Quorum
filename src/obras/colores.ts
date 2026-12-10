import { MOTIVO_ENTREGA, motivoHitoAtrasado } from './tipos.js';
import type { Color, Obra } from './tipos.js';

/** Algo está atrasado cuando el "hoy" de Cali (AAAA-MM-DD) es posterior a su fecha. Una obra Terminada no tiene color. */
export function colorDe(obra: Obra, hoy: string): { color?: Color; motivos: string[] } {
  if (obra.estado === 'Terminada') return { motivos: [] };
  const motivos: string[] = [];
  const pasoLaEntrega = hoy > obra.fechaEntrega;
  if (pasoLaEntrega) motivos.push(MOTIVO_ENTREGA);
  for (const h of obra.hitos) {
    if (!h.listo && h.fechaMeta !== undefined && hoy > h.fechaMeta) motivos.push(motivoHitoAtrasado(h.nombre));
  }
  if (pasoLaEntrega) return { color: 'Rojo', motivos };
  return motivos.length > 0 ? { color: 'Amarillo', motivos } : { motivos };
}
