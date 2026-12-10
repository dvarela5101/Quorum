export interface Conjunto {
  id: string;
  nombre: string;
  administradorId: string;
}

export interface Proveedor {
  nombre: string;
  telefono: string;
}

export type EstadoObra = 'En curso' | 'Terminada';

export interface Hito {
  id: string;
  nombre: string;
  fechaMeta?: string;
  listo: boolean;
  listoEn?: Date;
}

/** Un cambio de condiciones: qué campo, cómo estaba, cómo quedó y cuándo. */
export interface CambioDeCondicion {
  campo: 'fechaEntrega' | 'valorBase';
  antes: string | number;
  despues: string | number;
  cuando: Date;
}

export interface Obra {
  id: string;
  conjuntoId: string;
  nombre: string;
  proveedor: Proveedor;
  /** Lo que se registró; el valor aprobado es la base más los adicionales aprobados (002c). */
  valorBase: number;
  valorAprobado: number;
  fechaEntrega: string;
  aprobadoPor: string;
  estado: EstadoObra;
  creadaEn: Date;
  terminadaEn?: Date;
  historial: CambioDeCondicion[];
  hitos: Hito[];
}

export interface DatosObra {
  nombre: string;
  proveedor: Proveedor;
  valorAprobado: number;
  fechaEntrega: string;
  aprobadoPor?: string;
}

export type Color = 'Amarillo' | 'Rojo';

export const MOTIVO_ENTREGA = 'pasó la fecha de entrega';
export const motivoHitoAtrasado = (nombre: string) => `hito atrasado: ${nombre}`;

/** Lo que ve el administrador al consultar: la obra y su color (sin color si no hay nada atrasado). */
export type ObraConColor = Obra & { color?: Color; motivosColor: string[] };
