import type { Estado, Solicitud } from './tipos.js';

export const TIPOS = ['Reparación', 'Petición', 'Queja o reclamo', 'Convivencia', 'Sugerencia'] as const;

export const MAX_TEXTO_CORTO = 200;
export const MAX_TEXTO_LARGO = 2000;
export const PLAZO_MINIMO = 1;
export const PLAZO_MAXIMO = 30;
export const PLAZO_POR_DEFECTO = 3;
export const PLAZO_PRIORITARIO_POR_DEFECTO = 2;

/** En qué estados vale cada operación. */
export const VALE_EN = {
  'poner en trámite': ['Recibida'],
  responder: ['Recibida', 'En trámite'],
} as const satisfies Record<string, readonly Estado[]>;

/** El plazo en días hábiles con el que se registra una solicitud. */
export function plazoAplicado(configurado: number | undefined): number {
  return configurado ?? PLAZO_POR_DEFECTO;
}

/** El plazo corto nunca llega al normal: lo máximo es el normal menos 1, y mínimo 1. */
export function topePlazoPrioritario(normal: number): number {
  return Math.max(normal - 1, PLAZO_MINIMO);
}

/** El plazo corto con el que se registra la solicitud de un prioritario: el configurado, sin pasar del tope. */
export function plazoPrioritarioAplicado(normal: number, configurado: number | undefined): number {
  return Math.min(configurado ?? PLAZO_PRIORITARIO_POR_DEFECTO, topePlazoPrioritario(normal));
}

type Criterio = (s: Solicitud) => number | string;

// Un criterio por línea.
const CRITERIOS: Criterio[] = [
  (s) => (s.estado === 'Respondida' ? 1 : 0),
  (s) => (s.prioritaria ? 0 : 1),
  (s) => s.fechaRespuesta,
  (s) => s.llegoEn.getTime(),
];

/** El orden de la lista del administrador. Los empates los deshace el orden de registro (el sort es estable). */
export function compararSolicitudes(a: Solicitud, b: Solicitud): number {
  for (const criterio of CRITERIOS) {
    const x = criterio(a);
    const y = criterio(b);
    if (x < y) return -1;
    if (x > y) return 1;
  }
  return 0;
}
