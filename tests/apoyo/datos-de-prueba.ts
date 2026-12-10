import { crearTareasOperativas } from '../../src/tareas-operativas/tareas-operativas.js';
import type { Contacto, ReporteEntrante } from '../../src/tareas-operativas/tipos.js';
import { crearRelojFalso } from './reloj-falso.js';

export const GLORIA = 'gloria';
export const HERNAN = 'hernan';

export const conjuntos = () => [
  { id: 'almendros-gloria', nombre: 'Los Almendros', administradorId: GLORIA },
  { id: 'lili', nombre: 'Bosques del Lili', administradorId: GLORIA },
  { id: 'pance', nombre: 'Torres de Pance', administradorId: HERNAN },
  { id: 'almendros-hernan', nombre: 'Los Almendros', administradorId: HERNAN },
];

export const RENGIFO: Contacto = { nombre: 'Plomería Rengifo', telefono: '3157778899' };
export const ANDINOS: Contacto = { nombre: 'Ascensores Andinos', telefono: '602 333 4455' };
export const CAICEDO: Contacto = { nombre: 'Plomería Caicedo', telefono: '3168887766' };
export const MINA: Contacto = { nombre: 'Eléctricos Mina', telefono: '3112223344' };

export const proveedoresFijos = () => [
  { conjuntoId: 'almendros-gloria', categoria: 'plomería', proveedor: { ...RENGIFO } },
  { conjuntoId: 'pance', categoria: 'ascensor', proveedor: { ...ANDINOS } },
];

export const MARTA: Contacto = { nombre: 'Marta', telefono: '3001112233' };
export const JAIRO: Contacto = { nombre: 'Jairo', telefono: '3004445566' };
export const PEDRO: Contacto = { nombre: 'Pedro', telefono: '3009990000' };

export const LUNES_9AM = '2026-12-07T09:00-05:00';

export function nuevoModulo(hora = LUNES_9AM, fijos = proveedoresFijos()) {
  const reloj = crearRelojFalso(hora);
  const modulo = crearTareasOperativas({ reloj, conjuntos: conjuntos(), proveedoresFijos: fijos });
  return { reloj, modulo };
}

/** La fuga de Marta en Torre 2 de almendros-gloria; se cambia lo que haga falta. */
export function fuga(cambios: Partial<ReporteEntrante> = {}): ReporteEntrante {
  return {
    conjuntoId: 'almendros-gloria',
    zona: 'Torre 2',
    categoria: 'plomería',
    descripcion: 'Fuga en el baño comunal',
    reportante: { ...MARTA },
    ...cambios,
  };
}
