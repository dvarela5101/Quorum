import type { EstadoObra } from './tipos.js';

/** Desde qué estados vale cada operación; lo demás es transición inválida. Las filas de plata las usa 002c. */
export const VALE_EN = {
  'cambiar las condiciones de': ['En curso'],
  'cambiar los hitos de': ['En curso'],
  'marcar terminada': ['En curso'],
  'registrar un cobro de': ['En curso', 'Terminada'],
  'anular un cobro de': ['En curso', 'Terminada'],
  'registrar un cobro adicional de': ['En curso'],
  'resolver un cobro adicional de': ['En curso', 'Terminada'],
} as const satisfies Record<string, readonly EstadoObra[]>;
