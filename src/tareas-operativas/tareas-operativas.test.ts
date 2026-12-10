import { describe, expect, it } from 'vitest';
import { ConfiguracionInvalida, DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { crearTareasOperativas } from './tareas-operativas.js';
import type { Estado } from './tipos.js';
import { CAICEDO, GLORIA, HERNAN, JAIRO, LUNES_9AM, MARTA, MINA, PEDRO, RENGIFO, conjuntos, fuga, nuevoModulo, proveedoresFijos } from '../../tests/apoyo/datos-de-prueba.js';
import { FUGA, asignarOtra, cali, deGloria, escenaAsignada, grupoDe, motivos, revisarGloria } from '../../tests/apoyo/escenas-de-plazos.js';
import { crearRelojFalso } from '../../tests/apoyo/reloj-falso.js';

describe('Reporte y duplicados', () => {
  it('un reporte sin tarea abierta crea una tarea nueva', () => {
    const { modulo } = nuevoModulo();

    const { tarea, esNueva } = modulo.recibirReporte(fuga());

    expect(esNueva).toBe(true);
    expect(tarea).toMatchObject({
      conjuntoId: 'almendros-gloria',
      zona: 'Torre 2',
      categoria: 'plomería',
      descripcion: 'Fuga en el baño comunal',
      estado: 'Reportada',
    });
    expect(tarea.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(tarea.reportes).toEqual([
      { zona: 'Torre 2', descripcion: 'Fuga en el baño comunal', reportante: { nombre: 'Marta', telefono: '+573001112233' } },
    ]);
    expect(modulo.tareasDe(GLORIA)).toEqual([tarea]);
  });

  it('reporte duplicado se suma a la tarea abierta', () => {
    const { modulo } = nuevoModulo();
    const { tarea: original } = modulo.recibirReporte(fuga());

    const { tarea, esNueva } = modulo.recibirReporte(fuga({ descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(false);
    expect(tarea.id).toBe(original.id);
    expect(tarea.reportes.map((r) => r.reportante.nombre)).toEqual(['Marta', 'Jairo']);
    expect(tarea.descripcion).toBe('Fuga en el baño comunal');
    expect(modulo.tareasDe(GLORIA)).toHaveLength(1);
  });

  it('misma zona pero otra categoría crea otra tarea', () => {
    const { modulo } = nuevoModulo();
    modulo.recibirReporte(fuga());

    const { tarea, esNueva } = modulo.recibirReporte(
      fuga({ categoria: 'eléctrico', descripcion: 'Bombillo dañado', reportante: { ...JAIRO } }),
    );

    expect(esNueva).toBe(true);
    expect(tarea).toMatchObject({ categoria: 'eléctrico', zona: 'Torre 2', reportes: [{ descripcion: 'Bombillo dañado' }] });
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);
  });

  it('misma categoría pero otra zona crea otra tarea', () => {
    const { modulo } = nuevoModulo();
    modulo.recibirReporte(fuga());

    const { tarea, esNueva } = modulo.recibirReporte(fuga({ zona: 'Torre 3', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(true);
    expect(tarea).toMatchObject({ categoria: 'plomería', zona: 'Torre 3' });
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);
  });

  it('la zona se compara sin mayúsculas, tildes ni espacios de más', () => {
    const { modulo } = nuevoModulo();
    const { tarea: porteria } = modulo.recibirReporte(fuga({ zona: 'Portería' }));
    const { tarea: torre2 } = modulo.recibirReporte(fuga({ zona: 'Torre 2' }));

    const a = modulo.recibirReporte(fuga({ zona: 'porteria', reportante: { ...JAIRO } }));
    const b = modulo.recibirReporte(fuga({ zona: ' Torre  2 ', reportante: { ...JAIRO } }));

    expect([a.esNueva, a.tarea.id]).toEqual([false, porteria.id]);
    expect([b.esNueva, b.tarea.id]).toEqual([false, torre2.id]);
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);

    const c = modulo.recibirReporte(fuga({ zona: 'Torre 2, piso 3' }));
    expect(c.esNueva).toBe(true);
    expect(modulo.tareasDe(GLORIA)).toHaveLength(3);
  });

  it.each([
    ['solo mayúsculas', 'Torre 2', 'TORRE 2', true],
    ['espacios solo en los bordes', 'Torre 2', '  Torre 2  ', true],
    ['solo una tilde', 'Portería', 'Porteria', true],
    ['espacios repetidos en el medio', 'Torre 2', 'Torre   2', true],
    ['sin espacio no es la misma zona', 'Torre 2', 'Torre2', false],
    ['una tilde suelta en el borde, separada por un espacio', 'Torre 2', 'Torre 2 ´', true],
  ])('la zona se compara por partes: %s', (_caso, primera, segunda, esLaMisma) => {
    const { modulo } = nuevoModulo();
    const { tarea } = modulo.recibirReporte(fuga({ zona: primera }));

    const otra = modulo.recibirReporte(fuga({ zona: segunda, reportante: { ...JAIRO } }));

    expect(otra.esNueva).toBe(!esLaMisma);
    expect(otra.tarea.id === tarea.id).toBe(esLaMisma);
  });

  it('la categoría "otro" nunca se suma como duplicado', () => {
    const { modulo } = nuevoModulo();
    const { tarea: primera } = modulo.recibirReporte(fuga({ categoria: 'otro', zona: 'Portería', descripcion: 'Ruido raro' }));

    const { tarea, esNueva } = modulo.recibirReporte(
      fuga({ categoria: 'otro', zona: 'Portería', descripcion: 'Huele a gas', reportante: { ...JAIRO } }),
    );

    expect(esNueva).toBe(true);
    expect(tarea.id).not.toBe(primera.id);
    expect(tarea.descripcion).toBe('Huele a gas');
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);
  });

  it('un reporte igual en otro conjunto de la misma administradora no se suma', () => {
    const { modulo } = nuevoModulo();
    const { tarea: deAlmendros } = modulo.recibirReporte(fuga());

    const { tarea, esNueva } = modulo.recibirReporte(fuga({ conjuntoId: 'lili', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(true);
    expect(tarea.conjuntoId).toBe('lili');
    expect(tarea.id).not.toBe(deAlmendros.id);
    expect(modulo.tareasDe(GLORIA, 'almendros-gloria')[0]?.reportes).toHaveLength(1);
  });

  it('un conjunto con el mismo nombre de otro administrador no mezcla tareas (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const { tarea: deGloria } = modulo.recibirReporte(fuga());

    const { tarea: deHernan, esNueva } = modulo.recibirReporte(fuga({ conjuntoId: 'almendros-hernan', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(true);
    expect(deHernan.conjuntoId).toBe('almendros-hernan');
    expect(modulo.tareasDe(GLORIA).map((t) => t.id)).toEqual([deGloria.id]);
    expect(modulo.tareasDe(HERNAN).map((t) => t.id)).toEqual([deHernan.id]);
  });

  it('un reporte de un conjunto que no existe se rechaza (debe fallar)', () => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.recibirReporte(fuga({ conjuntoId: 'conjunto-inventado' }))).toThrow(NoEncontrado);
    expect(() => modulo.recibirReporte(fuga({ conjuntoId: 'conjunto-inventado' }))).toThrow('no encontrado');
    expect(modulo.tareasDe(GLORIA)).toEqual([]);
    expect(modulo.tareasDe(HERNAN)).toEqual([]);
  });

  it('los datos inválidos del reporte se rechazan (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const invalidos = [
      fuga({ zona: '   ' }),
      fuga({ descripcion: '' }),
      fuga({ reportante: { nombre: '  ', telefono: '3001112233' } }),
      fuga({ categoria: 'jardinería' }),
    ];

    for (const reporte of invalidos) {
      expect(() => modulo.recibirReporte(reporte)).toThrow(DatoInvalido);
    }
    expect(modulo.tareasDe(GLORIA)).toEqual([]);
  });

  it('los teléfonos se normalizan o se rechazan', () => {
    const { modulo } = nuevoModulo();
    const guardado = (telefono: string, zona: string) =>
      modulo.recibirReporte(fuga({ zona, reportante: { nombre: 'Marta', telefono } })).tarea.reportes[0]?.reportante.telefono;

    expect(guardado('300 111 2233', 'Torre 1')).toBe('+573001112233');
    expect(guardado('573001112233', 'Torre 2')).toBe('+573001112233');
    expect(guardado('602 555 1234', 'Torre 3')).toBe('+576025551234');
    expect(guardado('+58 412 555 1234', 'Torre 4')).toBe('+584125551234');

    for (const telefono of ['hola', '300111223', '30011122334', '+57 300 111 223']) {
      expect(() => modulo.recibirReporte(fuga({ zona: 'Torre 9', reportante: { nombre: 'Marta', telefono } }))).toThrow(DatoInvalido);
    }
    expect(modulo.tareasDe(GLORIA)).toHaveLength(4);
  });
});

describe('Bordes del teléfono', () => {
  const guardado = (telefono: string) => {
    const { modulo } = nuevoModulo();
    return modulo.recibirReporte(fuga({ reportante: { nombre: 'Marta', telefono } })).tarea.reportes[0]?.reportante.telefono;
  };

  it.each([
    ['guiones', '300-111-2233', '+573001112233'],
    ['puntos', '300.111.2233', '+573001112233'],
    ['paréntesis y espacios', '(602) 555 1234', '+576025551234'],
    ['+57 con espacios', '+57 300 111 2233', '+573001112233'],
    ['internacional de 8 dígitos', '+1 2345 678', '+12345678'],
  ])('el teléfono se normaliza: %s', (_caso, entrada, esperado) => {
    expect(guardado(entrada)).toBe(esperado);
  });

  it('un internacional de 15 dígitos vale y uno de 16 no', () => {
    expect(guardado('+123456789012345')).toBe('+123456789012345');
    expect(() => guardado('+1234567890123456')).toThrow(DatoInvalido);
  });

  it.each([
    ['internacional de 7 dígitos', '+1 234 567'],
    ['letra pegada al número', '300x1112233'],
    ['internacional con letra al principio', '+x12345678'],
    ['internacional con letra al final', '+12345678x'],
    ['basura delante de un celular', 'x3001112233'],
    ['un dígito más delante de un celular', '13001112233'],
    ['un dígito más delante de un celular con +57', '+57 1 300 111 2233'],
    ['basura detrás de un fijo', '602555123x'],
    ['un dígito más delante de un fijo', '16025551234'],
    ['57 sin ser colombiano', '571234567890'],
  ])('un teléfono mal formado se rechaza: %s', (_caso, entrada) => {
    expect(() => guardado(entrada)).toThrow(DatoInvalido);
  });
});

describe('Asignación con proveedor fijo', () => {
  it('asignar con un toque usa el proveedor fijo y le pide fecha', () => {
    const { modulo } = nuevoModulo();
    const { tarea: reportada } = modulo.recibirReporte(fuga());

    const { tarea, mensaje } = modulo.asignar(GLORIA, reportada.id);

    expect(tarea.estado).toBe('Asignada');
    expect(tarea.proveedor).toEqual({ nombre: 'Plomería Rengifo', telefono: '+573157778899' });
    expect(mensaje.para).toBe('+573157778899');
    expect(mensaje.texto).toContain('fecha');
    expect(mensaje.texto).toContain('Fuga en el baño comunal, Torre 2, Los Almendros');
    expect(modulo.tareasDe(GLORIA)[0]?.estado).toBe('Asignada');
  });

  it('el proveedor fijo es del conjunto de la tarea y no de otro con la misma categoría (debe bloquearse)', () => {
    const fijos = [
      { conjuntoId: 'almendros-gloria', categoria: 'plomería', proveedor: { ...RENGIFO } },
      { conjuntoId: 'lili', categoria: 'plomería', proveedor: { ...CAICEDO } },
    ];
    const { modulo } = nuevoModulo(undefined, fijos);
    const { tarea: enLili } = modulo.recibirReporte(fuga({ conjuntoId: 'lili' }));
    const { tarea: enAlmendros } = modulo.recibirReporte(fuga());

    const deLili = modulo.asignar(GLORIA, enLili.id);
    const deAlmendros = modulo.asignar(GLORIA, enAlmendros.id);

    expect(deLili.tarea.proveedor?.nombre).toBe('Plomería Caicedo');
    expect(deLili.mensaje.para).toBe('+573168887766');
    expect(deAlmendros.tarea.proveedor?.nombre).toBe('Plomería Rengifo');
    expect(deAlmendros.mensaje.para).toBe('+573157778899');
  });

  it('un conjunto sin proveedor fijo no usa el de otro conjunto con la misma categoría (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const { tarea } = modulo.recibirReporte(fuga({ conjuntoId: 'lili' }));

    expect(() => modulo.asignar(GLORIA, tarea.id)).toThrow(DatoInvalido);
    expect(modulo.tareasDe(GLORIA, 'lili')[0]?.estado).toBe('Reportada');
  });

  it('sin proveedor fijo el administrador tiene que escoger uno (debe fallar si no escoge)', () => {
    const { modulo } = nuevoModulo();
    const { tarea: bombillo } = modulo.recibirReporte(fuga({ categoria: 'eléctrico', descripcion: 'Bombillo dañado' }));

    expect(() => modulo.asignar(GLORIA, bombillo.id)).toThrow(DatoInvalido);
    expect(modulo.tareasDe(GLORIA)[0]?.estado).toBe('Reportada');
    expect(modulo.tareasDe(GLORIA)[0]?.proveedor).toBeUndefined();

    const { tarea, mensaje } = modulo.asignar(GLORIA, bombillo.id, { ...MINA });
    expect(tarea.estado).toBe('Asignada');
    expect(tarea.proveedor?.nombre).toBe('Eléctricos Mina');
    expect(mensaje.para).toBe('+573112223344');
  });

  it('un proveedor con datos inválidos se rechaza (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const { tarea: bombillo } = modulo.recibirReporte(fuga({ categoria: 'eléctrico', descripcion: 'Bombillo dañado' }));

    expect(() => modulo.asignar(GLORIA, bombillo.id, { nombre: '  ', telefono: '3112223344' })).toThrow(DatoInvalido);
    expect(() => modulo.asignar(GLORIA, bombillo.id, { nombre: 'Eléctricos Mina', telefono: '123' })).toThrow(DatoInvalido);
    expect(modulo.tareasDe(GLORIA)[0]?.estado).toBe('Reportada');
    expect(modulo.tareasDe(GLORIA)[0]?.proveedor).toBeUndefined();
  });
});

type Modulo = ReturnType<typeof nuevoModulo>['modulo'];

/** Lleva la fuga de Marta y Jairo en Torre 2 de almendros-gloria hasta el estado pedido, por el camino normal. */
function tareaEn(modulo: Modulo, estado: Estado): string {
  const { tarea } = modulo.recibirReporte(fuga());
  modulo.recibirReporte(fuga({ descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));
  const pasos: Record<Estado, () => void> = {
    Reportada: () => {},
    Asignada: () => modulo.asignar(GLORIA, tarea.id),
    Programada: () => modulo.programar(GLORIA, tarea.id, '2026-12-09'),
    Hecha: () => modulo.marcarHecha(GLORIA, tarea.id, 'foto-arreglo-torre2.jpg'),
    Cerrada: () => modulo.responderArreglo('almendros-gloria', tarea.id, MARTA.telefono, true),
  };
  for (const paso of Object.keys(pasos) as Estado[]) {
    pasos[paso]();
    if (paso === estado) break;
  }
  return tarea.id;
}

const unaDeGloria = (modulo: Modulo, tareaId: string) => modulo.tareasDe(GLORIA).find((t) => t.id === tareaId);

describe('Estados y respuesta de quien reportó', () => {
  it('la tarea recorre los estados en orden', () => {
    const { modulo } = nuevoModulo();
    const { tarea: reportada } = modulo.recibirReporte(fuga());
    modulo.recibirReporte(fuga({ descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));

    expect(modulo.asignar(GLORIA, reportada.id).tarea).toMatchObject({ estado: 'Asignada', proveedor: { nombre: 'Plomería Rengifo' } });

    expect(modulo.programar(GLORIA, reportada.id, '2026-12-09')).toMatchObject({ estado: 'Programada', fechaVisita: '2026-12-09' });

    const { tarea: hecha, preguntas } = modulo.marcarHecha(GLORIA, reportada.id, 'foto-arreglo-torre2.jpg');
    expect(hecha).toMatchObject({ estado: 'Hecha', foto: 'foto-arreglo-torre2.jpg' });
    expect(preguntas.map((p) => p.para)).toEqual(['+573001112233', '+573004445566']);
    for (const pregunta of preguntas) expect(pregunta.texto).toContain('¿Quedó bien el arreglo?');

    modulo.responderArreglo('almendros-gloria', reportada.id, '3001112233', true);
    expect(modulo.tareasDe(GLORIA)[0]?.estado).toBe('Cerrada');
  });

  it('una sola pregunta por persona aunque haya reportado dos veces con otro formato de teléfono', () => {
    const { modulo } = nuevoModulo();
    const { tarea } = modulo.recibirReporte(fuga());
    modulo.recibirReporte(fuga({ reportante: { nombre: 'Marta', telefono: '+57 300 111 2233' } }));
    modulo.recibirReporte(fuga({ reportante: { nombre: 'Jairo', telefono: '573004445566' } }));
    modulo.asignar(GLORIA, tarea.id);
    modulo.programar(GLORIA, tarea.id, '2026-12-09');

    const { preguntas } = modulo.marcarHecha(GLORIA, tarea.id, 'foto.jpg');

    expect(preguntas.map((p) => p.para)).toEqual(['+573001112233', '+573004445566']);
    modulo.responderArreglo('almendros-gloria', tarea.id, '573001112233', true);
    expect(modulo.tareasDe(GLORIA)[0]?.estado).toBe('Cerrada');
  });

  const operaciones = {
    'registrar una fecha': (m: Modulo, id: string) => m.programar(GLORIA, id, '2026-12-10'),
    'marcarla Hecha': (m: Modulo, id: string) => m.marcarHecha(GLORIA, id, 'otra-foto.jpg'),
    asignarla: (m: Modulo, id: string) => m.asignar(GLORIA, id, { ...CAICEDO }),
  };

  it.each([
    ['Reportada', 'registrar una fecha'],
    ['Reportada', 'marcarla Hecha'],
    ['Hecha', 'marcarla Hecha'],
    ['Hecha', 'asignarla'],
    ['Hecha', 'registrar una fecha'],
    ['Cerrada', 'asignarla'],
    ['Cerrada', 'registrar una fecha'],
    ['Cerrada', 'marcarla Hecha'],
  ] as const)('una transición que no vale se rechaza (debe fallar): %s, %s', (estado, operacion) => {
    const { modulo } = nuevoModulo();
    const id = tareaEn(modulo, estado);
    const antes = unaDeGloria(modulo, id);

    let error: unknown;
    try {
      operaciones[operacion](modulo, id);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(TransicionInvalida);
    expect((error as TransicionInvalida).estado).toBe(estado);
    expect((error as TransicionInvalida).message).toContain(`en estado ${estado}`);
    expect(unaDeGloria(modulo, id)).toEqual(antes);
    expect(antes?.estado).toBe(estado);
  });

  it('el administrador cambia de proveedor', () => {
    const { modulo } = nuevoModulo();
    const programada = tareaEn(modulo, 'Programada');

    const { tarea, mensaje } = modulo.asignar(GLORIA, programada, { ...CAICEDO });

    expect(tarea).toMatchObject({ estado: 'Asignada', proveedor: { nombre: 'Plomería Caicedo', telefono: '+573168887766' } });
    expect(tarea.fechaVisita).toBeUndefined();
    expect(unaDeGloria(modulo, programada)?.fechaVisita).toBeUndefined();
    expect(mensaje.para).toBe('+573168887766');
    expect(mensaje.texto).toContain('fecha');

    const otro = nuevoModulo().modulo;
    const idAsignada = tareaEn(otro, 'Asignada');
    expect(otro.asignar(GLORIA, idAsignada, { ...CAICEDO }).tarea).toMatchObject({
      estado: 'Asignada',
      proveedor: { nombre: 'Plomería Caicedo' },
    });
  });

  it('una respuesta sobre una tarea que no está Hecha se ignora', () => {
    const { modulo } = nuevoModulo();
    const asignada = tareaEn(modulo, 'Asignada');
    const antes = unaDeGloria(modulo, asignada);

    expect(modulo.responderArreglo('almendros-gloria', asignada, MARTA.telefono, true).aviso).toBeUndefined();
    expect(modulo.responderArreglo('almendros-gloria', asignada, MARTA.telefono, false).aviso).toBeUndefined();
    expect(unaDeGloria(modulo, asignada)).toEqual(antes);
  });

  it.each(['Reportada', 'Programada'] as const)('una respuesta de quien reportó sobre una tarea %s se ignora', (estado) => {
    const { modulo } = nuevoModulo();
    const id = tareaEn(modulo, estado);
    const antes = unaDeGloria(modulo, id);

    expect(modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, true)).toEqual({});
    expect(modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false)).toEqual({});
    expect(unaDeGloria(modulo, id)).toEqual(antes);
    expect(antes?.estado).toBe(estado);
  });

  it.each(['Asignada', 'Programada'] as const)('un reporte duplicado sobre una tarea %s se suma a esa tarea', (estado) => {
    const { modulo } = nuevoModulo();
    const id = tareaEn(modulo, estado);

    const { tarea, esNueva, aviso } = modulo.recibirReporte(fuga({ descripcion: 'Otra vez sale agua', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(false);
    expect(tarea.id).toBe(id);
    expect(tarea.estado).toBe(estado);
    expect(tarea.reportes).toHaveLength(3);
    expect(aviso).toBeUndefined();
    expect(modulo.tareasDe(GLORIA)).toHaveLength(1);
  });

  it('Hecha sin foto se rechaza (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const programada = tareaEn(modulo, 'Programada');

    expect(() => modulo.marcarHecha(GLORIA, programada, '')).toThrow(DatoInvalido);
    expect(() => modulo.marcarHecha(GLORIA, programada, '   ')).toThrow(DatoInvalido);
    expect(unaDeGloria(modulo, programada)?.estado).toBe('Programada');
  });

  it('una fecha de visita mal escrita o imposible se rechaza (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const asignada = tareaEn(modulo, 'Asignada');

    for (const fecha of ['9/12/2026', '2026-13-01', '2026-02-30']) {
      expect(() => modulo.programar(GLORIA, asignada, fecha)).toThrow(DatoInvalido);
    }
    expect(unaDeGloria(modulo, asignada)?.estado).toBe('Asignada');
    expect(unaDeGloria(modulo, asignada)?.fechaVisita).toBeUndefined();
  });

  it('una fecha con basura delante o detrás se rechaza y el 29 de febrero solo vale en año bisiesto (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const asignada = tareaEn(modulo, 'Asignada');

    for (const fecha of ['x2026-12-09', '2026-12-09x', '2026-12-099', '2027-02-29']) {
      expect(() => modulo.programar(GLORIA, asignada, fecha)).toThrow(DatoInvalido);
    }
    expect(unaDeGloria(modulo, asignada)?.estado).toBe('Asignada');

    expect(modulo.programar(GLORIA, asignada, '2028-02-29').fechaVisita).toBe('2028-02-29');
  });

  it('"no quedó bien" devuelve la tarea al proveedor y al administrador', () => {
    const { modulo } = nuevoModulo();
    const hecha = tareaEn(modulo, 'Hecha');

    const resultado = modulo.responderArreglo('almendros-gloria', hecha, MARTA.telefono, false);
    const { aviso } = resultado;

    expect(unaDeGloria(modulo, hecha)).toMatchObject({
      estado: 'Asignada',
      proveedor: { nombre: 'Plomería Rengifo' },
      motivosRojo: ['no quedó bien'],
    });
    expect(unaDeGloria(modulo, hecha)?.fechaVisita).toBeUndefined();
    expect(aviso).toMatchObject({ administradorId: GLORIA, tareaId: hecha, telefono: '+573001112233' });
    expect(aviso?.texto).toContain('Fuga en el baño comunal, Torre 2, Los Almendros');
    expect(aviso?.texto).toContain('Hable con Plomería Rengifo y registre una fecha nueva.');
    // La respuesta solo trae el aviso al administrador: ningún mensaje al proveedor.
    expect(Object.keys(resultado)).toEqual(['aviso']);
  });

  it('quien no reportó no cambia la tarea ni dispara avisos (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const hecha = tareaEn(modulo, 'Hecha');
    const { tarea: otra } = modulo.recibirReporte(fuga({ zona: 'Portería' }));
    modulo.asignar(GLORIA, otra.id);
    modulo.programar(GLORIA, otra.id, '2026-12-09');
    modulo.marcarHecha(GLORIA, otra.id, 'foto.jpg');
    modulo.responderArreglo('almendros-gloria', otra.id, MARTA.telefono, true);
    const antes = modulo.tareasDe(GLORIA);
    expect(antes.map((t) => t.estado)).toEqual(['Hecha', 'Cerrada']);

    expect(modulo.responderArreglo('almendros-gloria', hecha, PEDRO.telefono, false)).toEqual({});
    expect(modulo.responderArreglo('almendros-gloria', otra.id, PEDRO.telefono, false)).toEqual({});
    expect(modulo.responderArreglo('almendros-gloria', hecha, PEDRO.telefono, true)).toEqual({});

    // Pedro queda anotado (001d); lo demás de cada tarea no cambia.
    const sinAnotar = (ts: typeof antes) => ts.map(({ tambienPreguntaron, residenteEsperaRespuesta, ...resto }) => resto);
    const despues = modulo.tareasDe(GLORIA);
    expect(sinAnotar(despues)).toEqual(sinAnotar(antes));
    expect(despues[0]?.tambienPreguntaron).toMatchObject([{ telefono: '+573009990000', veces: 2 }]);
    expect(despues[0]?.residenteEsperaRespuesta).toBe(true);
    expect(despues[1]?.tambienPreguntaron).toMatchObject([{ telefono: '+573009990000', veces: 1 }]);
    expect(despues[1]?.residenteEsperaRespuesta).toBe(true);
  });

  it('un "sí" después del cierre no cambia nada', () => {
    const { modulo } = nuevoModulo();
    const cerrada = tareaEn(modulo, 'Cerrada');
    const antes = unaDeGloria(modulo, cerrada);

    expect(modulo.responderArreglo('almendros-gloria', cerrada, JAIRO.telefono, true)).toEqual({});
    expect(unaDeGloria(modulo, cerrada)).toEqual(antes);
    expect(antes?.estado).toBe('Cerrada');
  });

  it('un "no" después del cierre avisa al administrador', () => {
    const { modulo } = nuevoModulo();
    const cerrada = tareaEn(modulo, 'Cerrada');

    const { aviso } = modulo.responderArreglo('almendros-gloria', cerrada, JAIRO.telefono, false);

    expect(unaDeGloria(modulo, cerrada)?.estado).toBe('Cerrada');
    expect(unaDeGloria(modulo, cerrada)?.motivosRojo).toEqual([]);
    expect(aviso).toMatchObject({ administradorId: GLORIA, tareaId: cerrada, telefono: '+573004445566' });
    expect(aviso?.texto).toContain('Fuga en el baño comunal, Torre 2, Los Almendros');
    expect(aviso?.texto).toContain('La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.');
  });

  it('un reporte del mismo daño sobre una tarea Hecha cuenta como "no quedó bien"', () => {
    const { modulo } = nuevoModulo();
    const hecha = tareaEn(modulo, 'Hecha');

    const { tarea, esNueva, aviso } = modulo.recibirReporte(fuga({ descripcion: 'Otra vez sale agua', reportante: { ...JAIRO } }));

    expect(esNueva).toBe(false);
    expect(tarea.id).toBe(hecha);
    expect(tarea.reportes).toHaveLength(3);
    expect(tarea).toMatchObject({ estado: 'Asignada', proveedor: { nombre: 'Plomería Rengifo' }, motivosRojo: ['no quedó bien'] });
    expect(tarea.fechaVisita).toBeUndefined();
    expect(aviso).toMatchObject({ administradorId: GLORIA, tareaId: hecha, telefono: '+573004445566' });
    expect(modulo.tareasDe(GLORIA)).toHaveLength(1);
  });

  it('un reporte después del cierre abre una tarea nueva', () => {
    const { modulo } = nuevoModulo();
    const cerrada = tareaEn(modulo, 'Cerrada');

    const { tarea, esNueva, aviso } = modulo.recibirReporte(fuga({ descripcion: 'Otra fuga' }));

    expect(esNueva).toBe(true);
    expect(tarea.id).not.toBe(cerrada);
    expect(tarea).toMatchObject({ estado: 'Reportada', descripcion: 'Otra fuga' });
    expect(aviso).toBeUndefined();
    expect(unaDeGloria(modulo, cerrada)?.reportes).toHaveLength(2);
  });

  it('se vuelve a preguntar en cada ronda de Hecha', () => {
    const { modulo } = nuevoModulo();
    const id = tareaEn(modulo, 'Hecha');
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);

    expect(modulo.programar(GLORIA, id, '2026-12-11')).toMatchObject({ estado: 'Programada', motivosRojo: [] });

    const { preguntas } = modulo.marcarHecha(GLORIA, id, 'foto-segundo-arreglo.jpg');
    expect(preguntas.map((p) => p.para)).toEqual(['+573001112233', '+573004445566']);

    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, true);
    expect(unaDeGloria(modulo, id)?.estado).toBe('Cerrada');
  });

  it('el administrador cambia la fecha de visita', () => {
    const { modulo } = nuevoModulo();
    const id = tareaEn(modulo, 'Programada');

    expect(modulo.programar(GLORIA, id, '2026-12-11')).toMatchObject({ estado: 'Programada', fechaVisita: '2026-12-11' });
    expect(unaDeGloria(modulo, id)?.fechaVisita).toBe('2026-12-11');
  });
});

describe('Separación por administrador', () => {
  const ascensorDePance = (modulo: Modulo) =>
    modulo.recibirReporte(fuga({ conjuntoId: 'pance', zona: 'Torre A', categoria: 'ascensor', descripcion: 'Ascensor detenido' })).tarea.id;

  const intentosDeGloria = (modulo: Modulo, id: string) => [
    () => modulo.asignar(GLORIA, id),
    () => modulo.asignar(GLORIA, id, { ...CAICEDO }),
    () => modulo.programar(GLORIA, id, '2026-12-09'),
    () => modulo.marcarHecha(GLORIA, id, 'foto.jpg'),
  ];

  const errorDe = (intento: () => unknown) => {
    try {
      intento();
    } catch (error) {
      return error;
    }
    throw new Error('no falló');
  };

  it('una tarea que no existe da el mismo error que una ajena (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const ajena = ascensorDePance(modulo);
    const intentos = [
      ...intentosDeGloria(modulo, 'tarea-inventada'),
      () => modulo.responderArreglo('almendros-gloria', 'tarea-inventada', MARTA.telefono, true),
      ...intentosDeGloria(modulo, ajena),
    ];

    for (const intento of intentos) {
      const error = errorDe(intento);
      expect(error).toBeInstanceOf(NoEncontrado);
      expect(error).toEqual(new NoEncontrado());
    }
  });

  it('un administrador no puede cambiar una tarea de un conjunto ajeno (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const ajena = ascensorDePance(modulo);

    for (const intento of intentosDeGloria(modulo, ajena)) expect(intento).toThrow(NoEncontrado);

    const [tarea] = modulo.tareasDe(HERNAN, 'pance');
    expect(tarea?.estado).toBe('Reportada');
    expect(tarea?.proveedor).toBeUndefined();
    // Hernán sí puede: así se sabe que el rechazo era por ser ajena y no por otra cosa.
    expect(modulo.asignar(HERNAN, ajena).mensaje.para).toBe('+576023334455');
  });

  it('una respuesta que llega por otro conjunto no toca la tarea (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const hecha = tareaEn(modulo, 'Hecha');

    for (const conjunto of ['lili', 'almendros-hernan', 'conjunto-inventado']) {
      expect(() => modulo.responderArreglo(conjunto, hecha, MARTA.telefono, true)).toThrow(NoEncontrado);
    }
    expect(unaDeGloria(modulo, hecha)?.estado).toBe('Hecha');
  });

  it('un administrador sin conjuntos pide todas sus tareas y recibe una lista vacía', () => {
    const { modulo } = nuevoModulo();
    modulo.recibirReporte(fuga());

    expect(modulo.tareasDe('administradora-sin-conjuntos')).toEqual([]);
  });

  it('pedir un conjunto propio devuelve solo las tareas de ese conjunto', () => {
    const { modulo } = nuevoModulo();
    modulo.recibirReporte(fuga());
    const { tarea: enLili } = modulo.recibirReporte(fuga({ conjuntoId: 'lili' }));

    expect(modulo.tareasDe(GLORIA, 'lili').map((t) => t.id)).toEqual([enLili.id]);
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);
  });

  it('un administrador no ve tareas de un conjunto que no es suyo (debe bloquearse)', () => {
    const { modulo } = nuevoModulo();
    const { tarea: enAlmendros } = modulo.recibirReporte(fuga());
    const { tarea: enLili } = modulo.recibirReporte(fuga({ conjuntoId: 'lili' }));
    ascensorDePance(modulo);

    const dePance = errorDe(() => modulo.tareasDe(GLORIA, 'pance'));
    const deInventado = errorDe(() => modulo.tareasDe(GLORIA, 'conjunto-inventado'));
    expect(dePance).toBeInstanceOf(NoEncontrado);
    expect(deInventado).toEqual(dePance);

    expect(modulo.tareasDe(GLORIA).map((t) => t.id)).toEqual([enAlmendros.id, enLili.id]);
    expect(modulo.tareasDe(GLORIA, 'lili').map((t) => t.id)).toEqual([enLili.id]);
  });

  it('lo que devuelven las operaciones no cambia las tareas', () => {
    const { modulo } = nuevoModulo();
    const { tarea: recibida } = modulo.recibirReporte(fuga());
    const { tarea: asignada } = modulo.asignar(GLORIA, recibida.id);
    const [consultada] = modulo.tareasDe(GLORIA);
    const comoEstaba = structuredClone(consultada);

    for (const devuelta of [recibida, asignada, consultada!]) {
      devuelta.estado = 'Cerrada';
      if (devuelta.proveedor) devuelta.proveedor.nombre = 'Otro proveedor';
      devuelta.reportes[0]!.reportante.telefono = '+570000000000';
      devuelta.reportes.push({ zona: 'X', descripcion: 'Falso', reportante: { ...PEDRO } });
    }
    expect(modulo.tareasDe(GLORIA)).toEqual([comoEstaba]);

    modulo.programar(GLORIA, recibida.id, '2026-12-09');
    const { preguntas } = modulo.marcarHecha(GLORIA, recibida.id, 'foto.jpg');
    preguntas[0]!.para = '+570000000000';
    const { aviso } = modulo.responderArreglo('almendros-gloria', recibida.id, MARTA.telefono, false);
    aviso!.telefono = '+570000000000';

    modulo.programar(GLORIA, recibida.id, '2026-12-11');
    const otraRonda = modulo.marcarHecha(GLORIA, recibida.id, 'foto-2.jpg');
    expect(otraRonda.preguntas.map((p) => p.para)).toEqual(['+573001112233']);
    expect(modulo.tareasDe(GLORIA)[0]?.reportes).toEqual(comoEstaba?.reportes);
  });
});

