/** Papel que cumple la persona dentro del conjunto. */
export type Papel = 'residente' | 'guarda' | 'consejero' | 'proveedor';

export interface Contacto {
  nombre: string;
  /** Teléfono normalizado en formato internacional (+57...). */
  telefono: string;
  papel: Papel;
  conjuntoId: string;
  /** Solo aplica a residentes. */
  torre?: string;
  /** Solo aplica a residentes. */
  apartamento?: string;
}

/** Lo mínimo que necesita el receptor para identificar a quien escribe. */
export interface ContactoBusqueda {
  buscar(conjuntoId: string, telefono: string): Contacto | null;
}
