import type { Reloj } from '../reloj.js';
import { DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { esFechaDeCalendario } from './fechas-bogota.js';
import { VALE_DESDE } from './reglas.js';
import { normalizarTelefono } from './telefono.js';
import { normalizarZona } from './zona.js';
import * as validar from './validar.js';
import type { AvisoAdministrador, Conjunto, Contacto, MensajePorEnviar, ProveedorFijo, ReporteEntrante, Tarea } from './tipos.js';

export interface Configuracion {
  reloj: Reloj;
  conjuntos: Conjunto[];
  proveedoresFijos: ProveedorFijo[];
}

export function crearTareasOperativas({ conjuntos, proveedoresFijos }: Configuracion) {
  const tareas: Tarea[] = [];
  const copia = (tarea: Tarea): Tarea => structuredClone(tarea);
  const conjuntoDe = (tarea: Tarea) => conjuntos.find((c) => c.id === tarea.conjuntoId)!;
  /** "Fuga en el baño comunal, Torre 2, Los Almendros": así se nombra el daño en todo mensaje. */
  const elDano = (tarea: Tarea) => `${tarea.descripcion}, ${tarea.zona}, ${conjuntoDe(tarea).nombre}`;

  /** La tarea solo si existe y su conjunto pasa la prueba; si no, el mismo "no encontrado" siempre. */
  function buscar(tareaId: string, esDeAqui: (conjunto: Conjunto) => boolean): Tarea {
    const tarea = tareas.find((t) => t.id === tareaId);
    if (!tarea || !esDeAqui(conjuntoDe(tarea))) throw new NoEncontrado();
    return tarea;
  }

  function aviso(tarea: Tarea, quien: Contacto, queHacer: string): AvisoAdministrador {
    return {
      administradorId: conjuntoDe(tarea).administradorId,
      tareaId: tarea.id,
      telefono: quien.telefono,
      texto: `${quien.nombre} dice que no quedó bien el arreglo: ${elDano(tarea)}. ${queHacer}`,
    };
  }

  /** Vuelve con el mismo proveedor, sin fecha y en rojo: el caso lo toma el administrador. */
  function noQuedoBien(tarea: Tarea, quien: Contacto): AvisoAdministrador {
    tarea.estado = 'Asignada';
    delete tarea.fechaVisita;
    tarea.motivosRojo = ['no quedó bien'];
    return aviso(tarea, quien, `Hable con ${tarea.proveedor!.nombre} y registre una fecha nueva.`);
  }

  function paraOperar(administradorId: string, tareaId: string, operacion: keyof typeof VALE_DESDE): Tarea {
    const tarea = buscar(tareaId, (c) => c.administradorId === administradorId);
    if (!(VALE_DESDE[operacion] as readonly string[]).includes(tarea.estado)) {
      throw new TransicionInvalida(tarea.estado, operacion);
    }
    return tarea;
  }

  return {
    recibirReporte(entrante: ReporteEntrante): { tarea: Tarea; esNueva: boolean; aviso?: AvisoAdministrador } {
      if (!conjuntos.some((c) => c.id === entrante.conjuntoId)) throw new NoEncontrado();
      const reporte = {
        zona: validar.texto(entrante.zona, 'la zona'),
        descripcion: validar.texto(entrante.descripcion, 'la descripción'),
        reportante: validar.contacto(entrante.reportante, 'quien reporta'),
      };
      const categoria = validar.categoria(entrante.categoria);
      // "otro" junta daños sin relación, así que nunca suma duplicados.
      const abierta = tareas.find(
        (t) =>
          categoria !== 'otro' &&
          t.estado !== 'Cerrada' &&
          t.conjuntoId === entrante.conjuntoId && t.categoria === categoria && normalizarZona(t.zona) === normalizarZona(reporte.zona),
      );
      if (abierta) {
        abierta.reportes.push(reporte);
        if (abierta.estado === 'Hecha') {
          const avisoNo = noQuedoBien(abierta, reporte.reportante);
          return { tarea: copia(abierta), esNueva: false, aviso: avisoNo };
        }
        return { tarea: copia(abierta), esNueva: false };
      }
      const tarea: Tarea = {
        id: crypto.randomUUID(),
        conjuntoId: entrante.conjuntoId,
        zona: reporte.zona,
        categoria,
        descripcion: reporte.descripcion,
        estado: 'Reportada',
        reportes: [reporte],
        motivosRojo: [],
      };
      tareas.push(tarea);
      return { tarea: copia(tarea), esNueva: true };
    },

    asignar(administradorId: string, tareaId: string, proveedor?: Contacto): { tarea: Tarea; mensaje: MensajePorEnviar } {
      const tarea = paraOperar(administradorId, tareaId, 'asignar');
      const fijo = proveedoresFijos.find((p) => p.conjuntoId === tarea.conjuntoId && p.categoria === tarea.categoria);
      const elegido = proveedor ?? fijo?.proveedor;
      if (!elegido) throw new DatoInvalido('Esta categoría no tiene proveedor fijo: escoja uno');
      tarea.proveedor = validar.contacto(elegido, 'el proveedor');
      tarea.estado = 'Asignada';
      delete tarea.fechaVisita;
      const mensaje = {
        para: tarea.proveedor.telefono,
        texto: `Hola, ${tarea.proveedor.nombre}. ¿Qué día puede venir a revisar este daño? ${elDano(tarea)}. Por favor responda con la fecha de visita.`,
      };
      return { tarea: copia(tarea), mensaje };
    },

    programar(administradorId: string, tareaId: string, fechaVisita: string): Tarea {
      const tarea = paraOperar(administradorId, tareaId, 'registrar la fecha de');
      if (!esFechaDeCalendario(fechaVisita)) throw new DatoInvalido(`La fecha "${fechaVisita}" no es válida`);
      tarea.fechaVisita = fechaVisita;
      tarea.estado = 'Programada';
      // Registrar una fecha es lo único que quita "no quedó bien".
      tarea.motivosRojo = tarea.motivosRojo.filter((m) => m !== 'no quedó bien');
      return copia(tarea);
    },

    marcarHecha(administradorId: string, tareaId: string, foto: string): { tarea: Tarea; preguntas: MensajePorEnviar[] } {
      const tarea = paraOperar(administradorId, tareaId, 'marcar Hecha');
      tarea.foto = validar.texto(foto, 'la foto del arreglo');
      tarea.estado = 'Hecha';
      const unaPorTelefono = tarea.reportes.filter(
        (r, i) => tarea.reportes.findIndex((otro) => otro.reportante.telefono === r.reportante.telefono) === i,
      );
      const preguntas = unaPorTelefono.map((r) => ({
        para: r.reportante.telefono,
        texto: `Hola, ${r.reportante.nombre}. ¿Quedó bien el arreglo? ${elDano(tarea)}. Responda sí o no.`,
      }));
      return { tarea: copia(tarea), preguntas };
    },

    responderArreglo(conjuntoId: string, tareaId: string, telefono: string, quedoBien: boolean): { aviso?: AvisoAdministrador } {
      const tarea = buscar(tareaId, (c) => c.id === conjuntoId);
      const normalizado = normalizarTelefono(telefono);
      const quien = tarea.reportes.find((r) => r.reportante.telefono === normalizado)?.reportante;
      if (!quien) return {};
      if (tarea.estado === 'Cerrada' && !quedoBien) {
        return { aviso: aviso(tarea, quien, 'La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.') };
      }
      if (tarea.estado !== 'Hecha') return {};
      if (quedoBien) {
        tarea.estado = 'Cerrada';
        return {};
      }
      return { aviso: noQuedoBien(tarea, quien) };
    },

    tareasDe(administradorId: string, conjuntoId?: string): Tarea[] {
      const suyos = conjuntos
        .filter((c) => c.administradorId === administradorId && (conjuntoId === undefined || c.id === conjuntoId))
        .map((c) => c.id);
      if (suyos.length === 0 && conjuntoId !== undefined) throw new NoEncontrado();
      return tareas.filter((t) => suyos.includes(t.conjuntoId)).map(copia);
    },
  };
}