describe('Datos del módulo [001b]', () => {
  const crear = (config: { conjuntos?: ReturnType<typeof conjuntos>; fijos?: ReturnType<typeof proveedoresFijos> }) => () =>
    crearTareasOperativas({
      reloj: crearRelojFalso(LUNES_9AM),
      conjuntos: config.conjuntos ?? conjuntos(),
      proveedoresFijos: config.fijos ?? proveedoresFijos(),
    });
  const conPrimero = (cambios: Partial<ReturnType<typeof conjuntos>[number]>) => {
    const [primero, ...resto] = conjuntos();
    return [{ ...primero!, ...cambios }, ...resto];
  };
  const fijoDePlomeria = (proveedor: { nombre: string; telefono: string }) => [{ conjuntoId: 'almendros-gloria', categoria: 'plomería', proveedor }];

  it.each([
    ['dos conjuntos con el mismo id', crear({ conjuntos: [...conjuntos(), { id: 'pance', nombre: 'Otro', administradorId: GLORIA }] })],
    [
      'dos conjuntos del mismo administrador y el mismo nombre',
      crear({ conjuntos: [...conjuntos(), { id: 'almendros-gloria-2', nombre: 'Los Almendros', administradorId: GLORIA }] }),
    ],
    [
      'dos conjuntos del mismo administrador con el mismo nombre sin mayúsculas ni tildes',
      crear({ conjuntos: [...conjuntos(), { id: 'almendros-gloria-2', nombre: ' los  ÁLMENDROS ', administradorId: GLORIA }] }),
    ],
    ['un conjunto de nombre vacío', crear({ conjuntos: conPrimero({ nombre: '  ' }) })],
    ['un conjunto de administrador vacío', crear({ conjuntos: conPrimero({ administradorId: '' }) })],
    [
      'un proveedor fijo de un conjunto que no existe',
      crear({ fijos: [{ conjuntoId: 'conjunto-inventado', categoria: 'plomería', proveedor: { ...RENGIFO } }] }),
    ],
    [
      'un proveedor fijo de categoría "jardinería"',
      crear({ fijos: [{ conjuntoId: 'almendros-gloria', categoria: 'jardinería', proveedor: { ...RENGIFO } }] }),
    ],
    [
      'dos proveedores fijos de plomería en almendros-gloria',
      crear({ fijos: [...fijoDePlomeria({ ...RENGIFO }), ...fijoDePlomeria({ ...CAICEDO })] }),
    ],
    ['un proveedor fijo de nombre vacío', crear({ fijos: fijoDePlomeria({ nombre: '  ', telefono: '3157778899' }) })],
    ['un proveedor fijo de teléfono "123"', crear({ fijos: fijoDePlomeria({ nombre: 'Plomería Rengifo', telefono: '123' }) })],
    ['un proveedor fijo de teléfono "+0 300 111 2233"', crear({ fijos: fijoDePlomeria({ nombre: 'Plomería Rengifo', telefono: '+0 300 111 2233' }) })],
  ])('la configuración inválida no deja crear el módulo (debe fallar): %s', (_caso, intento) => {
    expect(intento).toThrow(ConfiguracionInvalida);
  });

  it('cambiar la lista de conjuntos después de crear el módulo no lo afecta', () => {
    const lista = conjuntos();
    const fijos = proveedoresFijos();
    const modulo = crearTareasOperativas({ reloj: crearRelojFalso(LUNES_9AM), conjuntos: lista, proveedoresFijos: fijos });
    const { tarea } = modulo.recibirReporte(fuga());
    const dePance = modulo.recibirReporte(fuga({ conjuntoId: 'pance', zona: 'Torre A', categoria: 'ascensor' })).tarea;

    lista.find((c) => c.id === 'pance')!.administradorId = GLORIA;
    fijos.splice(0, fijos.length);

    expect(modulo.tareasDe(GLORIA).map((t) => t.id)).not.toContain(dePance.id);
    expect(() => modulo.tareasDe(GLORIA, 'pance')).toThrow(NoEncontrado);
    expect(modulo.asignar(GLORIA, tarea.id).tarea.proveedor?.nombre).toBe('Plomería Rengifo');
  });
});

