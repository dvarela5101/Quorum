import { DatoInvalido } from './errores.js';
import { CATEGORIAS } from './reglas.js';
import { normalizarTelefono } from './telefono.js';
import type { Categoria, Contacto } from './tipos.js';

/** Una sola regla para todos los textos: sin espacios a los lados y no vacío. */
export function texto(valor: string, campo: string): string {
  const limpio = valor.trim();
  if (limpio === '') throw new DatoInvalido(`Falta ${campo}`);
  return limpio;
}

export function categoria(valor: string): Categoria {
  const encontrada = CATEGORIAS.find((c) => c === valor);
  if (!encontrada) throw new DatoInvalido(`La categoría "${valor}" no está en la lista`);
  return encontrada;
}

export function contacto(valor: Contacto, campo: string): Contacto {
  const telefono = normalizarTelefono(valor.telefono);
  if (!telefono) throw new DatoInvalido(`El teléfono de ${campo} no es válido`);
  return { nombre: texto(valor.nombre, `el nombre de ${campo}`), telefono };
}
