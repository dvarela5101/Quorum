import type { CategoriaTarea, EstadoTarea, Tarea } from './tipos-api';

// ---------------------------------------------------------------------------
// Colores por estado (pantallas-para-mayores: siempre con palabra + color)
// ---------------------------------------------------------------------------

export function colorEstado(tarea: Tarea): { fondo: string; texto: string; borde: string } {
  if (tarea.motivosRojo.length > 0) {
    return { fondo: '#fff5f5', texto: '#c00', borde: '#e53e3e' };
  }
  switch (tarea.estado) {
    case 'Reportada': return { fondo: '#fff9f0', texto: '#7d4a00', borde: '#e88a00' };
    case 'Asignada':  return { fondo: '#fffde7', texto: '#7a6000', borde: '#f0c000' };
    case 'Programada': return { fondo: '#f0f7ff', texto: '#1a4a8a', borde: '#3b82f6' };
    case 'Hecha':     return { fondo: '#f0fff4', texto: '#1a6a2a', borde: '#38a169' };
    case 'Cerrada':   return { fondo: '#f7f7f7', texto: '#555',    borde: '#aaa' };
  }
}

// ---------------------------------------------------------------------------
// Íconos y etiquetas (palabras de la vida real, sin inglés ni siglas)
// ---------------------------------------------------------------------------

export function iconoCategoria(cat: CategoriaTarea): string {
  const mapa: Record<CategoriaTarea, string> = {
    'eléctrico':  '💡',
    'plomería':   '🚿',
    'ascensor':   '🛗',
    'bomba':      '⚙️',
    'planta':     '🔋',
    'aseo':       '🧹',
    'seguridad':  '🔐',
    'otro':       '🔧',
  };
  return mapa[cat] ?? '🔧';
}

export function etiquetaCategoria(cat: CategoriaTarea): string {
  const mapa: Record<CategoriaTarea, string> = {
    'eléctrico':  'Eléctrico',
    'plomería':   'Plomería',
    'ascensor':   'Ascensor',
    'bomba':      'Bomba',
    'planta':     'Planta eléctrica',
    'aseo':       'Aseo',
    'seguridad':  'Seguridad',
    'otro':       'Otro',
  };
  return mapa[cat] ?? cat;
}

export function etiquetaEstado(estado: EstadoTarea): string {
  const mapa: Record<EstadoTarea, string> = {
    'Reportada':  '🟠 Por atender',
    'Asignada':   '🟡 Asignada',
    'Programada': '🔵 Programada',
    'Hecha':      '🟢 Hecha',
    'Cerrada':    '⚪ Cerrada',
  };
  return mapa[estado] ?? estado;
}