describe('Zona [001b]', () => {
  it('"Peña" y "Pena" son la misma zona (caracterización)', () => {
    const { modulo } = nuevoModulo();
    const { tarea } = modulo.recibirReporte(fuga({ zona: 'Bloque Peña' }));

    const igual = modulo.recibirReporte(fuga({ zona: 'bloque pena', reportante: { ...JAIRO } }));
    expect([igual.esNueva, igual.tarea.id]).toEqual([false, tarea.id]);

    const otra = modulo.recibirReporte(fuga({ zona: 'Bloque Pina', reportante: { ...JAIRO } }));
    expect(otra.esNueva).toBe(true);
    expect(modulo.tareasDe(GLORIA)).toHaveLength(2);
  });
});

describe('Teléfonos con +0 [001b]', () => {
  it('los teléfonos que empiezan por +0 se rechazan (debe fallar)', () => {
    const { modulo } = nuevoModulo();
    const { tarea: bombillo } = modulo.recibirReporte(fuga({ categoria: 'eléctrico', descripcion: 'Bombillo dañado' }));

    for (const telefono of ['+0 300 111 2233', '+0123456789']) {
      expect(() => modulo.recibirReporte(fuga({ zona: 'Torre 9', reportante: { nombre: 'Marta', telefono } }))).toThrow(DatoInvalido);
    }
    expect(() => modulo.asignar(GLORIA, bombillo.id, { nombre: 'Eléctricos Mina', telefono: '+0 300 111 2233' })).toThrow(DatoInvalido);
    expect(modulo.tareasDe(GLORIA)).toHaveLength(1);
    expect(modulo.tareasDe(GLORIA)[0]).toMatchObject({ estado: 'Reportada' });
    expect(modulo.tareasDe(GLORIA)[0]?.proveedor).toBeUndefined();

    const otroPais = modulo.recibirReporte(fuga({ zona: 'Torre 9', reportante: { nombre: 'Marta', telefono: '+1 234 567 8901' } }));
    expect(otroPais.tarea.reportes[0]?.reportante.telefono).toBe('+12345678901');
  });
});

