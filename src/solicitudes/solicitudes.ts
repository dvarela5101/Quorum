import type { Reloj } from '../reloj.js';
import { hoyEnCali } from '../obras/fechas.js';
import { fechaDeRecibo, sumarDiasHabiles } from './calendario.js';
import { NoEncontrado, TransicionInvalida } from './errores.js';
import { vistaParaElConsejo } from './consejo.js';
import { crearMarcas } from './prioritarios.js';
import { recordatoriosDe } from './recordatorios.js';
import { MAX_TEXTO_CORTO, MAX_TEXTO_LARGO, VALE_EN, compararSolicitudes, plazoAplicado, plazoPrioritarioAplicado } from './reglas.js';
import { acuse } from './textos.js';
import type { Conjunto, DatosSolicitud, EntradaConsejo, Guardada, Recordatorio, Solicitud } from './tipos.js';
import * as validar from './validar.js';

export interface Configuracion {
  reloj: Reloj;
  conjuntos: Conjunto[];
}

export function crearSolicitudes({ reloj, conjuntos: recibidos }: Configuracion) {
  const conjuntos = recibidos.map((c) => ({ ...c }));
  const solicitudes: Guardada[] = [];
  const plazos = new Map<string, number>();
  const plazosCortos = new Map<string, number>();
  const marcas = crearMarcas();

  const vista = (s: Guardada): Solicitud => ({
    ...structuredClone(s),
    vencida: s.estado !== 'Respondida' && hoyEnCali(reloj.ahora()) > s.fechaRespuesta,
  });

  /** El mismo "no encontrado" para lo que no existe y para lo que es de otro administrador. */
  function conjuntoDe(administradorId: string, conjuntoId: string): Conjunto {
    const conjunto = conjuntos.find((c) => c.id === conjuntoId && c.administradorId === administradorId);
    if (!conjunto) throw new NoEncontrado();
    return conjunto;
  }

  /** Lo guardado de todos los conjuntos del administrador, en orden de registro. Un administrador sin conjuntos es "no encontrado". */
  function suyas(administradorId: string, conjuntoId?: string): Guardada[] {
    const suyos = conjuntoId === undefined ? conjuntos.filter((c) => c.administradorId === administradorId) : [conjuntoDe(administradorId, conjuntoId)];
    if (suyos.length === 0) throw new NoEncontrado();
    return solicitudes.filter((s) => suyos.some((c) => c.id === s.conjuntoId));
  }

  /** La solicitud, solo si es de este administrador y la operación vale en su estado actual ("no encontrado" va antes). */
  function paraOperar(administradorId: string, solicitudId: string, operacion: keyof typeof VALE_EN): Guardada {
    const solicitud = solicitudes.find((s) => s.id === solicitudId);
    if (!solicitud) throw new NoEncontrado();
    conjuntoDe(administradorId, solicitud.conjuntoId);
    if (!(VALE_EN[operacion] as readonly string[]).includes(solicitud.estado)) throw new TransicionInvalida(solicitud.estado, operacion);
    return solicitud;
  }

  return {
    registrarSolicitud(administradorId: string, conjuntoId: string, datos: DatosSolicitud): Solicitud {
      conjuntoDe(administradorId, conjuntoId);
      validar.datos(datos);
      const tipo = validar.tipo(datos.tipo);
      validar.residente(datos.residente);
      const r = datos.residente as DatosSolicitud['residente'];
      const residente = {
        nombre: validar.texto(r.nombre, 'el nombre del residente', MAX_TEXTO_CORTO),
        telefono: validar.telefono(r.telefono),
        torre: validar.textoOpcional(r.torre, 'la torre', MAX_TEXTO_CORTO),
        apartamento: validar.textoOpcional(r.apartamento, 'el apartamento', MAX_TEXTO_CORTO),
      };
      const descripcion = validar.texto(datos.descripcion, 'la descripción', MAX_TEXTO_LARGO);

      const llegoEn = reloj.ahora();
      const llegada = hoyEnCali(llegoEn);
      const anio = llegada.slice(0, 4);
      const consecutivo = solicitudes.filter((s) => s.conjuntoId === conjuntoId && s.numero.startsWith(`${anio}-`)).length + 1;
      const numero = `${anio}-${String(consecutivo).padStart(3, '0')}`;
      const normal = plazoAplicado(plazos.get(conjuntoId));
      const prioritaria = marcas.esta(conjuntoId, residente.telefono);
      const plazo = prioritaria ? plazoPrioritarioAplicado(normal, plazosCortos.get(conjuntoId)) : normal;
      const fechaRespuesta = sumarDiasHabiles(fechaDeRecibo(llegada), plazo);
      const guardada: Guardada = {
        id: crypto.randomUUID(), conjuntoId, numero, tipo, residente, descripcion, estado: 'Recibida', llegoEn,
        fechaRespuesta, prioritaria, acuse: acuse(residente.telefono, numero, fechaRespuesta, Number(anio)),
      };
      solicitudes.push(guardada);
      return vista(guardada);
    },
    solicitudesDe(administradorId: string, conjuntoId?: string): Solicitud[] {
      return suyas(administradorId, conjuntoId).map(vista).sort(compararSolicitudes);
    },
    configurarPlazo(administradorId: string, conjuntoId: string, dias: number): void {
      conjuntoDe(administradorId, conjuntoId);
      plazos.set(conjuntoId, validar.plazo(dias));
    },
    plazosDe(administradorId: string, conjuntoId: string): { plazo: number; plazoPrioritario: number } {
      conjuntoDe(administradorId, conjuntoId);
      const normal = plazoAplicado(plazos.get(conjuntoId));
      return { plazo: normal, plazoPrioritario: plazoPrioritarioAplicado(normal, plazosCortos.get(conjuntoId)) };
    },
    marcarPrioritario(administradorId: string, conjuntoId: string, telefono: string): void {
      conjuntoDe(administradorId, conjuntoId);
      marcas.marcar(conjuntoId, validar.telefono(telefono));
    },
    quitarPrioritario(administradorId: string, conjuntoId: string, telefono: string): void {
      conjuntoDe(administradorId, conjuntoId);
      marcas.quitar(conjuntoId, validar.telefono(telefono));
    },
    prioritariosDe(administradorId: string, conjuntoId: string): string[] {
      conjuntoDe(administradorId, conjuntoId);
      return marcas.de(conjuntoId);
    },
    configurarPlazoPrioritario(administradorId: string, conjuntoId: string, dias: number): void {
      conjuntoDe(administradorId, conjuntoId);
      plazosCortos.set(conjuntoId, validar.plazoPrioritario(dias, plazoAplicado(plazos.get(conjuntoId))));
    },
    recordatoriosDe(administradorId: string): Recordatorio[] {
      return recordatoriosDe(administradorId, suyas(administradorId), conjuntos, reloj.ahora());
    },
    vistaParaElConsejo(administradorId: string, conjuntoId: string): EntradaConsejo[] {
      conjuntoDe(administradorId, conjuntoId);
      return vistaParaElConsejo(solicitudes.filter((s) => s.conjuntoId === conjuntoId));
    },
    ponerEnTramite(administradorId: string, solicitudId: string): Solicitud {
      const solicitud = paraOperar(administradorId, solicitudId, 'poner en trámite');
      solicitud.estado = 'En trámite';
      return vista(solicitud);
    },
    responder(administradorId: string, solicitudId: string, texto: string): Solicitud {
      const solicitud = paraOperar(administradorId, solicitudId, 'responder');
      const limpio = validar.texto(texto, 'la respuesta', MAX_TEXTO_LARGO);
      solicitud.estado = 'Respondida';
      solicitud.respondidaEn = reloj.ahora();
      solicitud.respuesta = { para: solicitud.residente.telefono, texto: limpio };
      return vista(solicitud);
    },
  };
}
