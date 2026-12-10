// Categorías de la regla 2 de docs/producto/reglas-de-negocio.md.
export const CATEGORIAS = ['eléctrico', 'plomería', 'ascensor', 'bomba', 'planta', 'aseo', 'seguridad', 'otro'] as const;

export const ESTADOS = ['Reportada', 'Asignada', 'Programada', 'Hecha', 'Cerrada'] as const;

/** Desde qué estados vale cada operación del administrador; lo demás es transición inválida. */
export const VALE_DESDE = {
  asignar: ['Reportada', 'Asignada', 'Programada'],
  'registrar la fecha de': ['Asignada', 'Programada'],
  'marcar Hecha': ['Programada'],
} as const satisfies Record<string, readonly (typeof ESTADOS)[number][]>;
