import { describe, expect, it } from 'vitest';
import { NoEncontrado } from '../../src/solicitudes/errores.js';
import { GLORIA, HERNAN } from '../apoyo/datos-de-prueba.js';
import { JAIRO, MARTA, nuevoModulo, peticion } from '../apoyo/datos-de-solicitudes.js';

const ALMENDROS = 'almendros-gloria';

describe('Recorrido 003b: un residente prioritario, del acuse a la vista del consejo', () => {
  it('Marta, marcada por Gloria, pide algo: sale primera, llega el recordatorio y el consejo no ve la marca', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-09T09:00-05:00');
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    const deJairo = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente: { ...JAIRO } }));

    reloj.mover('2026-12-10T09:00-05:00');
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    expect(deMarta.acuse.texto).toBe(
      'Recibimos su solicitud. Su número de seguimiento es 2026-002. Le responderemos a más tardar el lunes 14 de diciembre.',
    );
    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.id)).toEqual([deMarta.id, deJairo.id]);

    reloj.mover('2026-12-11T09:00-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([
      { solicitudId: deMarta.id, texto: expect.stringContaining('Han pasado 24 horas y la solicitud 2026-002 de Marta Ruiz en Los Almendros sigue sin respuesta') },
    ]);

    modulo.responder(GLORIA, deMarta.id, 'Listo, puede pasar por la oficina.');
    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS)).toStrictEqual([
      { numero: '2026-001', tipo: 'Petición', estado: 'Recibida', llegoEl: '2026-12-09' },
      { numero: '2026-002', tipo: 'Petición', estado: 'Respondida', llegoEl: '2026-12-10', respondidoEl: '2026-12-11' },
    ]);
  });

  it('Hernán no marca en el conjunto de Gloria, y el consejo ve igual a Marta y a Jairo', () => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.marcarPrioritario(HERNAN, ALMENDROS, MARTA.telefono)).toThrow(new NoEncontrado());
    expect(modulo.prioritariosDe(GLORIA, ALMENDROS)).toEqual([]);

    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente: { ...JAIRO } }));
    const [marta, jairo] = modulo.vistaParaElConsejo(GLORIA, ALMENDROS);
    expect({ ...marta!, numero: '' }).toStrictEqual({ ...jairo!, numero: '' });
  });
});
