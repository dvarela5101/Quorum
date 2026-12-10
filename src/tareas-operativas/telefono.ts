const COLOMBIANO = /^(3\d{9}|60\d{8})$/;

/** Devuelve el teléfono en formato internacional (+57...) o undefined si no se puede normalizar. */
export function normalizarTelefono(texto: string): string | undefined {
  const limpio = texto.replace(/[\s\-.()]/g, '');
  const internacional = limpio.startsWith('+');
  const digitos = internacional ? limpio.slice(1) : limpio;
  if (!/^\d+$/.test(digitos)) return undefined;
  if (digitos.startsWith('57') && (internacional || digitos.length === 12)) {
    return COLOMBIANO.test(digitos.slice(2)) ? `+${digitos}` : undefined;
  }
  // Ningún indicativo de país empieza por 0.
  if (internacional && digitos.startsWith('0')) return undefined;
  if (internacional) return digitos.length >= 8 && digitos.length <= 15 ? `+${digitos}` : undefined;
  return COLOMBIANO.test(digitos) ? `+57${digitos}` : undefined;
}
