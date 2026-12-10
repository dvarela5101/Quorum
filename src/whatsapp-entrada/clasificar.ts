import type { Categoria } from '../tareas-operativas/tipos.js';
import type { Clasificador, ClasificacionPropuesta, MensajeWhatsApp } from './tipos.js';

/**
 * Clasificador por palabras clave: no necesita API ni red.
 * Útil como fallback, para pruebas y mientras no hay credenciales de IA.
 */
export const clasificadorPorPalabrasClave: Clasificador = {
  clasificar: async (mensaje: MensajeWhatsApp) => clasificarTexto(mensaje.texto),
};

/**
 * Lógica pura de clasificación por palabras clave, exportada para reutilizarla
 * en pruebas y en el clasificador de IA como fallback.
 */
export function clasificarTexto(texto: string): ClasificacionPropuesta | null {
  const t = texto.toLowerCase();

  const categoria = detectarCategoria(t);
  if (!categoria) return null;

  const zona = detectarZona(texto);

  return { categoria, zona };
}

// ---------------------------------------------------------------------------
// Detección de categoría
// ---------------------------------------------------------------------------

const PALABRAS_CATEGORIA: Array<{ palabras: string[]; categoria: Categoria }> = [
  {
    categoria: 'plomería',
    palabras: ['fuga', 'gotera', 'tubería', 'tuberia', 'agua', 'filtraci', 'humedad', 'inundaci', 'desagüe', 'desague', 'grifo', 'sanitario', 'baño'],
  },
  {
    categoria: 'eléctrico',
    palabras: ['bombillo', 'luz', 'eléctric', 'electric', 'apagón', 'apagon', 'cortocircuito', 'toma', 'enchufe', 'breaker', 'cableado'],
  },
  {
    categoria: 'ascensor',
    palabras: ['ascensor', 'elevador'],
  },
  {
    categoria: 'bomba',
    palabras: ['bomba de agua', 'bomba'],
  },
  {
    categoria: 'planta',
    palabras: ['planta eléctrica', 'planta electrica', 'generador'],
  },
  {
    categoria: 'aseo',
    palabras: ['basura', 'sucio', 'limpieza', 'aseo', 'mugre', 'olor'],
  },
  {
    categoria: 'seguridad',
    palabras: ['cámara', 'camara', 'vigilancia', 'cerradura', 'acceso', 'puerta', 'portón', 'porton'],
  },
];

function detectarCategoria(textoMinuscula: string): Categoria | null {
  for (const { palabras, categoria } of PALABRAS_CATEGORIA) {
    if (palabras.some((p) => textoMinuscula.includes(p))) {
      return categoria;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Detección de zona
// ---------------------------------------------------------------------------

/**
 * Busca patrones de zona en el texto original (con tildes y mayúsculas):
 * - "Torre N" / "Torre N, piso N"
 * - "Piso N"
 * - "Área" / "Zona" + nombre conocido (portería, parqueadero, piscina, etc.)
 * - "Bloque N"
 * - "Apartamento NNN" / "Apto NNN"
 *
 * Preserva el texto tal como aparece para mostrárselo al administrador.
 */
export function detectarZona(texto: string): string {
  const patrones = [
    // Torre N piso N (más específico primero)
    /Torre\s+\d+,?\s+piso\s+\d+/i,
    // Torre N
    /Torre\s+\d+/i,
    // Bloque N
    /Bloque\s+\w+/i,
    // Piso N
    /Piso\s+\d+/i,
    // Apartamento / Apto NNN
    /Apt(?:artamento|o)\.?\s+[\w-]+/i,
    // Zonas comunes con nombre fijo
    /port[eé]r[ií]a/i,
    /parqueadero/i,
    /piscina/i,
    /sal[oó]n\s+comun(?:al)?/i,
    /zona\s+verde/i,
    /gimnasio/i,
    /terraza/i,
    /s[oó]tano/i,
    /cuarto\s+de\s+m[áa]quinas?/i,
    /cuarto\s+t[eé]cnico/i,
  ];

  for (const patron of patrones) {
    const coincidencia = texto.match(patron);
    if (coincidencia) return coincidencia[0];
  }

  return '';
}
