// Categorías de la regla 2 de docs/producto/reglas-de-negocio.md.
export const CATEGORIAS = ['eléctrico', 'plomería', 'ascensor', 'bomba', 'planta', 'aseo', 'seguridad', 'otro'] as const;

export const ESTADOS = ['Reportada', 'Asignada', 'Programada', 'Hecha', 'Cerrada'] as const;

/** Desde qué estados vale cada operación del administrador; lo demás es transición inválida. */
export const VALE_DESDE = {
  asignar: ['Reportada', 'Asignada', 'Programada'],
  'registrar la fecha de': ['Asignada', 'Programada'],
  'marcar Hecha': ['Asignada', 'Programada'],
} as const satisfies Record<string, readonly (typeof ESTADOS)[number][]>;

/** Horas corridas (también en fines de semana y festivos), regla 7 y 8. */
export const HORAS_SIN_RESPUESTA = 24;
export const HORAS_AVISO_AL_ADMINISTRADOR = 24;
export const HORAS_PARA_CERRAR = 48;
/** Horas corridas desde un "no quedó bien" sin fecha nueva hasta el recordatorio al administrador, regla 8. */
export const HORAS_PARA_RECORDAR_UN_NO = 72;
