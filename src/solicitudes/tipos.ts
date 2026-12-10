export interface Conjunto {
  id: string;
  nombre: string;
  administradorId: string;
}

/** Un mensaje por enviar (todavía no hay WhatsApp). */
export interface Mensaje {
  para: string;
  texto: string;
}

export type Estado = 'Recibida' | 'En trámite' | 'Respondida';

export interface Residente {
  nombre: string;
  telefono: string;
  torre: string;
  apartamento: string;
}

export interface DatosSolicitud {
  tipo: string;
  residente: { nombre: string; telefono: string; torre?: string; apartamento?: string };
  descripcion: string;
}

export interface Solicitud {
  id: string;
  conjuntoId: string;
  numero: string;
  tipo: string;
  residente: Residente;
  descripcion: string;
  estado: Estado;
  llegoEn: Date;
  /** Último día hábil del plazo (AAAA-MM-DD, de Cali). */
  fechaRespuesta: string;
  respondidaEn?: Date;
  respuesta?: Mensaje;
  /** Se calcula al consultar, con el reloj. */
  vencida: boolean;
  prioritaria: boolean;
  acuse: Mensaje;
}

/** Lo que se guarda: `vencida` no se guarda, se calcula con el reloj al consultar. */
export type Guardada = Omit<Solicitud, 'vencida'>;

/** Un aviso al administrador, ya redactado. */
export interface Recordatorio {
  administradorId: string;
  conjuntoId: string;
  solicitudId: string;
  numero: string;
  texto: string;
}

/** Lo único de una solicitud que sale hacia el consejo. */
export interface EntradaConsejo {
  numero: string;
  tipo: string;
  estado: Estado;
  /** AAAA-MM-DD, de Cali. */
  llegoEl: string;
  /** AAAA-MM-DD, de Cali; solo si ya se respondió. */
  respondidoEl?: string;
}
