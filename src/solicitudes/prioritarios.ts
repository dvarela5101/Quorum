/** Las marcas de residente prioritario: por conjunto y por teléfono ya normalizado. Solo las ve el administrador. */
export function crearMarcas() {
  const porConjunto = new Map<string, Set<string>>();
  return {
    marcar(conjuntoId: string, telefono: string): void {
      porConjunto.set(conjuntoId, (porConjunto.get(conjuntoId) ?? new Set()).add(telefono));
    },
    quitar(conjuntoId: string, telefono: string): void {
      porConjunto.get(conjuntoId)?.delete(telefono);
    },
    esta(conjuntoId: string, telefono: string): boolean {
      return porConjunto.get(conjuntoId)?.has(telefono) ?? false;
    },
    de(conjuntoId: string): string[] {
      return [...(porConjunto.get(conjuntoId) ?? [])];
    },
  };
}
