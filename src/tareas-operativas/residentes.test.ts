import { describe, expect, it } from 'vitest';
import { NoEncontrado } from './errores.js';
import { CAICEDO, GLORIA, HERNAN, JAIRO, MARTA, PEDRO, nuevoModulo, fuga } from '../../tests/apoyo/datos-de-prueba.js';
import { asignarOtra, cali, deGloria, escenaAsignada, revisarGloria } from '../../tests/apoyo/escenas-de-plazos.js';
import { devueltaPorUnNo, hechaElMiercoles } from '../../tests/apoyo/escenas-de-residentes.js';

const iso = (hora: string) => new Date(hora).toISOString();
const GLORIA_CONJUNTO = 'almendros-gloria';
const PEDRO_E164 = '+573009990000';

describe('Quien escribe sin haber reportado [001d]', () => {
  it('quien no reportó queda anotado con cuántas veces preguntó y cuándo fue la última', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '08:00'));
    const r1 = modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(10, '08:30'));
    const r2 = modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, true);
    reloj.mover(cali(10, '09:00'));
    const r3 = modulo.responderArreglo(GLORIA_CONJUNTO, id, '300 999 0000', false);

    expect([r1, r2, r3]).toEqual([{}, {}, {}]);
    const tarea = deGloria(modulo, id);
    expect(tarea.estado).toBe('Hecha');
    expect(tarea.tambienPreguntaron).toHaveLength(1);
    expect(tarea.tambienPreguntaron[0]).toMatchObject({ telefono: PEDRO_E164, veces: 3 });
    expect(tarea.tambienPreguntaron[0]?.ultimaVez).toBe(iso(cali(10, '09:00')));
  });
});

describe('Quien escribe sobre una Cerrada o desde afuera [001d]', () => {
  it('quien escribe sobre una tarea Cerrada también queda anotado', () => {
    const { modulo, id } = hechaElMiercoles();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, true);
    expect(deGloria(modulo, id).estado).toBe('Cerrada');

    const respuesta = modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);

    expect(respuesta).toEqual({});
    const tarea = deGloria(modulo, id);
    expect(tarea.estado).toBe('Cerrada');
    expect(tarea.tambienPreguntaron).toMatchObject([{ telefono: PEDRO_E164, veces: 1 }]);
    expect(tarea.residenteEsperaRespuesta).toBe(true);
  });

  it('lo anotado no cruza conjuntos ni se puede alterar desde afuera (debe bloquearse)', () => {
    const { modulo, id } = hechaElMiercoles();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    expect(deGloria(modulo, id).tambienPreguntaron[0]?.veces).toBe(1);

    for (const conjunto of ['lili', 'almendros-hernan', 'conjunto-inventado']) {
      expect(() => modulo.responderArreglo(conjunto, id, PEDRO.telefono, false)).toThrow(NoEncontrado);
    }

    expect(deGloria(modulo, id).tambienPreguntaron[0]?.veces).toBe(1);
    expect(modulo.tareasDe(HERNAN).flatMap((t) => t.tambienPreguntaron)).toEqual([]);
    const consulta = deGloria(modulo, id);
    const ultimaVez = consulta.tambienPreguntaron[0]!.ultimaVez;
    consulta.tambienPreguntaron[0]!.veces = 99;
    consulta.tambienPreguntaron.push({ telefono: '+573000000000', veces: 1, ultimaVez });
    expect(deGloria(modulo, id).tambienPreguntaron).toEqual([{ telefono: PEDRO_E164, veces: 1, ultimaVez, esperaDesde: ultimaVez }]);
  });

  it('un teléfono que no se puede normalizar no se anota ni lanza error', () => {
    const { modulo, id } = hechaElMiercoles();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);

    expect(modulo.responderArreglo(GLORIA_CONJUNTO, id, 'abc', false)).toEqual({});

    expect(deGloria(modulo, id).tambienPreguntaron).toMatchObject([{ telefono: PEDRO_E164, veces: 1 }]);
  });
});

describe('Nombre de quien escribe sin haber reportado [001d]', () => {
  it('el nombre que llega se guarda y se conserva si un mensaje posterior no lo trae', () => {
    const { modulo, id } = hechaElMiercoles();

    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    expect(deGloria(modulo, id).tambienPreguntaron[0]?.nombre).toBeUndefined();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false, { nombre: '  Pedro  ' });
    expect(deGloria(modulo, id).tambienPreguntaron[0]?.nombre).toBe('Pedro');
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false, { nombre: '   ' });

    expect(deGloria(modulo, id).tambienPreguntaron[0]?.nombre).toBe('Pedro');
  });
});

