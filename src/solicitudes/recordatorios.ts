import { hoyEnCali } from '../obras/fechas.js';
import { recordatorio } from './textos.js';
import type { Conjunto, Guardada, Recordatorio } from './tipos.js';

const VEINTICUATRO_HORAS_MS = 24 * 60 * 60 * 1000;

/**
 * Los recordatorios no se guardan: se derivan al consultar, así que nunca se repiten.
 * Es de un prioritario que, a las 24 horas corridas de llegar, no estaba respondida (responder justo a las 24 horas no cuenta).
 */
export function recordatoriosDe(administradorId: string, solicitudes: Guardada[], conjuntos: Conjunto[], ahora: Date): Recordatorio[] {
  return solicitudes
    .filter((s) => s.prioritaria && pasaron24Horas(s, ahora))
    .map((s) => ({
      administradorId,
      conjuntoId: s.conjuntoId,
      solicitudId: s.id,
      numero: s.numero,
      texto: recordatorio(s.numero, s.residente.nombre, conjuntos.find((c) => c.id === s.conjuntoId)!.nombre, s.fechaRespuesta, Number(hoyEnCali(s.llegoEn).slice(0, 4)), s.respondidaEn !== undefined),
    }));
}

function pasaron24Horas(s: Guardada, ahora: Date): boolean {
  const limite = s.llegoEn.getTime() + VEINTICUATRO_HORAS_MS;
  return s.respondidaEn ? s.respondidaEn.getTime() > limite : ahora.getTime() >= limite;
}
