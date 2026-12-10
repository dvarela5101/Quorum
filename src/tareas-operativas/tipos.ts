import type { CATEGORIAS, ESTADOS } from './reglas.js';

export type Categoria = (typeof CATEGORIAS)[number];
export type Estado = (typeof ESTADOS)[number];
export type MotivoRojo = 'no quedó bien' | 'sin respuesta' | 'no llegó';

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
  // Forma final de la tarea. Estos cinco campos los llenan 001c y 001d; hasta entonces están vacíos.
  preguntasPendientes: boolean;
  tambienPreguntaron: LineaDePregunta[];
  residenteEsperaRespuesta: boolean;
  respuestasDeLaRonda: RespuestaDeLaRonda[];
  noTrasElCierre: NoTrasElCierre[];
}

/** Lo que llega con la respuesta de un residente: su texto y, si no reportó, su nombre. */
export interface ExtraDeRespuesta {
  comentario?: string;
  nombre?: string;
}

export interface LineaDePregunta {
  telefono: string;
  nombre?: string;
  veces: number;
  ultimaVez: string;
  esperaDesde?: string;
}

export interface RespuestaDeLaRonda {
  telefono: string;
  nombre: string;
  quedoBien: boolean;
  comentario?: string;
  cuando: string;
}

export interface NoTrasElCierre {
  telefono: string;
  nombre: string;
  veces: number;
  ultimaVez: string;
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

/** Mensaje al proveedor porque no dio fecha o no llegó. */
export interface Recordatorio {
  id: string;
  tipo: 'sin respuesta' | 'no llegó';
  tareaId: string;
  para: string;
  texto: string;
}

/** Aviso al administrador por un plazo vencido (en 001d, también "no quedó bien" a los 3 días). */
export interface AvisoPlazo {
  id: string;
  tipo: MotivoRojo;
  tareaId: string;
  texto: string;
}

export interface PreguntaPorEnviar extends MensajePorEnviar {
  tareaId: string;
}

export interface CierreInformado {
  tareaId: string;
  texto: string;
}

/** Lo que `revisarPlazos` saca para un administrador. Los cinco campos vienen siempre, `preguntas` vacío hasta 001c. */
export interface GrupoDePlazos {
  administradorId: string;
  recordatorios: Recordatorio[];
  avisos: AvisoPlazo[];
  preguntas: PreguntaPorEnviar[];
  cierres: CierreInformado[];
}
