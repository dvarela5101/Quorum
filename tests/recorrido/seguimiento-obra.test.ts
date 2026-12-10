import { describe, expect, it } from 'vitest';
import { NoEncontrado } from '../../src/obras/errores.js';
import { GLORIA, HERNAN } from '../apoyo/datos-de-prueba.js';
import { ALMENDROS, PREPARAR, REMOVER, TERMINADA, nuevoModulo, obraDeEjemplo } from '../apoyo/datos-de-obras.js';

describe('Recorrido 002a: seguimiento de una obra aprobada', () => {
  it('Gloria registra la obra, agrega y marca los tres hitos, y la termina cuando ella decide', () => {
    const { reloj, modulo } = nuevoModulo();
    const sinAprobador = obraDeEjemplo();
    delete (sinAprobador as { aprobadoPor?: string }).aprobadoPor;

    const registrada = modulo.registrarObra(GLORIA, ALMENDROS, sinAprobador);
    expect(registrada).toMatchObject({ estado: 'En curso', valorAprobado: 48_000_000, aprobadoPor: '', fechaEntrega: '2026-12-30' });
    for (const hito of [REMOVER, PREPARAR, TERMINADA]) modulo.agregarHito(GLORIA, registrada.id, hito);
    const [remover, preparar, terminada] = modulo.obrasDe(GLORIA, ALMENDROS)[0]!.hitos.map((h) => h.id) as [string, string, string];

    reloj.mover('2026-12-14T10:00-05:00');
    modulo.marcarHito(GLORIA, registrada.id, remover);
    reloj.mover('2026-12-18T10:00-05:00');
    modulo.marcarHito(GLORIA, registrada.id, preparar);
    reloj.mover('2026-12-28T10:00-05:00');
    const todos = modulo.marcarHito(GLORIA, registrada.id, terminada);
    expect(todos.hitos.every((h) => h.listo)).toBe(true);
    expect(todos.estado).toBe('En curso');

    reloj.mover('2026-12-30T17:00-05:00');
    const final = modulo.marcarTerminada(GLORIA, registrada.id);
    expect(final.estado).toBe('Terminada');
    expect(final.terminadaEn).toEqual(new Date('2026-12-30T17:00-05:00'));
  });

  it('Gloria no marca un hito ni termina la obra de pance, que es de Hernán, y la de almendros-hernan no aparece en su lista', () => {
    const { modulo } = nuevoModulo();
    const deHernan = modulo.registrarObra(HERNAN, 'pance', obraDeEjemplo());
    const hito = modulo.agregarHito(HERNAN, deHernan.id, REMOVER).hitos[0]!.id;
    const igual = modulo.registrarObra(HERNAN, 'almendros-hernan', obraDeEjemplo());
    modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());

    expect(() => modulo.marcarHito(GLORIA, deHernan.id, hito)).toThrow(new NoEncontrado());
    expect(() => modulo.marcarTerminada(GLORIA, deHernan.id)).toThrow(new NoEncontrado());

    const deLaObra = modulo.obrasDe(HERNAN, 'pance')[0]!;
    expect(deLaObra.hitos[0]!.listo).toBe(false);
    expect(deLaObra.estado).toBe('En curso');
    expect(modulo.obrasDe(GLORIA).map((o) => o.id)).not.toContain(igual.id);
  });
});