describe('Hecha desde Asignada y fecha pasada [001b]', () => {
  it('el proveedor ya vino y nadie registró la fecha: se marca Hecha desde Asignada', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-07T10:00-05:00');
    const { tarea } = modulo.recibirReporte(fuga());
    modulo.recibirReporte(fuga({ descripcion: 'Sale agua por el techo', reportante: { ...JAIRO } }));
    modulo.asignar(GLORIA, tarea.id);
    reloj.mover('2026-12-07T15:00-05:00');

    const { tarea: hecha, preguntas } = modulo.marcarHecha(GLORIA, tarea.id, 'foto-arreglo-torre2.jpg');

    expect(hecha.estado).toBe('Hecha');
    expect(preguntas.map((p) => p.para)).toEqual(['+573001112233', '+573004445566']);
    for (const pregunta of preguntas) expect(pregunta.texto).toContain('¿Quedó bien el arreglo?');
    const reportada = modulo.recibirReporte(fuga({ zona: 'Torre 3' })).tarea;
    expect(() => modulo.marcarHecha(GLORIA, reportada.id, 'foto.jpg')).toThrow(TransicionInvalida);
  });

  it('una fecha de visita pasada en Cali se rechaza (debe fallar)', () => {
    const { reloj, modulo } = nuevoModulo();
    const id = tareaEn(modulo, 'Asignada');
    reloj.mover('2026-12-07T23:00-05:00'); // ya martes 8 en UTC

    expect(() => modulo.programar(GLORIA, id, '2026-12-06')).toThrow(DatoInvalido);
    expect(unaDeGloria(modulo, id)?.estado).toBe('Asignada');

    expect(modulo.programar(GLORIA, id, '2026-12-07').estado).toBe('Programada');
    expect(modulo.programar(GLORIA, id, '2027-03-15').fechaVisita).toBe('2027-03-15');
  });
});

