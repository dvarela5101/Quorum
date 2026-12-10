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

export type EstadoCobro = 'Registrado' | 'Anulado';
export type EstadoAdicional = 'Pendiente' | 'Aprobado' | 'Rechazado';

export interface Cobro {
  id: string;
  monto: number;
  fecha: string;
  estado: EstadoCobro;
  anuladoEn?: Date;
}

/** Un imprevisto: queda Pendiente hasta que el administrador lo aprueba o lo rechaza. */
export interface CobroAdicional {
  id: string;
  monto: number;
  fecha: string;
  motivo: string;
  estado: EstadoAdicional;
  resueltoEn?: Date;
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
  cobros: Cobro[];
  cobrosAdicionales: CobroAdicional[];
  /** Calculados con `recalcular` (plata.ts) tras cada cambio de plata. */
  cobrado: number;
  porCobrar: number;
  adicionalesPendientes: CobroAdicional[];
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