describe('Más casos de quien escribe sin haber reportado [001d]', () => {
  it('cada teléfono tiene su propia línea y un extra sin nombre no rompe', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '08:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(10, '08:30'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, '+573000000000', true, { comentario: 'Hola' });
    reloj.mover(cali(10, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, true);

    expect(deGloria(modulo, id).tambienPreguntaron).toEqual([
      { telefono: PEDRO_E164, veces: 2, ultimaVez: iso(cali(10, '09:00')), esperaDesde: iso(cali(10, '08:00')) },
      { telefono: '+573000000000', veces: 1, ultimaVez: iso(cali(10, '08:30')), esperaDesde: iso(cali(10, '08:30')) },
    ]);
  });

  it('quien reportó una tarea Asignada que nunca fue Hecha no se anota en la ronda', () => {
    const { modulo, id } = escenaAsignada(cali(9, '14:00'));

    expect(modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false)).toEqual({});

    const tarea = deGloria(modulo, id);
    expect(tarea.respuestasDeLaRonda).toEqual([]);
    expect(tarea.tambienPreguntaron).toEqual([]);
  });
});

describe('"Ya le respondí" [001d]', () => {
  it('"Ya le respondí" también pone al día el estado: una Hecha con 48 horas ya es Cerrada', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(11, '15:00'));

    expect(modulo.yaLeRespondi(GLORIA, id, PEDRO.telefono).estado).toBe('Cerrada');
  });

  it('la tarea muestra "residente espera respuesta" hasta que el administrador toca "Ya le respondí"', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '08:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(10, '08:30'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);

    const espera = deGloria(modulo, id);
    expect(espera.residenteEsperaRespuesta).toBe(true);
    expect(espera.tambienPreguntaron[0]?.esperaDesde).toBe(iso(cali(10, '08:00')));
    expect(espera.motivosRojo).toEqual([]);
    expect(revisarGloria(modulo)).toEqual({ administradorId: GLORIA, recordatorios: [], avisos: [], preguntas: [], cierres: [] });

    const tras = modulo.yaLeRespondi(GLORIA, id, PEDRO.telefono);
    expect(tras.residenteEsperaRespuesta).toBe(false);
    expect(tras.tambienPreguntaron).toMatchObject([{ telefono: PEDRO_E164, veces: 2 }]);
    expect(tras.tambienPreguntaron[0]?.esperaDesde).toBeUndefined();
    expect(() => modulo.yaLeRespondi(GLORIA, id, PEDRO.telefono)).not.toThrow();
    expect(deGloria(modulo, id).residenteEsperaRespuesta).toBe(false);

    reloj.mover(cali(11, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    const otraVez = deGloria(modulo, id);
    expect(otraVez.residenteEsperaRespuesta).toBe(true);
    expect(otraVez.tambienPreguntaron[0]).toMatchObject({ veces: 3, esperaDesde: iso(cali(11, '09:00')) });

    // La señal no es plazo: ni rojo ni avisos, antes y después del cierre a 48 horas.
    reloj.mover(cali(11, '14:59'));
    expect(deGloria(modulo, id).estado).toBe('Hecha');
    expect(motivosDe(modulo, id)).toEqual([]);
    expect(modulo.revisarPlazos()).toEqual([]);
    reloj.mover(cali(15, '09:00'));
    const grupo = revisarGloria(modulo);
    expect(grupo.cierres).toHaveLength(1);
    expect([grupo.recordatorios, grupo.avisos, grupo.preguntas]).toEqual([[], [], []]);
    const cerrada = deGloria(modulo, id);
    expect(cerrada.estado).toBe('Cerrada');
    expect(cerrada.motivosRojo).toEqual([]);
    expect(cerrada.residenteEsperaRespuesta).toBe(true);
    expect(cerrada.tambienPreguntaron[0]?.veces).toBe(3);
  });
});

