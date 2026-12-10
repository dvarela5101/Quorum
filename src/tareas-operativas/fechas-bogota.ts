/** "2026-12-09" sí; "9/12/2026", "2026-13-01" y "2026-02-30" no. Solo usa UTC, nunca la zona del servidor. */
export function esFechaDeCalendario(fecha: string): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return false;
  const [, anio, mes, dia] = partes.map(Number) as [number, number, number, number];
  const enUtc = new Date(Date.UTC(anio, mes - 1, dia));
  return enUtc.getUTCFullYear() === anio && enUtc.getUTCMonth() === mes - 1 && enUtc.getUTCDate() === dia;
}

// Colombia no tiene horario de verano: Cali es UTC-5 todo el año.
const DESFASE_CALI_MS = -5 * 3_600_000;

/** La fecha de hoy en Cali, "AAAA-MM-DD". */
export function hoyEnCali(ahora: Date): string {
  return new Date(ahora.getTime() + DESFASE_CALI_MS).toISOString().slice(0, 10);
}

export const sumarHoras = (ms: number, horas: number): number => ms + horas * 3_600_000;

/** El instante en que termina el día de la visita en Cali (las 0:00 del día siguiente). */
export function finDelDia(fecha: string): number {
  return sumarHoras(Date.parse(`${fecha}T00:00:00-05:00`), 24);
}
