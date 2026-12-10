import { describe, expect, it } from 'vitest';
import { NoEncontrado, TransicionInvalida } from '../../src/solicitudes/errores.js';
import { GLORIA, HERNAN } from '../apoyo/datos-de-prueba.js';
import { nuevoModulo, peticion } from '../apoyo/datos-de-solicitudes.js';

describe('Recorrido 003a: una solicitud de un residente, del acuse a la respuesta', () => {
  it('Marta pide un paz y salvo, Gloria la atiende y la responde, y la solicitud se vence un día no hábil', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-07T09:00-05:00');

    const registrada = modulo.registrarSolicitud(GLORIA, 'almendros-gloria', peticion());
    expect(registrada.acuse).toEqual({
      para: '+573001112233',
      texto: 'Recibimos su solicitud. Su número de seguimiento es 2026-001. Le responderemos a más tardar el viernes 11 de diciembre.',
    });

    reloj.mover('2026-12-10T09:00-05:00');
    expect(modulo.ponerEnTramite(GLORIA, registrada.id)).toMatchObject({ estado: 'En trámite', vencida: false });

    reloj.mover('2026-12-12T00:00-05:00');
    expect(modulo.solicitudesDe(GLORIA, 'almendros-gloria')[0]).toMatchObject({ estado: 'En trámite', vencida: true });

    reloj.mover('2026-12-14T10:00-05:00');
    const respondida = modulo.responder(GLORIA, registrada.id, 'Su paz y salvo está listo, puede recogerlo en la oficina.');
    expect(respondida).toMatchObject({ estado: 'Respondida', vencida: false });
    expect(respondida.respuesta).toEqual({ para: '+573001112233', texto: 'Su paz y salvo está listo, puede recogerlo en la oficina.' });
  });

  it('Hernán no responde la solicitud de Gloria y Gloria no la responde dos veces', () => {
    const { modulo } = nuevoModulo('2026-12-07T09:00-05:00');
    const { id } = modulo.registrarSolicitud(GLORIA, 'almendros-gloria', peticion());

    expect(() => modulo.responder(HERNAN, id, 'Respuesta')).toThrow(new NoEncontrado());
    expect(() => modulo.responder(HERNAN, 'solicitud-inventada', 'Respuesta')).toThrow(new NoEncontrado());

    modulo.responder(GLORIA, id, 'Listo');
    expect(() => modulo.responder(GLORIA, id, 'Otra vez')).toThrow(new TransicionInvalida('Respondida', 'responder'));
    expect(modulo.solicitudesDe(GLORIA)[0]).toMatchObject({ estado: 'Respondida', respuesta: { texto: 'Listo' } });
  });
});