describe('"Ya le respondí" sobre lo ajeno [001d]', () => {
  it('"Ya le respondí" sobre una tarea ajena o una persona que no preguntó no hace nada (debe bloquearse)', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '08:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(10, '08:30'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    // Control positivo: Gloria sí puede, la señal se va; se arma de nuevo la espera.
    expect(modulo.yaLeRespondi(GLORIA, id, PEDRO.telefono).residenteEsperaRespuesta).toBe(false);
    reloj.mover(cali(10, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);

    const intentos: Array<[string, string, string]> = [
      [HERNAN, id, PEDRO.telefono],
      [GLORIA, 'tarea-inventada', PEDRO.telefono],
      [GLORIA, id, MARTA.telefono],
      [GLORIA, id, '+573000000000'],
      [GLORIA, id, 'abc'],
    ];
    for (const [quien, tarea, telefono] of intentos) {
      expect(() => modulo.yaLeRespondi(quien, tarea, telefono)).toThrow(NoEncontrado);
      const linea = deGloria(modulo, id).tambienPreguntaron[0];
      expect(linea?.veces).toBe(3);
      expect(linea?.esperaDesde).toBe(iso(cali(10, '09:00')));
      expect(deGloria(modulo, id).residenteEsperaRespuesta).toBe(true);
    }
  });
});

describe('Lo que dicen los demás después de un "no" [001d]', () => {
  it('después de un "no", lo que dice otra persona que reportó queda anotado sin avisos nuevos', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '10:30'));

    const respuesta = modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);

    expect(respuesta).toEqual({});
    const tarea = deGloria(modulo, id);
    expect(tarea.estado).toBe('Asignada');
    expect(tarea.motivosRojo).toEqual(['no quedó bien']);
    expect(tarea.respuestasDeLaRonda).toStrictEqual([
      { telefono: '+573004445566', nombre: 'Jairo', quedoBien: false, cuando: iso(cali(10, '10:30')) },
    ]);
  });
});

describe('Respuestas de la ronda [001d]', () => {
  it('un "sí" de quien reportó después de un "no" queda anotado y no cierra la tarea', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '10:30'));

    expect(modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, true)).toEqual({});

    const tarea = deGloria(modulo, id);
    expect(tarea.estado).toBe('Asignada');
    expect(tarea.respuestasDeLaRonda).toEqual([
      { telefono: '+573004445566', nombre: 'Jairo', quedoBien: true, cuando: iso(cali(10, '10:30')) },
    ]);
  });

  it('si Marta repite su "no" no hay segundo aviso y queda al final; si Jairo repite, su línea se reemplaza sin moverse', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '10:30'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);
    reloj.mover(cali(10, '10:45'));

    expect(modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, false)).toEqual({});
    expect(deGloria(modulo, id).respuestasDeLaRonda.map((r) => r.nombre)).toEqual(['Jairo', 'Marta']);

    reloj.mover(cali(10, '11:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, true, { comentario: '  Ya sirve  ' });
    expect(deGloria(modulo, id).respuestasDeLaRonda).toEqual([
      { telefono: '+573004445566', nombre: 'Jairo', quedoBien: true, comentario: 'Ya sirve', cuando: iso(cali(10, '11:00')) },
      { telefono: '+573001112233', nombre: 'Marta', quedoBien: false, cuando: iso(cali(10, '10:45')) },
    ]);
  });

  it('marcar Hecha otra vez empieza la ronda sin lo anotado de la anterior', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '10:30'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);
    expect(deGloria(modulo, id).respuestasDeLaRonda).toHaveLength(1);
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);

    reloj.mover(cali(10, '16:00'));
    modulo.marcarHecha(GLORIA, id, 'foto2.jpg');

    const tarea = deGloria(modulo, id);
    expect(tarea.respuestasDeLaRonda).toEqual([]);
    // Lo de quien no reportó sigue hasta "Ya le respondí".
    expect(tarea.tambienPreguntaron).toMatchObject([{ telefono: PEDRO_E164, veces: 1 }]);
  });

  it('en la siguiente ronda de Hecha no hay pregunta para quien no reportó', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    modulo.responderArreglo(GLORIA_CONJUNTO, id, PEDRO.telefono, false);
    reloj.mover(cali(10, '16:00'));

    const { preguntas } = modulo.marcarHecha(GLORIA, id, 'foto2.jpg');

    expect(preguntas.map((p) => p.para)).toEqual(['+573001112233', '+573004445566']);
  });
});

