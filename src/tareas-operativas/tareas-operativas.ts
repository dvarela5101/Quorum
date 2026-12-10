import type { Reloj } from '../reloj.js';
import { ConfiguracionInvalida, DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { esFechaDeCalendario, finDelDia, hoyEnCali, sumarHoras } from './fechas-bogota.js';
import { HORAS_AVISO_AL_ADMINISTRADOR, HORAS_PARA_CERRAR, HORAS_PARA_RECORDAR_UN_NO, HORAS_SIN_RESPUESTA, VALE_DESDE } from './reglas.js';
import { normalizarTelefono } from './telefono.js';
import { normalizarZona } from './zona.js';
import * as validar from './validar.js';
import type { AvisoAdministrador, AvisoPlazo, Conjunto, Contacto, ExtraDeRespuesta, RespuestaDeLaRonda, GrupoDePlazos, MensajePorEnviar, ProveedorFijo, Recordatorio, ReporteEntrante, Tarea } from './tipos.js';

/** Lo que la tarea guarda para los plazos y nunca sale en las copias. `plazo` ausente es la marca de "nada pendiente". */
interface Plazo {
  tipo: 'sin respuesta' | 'no llegó';
  venceEn: number;
  recordatorioSalioEn?: number;
  avisoSalio?: boolean;
}
/** Recordatorio de 3 días tras un "no quedó bien": aparte de `plazo`, porque reasignar vacía `plazo` y el recordatorio sigue. */
interface AvisoDelNo {
  venceEn: number;
  nombre: string;
  salio: boolean;
}
interface TareaInterna extends Tarea {
  avisoNo?: AvisoDelNo;
  plazo?: Plazo;
  hechaEn?: number;
  cierreSinInformar?: boolean;
}

export interface Configuracion {
  reloj: Reloj;
  conjuntos: Conjunto[];
  proveedoresFijos: ProveedorFijo[];
}

/** Revisa la configuración al crear el módulo y devuelve copias: lo que cambie quien la pasó ya no cuenta. */
function copiarConfiguracion(entrada: Configuracion): { conjuntos: Conjunto[]; proveedoresFijos: ProveedorFijo[] } {
  const invalida = (mensaje: string): never => {
    throw new ConfiguracionInvalida(mensaje);
  };
  const conjuntos = entrada.conjuntos.map((c) => ({ id: c.id, nombre: c.nombre.trim(), administradorId: c.administradorId.trim() }));
  for (const [i, c] of conjuntos.entries()) {
    if (c.nombre === '' || c.administradorId === '') invalida(`El conjunto "${c.id}" necesita nombre y administrador`);
    if (conjuntos.findIndex((otro) => otro.id === c.id) !== i) invalida(`El conjunto "${c.id}" está repetido`);
    if (conjuntos.findIndex((otro) => otro.administradorId === c.administradorId && normalizarZona(otro.nombre) === normalizarZona(c.nombre)) !== i) {
      invalida(`El administrador tiene dos conjuntos llamados "${c.nombre}"`);
    }
  }
  const proveedoresFijos = entrada.proveedoresFijos.map((p): ProveedorFijo => {
    if (!conjuntos.some((c) => c.id === p.conjuntoId)) invalida(`El proveedor fijo es de un conjunto que no existe: "${p.conjuntoId}"`);
    try {
      return { conjuntoId: p.conjuntoId, categoria: validar.categoria(p.categoria), proveedor: validar.contacto(p.proveedor, 'el proveedor fijo') };
    } catch (error) {
      if (error instanceof DatoInvalido) invalida(error.message);
      throw error;
    }
  });
  for (const [i, p] of proveedoresFijos.entries()) {
    if (proveedoresFijos.findIndex((otro) => otro.conjuntoId === p.conjuntoId && otro.categoria === p.categoria) !== i) {
      invalida(`Hay dos proveedores fijos de ${p.categoria} en "${p.conjuntoId}"`);
    }
  }
  return { conjuntos, proveedoresFijos };
}

export function crearTareasOperativas(configuracion: Configuracion) {
  const { conjuntos, proveedoresFijos } = copiarConfiguracion(configuracion);
  const { reloj } = configuracion;
  const tareas: TareaInterna[] = [];
  const ahora = () => reloj.ahora().getTime();
  const vencido = (tarea: TareaInterna) => tarea.plazo !== undefined && ahora() >= tarea.plazo.venceEn;
  /** Copia pública: el rojo por plazo se calcula con el reloj, y los campos internos no salen. */
  const copia = (tarea: TareaInterna): Tarea => {
    const { plazo, hechaEn, cierreSinInformar, avisoNo, ...publica } = tarea;
    const residenteEsperaRespuesta = tarea.tambienPreguntaron.some((l) => l.esperaDesde !== undefined);
    return structuredClone({ ...publica, residenteEsperaRespuesta, motivosRojo: [...tarea.motivosRojo, ...(vencido(tarea) ? [plazo!.tipo] : [])] });
  };
  /** Estado efectivo: una Hecha con 48 horas cumplidas ya es Cerrada, aunque nadie haya revisado plazos. */
  function alDia() {
    for (const t of tareas) {
      if (t.estado === 'Hecha' && ahora() >= sumarHoras(t.hechaEn!, HORAS_PARA_CERRAR)) {
        t.estado = 'Cerrada';
        t.cierreSinInformar = true;
      }
    }
  }
  const conjuntoDe = (tarea: Tarea) => conjuntos.find((c) => c.id === tarea.conjuntoId)!;
  /** "Fuga en el baño comunal, Torre 2, Los Almendros": así se nombra el daño en todo mensaje. */
  const elDano = (tarea: Tarea) => `${tarea.descripcion}, ${tarea.zona}, ${conjuntoDe(tarea).nombre}`;

  /** La tarea solo si existe y su conjunto pasa la prueba; si no, el mismo "no encontrado" siempre. */
  function buscar(tareaId: string, esDeAqui: (conjunto: Conjunto) => boolean): TareaInterna {
    const tarea = tareas.find((t) => t.id === tareaId);
    if (!tarea || !esDeAqui(conjuntoDe(tarea))) throw new NoEncontrado();
    return tarea;
  }

  function aviso(tarea: Tarea, quien: Contacto, queHacer: string, comentario?: string): AvisoAdministrador {
    const escribio = comentario ? ` Escribió: "${comentario}".` : '';
    return {
      administradorId: conjuntoDe(tarea).administradorId,
      tareaId: tarea.id,
      telefono: quien.telefono,
      texto: `${quien.nombre} dice que no quedó bien el arreglo: ${elDano(tarea)}.${escribio} ${queHacer}`,
    };
  }

  /** Vuelve con el mismo proveedor, sin fecha y en rojo: el caso lo toma el administrador. */
  function noQuedoBien(tarea: TareaInterna, quien: Contacto, comentario?: string): AvisoAdministrador {
    tarea.estado = 'Asignada';
    delete tarea.fechaVisita;
    tarea.motivosRojo = ['no quedó bien'];
    tarea.avisoNo = { venceEn: sumarHoras(ahora(), HORAS_PARA_RECORDAR_UN_NO), nombre: quien.nombre, salio: false };
    return aviso(tarea, quien, `Hable con ${tarea.proveedor!.nombre} y registre una fecha nueva.`, comentario);
  }

  function recordatorio(tarea: TareaInterna, tipo: Recordatorio['tipo']): Recordatorio {
    const proveedor = tarea.proveedor!;
    const texto =
      tipo === 'sin respuesta'
        ? `Hola, ${proveedor.nombre}. Todavía necesitamos la fecha de visita para este daño: ${elDano(tarea)}. Por favor responda con la fecha.`
        : `Hola, ${proveedor.nombre}. Quedamos en que vendría el ${tarea.fechaVisita} y no llegó: ${elDano(tarea)}. ¿Cuándo puede venir?`;
    return { id: crypto.randomUUID(), tipo, tareaId: tarea.id, para: proveedor.telefono, texto };
  }

  function avisoDePlazo(tarea: TareaInterna, tipo: AvisoPlazo['tipo']): AvisoPlazo {
    const queSucedio = tipo === 'sin respuesta' ? 'no ha dado fecha de visita' : 'no llegó en la fecha acordada';
    return {
      id: crypto.randomUUID(),
      tipo,
      tareaId: tarea.id,
      texto: `${tarea.proveedor!.nombre} ${queSucedio}: ${elDano(tarea)}. Puede llamarlo o cambiar de proveedor.`,
    };
  }

  function paraOperar(administradorId: string, tareaId: string, operacion: keyof typeof VALE_DESDE): TareaInterna {
    alDia();
    const tarea = buscar(tareaId, (c) => c.administradorId === administradorId);
    if (!(VALE_DESDE[operacion] as readonly string[]).includes(tarea.estado)) {
      throw new TransicionInvalida(tarea.estado, operacion);
    }
    return tarea;
  }

  return {
    recibirReporte(entrante: ReporteEntrante): { tarea: Tarea; esNueva: boolean; aviso?: AvisoAdministrador } {
      alDia();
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
          const avisoNo = noQuedoBien(abierta, reporte.reportante, reporte.descripcion);
          return { tarea: copia(abierta), esNueva: false, aviso: avisoNo };
        }
        return { tarea: copia(abierta), esNueva: false };
      }
      const tarea: TareaInterna = {
        id: crypto.randomUUID(),
        conjuntoId: entrante.conjuntoId,
        zona: reporte.zona,
        categoria,
        descripcion: reporte.descripcion,
        estado: 'Reportada',
        reportes: [reporte],
        motivosRojo: [],
        preguntasPendientes: false,
        tambienPreguntaron: [],
        residenteEsperaRespuesta: false,
        respuestasDeLaRonda: [],
        noTrasElCierre: [],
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
      // Un plazo nuevo de 24 horas, también al mismo proveedor; en rojo por "no quedó bien" el caso lo lleva el administrador.
      tarea.plazo = tarea.motivosRojo.includes('no quedó bien')
        ? undefined
        : { tipo: 'sin respuesta', venceEn: sumarHoras(ahora(), HORAS_SIN_RESPUESTA) };
      const mensaje = {
        para: tarea.proveedor.telefono,
        texto: `Hola, ${tarea.proveedor.nombre}. ¿Qué día puede venir a revisar este daño? ${elDano(tarea)}. Por favor responda con la fecha de visita.`,
      };
      return { tarea: copia(tarea), mensaje };
    },

    programar(administradorId: string, tareaId: string, fechaVisita: string): Tarea {
      const tarea = paraOperar(administradorId, tareaId, 'registrar la fecha de');
      if (!esFechaDeCalendario(fechaVisita)) throw new DatoInvalido(`La fecha "${fechaVisita}" no es válida`);
      if (fechaVisita < hoyEnCali(reloj.ahora())) throw new DatoInvalido(`La fecha "${fechaVisita}" ya pasó`);
      tarea.fechaVisita = fechaVisita;
      tarea.estado = 'Programada';
      // Registrar una fecha quita todos los motivos y abre el plazo de la visita.
      tarea.motivosRojo = [];
      delete tarea.avisoNo;
      tarea.plazo = { tipo: 'no llegó', venceEn: finDelDia(fechaVisita) };
      return copia(tarea);
    },

    marcarHecha(administradorId: string, tareaId: string, foto: string): { tarea: Tarea; preguntas: MensajePorEnviar[] } {
      const tarea = paraOperar(administradorId, tareaId, 'marcar Hecha');
      tarea.foto = validar.texto(foto, 'la foto del arreglo');
      tarea.estado = 'Hecha';
      tarea.motivosRojo = [];
      tarea.plazo = undefined; // cancela con una marca todo lo pendiente, aunque un "no" devuelva la tarea
      tarea.hechaEn = ahora();
      tarea.respuestasDeLaRonda = [];
      const unaPorTelefono = tarea.reportes.filter(
        (r, i) => tarea.reportes.findIndex((otro) => otro.reportante.telefono === r.reportante.telefono) === i,
      );
      const preguntas = unaPorTelefono.map((r) => ({
        para: r.reportante.telefono,
        texto: `Hola, ${r.reportante.nombre}. ¿Quedó bien el arreglo? ${elDano(tarea)}. Responda sí o no.`,
      }));
      return { tarea: copia(tarea), preguntas };
    },

    responderArreglo(conjuntoId: string, tareaId: string, telefono: string, quedoBien: boolean, extra?: ExtraDeRespuesta): { aviso?: AvisoAdministrador } {
      alDia();
      const tarea = buscar(tareaId, (c) => c.id === conjuntoId);
      const normalizado = normalizarTelefono(telefono);
      const comentario = extra?.comentario?.trim();
      const quien = tarea.reportes.find((r) => r.reportante.telefono === normalizado)?.reportante;
      if (!quien) {
        if (normalizado === undefined) return {};
        const cuando = new Date(ahora()).toISOString();
        let linea = tarea.tambienPreguntaron.find((l) => l.telefono === normalizado);
        if (!linea) tarea.tambienPreguntaron.push((linea = { telefono: normalizado, veces: 0, ultimaVez: cuando }));
        linea.veces += 1;
        linea.ultimaVez = cuando;
        linea.esperaDesde ??= cuando;
        const nombre = extra?.nombre?.trim();
        if (nombre) linea.nombre = nombre;
        return {};
      }
      if (tarea.estado === 'Cerrada' && !quedoBien) {
        const cuando = new Date(ahora()).toISOString();
        const previa = tarea.noTrasElCierre.find((l) => l.telefono === quien.telefono);
        if (previa) {
          previa.veces += 1;
          previa.ultimaVez = cuando;
          return {};
        }
        tarea.noTrasElCierre.push({ telefono: quien.telefono, nombre: quien.nombre, veces: 1, ultimaVez: cuando });
        return { aviso: aviso(tarea, quien, 'La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.', comentario) };
      }
      // Rojo por "no quedó bien" solo existe en Asignada: lo ponen noQuedoBien y lo quitan programar y marcarHecha.
      if (tarea.motivosRojo.includes('no quedó bien')) {
        const cuando = new Date(ahora()).toISOString();
        const linea: RespuestaDeLaRonda = { telefono: quien.telefono, nombre: quien.nombre, quedoBien, cuando };
        if (comentario) linea.comentario = comentario;
        const i = tarea.respuestasDeLaRonda.findIndex((r) => r.telefono === quien.telefono);
        if (i === -1) tarea.respuestasDeLaRonda.push(linea);
        else tarea.respuestasDeLaRonda[i] = linea;
        return {};
      }
      if (tarea.estado !== 'Hecha') return {};
      if (quedoBien) {
        tarea.estado = 'Cerrada';
        return {};
      }
      return { aviso: noQuedoBien(tarea, quien, comentario) };
    },

    yaLeRespondi(administradorId: string, tareaId: string, telefono: string): Tarea {
      alDia();
      const tarea = buscar(tareaId, (c) => c.administradorId === administradorId);
      const normalizado = normalizarTelefono(telefono);
      const linea = tarea.tambienPreguntaron.find((l) => l.telefono === normalizado);
      if (!linea) throw new NoEncontrado();
      delete linea.esperaDesde;
      return copia(tarea);
    },

    revisarPlazos(): GrupoDePlazos[] {
      alDia();
      const grupos = new Map<string, GrupoDePlazos>();
      const grupoDe = (tarea: Tarea) => {
        const administradorId = conjuntoDe(tarea).administradorId;
        if (!grupos.has(administradorId)) grupos.set(administradorId, { administradorId, recordatorios: [], avisos: [], preguntas: [], cierres: [] });
        return grupos.get(administradorId)!;
      };
      for (const tarea of tareas) {
        if (tarea.cierreSinInformar) {
          tarea.cierreSinInformar = false;
          grupoDe(tarea).cierres.push({ tareaId: tarea.id, texto: `Se cerró sola porque nadie dijo que no quedó bien en 48 horas: ${elDano(tarea)}.` });
        }
        const no = tarea.avisoNo;
        if (no && !no.salio && tarea.estado === 'Asignada' && ahora() >= no.venceEn) {
          no.salio = true;
          const texto = `${elDano(tarea)} sigue sin fecha de visita desde que ${no.nombre} dijo que no quedó bien. Registre una fecha con ${tarea.proveedor!.nombre} o cambie de proveedor.`;
          grupoDe(tarea).avisos.push({ id: crypto.randomUUID(), tipo: 'no quedó bien', tareaId: tarea.id, texto });
        }
        const plazo = tarea.plazo;
        if (!plazo || !vencido(tarea)) continue;
        if (plazo.recordatorioSalioEn === undefined) {
          plazo.recordatorioSalioEn = ahora();
          grupoDe(tarea).recordatorios.push(recordatorio(tarea, plazo.tipo));
        } else if (!plazo.avisoSalio && ahora() >= sumarHoras(plazo.recordatorioSalioEn, HORAS_AVISO_AL_ADMINISTRADOR)) {
          plazo.avisoSalio = true;
          grupoDe(tarea).avisos.push(avisoDePlazo(tarea, plazo.tipo));
        }
      }
      return [...grupos.values()];
    },

    tareasDe(administradorId: string, conjuntoId?: string): Tarea[] {
      alDia();
      const suyos = conjuntos
        .filter((c) => c.administradorId === administradorId && (conjuntoId === undefined || c.id === conjuntoId))
        .map((c) => c.id);
      if (suyos.length === 0 && conjuntoId !== undefined) throw new NoEncontrado();
      return tareas.filter((t) => suyos.includes(t.conjuntoId)).map(copia);
    },
  };
}
