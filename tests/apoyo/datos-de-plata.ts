import { GLORIA } from './datos-de-prueba.js';
import { conObra } from './datos-de-obras.js';

export const VIERNES_11 = '2026-12-11T10:00-05:00';
export const SABADO_19 = '2026-12-19T09:00-05:00';

/** La obra de ejemplo (48.000.000) con un cobro por cada monto, ya registrados con el reloj del día de la obra. */
export const conCobros = (...montos: number[]) => {
  const base = conObra();
  let obra = base.obra;
  for (const monto of montos) obra = base.modulo.registrarCobro(GLORIA, obra.id, { monto, fecha: '2026-12-10' });
  return { ...base, obra };
};

export const ADICIONAL = { monto: 6_500_000, fecha: '2026-12-10', motivo: 'Humedad en el muro de Torre 2' };