describe('Forma final de la tarea [001b]', () => {
  it('la tarea trae desde 001b los campos que llenan 001c y 001d, vacíos', () => {
    const { modulo } = nuevoModulo();
    const { tarea } = modulo.recibirReporte(fuga());

    expect(tarea).toMatchObject({
      preguntasPendientes: false,
      tambienPreguntaron: [],
      residenteEsperaRespuesta: false,
      respuestasDeLaRonda: [],
      noTrasElCierre: [],
    });
    expect(Object.keys(tarea).sort()).toEqual(
      ['categoria', 'conjuntoId', 'descripcion', 'estado', 'id', 'motivosRojo', 'noTrasElCierre', 'preguntasPendientes', 'reportes', 'residenteEsperaRespuesta', 'respuestasDeLaRonda', 'tambienPreguntaron', 'zona'],
    );
  });
});

describe('Seguimiento al proveedor [001b]', () => {
  it('el proveedor no responde en 24 horas', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00')); // festivo: las horas corren igual

    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
    const { recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0]).toMatchObject({ tipo: 'sin respuesta', tareaId: id, para: '+573157778899' });
    expect(recordatorios[0]?.texto).toContain(FUGA);
    expect(recordatorios[0]?.texto).toContain('necesitamos la fecha de visita');
    expect(recordatorios[0]?.texto).not.toContain('no llegó');
    expect(recordatorios[0]?.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('un minuto antes de las 24 horas no pasa nada (borde)', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '09:59'));

    expect(motivos(modulo, id)).toEqual([]);
    expect(modulo.revisarPlazos()).toEqual([]);
  });

  it('las 24 horas cuentan igual de viernes a sábado (fin de semana)', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(11, '10:00'));
    reloj.mover(cali(12, '09:59'));
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(12, '10:00'));
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
    expect(revisarGloria(modulo).recordatorios.map((r) => r.tareaId)).toEqual([id]);
  });

  it('revisar dos veces no duplica el recordatorio', () => {
    const { reloj, modulo } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00'));
    expect(revisarGloria(modulo).recordatorios).toHaveLength(1);

    reloj.mover(cali(8, '11:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
  });

  it('cuando el proveedor da fecha la tarea sale del rojo', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00'));
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);

    expect(modulo.programar(GLORIA, id, '2026-12-09')).toMatchObject({ estado: 'Programada', motivosRojo: [] });
    expect(motivos(modulo, id)).toEqual([]);
  });

  it('el proveedor no llega en la fecha', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    modulo.programar(GLORIA, id, '2026-12-09');

    reloj.mover(cali(9, '23:59'));
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(10, '00:00'));
    expect(motivos(modulo, id)).toEqual(['no llegó']);
    const { recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0]).toMatchObject({ tipo: 'no llegó', tareaId: id, para: '+573157778899' });
    expect(recordatorios[0]?.texto).toContain('Plomería Rengifo');
    expect(recordatorios[0]?.texto).toContain(FUGA);
    expect(recordatorios[0]?.texto).toContain('no llegó');
    expect(recordatorios[0]?.texto).not.toContain('necesitamos la fecha de visita');
  });

  it('dos vencimientos seguidos dan dos recordatorios', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00'));
    const primero = revisarGloria(modulo).recordatorios;
    expect(primero.map((r) => r.tipo)).toEqual(['sin respuesta']);

    reloj.mover(cali(8, '11:00'));
    modulo.programar(GLORIA, id, '2026-12-09');
    reloj.mover(cali(10, '00:00'));
    const segundo = revisarGloria(modulo).recordatorios;

    expect(segundo.map((r) => r.tipo)).toEqual(['no llegó']);
    expect(segundo[0]?.id).not.toBe(primero[0]?.id);
  });

  it('cambiar la fecha saca la tarea del rojo por "no llegó"', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    modulo.programar(GLORIA, id, '2026-12-09');
    reloj.mover(cali(10, '00:00'));
    const primero = revisarGloria(modulo).recordatorios;
    expect(motivos(modulo, id)).toEqual(['no llegó']);

    reloj.mover(cali(10, '09:00'));
    modulo.programar(GLORIA, id, '2026-12-11');
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(11, '23:59'));
    expect(motivos(modulo, id)).toEqual([]);
    expect(modulo.revisarPlazos()).toEqual([]);

    reloj.mover(cali(12, '00:00'));
    expect(motivos(modulo, id)).toEqual(['no llegó']);
    const segundo = revisarGloria(modulo).recordatorios;
    expect(segundo).toHaveLength(1);
    expect(segundo[0]?.id).not.toBe(primero[0]?.id);
  });
});

