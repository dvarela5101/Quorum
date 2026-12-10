import { DatoInvalido } from './errores.js';
import { hoyEnCali } from './fechas.js';
import type { Proveedor } from './tipos.js';

const MAX_TEXTO = 200;
const COLOMBIANO = /^(3\d{9}|60\d{8})$/;

// Copia de normalizarTelefono de src/tareas-operativas/telefono.ts (esa carpeta es de otra ficha). Si cambia allá, revisar aquí.
function normalizarTelefono(texto: string): string | undefined {
  const limpio = texto.replace(/[\s\-.()]/g, '');
  const internacional = limpio.startsWith('+');
  const digitos = internacional ? limpio.slice(1) : limpio;
  if (!/^\d+$/.test(digitos)) return undefined;
  if (digitos.startsWith('57') && (internacional || digitos.length === 12)) {
    return COLOMBIANO.test(digitos.slice(2)) ? `+${digitos}` : undefined;
  }
  if (internacional) return digitos.length >= 8 && digitos.length <= 15 ? `+${digitos}` : undefined;
  return COLOMBIANO.test(digitos) ? `+57${digitos}` : undefined;
}

// Copia de esFechaDeCalendario de src/tareas-operativas/fechas-bogota.ts. Solo usa UTC, nunca la zona del servidor.
function esFechaDeCalendario(fecha: string): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return false;
  const [, anio, mes, dia] = partes.map(Number) as [number, number, number, number];
  const enUtc = new Date(Date.UTC(anio, mes - 1, dia));
  return enUtc.getUTCFullYear() === anio && enUtc.getUTCMonth() === mes - 1 && enUtc.getUTCDate() === dia;
}

/** Una sola regla para todos los textos: sin espacios a los lados, no vacío y de hasta 200 caracteres. */
export function texto(valor: unknown, campo: string): string {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (limpio === '') throw new DatoInvalido(`Falta ${campo}`);
  if (limpio.length > MAX_TEXTO) throw new DatoInvalido(`${campo} es muy largo (hasta ${MAX_TEXTO} letras)`);
  return limpio;
}

/** Texto que puede faltar: ausente, vacío o solo espacios queda vacío. */
export function textoOpcional(valor: unknown, campo: string): string {
  if (valor === undefined || (typeof valor === 'string' && valor.trim() === '')) return '';
  return texto(valor, campo);
}

/** Un solo validador de montos: pesos enteros, mayores que cero y dentro del máximo seguro. */
export function monto(valor: unknown, campo: string): number {
  if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor <= 0) {
    throw new DatoInvalido(`${campo} debe ser un número entero de pesos, mayor que cero`);
  }
  return valor;
}

export function fecha(valor: unknown, campo: string): string {
  if (typeof valor !== 'string' || !esFechaDeCalendario(valor)) throw new DatoInvalido(`La fecha de ${campo} no es válida`);
  return valor;
}

/** Fecha de calendario que no es anterior a hoy en Cali; hoy sí se acepta. */
export function fechaDesdeHoy(valor: unknown, campo: string, ahora: Date): string {
  const ok = fecha(valor, campo);
  if (ok < hoyEnCali(ahora)) throw new DatoInvalido(`La fecha de ${campo} ya pasó`);
  return ok;
}

/** Fecha de calendario que no es posterior a hoy en Cali; hoy sí se acepta. */
export function fechaHastaHoy(valor: unknown, campo: string, ahora: Date): string {
  const ok = fecha(valor, campo);
  if (ok > hoyEnCali(ahora)) throw new DatoInvalido(`La fecha de ${campo} es posterior a hoy`);
  return ok;
}

export function proveedor(valor: Proveedor): Proveedor {
  const telefono = typeof valor?.telefono === 'string' ? normalizarTelefono(valor.telefono) : undefined;
  if (!telefono) throw new DatoInvalido('El teléfono del proveedor no es válido');
  return { nombre: texto(valor.nombre, 'el nombre del proveedor'), telefono };
}
