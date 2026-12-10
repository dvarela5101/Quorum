/** "2026-12-09" sí; "9/12/2026", "2026-13-01" y "2026-02-30" no. Solo usa UTC, nunca la zona del servidor. */
export function esFechaDeCalendario(fecha: string): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return false;
  const [, anio, mes, dia] = partes.map(Number) as [number, number, number, number];
  const enUtc = new Date(Date.UTC(anio, mes - 1, dia));
  return enUtc.getUTCFullYear() === anio && enUtc.getUTCMonth() === mes - 1 && enUtc.getUTCDate() === dia;
}