describe('Después de un "no", reasignaciones y motivos [001b]', () => {
  /** Tarea Hecha el miércoles 9 a las 15:00 que Marta devuelve con un "no" el jueves 10 a las 10:00. */
  function devueltaPorUnNo() {
    const escena = escenaAsignada(cali(9, '14:00'));
    escena.reloj.mover(cali(9, '15:00'));
    escena.modulo.marcarHecha(GLORIA, escena.id, 'foto.jpg');
    escena.reloj.mover(cali(10, '10:00'));
    escena.modulo.responderArreglo('almendros-gloria', escena.id, MARTA.telefono, false);
    return escena;
  }

  it('después de un "no quedó bien" no salen recordatorios al proveedor (debe bloquearse)', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();

    for (const hora of [cali(11, '10:00'), cali(12, '10:00')]) {
      reloj.mover(hora);
      expect(modulo.revisarPlazos()).toEqual([]);
      expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: ['no quedó bien'] });
    }

    expect(modulo.programar(GLORIA, id, '2026-12-15')).toMatchObject({ estado: 'Programada', motivosRojo: [] });
  });

  it('reasignar después de un "no" no quita el motivo ni abre recordatorios', () => {
    const { reloj, modulo, id } = devueltaPorUnNo();
    reloj.mover(cali(10, '11:00'));

    const { mensaje } = modulo.asignar(GLORIA, id, { ...CAICEDO });

    expect(mensaje.para).toBe('+573168887766');
    expect(motivos(modulo, id)).toEqual(['no quedó bien']);
    reloj.mover(cali(11, '11:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
    expect(motivos(modulo, id)).toEqual(['no quedó bien']);
    expect(modulo.programar(GLORIA, id, '2026-12-15').motivosRojo).toEqual([]);
  });

  it('reasignar abre un plazo nuevo de 24 horas y cancela el aviso del proveedor anterior', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00'));
    const primero = revisarGloria(modulo).recordatorios;
    expect(primero).toHaveLength(1);

    reloj.mover(cali(8, '11:00'));
    modulo.asignar(GLORIA, id, { ...CAICEDO });
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(9, '10:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
    reloj.mover(cali(9, '10:59'));
    expect(modulo.revisarPlazos()).toEqual([]);
    reloj.mover(cali(9, '11:00'));
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
    const { recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0]).toMatchObject({ para: '+573168887766' });
    expect(recordatorios[0]?.id).not.toBe(primero[0]?.id);
  });

  it('reasignar al mismo proveedor también cancela lo pendiente y abre 24 horas nuevas', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '10:00'));
    const primero = revisarGloria(modulo).recordatorios;

    reloj.mover(cali(8, '11:00'));
    const { mensaje } = modulo.asignar(GLORIA, id, { ...RENGIFO });
    expect(mensaje.para).toBe('+573157778899');
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(9, '10:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
    reloj.mover(cali(9, '11:00'));
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
    const { recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0]?.id).not.toBe(primero[0]?.id);
  });

  it('reasignar una tarea Programada en rojo por "no llegó" borra la fecha y con ella el motivo', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    modulo.programar(GLORIA, id, '2026-12-09');
    reloj.mover(cali(10, '08:00'));
    expect(motivos(modulo, id)).toEqual(['no llegó']);

    reloj.mover(cali(10, '09:00'));
    modulo.asignar(GLORIA, id, { ...CAICEDO });
    expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: [] });
    expect(deGloria(modulo, id).fechaVisita).toBeUndefined();

    reloj.mover(cali(11, '08:59'));
    expect(motivos(modulo, id)).toEqual([]);
    reloj.mover(cali(11, '09:00'));
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
    expect(revisarGloria(modulo).recordatorios).toMatchObject([{ tipo: 'sin respuesta', para: '+573168887766' }]);
  });

  it('cada motivo de rojo se quita por su cuenta', () => {
    const programada = escenaAsignada(cali(7, '10:00'), 'Torre 2');
    programada.modulo.programar(GLORIA, programada.id, '2026-12-09');
    programada.reloj.mover(cali(10, '08:00'));
    expect(motivos(programada.modulo, programada.id)).toEqual(['no llegó']);
    programada.modulo.marcarHecha(GLORIA, programada.id, 'foto.jpg');
    expect(motivos(programada.modulo, programada.id)).toEqual([]);

    const sinRespuesta = escenaAsignada(cali(7, '10:00'));
    sinRespuesta.reloj.mover(cali(8, '10:00'));
    expect(motivos(sinRespuesta.modulo, sinRespuesta.id)).toEqual(['sin respuesta']);
    sinRespuesta.modulo.marcarHecha(GLORIA, sinRespuesta.id, 'foto.jpg');
    expect(motivos(sinRespuesta.modulo, sinRespuesta.id)).toEqual([]);

    const devuelta = devueltaPorUnNo();
    expect(motivos(devuelta.modulo, devuelta.id)).toEqual(['no quedó bien']);
    devuelta.modulo.marcarHecha(GLORIA, devuelta.id, 'foto-2.jpg');
    expect(motivos(devuelta.modulo, devuelta.id)).toEqual([]);
  });

  it('asignar a otro proveedor no cambia el proveedor fijo', () => {
    const { modulo } = nuevoModulo();
    const { tarea: primera } = modulo.recibirReporte(fuga({ zona: 'Torre 2' }));
    const { tarea: segunda } = modulo.recibirReporte(fuga({ zona: 'Torre 3' }));

    expect(modulo.asignar(GLORIA, primera.id, { ...CAICEDO }).tarea.proveedor?.nombre).toBe('Plomería Caicedo');
    expect(modulo.asignar(GLORIA, segunda.id).tarea.proveedor?.nombre).toBe('Plomería Rengifo');
  });

  it('el plazo de 24 horas se cierra al pasar a Hecha y no revive con un "no"', () => {
    const { reloj, modulo, id } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(7, '15:00'));
    modulo.marcarHecha(GLORIA, id, 'foto.jpg');

    reloj.mover(cali(8, '10:00'));
    expect(motivos(modulo, id)).toEqual([]);
    expect(modulo.revisarPlazos()).toEqual([]);

    reloj.mover(cali(8, '15:00'));
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);
    for (const hora of [cali(8, '15:00'), cali(9, '10:00')]) {
      reloj.mover(hora);
      expect(motivos(modulo, id)).toEqual(['no quedó bien']);
      expect(modulo.revisarPlazos()).toEqual([]);
    }
  });
});

