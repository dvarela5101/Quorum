import type { GrupoDePlazos } from '../../src/tareas-operativas/tipos.js';
import { GLORIA, JAIRO, fuga, nuevoModulo } from './datos-de-prueba.js';

export type Modulo = ReturnType<typeof nuevoModulo>['modulo'];

/** Una hora de diciembre de 2026 en Cali: `cali(8, '10:00')` es el martes 8 a las 10:00. */
export const cali = (dia: number, hora: string) => `2026-12-${String(dia).padStart(2, '0')}T${hora}-05:00`;

export const FUGA = 'Fuga en el baño comunal, Torre 2, Los Almendros';

/** Un módulo con el reloj en `hora` y la fuga de `zona` reportada por Marta y Jairo y asignada con un toque a Rengifo. */
export function escenaAsignada(hora: string, zona = 'Torre 2') {
  const { reloj, modulo } = nuevoModulo(hora);
  const id = asignarOtra(modulo, zona);
  return { reloj, modulo, id };
}

/** En un módulo que ya existe: reporta una fuga en `zona` (Marta y Jairo) y la asigna con un toque. */
export function asignarOtra(modulo: Modulo, zona: string): string {
  const { tarea } = modulo.recibirReporte(fuga({ zona }));
  modulo.recibirReporte(fuga({ zona, descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));
  modulo.asignar(GLORIA, tarea.id);
  return tarea.id;
}

export const deGloria = (modulo: Modulo, id: string) => modulo.tareasDe(GLORIA).find((t) => t.id === id)!;

export const motivos = (modulo: Modulo, id: string) => deGloria(modulo, id).motivosRojo;

export const grupoDe = (grupos: GrupoDePlazos[], administradorId: string) => grupos.find((g) => g.administradorId === administradorId);

/** Lo que `revisarPlazos` saca para Gloria (vacío si no hay grupo). */
export function revisarGloria(modulo: Modulo) {
  return grupoDe(modulo.revisarPlazos(), GLORIA) ?? { administradorId: GLORIA, recordatorios: [], avisos: [], preguntas: [], cierres: [] };
}

