import { crearObras } from '../../src/obras/obras.js';
import type { DatosObra, Obra } from '../../src/obras/tipos.js';
import { GLORIA, conjuntos } from './datos-de-prueba.js';
import { crearRelojFalso } from './reloj-falso.js';

export const JUEVES_9AM = '2026-12-10T09:00-05:00';
export const ALMENDROS = 'almendros-gloria';

export const nuevoModulo = (hora = JUEVES_9AM) => {
  const reloj = crearRelojFalso(hora);
  return { reloj, modulo: crearObras({ reloj, conjuntos: conjuntos() }) };
};

/** La obra de ejemplo; los valores inválidos de las pruebas entran por `cambios`. */
export const obraDeEjemplo = (cambios: Record<string, unknown> = {}): DatosObra =>
  ({
    nombre: 'Pintura de fachada Torre 2',
    proveedor: { nombre: 'Fachadas Cali', telefono: '3205556677' },
    valorAprobado: 48_000_000,
    fechaEntrega: '2026-12-30',
    aprobadoPor: 'Consejo, acta del 5 de diciembre',
    ...cambios,
  }) as DatosObra;

export const REMOVER = { nombre: 'Remover fachada actual' };
export const PREPARAR = { nombre: 'Preparar fachada', fechaMeta: '2026-12-18' };
export const TERMINADA = { nombre: 'Fachada terminada', fechaMeta: '2026-12-28' };

export const conObra = (hora = JUEVES_9AM, administradorId = GLORIA, conjuntoId = ALMENDROS) => {
  const base = nuevoModulo(hora);
  const obra = base.modulo.registrarObra(administradorId, conjuntoId, obraDeEjemplo());
  return { ...base, obra };
};

/** La obra de ejemplo con los tres hitos; devuelve los ids en el mismo orden. */
export const conTresHitos = (hora = JUEVES_9AM) => {
  const base = conObra(hora);
  let obra: Obra = base.obra;
  for (const hito of [REMOVER, PREPARAR, TERMINADA]) obra = base.modulo.agregarHito(GLORIA, obra.id, hito);
  const [remover, preparar, terminada] = obra.hitos.map((h) => h.id) as [string, string, string];
  return { ...base, obra, remover, preparar, terminada };
};
