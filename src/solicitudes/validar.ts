import { normalizarTelefono } from '../tareas-operativas/telefono.js';
import { DatoInvalido } from './errores.js';
import { PLAZO_MAXIMO, PLAZO_MINIMO, TIPOS, topePlazoPrioritario } from './reglas.js';

/** Una sola regla para los textos: sin espacios a los lados, no vacío y de hasta `max` caracteres. */
export function texto(valor: unknown, campo: string, max: number): string {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  if (limpio === '') throw new DatoInvalido(`Falta ${campo}`);
  if (limpio.length > max) throw new DatoInvalido(`Escriba menos en ${campo}: hasta ${max} letras`);
  return limpio;
}

/** Texto que puede faltar: ausente, vacío o solo espacios queda vacío. */
export function textoOpcional(valor: unknown, campo: string, max: number): string {
  if (valor === undefined || (typeof valor === 'string' && valor.trim() === '')) return '';
  if (typeof valor !== 'string') throw new DatoInvalido(`Escriba ${campo} como texto`);
  return texto(valor, campo, max);
}

export function tipo(valor: unknown): string {
  if (!TIPOS.some((t) => t === valor)) throw new DatoInvalido('El tipo de solicitud no es válido');
  return valor as string;
}

export function telefono(valor: unknown): string {
  const normalizado = typeof valor === 'string' ? normalizarTelefono(valor) : undefined;
  if (!normalizado) throw new DatoInvalido('El teléfono del residente no es válido');
  return normalizado;
}

export function plazo(valor: unknown): number {
  const dias = valor as number; // Number.isInteger ya rechaza todo lo que no es número
  if (!Number.isInteger(dias) || dias < PLAZO_MINIMO || dias > PLAZO_MAXIMO) {
    throw new DatoInvalido(`El plazo debe ser un número entero de días hábiles, de ${PLAZO_MINIMO} a ${PLAZO_MAXIMO}`);
  }
  return dias;
}

export function residente(valor: unknown): asserts valor is object {
  if (typeof valor !== 'object' || valor === null) throw new DatoInvalido('Faltan los datos del residente');
}

export function datos(valor: unknown): asserts valor is object {
  if (typeof valor !== 'object' || valor === null) throw new DatoInvalido('Faltan los datos de la solicitud');
}

export function plazoPrioritario(valor: unknown, normal: number): number {
  const dias = valor as number; // Number.isInteger ya rechaza todo lo que no es número
  const tope = topePlazoPrioritario(normal);
  if (!Number.isInteger(dias) || dias < PLAZO_MINIMO || dias > tope) {
    throw new DatoInvalido(`El plazo corto debe ser un número entero de días hábiles, de ${PLAZO_MINIMO} a ${tope}`);
  }
  return dias;
}