describe('Un solo aviso por persona sobre una Cerrada [001d]', () => {
  it('un solo aviso por persona sobre una tarea Cerrada, y los "no" siguientes quedan contados', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '10:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, true);
    expect(deGloria(modulo, id).estado).toBe('Cerrada');

    reloj.mover(cali(10, '11:00'));
    const primero = modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);
    expect(primero.aviso).toMatchObject({ administradorId: GLORIA, tareaId: id, telefono: '+573004445566' });

    reloj.mover(cali(10, '12:00'));
    const segundo = modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);
    reloj.mover(cali(11, '09:00'));
    const tercero = modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);

    expect([segundo, tercero]).toEqual([{}, {}]);
    expect(deGloria(modulo, id).noTrasElCierre).toEqual([
      { telefono: '+573004445566', nombre: 'Jairo', veces: 3, ultimaVez: iso(cali(11, '09:00')) },
    ]);

    reloj.mover(cali(11, '10:00'));
    const deMarta = modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, false);
    expect(deMarta.aviso).toMatchObject({ telefono: '+573001112233' });
    expect(deGloria(modulo, id).noTrasElCierre.map((l) => [l.nombre, l.veces])).toEqual([['Jairo', 3], ['Marta', 1]]);
  });
});

describe('El aviso lleva lo que escribió el residente [001d]', () => {
  const QUE_HACER = 'Hable con Plomería Rengifo y registre una fecha nueva.';

  it('el aviso de "no quedó bien" lleva lo que escribió el residente, en sus tres rutas', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    const portería = asignarOtra(modulo, 'Portería');
    modulo.marcarHecha(GLORIA, portería, 'foto.jpg');
    const torre3 = asignarOtra(modulo, 'Torre 3');
    modulo.marcarHecha(GLORIA, torre3, 'foto.jpg');
    reloj.mover(cali(10, '10:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, torre3, JAIRO.telefono, true);
    modulo.responderArreglo(GLORIA_CONJUNTO, torre3, MARTA.telefono, true);
    expect(deGloria(modulo, torre3).estado).toBe('Cerrada');

    const deRespuesta = modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, false, { comentario: 'Sigue goteando por la unión del tubo' });
    const deReporte = modulo.recibirReporte(fuga({ zona: 'Portería', descripcion: 'Otra vez sale agua', reportante: { ...JAIRO } }));
    const deCerrada = modulo.responderArreglo(GLORIA_CONJUNTO, torre3, JAIRO.telefono, false, { comentario: '  Hoy volvió  ' });

    expect(deRespuesta.aviso?.texto).toBe(
      `Marta dice que no quedó bien el arreglo: Fuga en el baño comunal, Torre 2, Los Almendros. Escribió: "Sigue goteando por la unión del tubo". ${QUE_HACER}`,
    );
    expect(deReporte.aviso?.texto).toBe(
      `Jairo dice que no quedó bien el arreglo: Fuga en el baño comunal, Portería, Los Almendros. Escribió: "Otra vez sale agua". ${QUE_HACER}`,
    );
    expect(deCerrada.aviso?.texto).toBe(
      'Jairo dice que no quedó bien el arreglo: Fuga en el baño comunal, Torre 3, Los Almendros. Escribió: "Hoy volvió". La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.',
    );
  });

  it('sin texto, o con solo espacios, el aviso queda sin comillas', () => {
    const { modulo, id } = hechaElMiercoles();
    const { modulo: otro, id: otroId } = hechaElMiercoles();

    const sinTexto = modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, false);
    const espacios = otro.responderArreglo(GLORIA_CONJUNTO, otroId, MARTA.telefono, false, { comentario: '   ' });

    const esperado = `Marta dice que no quedó bien el arreglo: Fuga en el baño comunal, Torre 2, Los Almendros. ${QUE_HACER}`;
    expect(sinTexto.aviso?.texto).toBe(esperado);
    expect(espacios.aviso?.texto).toBe(esperado);
  });
});

