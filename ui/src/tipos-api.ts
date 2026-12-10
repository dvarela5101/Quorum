export type EstadoTarea = 'Reportada' | 'Asignada' | 'Programada' | 'Hecha' | 'Cerrada';
export type CategoriaTarea = 'eléctrico' | 'plomería' | 'ascensor' | 'bomba' | 'planta' | 'aseo' | 'seguridad' | 'otro';

export interface Reportante {
  nombre: string;
  telefono: string;
}

export interface Reporte {
  zona: string;
  descripcion: string;
  reportante: Reportante;
}

export interface Proveedor {
  nombre: string;
  telefono: string;
}

export interface Tarea {
  id: string;
  conjuntoId: string;
  zona: string;
  categoria: CategoriaTarea;
  descripcion: string;
  estado: EstadoTarea;
  proveedor?: Proveedor;
  fechaVisita?: string;
  reportes: Reporte[];
  motivosRojo: string[];
}
