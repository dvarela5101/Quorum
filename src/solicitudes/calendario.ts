// Fechas como texto AAAA-MM-DD, calculadas con Date.UTC: la zona del servidor no cuenta.
const DIA_MS = 24 * 60 * 60 * 1000;

const aMs = (fecha: string): number => {
  const [anio, mes, dia] = fecha.split('-').map(Number) as [number, number, number];
  return Date.UTC(anio, mes - 1, dia);
};
const aTexto = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const sumarDias = (fecha: string, dias: number): string => aTexto(aMs(fecha) + dias * DIA_MS);
const diaDeLaSemana = (fecha: string): number => new Date(aMs(fecha)).getUTCDay();

/** Se pasa al lunes siguiente; si ya es lunes se queda (Ley 51 de 1983). */
const alLunes = (fecha: string): string => sumarDias(fecha, (8 - diaDeLaSemana(fecha)) % 7);

/** Domingo de Pascua (Gauss/Meeus, calendario gregoriano). */
function pascua(anio: number): string {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return aTexto(Date.UTC(anio, mes - 1, dia));
}

const festivosPorAnio = new Map<number, string[]>();

export function festivosDe(anio: number): string[] {
  return [...festivosDelAnio(anio)];
}

/** Se calcula una vez por año; `esDiaHabil` lo llama por cada día de un plazo. */
function festivosDelAnio(anio: number): string[] {
  const guardados = festivosPorAnio.get(anio);
  if (guardados) return guardados;
  const en = (mes: number, dia: number) => aTexto(Date.UTC(anio, mes - 1, dia));
  const semanaSanta = pascua(anio);
  const todos = [
    en(1, 1), en(5, 1), en(7, 20), en(8, 7), en(12, 8), en(12, 25),
    ...[en(1, 6), en(3, 19), en(6, 29), en(8, 15), en(10, 12), en(11, 1), en(11, 11)].map(alLunes),
    sumarDias(semanaSanta, -3), sumarDias(semanaSanta, -2),
    ...[39, 60, 68].map((dias) => alLunes(sumarDias(semanaSanta, dias))),
  ];
  const calculados = [...new Set(todos)].sort();
  festivosPorAnio.set(anio, calculados);
  return calculados;
}

export function esDiaHabil(fecha: string): boolean {
  const dia = diaDeLaSemana(fecha);
  return dia !== 0 && dia !== 6 && !festivosDelAnio(Number(fecha.slice(0, 4))).includes(fecha);
}

/** La misma fecha si es hábil; si no, el siguiente día hábil (ese día no cuenta para el plazo). */
export function fechaDeRecibo(fecha: string): string {
  let recibo = fecha;
  while (!esDiaHabil(recibo)) recibo = sumarDias(recibo, 1);
  return recibo;
}

/** Suma días hábiles sin contar la fecha de partida. */
export function sumarDiasHabiles(fecha: string, dias: number): string {
  let actual = fecha;
  for (let contados = 0; contados < dias; ) {
    actual = sumarDias(actual, 1);
    if (esDiaHabil(actual)) contados++;
  }
  return actual;
}
