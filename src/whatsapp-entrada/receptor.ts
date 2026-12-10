import type { crearTareasOperativas } from '../tareas-operativas/tareas-operativas.js';
import { clasificadorPorPalabrasClave } from './clasificar.js';
import type { ContactoBusqueda } from '../contactos/tipos.js';
import type { Clasificador, MensajeWhatsApp, ResultadoMensaje } from './tipos.js';

export interface ConfiguracionReceptor {
  modulo: ReturnType<typeof crearTareasOperativas>;
  /**
   * Clasificador a usar. Por defecto: palabras clave (sin red).
   * Para producción, pasar `crearClasificadorIA(...)`.
   */
  clasificador?: Clasificador;
  /**
   * Base de contactos para identificar a quien escribe.
   * Si no se pasa o el número no está, el reportante queda como 'Desconocido'.
   */
  contactos?: ContactoBusqueda;
}

/**
 * Recibe mensajes de WhatsApp entrantes y los convierte en tareas operativas.
 *
 * En el MVP el canal es simulado: `simularMensajeEntrante` hace el papel de
 * la API de WhatsApp. Cuando llegue la integración real, solo cambia cómo se
 * llama a `procesar`, no su contrato.
 */
export function crearReceptor({ modulo, clasificador = clasificadorPorPalabrasClave, contactos }: ConfiguracionReceptor) {
  return {
    /**
     * Procesa un mensaje entrante.
     * - Si se reconoce categoría y zona → crea o actualiza una tarea operativa.
     * - Si falta categoría o zona → el mensaje va a la bandeja Revisar.
     * - Si el conjunto no existe → lanza NoEncontrado (igual que el módulo de tareas).
     */
    async procesar(mensaje: MensajeWhatsApp): Promise<ResultadoMensaje> {
      const clasificacion = await clasificador.clasificar(mensaje);

      if (!clasificacion) {
        return {
          tipo: 'revisar',
          mensaje,
          motivo: 'No se reconoció la categoría del daño en el mensaje.',
        };
      }

      if (!clasificacion.zona) {
        return {
          tipo: 'revisar',
          mensaje,
          motivo: 'No se identificó la zona afectada. Por favor indicar torre, piso o área común.',
        };
      }

      const contacto = contactos?.buscar(mensaje.conjuntoId, mensaje.telefono);
      const reportante = contacto
        ? { nombre: contacto.nombre, telefono: mensaje.telefono }
        : { nombre: 'Desconocido', telefono: mensaje.telefono };

      const { tarea, esNueva } = modulo.recibirReporte({
        conjuntoId: mensaje.conjuntoId,
        zona: clasificacion.zona,
        categoria: clasificacion.categoria,
        descripcion: mensaje.texto.trim(),
        reportante,
      });

      return { tipo: 'tarea', tareaId: tarea.id, esNueva };
    },
  };
}

// ---------------------------------------------------------------------------
// Simulador del canal WhatsApp (reemplaza la API real en el MVP)
// ---------------------------------------------------------------------------

/**
 * Simula el envío de un mensaje por WhatsApp al sistema.
 * En producción esto llega como un webhook de la API de WhatsApp Business.
 *
 * Uso:
 *   const resultado = await simularMensajeEntrante(receptor, {
 *     telefono: '+573001112233',
 *     texto: 'Fuga en Torre 2',
 *     conjuntoId: 'almendros-gloria',
 *   });
 */
export async function simularMensajeEntrante(
  receptor: ReturnType<typeof crearReceptor>,
  mensaje: MensajeWhatsApp,
): Promise<ResultadoMensaje> {
  return receptor.procesar(mensaje);
}
