import { DatoInvalido, NoEncontrado } from '../tareas-operativas/errores.js';
import { normalizarTelefono } from '../tareas-operativas/telefono.js';
import type { Conjunto } from '../tareas-operativas/tipos.js';
import type { ContactoBusqueda, Contacto } from './tipos.js';

export interface ConfiguracionContactos {
  conjuntos: Conjunto[];
}

export function crearContactos({ conjuntos }: ConfiguracionContactos) {
  const base: Contacto[] = [];

  const copia = (c: Contacto): Contacto => structuredClone(c);

  function conjuntoDelAdmin(administradorId: string, conjuntoId: string): Conjunto {
    const c = conjuntos.find((c) => c.id === conjuntoId && c.administradorId === administradorId);
    if (!c) throw new NoEncontrado();
    return c;
  }

  function validarNombre(nombre: string): string {
    const limpio = nombre.trim();
    if (!limpio) throw new DatoInvalido('Falta el nombre del contacto');
    return limpio;
  }

  function validarTelefono(telefono: string): string {
    const normalizado = normalizarTelefono(telefono);
    if (!normalizado) throw new DatoInvalido(`El teléfono "${telefono}" no es válido`);
    return normalizado;
  }

  return {
    /**
     * Agrega un contacto al conjunto. Si ya existe uno con el mismo teléfono
     * en ese conjunto, lo reemplaza. Devuelve el contacto con teléfono normalizado.
     */
    agregar(administradorId: string, datos: Omit<Contacto, 'telefono'> & { telefono: string }): Contacto {
      conjuntoDelAdmin(administradorId, datos.conjuntoId);

      const contacto: Contacto = {
        nombre: validarNombre(datos.nombre),
        telefono: validarTelefono(datos.telefono),
        papel: datos.papel,
        conjuntoId: datos.conjuntoId,
        ...(datos.torre ? { torre: datos.torre } : {}),
        ...(datos.apartamento ? { apartamento: datos.apartamento } : {}),
      };

      const idx = base.findIndex(
        (c) => c.conjuntoId === contacto.conjuntoId && c.telefono === contacto.telefono,
      );
      if (idx >= 0) {
        base[idx] = contacto;
      } else {
        base.push(contacto);
      }

      return copia(contacto);
    },

    /**
     * Busca un contacto por conjunto y teléfono.
     * Acepta el teléfono en cualquier formato normalizable.
     * Devuelve null si no lo encuentra, sin lanzar error.
     */
    buscar(conjuntoId: string, telefono: string): Contacto | null {
      const normalizado = normalizarTelefono(telefono);
      if (!normalizado) return null;
      const encontrado = base.find(
        (c) => c.conjuntoId === conjuntoId && c.telefono === normalizado,
      );
      return encontrado ? copia(encontrado) : null;
    },

    /**
     * Lista todos los contactos del administrador.
     * Si se pasa conjuntoId, filtra por ese conjunto.
     * Lanza NoEncontrado si conjuntoId no pertenece al administrador.
     */
    listar(administradorId: string, conjuntoId?: string): Contacto[] {
      if (conjuntoId !== undefined) {
        conjuntoDelAdmin(administradorId, conjuntoId);
      }

      const suyos = conjuntos
        .filter((c) => c.administradorId === administradorId && (conjuntoId === undefined || c.id === conjuntoId))
        .map((c) => c.id);

      return base.filter((c) => suyos.includes(c.conjuntoId)).map(copia);
    },
  };
}
