import { hoyEnCali } from '../obras/fechas.js';
import type { EntradaConsejo, Guardada } from './tipos.js';

/**
 * Lo único que sale hacia el consejo. Cada campo se copia a mano: lo que no esté aquí (la marca, la fecha límite,
 * el residente, la descripción) no puede salir por descuido. En orden de llegada.
 */
export function vistaParaElConsejo(solicitudes: Guardada[]): EntradaConsejo[] {
  return [...solicitudes]
    .sort((a, b) => a.llegoEn.getTime() - b.llegoEn.getTime())
    .map((s) => ({
      numero: s.numero,
      tipo: s.tipo,
      estado: s.estado,
      llegoEl: hoyEnCali(s.llegoEn),
      ...(s.respondidaEn && { respondidoEl: hoyEnCali(s.respondidaEn) }),
    }));
}
