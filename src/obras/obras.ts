import type { Reloj } from '../reloj.js';
import { DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { VALE_EN } from './reglas.js';
import { recalcular } from './plata.js';
import * as validar from './validar.js';
import { colorDe } from './colores.js';
import { hoyEnCali } from './fechas.js';
import type { CambioDeCondicion, Conjunto, DatosObra, Hito, Obra, ObraConColor } from './tipos.js';

export interface Configuracion {
  reloj: Reloj;
  conjuntos: Conjunto[];
}

export function crearObras({ reloj, conjuntos: recibidos }: Configuracion) {
  const conjuntos = recibidos.map((c) => ({ ...c }));
  const obras: Obra[] = [];
  const copia = (obra: Obra): Obra => structuredClone(obra);
  const conjuntoDe = (obra: Obra) => conjuntos.find((c) => c.id === obra.conjuntoId)!;

  /** La obra solo si existe y es de este administrador; si no, siempre el mismo "no encontrado". */
  function buscar(administradorId: string, obraId: string): Obra {
    const obra = obras.find((o) => o.id === obraId);
    if (!obra || conjuntoDe(obra).administradorId !== administradorId) throw new NoEncontrado();
    return obra;
  }

  function exigirEstado(obra: Obra, operacion: keyof typeof VALE_EN): Obra {
    if (!(VALE_EN[operacion] as readonly string[]).includes(obra.estado)) throw new TransicionInvalida(obra.estado, operacion);
    return obra;
  }

  const paraOperar = (administradorId: string, obraId: string, operacion: keyof typeof VALE_EN): Obra =>
    exigirEstado(buscar(administradorId, obraId), operacion);

  /** La obra y su hito: el hito de otra obra no se encuentra, y "no encontrado" va antes que el estado. */
  function paraHito(administradorId: string, obraId: string, hitoId: string): { obra: Obra; hito: Hito } {
    const obra = buscar(administradorId, obraId);
    const hito = obra.hitos.find((h) => h.id === hitoId);
    if (!hito) throw new NoEncontrado();
    return { obra: exigirEstado(obra, 'cambiar los hitos de'), hito };
  }

  /** Nombre del hito: texto válido y sin repetir (sin importar mayúsculas) dentro de la obra. */
  function nombreDeHito(obra: Obra, valor: unknown, hitoId?: string): string {
    const nombre = validar.texto(valor, 'el nombre del hito');
    if (obra.hitos.some((h) => h.id !== hitoId && h.nombre.toLowerCase() === nombre.toLowerCase())) {
      throw new DatoInvalido(`Ya hay un hito "${nombre}" en esta obra`);
    }
    return nombre;
  }

  return {
    registrarObra(administradorId: string, conjuntoId: string, datos: DatosObra): Obra {
      if (!conjuntos.some((c) => c.id === conjuntoId && c.administradorId === administradorId)) throw new NoEncontrado();
      if (typeof datos !== 'object' || datos === null) throw new DatoInvalido('Faltan los datos de la obra');
      const valorBase = validar.monto(datos.valorAprobado, 'el valor aprobado');
      const obra: Obra = {
        id: crypto.randomUUID(),
        conjuntoId,
        nombre: validar.texto(datos.nombre, 'el nombre de la obra'),
        proveedor: validar.proveedor(datos.proveedor),
        valorBase,
        valorAprobado: valorBase,
        fechaEntrega: validar.fechaDesdeHoy(datos.fechaEntrega, 'entrega', reloj.ahora()),
        aprobadoPor: validar.textoOpcional(datos.aprobadoPor, 'quién aprobó'),
        estado: 'En curso',
        creadaEn: reloj.ahora(),
        historial: [],
        hitos: [],
        cobros: [],
        cobrosAdicionales: [],
        cobrado: 0,
        porCobrar: valorBase,
        adicionalesPendientes: [],
      };
      obras.push(obra);
      return copia(obra);
    },

    cambiarCondiciones(administradorId: string, obraId: string, cambios: { fechaEntrega?: string; valorBase?: number }): Obra {
      const obra = paraOperar(administradorId, obraId, 'cambiar las condiciones de');
      const cuando = reloj.ahora();
      const nuevaEntrega = cambios.fechaEntrega === undefined ? undefined : validar.fechaDesdeHoy(cambios.fechaEntrega, 'entrega', cuando);
      const nuevaBase = cambios.valorBase === undefined ? undefined : validar.monto(cambios.valorBase, 'el valor base');
      const nuevoAprobado = nuevaBase === undefined ? undefined : nuevaBase + (obra.valorAprobado - obra.valorBase);
      if (nuevoAprobado !== undefined && nuevoAprobado > Number.MAX_SAFE_INTEGER) throw new DatoInvalido('El valor aprobado sería demasiado grande');
      if (nuevoAprobado !== undefined && nuevoAprobado < obra.cobrado) throw new DatoInvalido('El valor aprobado no puede quedar por debajo de lo ya cobrado');
      const nuevos: CambioDeCondicion[] = [];
      if (nuevaEntrega !== undefined) {
        nuevos.push({ campo: 'fechaEntrega', antes: obra.fechaEntrega, despues: nuevaEntrega, cuando });
        obra.fechaEntrega = nuevaEntrega;
      }
      if (nuevaBase !== undefined) {
        nuevos.push({ campo: 'valorBase', antes: obra.valorBase, despues: nuevaBase, cuando });
        // Los adicionales aprobados se conservan: solo se mueve la base.
        obra.valorAprobado = nuevoAprobado!;
        obra.valorBase = nuevaBase;
        recalcular(obra);
      }
      obra.historial.push(...nuevos);
      return copia(obra);
    },

    agregarHito(administradorId: string, obraId: string, datos: { nombre: string; fechaMeta?: string }): Obra {
      const obra = paraOperar(administradorId, obraId, 'cambiar los hitos de');
      const hito: Hito = { id: crypto.randomUUID(), nombre: nombreDeHito(obra, datos.nombre), listo: false };
      if (datos.fechaMeta !== undefined) hito.fechaMeta = validar.fecha(datos.fechaMeta, 'la meta del hito');
      obra.hitos.push(hito);
      return copia(obra);
    },

    renombrarHito(administradorId: string, obraId: string, hitoId: string, nombre: string): Obra {
      const { obra, hito } = paraHito(administradorId, obraId, hitoId);
      hito.nombre = nombreDeHito(obra, nombre, hitoId);
      return copia(obra);
    },

    ponerFechaMeta(administradorId: string, obraId: string, hitoId: string, fechaMeta: string): Obra {
      const { obra, hito } = paraHito(administradorId, obraId, hitoId);
      hito.fechaMeta = validar.fecha(fechaMeta, 'la meta del hito');
      return copia(obra);
    },

    quitarHito(administradorId: string, obraId: string, hitoId: string): Obra {
      const { obra } = paraHito(administradorId, obraId, hitoId);
      obra.hitos = obra.hitos.filter((h) => h.id !== hitoId);
      return copia(obra);
    },

    marcarHito(administradorId: string, obraId: string, hitoId: string): Obra {
      const { obra, hito } = paraHito(administradorId, obraId, hitoId);
      if (!hito.listo) {
        hito.listo = true;
        hito.listoEn = reloj.ahora();
      }
      return copia(obra);
    },

    desmarcarHito(administradorId: string, obraId: string, hitoId: string): Obra {
      const { obra, hito } = paraHito(administradorId, obraId, hitoId);
      hito.listo = false;
      delete hito.listoEn;
      return copia(obra);
    },

    marcarTerminada(administradorId: string, obraId: string): Obra {
      const obra = paraOperar(administradorId, obraId, 'marcar terminada');
      obra.estado = 'Terminada';
      obra.terminadaEn = reloj.ahora();
      return copia(obra);
    },

    registrarCobro(administradorId: string, obraId: string, datos: { monto: number; fecha: string }): Obra {
      const obra = paraOperar(administradorId, obraId, 'registrar un cobro de');
      if (typeof datos !== 'object' || datos === null) throw new DatoInvalido('Faltan los datos del cobro');
      const monto = validar.monto(datos.monto, 'el monto del cobro');
      const fecha = validar.fechaHastaHoy(datos.fecha, 'el cobro', reloj.ahora());
      if (obra.cobrado + monto > obra.valorAprobado) throw new DatoInvalido('El cobro pasa el valor aprobado de la obra');
      obra.cobros.push({ id: crypto.randomUUID(), monto, fecha, estado: 'Registrado' });
      recalcular(obra);
      return copia(obra);
    },

    anularCobro(administradorId: string, obraId: string, cobroId: string): Obra {
      const obra = buscar(administradorId, obraId);
      const cobro = obra.cobros.find((c) => c.id === cobroId);
      if (!cobro) throw new NoEncontrado();
      exigirEstado(obra, 'anular un cobro de');
      if (cobro.estado === 'Anulado') throw new TransicionInvalida(cobro.estado, 'anular', 'un cobro');
      cobro.estado = 'Anulado';
      cobro.anuladoEn = reloj.ahora();
      recalcular(obra);
      return copia(obra);
    },

    registrarCobroAdicional(administradorId: string, obraId: string, datos: { monto: number; fecha: string; motivo: string }): Obra {
      const obra = paraOperar(administradorId, obraId, 'registrar un cobro adicional de');
      if (typeof datos !== 'object' || datos === null) throw new DatoInvalido('Faltan los datos del cobro adicional');
      const monto = validar.monto(datos.monto, 'el monto del cobro adicional');
      const motivo = validar.texto(datos.motivo, 'el motivo del cobro adicional');
      const fecha = validar.fechaHastaHoy(datos.fecha, 'el cobro adicional', reloj.ahora());
      if (obra.valorAprobado + monto > Number.MAX_SAFE_INTEGER) throw new DatoInvalido('El cobro adicional es demasiado grande');
      obra.cobrosAdicionales.push({ id: crypto.randomUUID(), monto, fecha, motivo, estado: 'Pendiente' });
      recalcular(obra);
      return copia(obra);
    },

    resolverCobroAdicional(administradorId: string, obraId: string, cobroAdicionalId: string, aprobado: boolean): Obra {
      const obra = buscar(administradorId, obraId);
      const adicional = obra.cobrosAdicionales.find((a) => a.id === cobroAdicionalId);
      if (!adicional) throw new NoEncontrado();
      exigirEstado(obra, 'resolver un cobro adicional de');
      if (adicional.estado !== 'Pendiente') throw new TransicionInvalida(adicional.estado, 'resolver', 'un cobro adicional');
      if (typeof aprobado !== 'boolean') throw new DatoInvalido('La respuesta debe ser aprobar o rechazar');
      if (aprobado) {
        if (obra.valorAprobado + adicional.monto > Number.MAX_SAFE_INTEGER) throw new DatoInvalido('El valor aprobado sería demasiado grande');
        obra.valorAprobado += adicional.monto;
      }
      adicional.estado = aprobado ? 'Aprobado' : 'Rechazado';
      adicional.resueltoEn = reloj.ahora();
      recalcular(obra);
      return copia(obra);
    },

    obrasDe(administradorId: string, conjuntoId?: string): ObraConColor[] {
      const suyos = conjuntos
        .filter((c) => c.administradorId === administradorId && (conjuntoId === undefined || c.id === conjuntoId))
        .map((c) => c.id);
      if (suyos.length === 0 && conjuntoId !== undefined) throw new NoEncontrado();
      const hoy = hoyEnCali(reloj.ahora());
      return obras.filter((o) => suyos.includes(o.conjuntoId)).map((o) => {
        const { color, motivos } = colorDe(o, hoy);
        return { ...copia(o), ...(color && { color }), motivosColor: motivos };
      });
    },
  };
}
