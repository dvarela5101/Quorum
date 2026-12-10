const CINCO_HORAS_MS = 5 * 60 * 60 * 1000;

/** El "hoy" de Cali (AAAA-MM-DD). Colombia está en UTC-5 todo el año, sin horario de verano; no usa la zona del servidor. */
export function hoyEnCali(ahora: Date): string {
  return new Date(ahora.getTime() - CINCO_HORAS_MS).toISOString().slice(0, 10);
}
