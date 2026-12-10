import { crearSolicitudes } from '../../src/solicitudes/solicitudes.js';
import type { DatosSolicitud } from '../../src/solicitudes/tipos.js';
import { conjuntos } from './datos-de-prueba.js';
import { crearRelojFalso } from './reloj-falso.js';

export const JUEVES_9AM = '2026-12-10T09:00-05:00';

export const MARTA = { nombre: 'Marta Ruiz', telefono: '300 111 2233', torre: 'Torre 2', apartamento: '301' };
export const JAIRO = { nombre: 'Jairo López', telefono: '300 444 5566' };

/** La Petición de Marta sobre el paz y salvo; se cambia lo que haga falta. */
export function peticion(cambios: Partial<DatosSolicitud> = {}): DatosSolicitud {
  return {
    tipo: 'Petición',
    residente: { ...MARTA },
    descripcion: 'Necesito el paz y salvo para vender el apartamento',
    ...cambios,
  };
}

export function nuevoModulo(hora = JUEVES_9AM) {
  const reloj = crearRelojFalso(hora);
  const modulo = crearSolicitudes({ reloj, conjuntos: conjuntos() });
  return { reloj, modulo };
}
