import { describe, expect, it } from 'vitest';
import { NoEncontrado } from '../../src/tareas-operativas/errores.js';
import { GLORIA, HERNAN, JAIRO, MARTA, PEDRO, fuga, nuevoModulo } from '../apoyo/datos-de-prueba.js';

const DAÑO = 'Fuga en el baño comunal, Torre 2, Los Almendros';

describe('Recorrido 001a: ciclo de vida de una tarea operativa', () => {
  it('Marta y Jairo reportan la misma fuga, Gloria asigna con un toque, el arreglo se marca Hecha y Marta lo cierra', () => {
    const { reloj, modulo } = nuevoModulo();

    const primero = modulo.recibirReporte(fuga());
    const segundo = modulo.recibirReporte(fuga({ descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));
    expect(primero.esNueva).toBe(true);
    expect(segundo.esNueva).toBe(false);
    expect(segundo.tarea.id).toBe(primero.tarea.id);
    expect(segundo.tarea.reportes).toHaveLength(2);
    const id = primero.tarea.id;

    const asignada = modulo.asignar(GLORIA, id);
    expect(asignada.tarea.estado).toBe('Asignada');
    expect(asignada.mensaje.para).toBe('+573157778899');
    expect(asignada.mensaje.texto).toContain(DAÑO);
    expect(asignada.mensaje.texto).toContain('Plomería Rengifo');

    reloj.mover('2026-12-07T15:00-05:00');
    expect(modulo.programar(GLORIA, id, '2026-12-09').estado).toBe('Programada');

    const hecha = modulo.marcarHecha(GLORIA, id, 'foto-arreglo-torre2.jpg');
    expect(hecha.tarea.estado).toBe('Hecha');
    expect(hecha.preguntas.map((p) => p.para).sort()).toEqual(['+573001112233', '+573004445566']);
    for (const p of hecha.preguntas) expect(p.texto).toContain('¿Quedó bien el arreglo?');

    const respuesta = modulo.responderArreglo('almendros-gloria', id, '300 111 2233', true);
    expect(respuesta.aviso).toBeUndefined();
    const [final] = modulo.tareasDe(GLORIA, 'almendros-gloria');
    expect(final?.estado).toBe('Cerrada');
  });

  it('(debe bloquearse) un administrador ajeno, un conjunto homónimo y quien no reportó no alteran la tarea', () => {
    const { modulo } = nuevoModulo();
    const ascensor = modulo.recibirReporte({
      conjuntoId: 'pance', zona: 'Torre A', categoria: 'ascensor', descripcion: 'Ascensor parado', reportante: { ...MARTA },
    }).tarea;

    // Gloria no es la administradora de pance: mismo error que una tarea inexistente, sin mensaje a Ascensores Andinos.
    expect(() => modulo.asignar(GLORIA, ascensor.id)).toThrow(NoEncontrado);
    expect(() => modulo.asignar(GLORIA, 'tarea-inventada')).toThrow(NoEncontrado);
    expect(modulo.tareasDe(HERNAN, 'pance')[0]).toMatchObject({ estado: 'Reportada' });
    expect(modulo.tareasDe(HERNAN, 'pance')[0]?.proveedor).toBeUndefined();

    // La tarea de Gloria sigue su camino hasta Hecha.
    const delGloria = modulo.recibirReporte(fuga()).tarea;
    modulo.asignar(GLORIA, delGloria.id);
    modulo.programar(GLORIA, delGloria.id, '2026-12-09');
    modulo.marcarHecha(GLORIA, delGloria.id, 'foto.jpg');

    // El mismo reporte en el "Los Almendros" de Hernán no se suma a la tarea de Gloria.
    const homonimo = modulo.recibirReporte(fuga({ conjuntoId: 'almendros-hernan' }));
    expect(homonimo.esNueva).toBe(true);
    expect(homonimo.tarea.id).not.toBe(delGloria.id);
    expect(modulo.tareasDe(GLORIA, 'almendros-gloria')[0]?.reportes).toHaveLength(1);
    expect(modulo.tareasDe(GLORIA, 'almendros-gloria')[0]?.estado).toBe('Hecha');
    expect(() => modulo.tareasDe(GLORIA, 'almendros-hernan')).toThrow(NoEncontrado);

    // Pedro no reportó: su "no quedó bien" no cambia nada ni avisa.
    const respuesta = modulo.responderArreglo('almendros-gloria', delGloria.id, PEDRO.telefono, false);
    expect(respuesta.aviso).toBeUndefined();
    expect(modulo.tareasDe(GLORIA, 'almendros-gloria')[0]).toMatchObject({ estado: 'Hecha', motivosRojo: [] });
  });
});
