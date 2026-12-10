/** "Portería" y "porteria" son la misma zona. El recorte va al final porque quitar diacríticos sueltos (como "´") puede dejar espacios en los bordes. */
export function normalizarZona(zona: string): string {
  return zona
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
