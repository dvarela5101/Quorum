import { CATEGORIAS } from '../tareas-operativas/reglas.js';
import type { Categoria } from '../tareas-operativas/tipos.js';
import type { Clasificador, ClasificacionPropuesta, MensajeWhatsApp } from './tipos.js';

const MODELO_POR_DEFECTO = 'nvidia/nemotron-3.5-lightning:free';
const URL_OPENROUTER = 'https://openrouter.ai/api/v1/chat/completions';

const CATEGORIAS_VALIDAS = new Set<string>(CATEGORIAS);

export interface ConfiguracionClasificadorIA {
  apiKey: string;
  modelo?: string;
  /** Inyectado en pruebas para evitar llamadas reales a la red. */
  fetch?: typeof globalThis.fetch;
}

/**
 * Clasificador que usa un LLM vía OpenRouter para detectar categoría y zona
 * a partir del texto libre de un mensaje de WhatsApp.
 *
 * Ante cualquier error (red, API, JSON malformado, categoría no válida)
 * devuelve null para que el receptor envíe el mensaje a la bandeja Revisar.
 */
export function crearClasificadorIA(config: ConfiguracionClasificadorIA): Clasificador {
  const fetchImpl = config.fetch ?? globalThis.fetch;
  const modelo = config.modelo ?? MODELO_POR_DEFECTO;

  return {
    async clasificar(mensaje: MensajeWhatsApp): Promise<ClasificacionPropuesta | null> {
      try {
        const respuesta = await fetchImpl(URL_OPENROUTER, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelo,
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: construirSistema() },
              { role: 'user', content: mensaje.texto },
            ],
          }),
        });

        if (!respuesta.ok) {
          if (process.env['DEBUG_IA']) {
            const cuerpo = await respuesta.text().catch(() => '');
            console.error(`[IA] HTTP ${respuesta.status}:`, cuerpo.slice(0, 200));
          }
          return null;
        }

        const datos = await respuesta.json() as RespuestaOpenRouter;
        const contenido = datos.choices?.[0]?.message?.content ?? '';
        // DEBUG temporal — se quitará cuando el flujo esté verificado
        if (process.env['DEBUG_IA']) {
          console.log('[IA raw]', JSON.stringify(contenido));
        }
        return parsearClasificacion(contenido);
      } catch (err) {
        if (process.env['DEBUG_IA']) {
          console.error('[IA error]', err);
        }
        return null;
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Prompt del sistema
// ---------------------------------------------------------------------------

function construirSistema(): string {
  return `Eres el asistente de Quorum, un sistema de administración de propiedad horizontal en Colombia.
Tu única tarea es clasificar mensajes de WhatsApp de residentes, guardas y proveedores para detectar daños o problemas en el conjunto.

Responde SIEMPRE con un objeto JSON con exactamente estas dos claves:
- "categoria": una de estas opciones exactas: ${CATEGORIAS.join(', ')}. Si el mensaje no reporta ningún daño o problema físico, usa "desconocido".
- "zona": el lugar mencionado en el mensaje (ej. "Torre 2", "Portería", "Piso 3", "Parqueadero"). Si no se menciona ningún lugar, devuelve cadena vacía "".

Ejemplos:
Mensaje: "Se dañó un bombillo en el pasillo de Torre 3"
Respuesta: {"categoria":"eléctrico","zona":"Torre 3"}

Mensaje: "Hay una gotera en el baño de la portería"
Respuesta: {"categoria":"plomería","zona":"Portería"}

Mensaje: "Buenos días, ¿a qué hora abren?"
Respuesta: {"categoria":"desconocido","zona":""}

Solo responde con el JSON, sin explicaciones adicionales.`;
}

// ---------------------------------------------------------------------------
// Parseo de la respuesta
// ---------------------------------------------------------------------------

interface RespuestaOpenRouter {
  choices?: Array<{ message?: { content?: string } }>;
}

function parsearClasificacion(contenido: string): ClasificacionPropuesta | null {
  try {
    const json = JSON.parse(contenido) as { categoria?: unknown; zona?: unknown };

    const categoria = json.categoria;
    if (typeof categoria !== 'string') return null;
    if (!CATEGORIAS_VALIDAS.has(categoria)) return null;

    const zona = typeof json.zona === 'string' ? json.zona.trim() : '';

    return { categoria: categoria as Categoria, zona };
  } catch {
    return null;
  }
}
