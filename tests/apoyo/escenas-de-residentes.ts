import { expect } from 'vitest';
import { GLORIA, MARTA } from './datos-de-prueba.js';
import { cali, escenaAsignada } from './escenas-de-plazos.js';

/** Hecha el miércoles 9 a las 15:00 (asignada a las 14:00), con las preguntas a Marta y Jairo enviadas en el acto. */
export function hechaElMiercoles() {
  const escena = escenaAsignada(cali(9, '14:00'));
  escena.reloj.mover(cali(9, '15:00'));
  const { preguntas } = escena.modulo.marcarHecha(GLORIA, escena.id, 'foto.jpg');
  expect(preguntas).toHaveLength(2);
  return escena;
}

/** Hecha el miércoles 9 a las 15:00 que Marta devuelve con un "no" el jueves 10 a las 10:00. */
export function devueltaPorUnNo() {
  const escena = hechaElMiercoles();
  escena.reloj.mover(cali(10, '10:00'));
  escena.modulo.responderArreglo('almendros-gloria', escena.id, MARTA.telefono, false);
  return escena;
}