describe('Recordatorio de 3 días después de un "no" [001d]', () => {
  const sigueSinFecha = (zona: string, quien: string, proveedor: string) =>
    `Fuga en el baño comunal, ${zona}, Los Almendros sigue sin fecha de visita desde que ${quien} dijo que no quedó bien. Registre una fecha con ${proveedor} o cambie de proveedor.`;

  it('sin fecha nueva a los 3 días de un "no", el administrador recibe un solo recordatorio', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(12, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);

    reloj.mover(cali(13, '09:59'));
    expect(revisarGloria(modulo).avisos).toEqual([]);

    reloj.mover(cali(13, '10:00'));
    const grupo = revisarGloria(modulo);
    expect(grupo.avisos).toHaveLength(1);
    expect(grupo.avisos[0]).toMatchObject({ tipo: 'no quedó bien', tareaId: id });
    expect(grupo.avisos[0]?.texto).toBe(sigueSinFecha('Torre 2', 'Marta', 'Plomería Rengifo'));
    expect(grupo.recordatorios).toEqual([]);

    expect(revisarGloria(modulo).avisos).toEqual([]);
    reloj.mover(cali(14, '10:00'));
    const lunes = revisarGloria(modulo);
    expect([lunes.avisos, lunes.recordatorios]).toEqual([[], []]);
  });

  it('un segundo "no" tras otra ronda reinicia los 3 días y el aviso nombra a quien lo dijo', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '12:00'));
    modulo.programar(GLORIA, id, '2026-12-11');
    reloj.mover(cali(11, '15:00'));
    modulo.marcarHecha(GLORIA, id, 'foto2.jpg');
    reloj.mover(cali(12, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);

    // Con un aviso pendiente la tarea está Asignada: no hay cierre a 48 horas entre medio.
    reloj.mover(cali(13, '10:00'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    reloj.mover(cali(15, '08:59'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    reloj.mover(cali(15, '09:00'));
    const avisos = revisarGloria(modulo).avisos;
    expect(avisos).toHaveLength(1);
    expect(avisos[0]?.texto).toBe(sigueSinFecha('Torre 2', 'Jairo', 'Plomería Rengifo'));
  });

  it('un "no" nuevo siempre empieza sus propios 3 días, también si la ronda anterior terminó en Hecha sin fecha', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(11, '15:00'));
    modulo.marcarHecha(GLORIA, id, 'foto2.jpg');
    reloj.mover(cali(12, '09:00'));
    modulo.responderArreglo(GLORIA_CONJUNTO, id, JAIRO.telefono, false);

    reloj.mover(cali(13, '10:00'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    reloj.mover(cali(15, '09:00'));
    expect(revisarGloria(modulo).avisos.map((a) => a.texto)).toEqual([sigueSinFecha('Torre 2', 'Jairo', 'Plomería Rengifo')]);
  });

  it('el recordatorio se cancela con una fecha o con Hecha, pero no con reasignar (debe bloquearse)', () => {
    const { reloj, modulo, id: torre2 } = escenaAsignada(cali(9, '14:00'));
    const torre3 = asignarOtra(modulo, 'Torre 3');
    const torre4 = asignarOtra(modulo, 'Torre 4');
    reloj.mover(cali(9, '15:00'));
    for (const id of [torre2, torre3, torre4]) modulo.marcarHecha(GLORIA, id, 'foto.jpg');
    reloj.mover(cali(10, '10:00'));
    for (const id of [torre2, torre3, torre4]) modulo.responderArreglo(GLORIA_CONJUNTO, id, MARTA.telefono, false);

    reloj.mover(cali(11, '15:00'));
    modulo.programar(GLORIA, torre2, '2026-12-14');
    modulo.marcarHecha(GLORIA, torre3, 'foto2.jpg');
    modulo.asignar(GLORIA, torre4, CAICEDO);

    reloj.mover(cali(13, '10:00'));
    const delNo = revisarGloria(modulo).avisos.filter((a) => a.tipo === 'no quedó bien');
    expect(delNo.map((a) => a.tareaId)).toEqual([torre4]);
    expect(delNo[0]?.texto).toBe(sigueSinFecha('Torre 4', 'Marta', 'Plomería Caicedo'));
  });

  it('una fecha registrada cancela el recordatorio aunque después se reasigne', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(11, '09:00'));
    modulo.programar(GLORIA, id, '2026-12-14');
    modulo.asignar(GLORIA, id, CAICEDO);

    reloj.mover(cali(13, '10:00'));
    expect(revisarGloria(modulo).avisos).toEqual([]);
    expect(deGloria(modulo, id).estado).toBe('Asignada');
  });
});

const motivosDe = (modulo: ReturnType<typeof hechaElMiercoles>['modulo'], id: string) => deGloria(modulo, id).motivosRojo;
