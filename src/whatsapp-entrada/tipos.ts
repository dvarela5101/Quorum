import type { Categoria } from '../tareas-operativas/tipos.js';

/** Mensaje que llega por WhatsApp al número conectado de un conjunto. */
export interface MensajeWhatsApp {
  /** Número de quien escribe, tal como lo entrega la API (ej. "+573001112233"). */
  telefono: string;
  texto: string;
  /** Conjunto al que está asociado el número que recibió el mensaje. */
  conjuntoId: string;
}

/**
 * Lo que el clasificador propone a partir del texto libre.
 * `zona` puede quedar vacía si el texto no la menciona; el receptor la deja en blanco
 * y el administrador la completa desde la bandeja Revisar.
 */
export interface ClasificacionPropuesta {
  categoria: Categoria;
  zona: string;
}

/**
 * Interfaz que deben cumplir todos los clasificadores (palabras clave o IA).
 * El receptor depende de esta interfaz, no de una implementación concreta.
 */
export interface Clasificador {
  clasificar(mensaje: MensajeWhatsApp): Promise<ClasificacionPropuesta | null>;
}

/** Resultado de procesar un mensaje entrante. */
export type ResultadoMensaje =
  | { tipo: 'tarea'; tareaId: string; esNueva: boolean }
  | { tipo: 'revisar'; mensaje: MensajeWhatsApp; motivo: string };