describe('Aviso al administrador 24 horas después del recordatorio [001b]', () => {
  /** Asignada el lunes 7 a las 10:00, con su recordatorio salido el martes 8 a las 10:00. */
  function conRecordatorio() {
    const escena = escenaAsignada(cali(7, '10:00'));
    escena.reloj.mover(cali(8, '10:00'));
    const recordatorios = revisarGloria(escena.modulo).recordatorios;
    expect(recordatorios).toHaveLength(1);
    return { ...escena, primerRecordatorio: recordatorios[0]! };
  }

  it('24 horas después del recordatorio, el administrador recibe un solo aviso', () => {
    const { reloj, modulo, id } = conRecordatorio();

    reloj.mover(cali(9, '09:59'));
    expect(modulo.revisarPlazos()).toEqual([]);

    reloj.mover(cali(9, '10:00'));
    const { avisos, recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toEqual([]);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ tipo: 'sin respuesta', tareaId: id });
    expect(avisos[0]?.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(avisos[0]?.texto).toContain('Plomería Rengifo');
    expect(avisos[0]?.texto).toContain(FUGA);
    expect(avisos[0]?.texto).toContain('Puede llamarlo o cambiar de proveedor');
    expect(avisos[0]?.texto).toContain('no ha dado fecha de visita');
    expect(avisos[0]?.texto).not.toContain('no llegó');

    for (const hora of [cali(9, '11:00'), cali(10, '10:00'), cali(11, '10:00')]) {
      reloj.mover(hora);
      expect(modulo.revisarPlazos()).toEqual([]);
    }
    expect(motivos(modulo, id)).toEqual(['sin respuesta']);
  });

  it('las 24 horas del aviso cuentan desde que el recordatorio salió, no desde que venció el plazo', () => {
    const { reloj, modulo } = escenaAsignada(cali(7, '10:00'));
    reloj.mover(cali(8, '12:00')); // nadie revisó a las 10:00
    expect(revisarGloria(modulo).recordatorios).toHaveLength(1);

    reloj.mover(cali(9, '11:59'));
    expect(modulo.revisarPlazos()).toEqual([]);
    reloj.mover(cali(9, '12:00'));
    expect(revisarGloria(modulo).avisos).toHaveLength(1);
  });

  it('lo mismo cuando el proveedor no llega en la fecha', () => {
    const { reloj, modulo } = escenaAsignada(cali(7, '10:00'));
    const id = deGloria(modulo, modulo.tareasDe(GLORIA)[0]!.id).id;
    modulo.programar(GLORIA, id, '2026-12-09');
    reloj.mover(cali(10, '00:00'));
    expect(revisarGloria(modulo).recordatorios.map((r) => r.tipo)).toEqual(['no llegó']);

    reloj.mover(cali(10, '23:59'));
    expect(modulo.revisarPlazos()).toEqual([]);

    reloj.mover(cali(11, '00:00'));
    const { avisos, recordatorios } = revisarGloria(modulo);
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({ tipo: 'no llegó', tareaId: id });
    expect(avisos[0]?.texto).toContain('Puede llamarlo o cambiar de proveedor');
    expect(avisos[0]?.texto).toContain('no llegó en la fecha acordada');
    expect(avisos[0]?.texto).not.toContain('no ha dado fecha');
    expect(recordatorios).toEqual([]);
  });

  it('si el proveedor reacciona antes, no hay aviso al administrador (debe bloquearse)', () => {
    const { reloj, modulo } = escenaAsignada(cali(7, '10:00'), 'Torre 2');
    const b = asignarOtra(modulo, 'Torre 3');
    const a = modulo.tareasDe(GLORIA).find((t) => t.zona === 'Torre 2')!.id;
    reloj.mover(cali(8, '10:00'));
    expect(revisarGloria(modulo).recordatorios.map((r) => r.tareaId).sort()).toEqual([a, b].sort());

    reloj.mover(cali(9, '09:59'));
    modulo.programar(GLORIA, a, '2026-12-10');
    modulo.marcarHecha(GLORIA, b, 'foto.jpg');

    reloj.mover(cali(9, '10:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
  });

  it('después del aviso, una fecha nueva empieza un ciclo normal', () => {
    const { reloj, modulo, id, primerRecordatorio } = conRecordatorio();
    reloj.mover(cali(9, '10:00'));
    const aviso = revisarGloria(modulo).avisos;
    expect(aviso).toHaveLength(1);

    reloj.mover(cali(9, '11:00'));
    modulo.programar(GLORIA, id, '2026-12-10');
    reloj.mover(cali(10, '23:59'));
    expect(motivos(modulo, id)).toEqual([]);

    reloj.mover(cali(11, '00:00'));
    expect(motivos(modulo, id)).toEqual(['no llegó']);
    const { recordatorios } = revisarGloria(modulo);
    expect(recordatorios).toHaveLength(1);
    expect(recordatorios[0]?.tipo).toBe('no llegó');
    expect(recordatorios[0]?.id).not.toBe(primerRecordatorio.id);
    expect(recordatorios[0]?.id).not.toBe(aviso[0]?.id);
  });

  it('pasar a Hecha cancela con una marca los recordatorios y avisos pendientes, aunque un "no" devuelva la tarea (debe bloquearse)', () => {
    const { reloj, modulo, id } = conRecordatorio();
    reloj.mover(cali(8, '11:00'));
    modulo.marcarHecha(GLORIA, id, 'foto.jpg');
    reloj.mover(cali(8, '12:00'));
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);

    expect(deGloria(modulo, id)).toMatchObject({ estado: 'Asignada', motivosRojo: ['no quedó bien'] });
    reloj.mover(cali(9, '10:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
  });
});

describe('Agrupación de revisarPlazos [001b]', () => {
  it('revisar plazos agrupa por administrador', () => {
    const { reloj, modulo } = nuevoModulo(cali(7, '10:00'));
    const a = asignarOtra(modulo, 'Torre 3');
    const dePance = modulo.recibirReporte(fuga({ conjuntoId: 'pance', zona: 'Torre A', categoria: 'ascensor', descripcion: 'Ascensor detenido' })).tarea.id;
    modulo.asignar(HERNAN, dePance);
    const c = asignarOtra(modulo, 'Torre 2');
    const deHernan = modulo.recibirReporte(fuga({ conjuntoId: 'almendros-hernan' })).tarea.id;
    modulo.asignar(HERNAN, deHernan, { ...RENGIFO });

    reloj.mover(cali(8, '10:00'));
    const grupos = modulo.revisarPlazos();

    const gloria = grupoDe(grupos, GLORIA)!;
    const hernan = grupoDe(grupos, HERNAN)!;
    expect(gloria.recordatorios.map((r) => r.tareaId).sort()).toEqual([a, c].sort());
    expect(hernan.recordatorios.map((r) => r.tareaId).sort()).toEqual([dePance, deHernan].sort());
    expect(hernan.recordatorios.find((r) => r.tareaId === dePance)?.para).toBe('+576023334455');
    const ids = [...gloria.recordatorios, ...hernan.recordatorios].map((r) => r.id);
    expect(new Set(ids).size).toBe(4);
    for (const grupo of grupos) {
      expect(Object.keys(grupo).sort()).toEqual(['administradorId', 'avisos', 'cierres', 'preguntas', 'recordatorios']);
      expect(grupo.preguntas).toEqual([]);
    }
    expect(modulo.revisarPlazos()).toEqual([]);
  });

  it('lo que devuelve revisarPlazos no cambia las tareas ni la revisión siguiente', () => {
    const { reloj, modulo } = nuevoModulo(cali(7, '10:00'));
    const primera = asignarOtra(modulo, 'Torre 2');
    reloj.mover(cali(7, '11:00'));
    const segunda = asignarOtra(modulo, 'Torre 3');
    const antes = modulo.tareasDe(GLORIA);

    reloj.mover(cali(8, '10:00'));
    const grupo = revisarGloria(modulo);
    expect(grupo.recordatorios.map((r) => r.tareaId)).toEqual([primera]);
    grupo.recordatorios.push({ id: 'x', tipo: 'no llegó', tareaId: segunda, para: '+570000000000', texto: 'falso' });
    grupo.recordatorios[0]!.para = '+570000000000';
    expect(modulo.tareasDe(GLORIA).map((t) => t.motivosRojo)).toEqual([['sin respuesta'], []]);
    expect(modulo.tareasDe(GLORIA).map((t) => ({ ...t, motivosRojo: [] }))).toEqual(antes.map((t) => ({ ...t, motivosRojo: [] })));

    reloj.mover(cali(8, '11:00'));
    const siguiente = revisarGloria(modulo).recordatorios;
    expect(siguiente).toHaveLength(1);
    expect(siguiente[0]).toMatchObject({ tareaId: segunda, para: '+573157778899' });
  });
});

describe('Cierre a 48 horas [001b]', () => {
  /** Hecha el miércoles 9 a las 15:00, con las preguntas enviadas en el acto. */
  function hechaElMiercoles() {
    const escena = escenaAsignada(cali(9, '14:00'));
    escena.reloj.mover(cali(9, '15:00'));
    const { preguntas } = escena.modulo.marcarHecha(GLORIA, escena.id, 'foto.jpg');
    expect(preguntas).toHaveLength(2);
    return escena;
  }

  it('sin respuesta en 48 horas la tarea se cierra sola', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(11, '15:00'));

    expect(deGloria(modulo, id).estado).toBe('Cerrada');
    const { cierres } = revisarGloria(modulo);
    expect(cierres).toHaveLength(1);
    expect(cierres[0]?.tareaId).toBe(id);
    expect(cierres[0]?.texto).toContain(FUGA);
    expect(modulo.revisarPlazos()).toEqual([]);
    const nueva = modulo.recibirReporte(fuga());
    expect(nueva.esNueva).toBe(true);
    expect(nueva.tarea.id).not.toBe(id);
  });

  it('a las 47 horas y 59 minutos sigue Hecha (borde)', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(11, '14:59'));

    expect(modulo.revisarPlazos()).toEqual([]);
    expect(deGloria(modulo, id).estado).toBe('Hecha');
  });

  it('un "no quedó bien" detiene el cierre automático (debe bloquearse)', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '10:00'));
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);

    reloj.mover(cali(11, '15:00'));
    expect(modulo.revisarPlazos()).toEqual([]);
    expect(deGloria(modulo, id).estado).toBe('Asignada');
  });

  it('el cierre a 48 horas cuenta desde la última Hecha', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(10, '10:00'));
    modulo.responderArreglo('almendros-gloria', id, MARTA.telefono, false);
    modulo.programar(GLORIA, id, '2026-12-11');
    reloj.mover(cali(11, '16:00'));
    modulo.marcarHecha(GLORIA, id, 'foto-2.jpg');

    reloj.mover(cali(13, '15:59'));
    expect(deGloria(modulo, id).estado).toBe('Hecha');
    reloj.mover(cali(13, '16:00'));
    expect(deGloria(modulo, id).estado).toBe('Cerrada');
  });

  it('un "no" que llega después de las 48 horas cuenta como respuesta a una tarea Cerrada', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(11, '15:01'));

    const { aviso } = modulo.responderArreglo('almendros-gloria', id, JAIRO.telefono, false);

    expect(deGloria(modulo, id).estado).toBe('Cerrada');
    expect(aviso).toMatchObject({ administradorId: GLORIA, tareaId: id });
  });

  it('el estado efectivo se aplica en todas las operaciones, no solo al consultar', () => {
    const vencida = () => {
      const escena = hechaElMiercoles();
      escena.reloj.mover(cali(11, '15:00'));
      return escena;
    };
    const rechazos = {
      asignar: (m: Modulo, id: string) => m.asignar(GLORIA, id, { ...CAICEDO }),
      programar: (m: Modulo, id: string) => m.programar(GLORIA, id, '2026-12-12'),
      marcarHecha: (m: Modulo, id: string) => m.marcarHecha(GLORIA, id, 'foto-2.jpg'),
    };
    for (const operacion of Object.values(rechazos)) {
      const { modulo, id } = vencida();
      expect(() => operacion(modulo, id)).toThrow(TransicionInvalida);
      try {
        operacion(modulo, id);
      } catch (error) {
        expect((error as TransicionInvalida).estado).toBe('Cerrada');
      }
    }

    const respuesta = vencida();
    expect(respuesta.modulo.responderArreglo('almendros-gloria', respuesta.id, MARTA.telefono, true)).toEqual({});
    expect(deGloria(respuesta.modulo, respuesta.id).estado).toBe('Cerrada');

    const reporte = vencida();
    const nuevo = reporte.modulo.recibirReporte(fuga({ reportante: { ...JAIRO } }));
    expect(nuevo.esNueva).toBe(true);
    expect(nuevo.aviso).toBeUndefined();
    expect(deGloria(reporte.modulo, reporte.id).reportes).toHaveLength(2);

    const antes = hechaElMiercoles();
    antes.reloj.mover(cali(11, '14:59'));
    for (const operacion of Object.values(rechazos)) {
      try {
        operacion(antes.modulo, antes.id);
      } catch (error) {
        expect((error as TransicionInvalida).estado).toBe('Hecha');
      }
      expect(() => operacion(antes.modulo, antes.id)).toThrow(TransicionInvalida);
    }
    expect(deGloria(antes.modulo, antes.id).estado).toBe('Hecha');
    const enTiempo = antes.modulo.recibirReporte(fuga({ reportante: { ...JAIRO } }));
    expect(enTiempo.esNueva).toBe(false);
    expect(enTiempo.aviso).toBeDefined();

    const si = hechaElMiercoles();
    si.reloj.mover(cali(11, '14:59'));
    si.modulo.responderArreglo('almendros-gloria', si.id, MARTA.telefono, true);
    expect(deGloria(si.modulo, si.id).estado).toBe('Cerrada');
    expect(si.modulo.revisarPlazos()).toEqual([]); // la cerró Marta, no las 48 horas: no hay informe
  });

  it('revisar plazos como primera operación después de las 48 horas informa el cierre', () => {
    const { reloj, modulo, id } = hechaElMiercoles();
    reloj.mover(cali(11, '15:00'));

    const grupos = modulo.revisarPlazos();

    expect(grupoDe(grupos, GLORIA)?.cierres.map((c) => c.tareaId)).toEqual([id]);
    expect(deGloria(modulo, id).estado).toBe('Cerrada');
  });
});
