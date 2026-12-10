import type { CATEGORIAS, ESTADOS } from './reglas.js';

export type Categoria = (typeof CATEGORIAS)[number];
export type Estado = (typeof ESTADOS)[number];
export type MotivoRojo = 'no quedó bien';

export interface Conjunto {
  id: string;
  nombre: string;
  administradorId: string;
}

export interface Contacto {
  nombre: string;
  telefono: string;
}

export interface ProveedorFijo {
  conjuntoId: string;
  categoria: string;
  proveedor: Contacto;
}

export interface ReporteEntrante {
  conjuntoId: string;
  zona: string;
  categoria: string;
  descripcion: string;
  reportante: Contacto;
}

export interface Reporte {
  zona: string;
  descripcion: string;
  reportante: Contacto;
}

export interface Tarea {
  id: string;
  conjuntoId: string;
  zona: string;
  categoria: Categoria;
  descripcion: string;
  estado: Estado;
  proveedor?: Contacto;
  fechaVisita?: string;
  foto?: string;
  reportes: Reporte[];
  motivosRojo: MotivoRojo[];
}

/** Mensaje de WhatsApp que Quorum dejará listo; nadie lo envía todavía. */
export interface MensajePorEnviar {
  para: string;
  texto: string;
}

/** Aviso al administrador; `telefono` es el de quien dijo que no quedó bien. */
export interface AvisoAdministrador {
  administradorId: string;
  tareaId: string;
  telefono: string;
  texto: string;
}
