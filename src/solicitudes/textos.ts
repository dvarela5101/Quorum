// Solo recibe datos primitivos (nunca la solicitud), para que ningún texto al residente pueda filtrar la marca.
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** "el martes 15 de diciembre"; con año ("de 2027") solo si no es el año de llegada. */
export function fechaEnPalabras(fecha: string, anioDeLlegada: number): string {
  const [anio, mes, dia] = fecha.split('-').map(Number) as [number, number, number];
  const diaDeLaSemana = DIAS[new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay()];
  const sufijo = anio === anioDeLlegada ? '' : ` de ${anio}`;
  return `el ${diaDeLaSemana} ${dia} de ${MESES[mes - 1]}${sufijo}`;
}

export function acuse(telefono: string, numero: string, fechaRespuesta: string, anioDeLlegada: number): { para: string; texto: string } {
  return {
    para: telefono,
    texto: `Recibimos su solicitud. Su número de seguimiento es ${numero}. Le responderemos a más tardar ${fechaEnPalabras(fechaRespuesta, anioDeLlegada)}.`,
  };
}

/** El aviso al administrador a las 24 horas; si ya se respondió, dice que ya se respondió y no que sigue pendiente. */
export function recordatorio(numero: string, nombre: string, conjunto: string, fechaRespuesta: string, anioDeLlegada: number, respondida: boolean): string {
  if (respondida) return `Pasaron 24 horas sin respuesta a la solicitud ${numero} de ${nombre} en ${conjunto}. Ya se respondió.`;
  return `Han pasado 24 horas y la solicitud ${numero} de ${nombre} en ${conjunto} sigue sin respuesta. Debe responderse a más tardar ${fechaEnPalabras(fechaRespuesta, anioDeLlegada)}.`;
}
