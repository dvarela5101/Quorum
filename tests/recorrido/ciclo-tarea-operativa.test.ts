import { describe, expect, it } from 'vitest';
import { NoEncontrado } from '../../src/tareas-operativas/errores.js';
import { CAICEDO, GLORIA, HERNAN, JAIRO, MARTA, PEDRO, fuga, nuevoModulo } from '../apoyo/datos-de-prueba.js';
import { asignarOtra, cali, deGloria, escenaAsignada, grupoDe, revisarGloria } from '../apoyo/escenas-de-plazos.js';
import { hechaElMiercoles } from '../apoyo/escenas-de-residentes.js';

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

describe('Recorrido 001b: plazos del proveedor y cierre a 48 horas', () => {
  it('el proveedor no contesta, Gloria cambia de proveedor, el arreglo se hace y a las 48 horas sin respuesta la tarea se cierra sola', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    expect(deGloria(modulo, id).motivosRojo).toEqual([]);

    reloj.mover(cali(8, '10:00'));
    expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: ['sin respuesta'] });
    const recordatorio = revisarGloria(modulo).recordatorios;
    expect(recordatorio).toHaveLength(1);
    expect(recordatorio[0]).toMatchObject({ tipo: 'sin respuesta', tareaId: id, para: '+573157778899' });
    expect(revisarGloria(modulo).recordatorios).toEqual([]);

    reloj.mover(cali(9, '09:59'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    reloj.mover(cali(9, '10:00'));
    const avisos = revisarGloria(modulo).avisos;
    expect(avisos).toHaveLength(1);
    expect(avisos[0]?.tareaId).toBe(id);
    expect(avisos[0]?.texto).toContain('Puede llamarlo o cambiar de proveedor');

    const reasignada = modulo.asignar(GLORIA, id, { ...CAICEDO });
    expect(reasignada.mensaje.para).toBe('+573168887766');
    expect(reasignada.mensaje.texto).toContain(DAÑO);
    expect(reasignada.tarea.proveedor?.nombre).toBe('Plomería Caicedo');
    expect(modulo.programar(GLORIA, id, '2026-12-11')).toMatchObject({ estado: 'Programada', motivosRojo: [] });

    // El proveedor anterior no recibe nada más, ni el día después.
    reloj.mover(cali(10, '10:00'));
    const ese = revisarGloria(modulo);
    expect(ese.recordatorios.filter((r) => r.para === '+573157778899')).toEqual([]);
    expect(ese.avisos).toEqual([]);

    const hecha = modulo.marcarHecha(GLORIA, id, 'foto-arreglo.jpg');
    expect(hecha.tarea.estado).toBe('Hecha');
    expect(hecha.preguntas.map((p) => p.para).sort()).toEqual(['+573001112233', '+573004445566']);

    reloj.mover(cali(12, '09:59'));
    expect(deGloria(modulo, id).estado).toBe('Hecha');
    reloj.mover(cali(12, '10:00'));
    expect(deGloria(modulo, id).estado).toBe('Cerrada');
    const cierres = revisarGloria(modulo).cierres;
    expect(cierres).toHaveLength(1);
    expect(cierres[0]?.tareaId).toBe(id);
    expect(revisarGloria(modulo).cierres).toEqual([]);
  });

  it('(debe bloquearse) lo vencido de otro administrador no se mezcla, una fecha a tiempo evita el aviso y un "no" frena el cierre y los recordatorios', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    const ascensor = modulo.recibirReporte({
      conjuntoId: 'pance', zona: 'Torre A', categoria: 'ascensor', descripcion: 'Ascensor parado', reportante: { ...MARTA },
    }).tarea;
    modulo.asignar(HERNAN, ascensor.id);

    reloj.mover(cali(8, '10:00'));
    const grupos = modulo.revisarPlazos();
    expect(grupoDe(grupos, HERNAN)?.recordatorios.map((r) => r.tareaId)).toEqual([ascensor.id]);
    expect(grupoDe(grupos, GLORIA)?.recordatorios.map((r) => r.tareaId)).toEqual([id]);
    expect(modulo.tareasDe(GLORIA).map((t) => t.id)).not.toContain(ascensor.id);

    // Gloria da la fecha antes de que venza el aviso de 24 horas: el aviso no sale.
    reloj.mover(cali(8, '12:00'));
    modulo.programar(GLORIA, id, '2026-12-10');
    reloj.mover(cali(9, '10:00'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    expect(deGloria(modulo, id).motivosRojo).toEqual([]);

    // Marta dice que no: el aviso sale en el acto, la tarea no se cierra y Rengifo no recibe recordatorios.
    reloj.mover(cali(10, '08:00'));
    modulo.marcarHecha(GLORIA, id, 'foto.jpg');
    const respuesta = modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);
    expect(respuesta.aviso?.administradorId).toBe(GLORIA);
    reloj.mover(cali(13, '08:00'));
    expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: ['no quedó bien'] });
    const despues = revisarGloria(modulo);
    expect(despues.cierres).toEqual([]);
    expect(despues.recordatorios.filter((r) => r.para === '+573157778899')).toEqual([]);
  });
});

