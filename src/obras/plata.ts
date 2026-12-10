import type { Obra } from './tipos.js';

/** Deja al día lo que se deduce de los cobros: no cuenta los anulados. */
export function recalcular(obra: Obra): void {
  obra.cobrado = obra.cobros.filter((c) => c.estado === 'Registrado').reduce((suma, c) => suma + c.monto, 0);
  obra.porCobrar = obra.valorAprobado - obra.cobrado;
  obra.adicionalesPendientes = obra.cobrosAdicionales.filter((a) => a.estado === 'Pendiente');
}
