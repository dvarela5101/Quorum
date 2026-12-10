import type { Reloj } from '../../src/reloj.js';

export interface RelojFalso extends Reloj {
  mover(hora: string): void;
}

export function crearRelojFalso(hora: string): RelojFalso {
  let actual = leer(hora);
  return {
    ahora: () => new Date(actual),
    mover: (nueva) => {
      actual = leer(nueva);
    },
  };
}

// Solo horas con el desfase escrito, para que la prueba no dependa de la zona del servidor.
function leer(hora: string): number {
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(hora)) throw new Error(`Hora sin desfase: ${hora}`);
  const ms = Date.parse(hora);
  if (Number.isNaN(ms)) throw new Error(`Hora inválida: ${hora}`);
  return ms;
}