describe('Recorrido 001d: lo que dicen los residentes y el recordatorio de 3 días', () => {
  it('Marta dice que no con su texto, Pedro pregunta tres veces, Gloria le responde y sin fecha nueva el domingo a las 10:00 sale un solo recordatorio', () => {
    const { reloj, modulo, id } = hechaElMiercoles();

    reloj.mover(cali(10, '10:00'));
    const no = modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false, { comentario: 'Sigue goteando por la unión del tubo' });
    expect(no.aviso?.texto).toContain('Escribió: "Sigue goteando por la unión del tubo".');
    expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: ['no quedó bien'] });

    // Pedro no reportó: queda anotado con 3 veces y esperando desde su primera pregunta.
    reloj.mover(cali(10, '11:00'));
    expect(modulo.responderArreglo('almendros-gloria', id, PEDRO.telefono, false)).toEqual({});
    reloj.mover(cali(10, '11:30'));
    expect(modulo.responderArreglo('almendros-gloria', id, PEDRO.telefono, true)).toEqual({});
    reloj.mover(cali(11, '08:00'));
    expect(modulo.responderArreglo('almendros-gloria', id, '300 999 0000', false)).toEqual({});
    const conPedro = deGloria(modulo, id);
    expect(conPedro.residenteEsperaRespuesta).toBe(true);
    expect(conPedro.tambienPreguntaron).toHaveLength(1);
    expect(conPedro.tambienPreguntaron[0]).toMatchObject({
      telefono: '+573009990000',
      veces: 3,
      ultimaVez: new Date(cali(11, '08:00')).toISOString(),
      esperaDesde: new Date(cali(10, '11:00')).toISOString(),
    });

    // Gloria toca "Ya le respondí": la señal se va y la línea sigue.
    const respondida = modulo.yaLeRespondi(GLORIA, id, PEDRO.telefono);
    expect(respondida.residenteEsperaRespuesta).toBe(false);
    expect(respondida.tambienPreguntaron[0]?.veces).toBe(3);

    // Sin fecha nueva: 71 horas 59 minutos no avisan, 72 horas sí, una sola vez.
    reloj.mover(cali(13, '09:59'));
    expect(revisarGloria(modulo)).toMatchObject({ recordatorios: [], avisos: [], cierres: [] });
    reloj.mover(cali(13, '10:00'));
    const grupo = revisarGloria(modulo);
    expect(grupo.avisos).toHaveLength(1);
    expect(grupo.avisos[0]).toMatchObject({ tipo: 'no quedó bien', tareaId: id });
    expect(grupo.avisos[0]?.texto).toContain('Marta');
    expect(grupo.avisos[0]?.texto).toContain('Torre 2');
    expect(grupo.recordatorios.filter((r) => r.para === '+573157778899')).toEqual([]);

    reloj.mover(cali(14, '10:00'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
  });

  it('(debe bloquearse) Jairo dice que no tres veces sobre una Cerrada y Gloria recibe un solo aviso; Hernán no puede quitarle la espera a Pedro', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    const otra = asignarOtra(modulo, 'Torre 3');

    // Pedro preguntó antes sobre otra tarea de Gloria.
    reloj.mover(cali(9, '16:00'));
    expect(modulo.responderArreglo('almendros-gloria', otra, PEDRO.telefono, false)).toEqual({});
    const espera = deGloria(modulo, otra).tambienPreguntaron[0];
    expect(espera?.veces).toBe(1);
    expect(espera?.esperaDesde).toBe(new Date(cali(9, '16:00')).toISOString());

    // Marta dice que sí: la tarea se cierra. Jairo dice que no tres veces: un solo aviso.
    reloj.mover(cali(10, '10:00'));
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, true);
    expect(deGloria(modulo, id).estado).toBe('Cerrada');
    reloj.mover(cali(10, '11:00'));
    const primero = modulo.responderArreglo('almendros-gloria', id, JAIRO.telefono, false);
    expect(primero.aviso?.administradorId).toBe(GLORIA);
    reloj.mover(cali(10, '12:00'));
    expect(modulo.responderArreglo('almendros-gloria', id, JAIRO.telefono, false)).toEqual({});
    reloj.mover(cali(11, '09:00'));
    expect(modulo.responderArreglo('almendros-gloria', id, JAIRO.telefono, false)).toEqual({});
    const cerrada = deGloria(modulo, id);
    expect(cerrada.estado).toBe('Cerrada');
    expect(cerrada.noTrasElCierre).toHaveLength(1);
    expect(cerrada.noTrasElCierre[0]).toMatchObject({
      telefono: '+573004445566', veces: 3, ultimaVez: new Date(cali(11, '09:00')).toISOString(),
    });

    // Hernán no es el administrador de esa tarea: NoEncontrado y Pedro sigue esperando igual.
    expect(() => modulo.yaLeRespondi(HERNAN, otra, PEDRO.telefono)).toThrow(NoEncontrado);
    const intacta = deGloria(modulo, otra);
    expect(intacta.residenteEsperaRespuesta).toBe(true);
    expect(intacta.tambienPreguntaron[0]?.veces).toBe(1);
    expect(intacta.tambienPreguntaron[0]?.esperaDesde).toBe(espera?.esperaDesde);

    // Control positivo: Gloria sí puede, y la señal se va.
    expect(modulo.yaLeRespondi(GLORIA, otra, PEDRO.telefono).residenteEsperaRespuesta).toBe(false);
  });
});
