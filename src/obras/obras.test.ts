import { describe, expect, it } from 'vitest';
import { crearObras } from './obras.js';
import { DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { GLORIA, HERNAN, conjuntos } from '../../tests/apoyo/datos-de-prueba.js';
import { crearRelojFalso } from '../../tests/apoyo/reloj-falso.js';
import { ALMENDROS, PREPARAR, REMOVER, TERMINADA, conObra, conTresHitos, nuevoModulo, obraDeEjemplo } from '../../tests/apoyo/datos-de-obras.js';

const en = (hora: string) => new Date(hora);

/** El error que lanza la operación; falla si no lanza nada. */
const falla = (operacion: () => unknown): unknown => {
  try {
    operacion();
  } catch (error) {
    return error;
  }
  throw new Error('expected function to throw an error, but it didn\'t');
};

describe('Obra y condiciones', () => {
  it('el administrador registra la obra aprobada por el consejo', () => {
    const { modulo } = nuevoModulo();

    const obra = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());

    expect(obra).toMatchObject({
      conjuntoId: ALMENDROS,
      nombre: 'Pintura de fachada Torre 2',
      estado: 'En curso',
      proveedor: { nombre: 'Fachadas Cali', telefono: '+573205556677' },
      valorBase: 48_000_000,
      valorAprobado: 48_000_000,
      fechaEntrega: '2026-12-30',
      aprobadoPor: 'Consejo, acta del 5 de diciembre',
      creadaEn: en('2026-12-10T09:00-05:00'),
      hitos: [],
      historial: [],
    });
    expect(obra.terminadaEn).toBeUndefined();
    expect(modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo()).id).not.toBe(obra.id);
  });

  const largo = 'a'.repeat(201);
  it.each<[string, Record<string, unknown>]>([
    ['nombre de obra "   "', { nombre: '   ' }],
    ['nombre de obra de 201 caracteres', { nombre: largo }],
    ['proveedor con nombre "  "', { proveedor: { nombre: '  ', telefono: '3205556677' } }],
    ['proveedor con teléfono "123"', { proveedor: { nombre: 'Fachadas Cali', telefono: '123' } }],
    ['quién aprobó de 201 caracteres', { aprobadoPor: largo }],
    ['valor aprobado 0', { valorAprobado: 0 }],
    ['valor aprobado -0', { valorAprobado: -0 }],
    ['valor aprobado -5000000', { valorAprobado: -5_000_000 }],
    ['valor aprobado 1500000.5 (no es entero)', { valorAprobado: 1_500_000.5 }],
    ['valor aprobado NaN', { valorAprobado: NaN }],
    ['valor aprobado Infinity', { valorAprobado: Infinity }],
    ['valor aprobado null', { valorAprobado: null }],
    ['valor aprobado "48000000" (texto)', { valorAprobado: '48000000' }],
    ['valor aprobado 9007199254740992 (pasa el máximo seguro)', { valorAprobado: 9_007_199_254_740_992 }],
    ['fecha de entrega "30/12/2026"', { fechaEntrega: '30/12/2026' }],
    ['fecha de entrega "2026-02-30"', { fechaEntrega: '2026-02-30' }],
  ])('los datos inválidos de la obra se rechazan: %s', (_nombre, cambios) => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo(cambios))).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)).toEqual([]);
  });

  it('quién aprobó es opcional y se guarda sin espacios sobrantes', () => {
    const { modulo } = nuevoModulo();
    const sinDecir = { ...obraDeEjemplo() };
    delete sinDecir.aprobadoPor;

    const vacias = [sinDecir, obraDeEjemplo({ aprobadoPor: '' }), obraDeEjemplo({ aprobadoPor: '   ' })].map((datos) =>
      modulo.registrarObra(GLORIA, ALMENDROS, datos),
    );
    const conTexto = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ aprobadoPor: '  Consejo, acta del 5 de diciembre  ' }));

    expect(vacias.map((o) => o.aprobadoPor)).toEqual(['', '', '']);
    expect(conTexto.aprobadoPor).toBe('Consejo, acta del 5 de diciembre');
  });

  it('los textos se guardan sin espacios sobrantes', () => {
    const { modulo } = nuevoModulo();

    const obra = modulo.registrarObra(
      GLORIA,
      ALMENDROS,
      obraDeEjemplo({ nombre: '  Pintura de fachada Torre 2  ', proveedor: { nombre: '  Fachadas Cali  ', telefono: '320 555 6677' } }),
    );

    expect(obra.nombre).toBe('Pintura de fachada Torre 2');
    expect(obra.proveedor).toEqual({ nombre: 'Fachadas Cali', telefono: '+573205556677' });
  });

  it('una fecha de entrega anterior a hoy en Cali se rechaza', () => {
    const { modulo } = nuevoModulo('2026-12-10T23:00-05:00');

    expect(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ fechaEntrega: '2026-12-09' }))).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)).toEqual([]);
    expect(modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ fechaEntrega: '2026-12-10' })).fechaEntrega).toBe('2026-12-10');
  });

  it('cambiar lo que se pasó después de registrar no cambia el módulo', () => {
    const lista = conjuntos();
    const proveedor = { nombre: 'Fachadas Cali', telefono: '3205556677' };
    const modulo = crearObras({ reloj: crearRelojFalso('2026-12-10T09:00-05:00'), conjuntos: lista });
    modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ proveedor }));

    proveedor.nombre = 'Otro';
    lista.push({ id: 'nuevo', nombre: 'Nuevo', administradorId: GLORIA });

    expect(modulo.obrasDe(GLORIA)[0]!.proveedor.nombre).toBe('Fachadas Cali');
    expect(() => modulo.registrarObra(GLORIA, 'nuevo', obraDeEjemplo())).toThrow(NoEncontrado);
  });

  it('el administrador cambia la fecha de entrega y el valor base, y queda historial', () => {
    const { reloj, modulo, obra } = conObra();
    reloj.mover('2026-12-11T10:00-05:00');

    const cambiada = modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '2027-01-15', valorBase: 50_000_000 });

    expect(cambiada).toMatchObject({ fechaEntrega: '2027-01-15', valorBase: 50_000_000, valorAprobado: 50_000_000 });
    expect(cambiada.historial).toEqual([
      { campo: 'fechaEntrega', antes: '2026-12-30', despues: '2027-01-15', cuando: en('2026-12-11T10:00-05:00') },
      { campo: 'valorBase', antes: 48_000_000, despues: 50_000_000, cuando: en('2026-12-11T10:00-05:00') },
    ]);
  });

  it.each<[string, { fechaEntrega?: unknown; valorBase?: unknown }]>([
    ['la entrega a "2026-12-09" (ayer en Cali)', { fechaEntrega: '2026-12-09' }],
    ['la entrega a "15/01/2027"', { fechaEntrega: '15/01/2027' }],
    ['el valor base a 0', { valorBase: 0 }],
    ['el valor base a -0', { valorBase: -0 }],
    ['el valor base a 1500000.5', { valorBase: 1_500_000.5 }],
    ['el valor base a NaN', { valorBase: NaN }],
    ['el valor base a Infinity', { valorBase: Infinity }],
    ['el valor base a "50000000"', { valorBase: '50000000' }],
  ])('un cambio inválido de entrega o valor se rechaza y no cambia nada: %s', (_nombre, cambio) => {
    const { modulo, obra } = conObra('2026-12-10T23:00-05:00');

    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, cambio as never)).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)).toMatchObject([obra]);
  });
});

describe('Hitos y quién los marca', () => {
  it('los hitos tienen nombre libre y fecha meta opcional, y se agregan en orden', () => {
    const { modulo, obra } = conObra();
    const otra = modulo.registrarObra(GLORIA, 'lili', obraDeEjemplo());
    const deLili = modulo.agregarHito(GLORIA, otra.id, REMOVER).hitos[0]!;

    let actual = obra;
    for (const hito of [REMOVER, PREPARAR, TERMINADA, { nombre: 'Revisión inicial', fechaMeta: '2026-12-01' }]) {
      actual = modulo.agregarHito(GLORIA, obra.id, hito);
    }

    expect(actual.hitos.map((h) => h.nombre)).toEqual(['Remover fachada actual', 'Preparar fachada', 'Fachada terminada', 'Revisión inicial']);
    expect(actual.hitos.map((h) => h.listo)).toEqual([false, false, false, false]);
    expect(actual.hitos.map((h) => h.fechaMeta)).toEqual([undefined, '2026-12-18', '2026-12-28', '2026-12-01']);
    const ids = actual.hitos.map((h) => h.id);
    expect(new Set([...ids, deLili.id]).size).toBe(5);
  });

  it.each<[string, { nombre: unknown; fechaMeta?: unknown }]>([
    ['nombre "  "', { nombre: '  ' }],
    ['nombre de 201 caracteres', { nombre: 'a'.repeat(201) }],
    ['nombre "preparar fachada " (repetido en la misma obra)', { nombre: 'preparar fachada ' }],
    ['meta "18/12/2026"', { nombre: 'Pintar', fechaMeta: '18/12/2026' }],
    ['meta "2026-02-30"', { nombre: 'Pintar', fechaMeta: '2026-02-30' }],
  ])('un hito con datos inválidos se rechaza: %s', (_nombre, hito) => {
    const { modulo, obra } = conObra();
    const con = modulo.agregarHito(GLORIA, obra.id, PREPARAR);

    expect(() => modulo.agregarHito(GLORIA, obra.id, hito as never)).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA, ALMENDROS)).toMatchObject([con]);
  });

  it('el administrador marca como listo un hito sin fecha meta y otro con fecha', () => {
    const { reloj, modulo, obra, remover, preparar } = conTresHitos();
    reloj.mover('2026-12-11T15:00-05:00');

    const marcada = modulo.marcarHito(GLORIA, obra.id, remover);

    expect(marcada.hitos.map((h) => h.listo)).toEqual([true, false, false]);
    expect(marcada.hitos[0]!.listoEn).toEqual(en('2026-12-11T15:00-05:00'));
    expect(marcada.hitos[1]!.listoEn).toBeUndefined();
    const conMeta = modulo.marcarHito(GLORIA, obra.id, preparar);
    expect(conMeta.hitos.map((h) => h.listo)).toEqual([true, true, false]);
  });

  it('marcar otra vez un hito listo no cambia nada', () => {
    const { reloj, modulo, obra, remover } = conTresHitos();
    reloj.mover('2026-12-11T15:00-05:00');
    modulo.marcarHito(GLORIA, obra.id, remover);
    reloj.mover('2026-12-12T10:00-05:00');

    const otraVez = modulo.marcarHito(GLORIA, obra.id, remover);

    expect(otraVez.hitos[0]).toMatchObject({ listo: true, listoEn: en('2026-12-11T15:00-05:00') });
  });

  it('el administrador desmarca un hito', () => {
    const { modulo, obra, remover } = conTresHitos();
    modulo.marcarHito(GLORIA, obra.id, remover);

    const desmarcada = modulo.desmarcarHito(GLORIA, obra.id, remover);

    expect(desmarcada.hitos[0]).toMatchObject({ id: remover, nombre: 'Remover fachada actual', listo: false });
    expect(desmarcada.hitos[0]!.listoEn).toBeUndefined();
    expect(desmarcada.hitos).toHaveLength(3);
  });

  it('el administrador renombra un hito y le cambia la fecha meta', () => {
    const { modulo, obra, preparar } = conTresHitos();

    modulo.renombrarHito(GLORIA, obra.id, preparar, 'Preparar y lijar fachada');
    const cambiada = modulo.ponerFechaMeta(GLORIA, obra.id, preparar, '2026-12-20');

    expect(cambiada.hitos[1]).toMatchObject({ id: preparar, nombre: 'Preparar y lijar fachada', fechaMeta: '2026-12-20' });
    for (const intento of [
      () => modulo.renombrarHito(GLORIA, obra.id, preparar, '  '),
      () => modulo.renombrarHito(GLORIA, obra.id, preparar, 'a'.repeat(201)),
      () => modulo.renombrarHito(GLORIA, obra.id, preparar, 'fachada terminada'),
      () => modulo.ponerFechaMeta(GLORIA, obra.id, preparar, '20/12/2026'),
    ]) {
      expect(falla(intento)).toBeInstanceOf(DatoInvalido);
    }
    expect(modulo.obrasDe(GLORIA, ALMENDROS)).toMatchObject([cambiada]);
  });

  it('el administrador quita un hito', () => {
    const { modulo, obra, terminada } = conTresHitos();

    const quitada = modulo.quitarHito(GLORIA, obra.id, terminada);

    expect(quitada.hitos.map((h) => h.nombre)).toEqual(['Remover fachada actual', 'Preparar fachada']);
  });

  describe.each<[string, (m: ReturnType<typeof nuevoModulo>['modulo'], obraId: string, hitoId: string) => unknown]>([
    ['marcar el hito', (m, o, h) => m.marcarHito(GLORIA, o, h)],
    ['desmarcar el hito', (m, o, h) => m.desmarcarHito(GLORIA, o, h)],
    ['renombrar el hito', (m, o, h) => m.renombrarHito(GLORIA, o, h, 'Otro nombre')],
    ['ponerle fecha meta al hito', (m, o, h) => m.ponerFechaMeta(GLORIA, o, h, '2026-12-20')],
    ['quitar el hito', (m, o, h) => m.quitarHito(GLORIA, o, h)],
  ])('un hito que no existe o es de otra obra se rechaza: %s', (_nombre, operacion) => {
    it.each(['hito-inventado', 'el-de-lili'])('con el id %s', (cual) => {
      const { modulo, obra } = conTresHitos();
      const deLili = modulo.registrarObra(GLORIA, 'lili', obraDeEjemplo());
      const hitoDeLili = modulo.agregarHito(GLORIA, deLili.id, { nombre: 'Del Lili' }).hitos[0]!.id;
      const antes = modulo.obrasDe(GLORIA);

      expect(falla(() => operacion(modulo, obra.id, cual === 'el-de-lili' ? hitoDeLili : 'hito-inventado'))).toEqual(new NoEncontrado());
      expect(modulo.obrasDe(GLORIA)).toEqual(antes);
    });
  });
});

describe('Terminación', () => {
  it('marcar el último hito no termina la obra', () => {
    const { modulo, obra, remover, preparar, terminada } = conTresHitos();
    modulo.marcarHito(GLORIA, obra.id, remover);
    modulo.marcarHito(GLORIA, obra.id, preparar);

    const actual = modulo.marcarHito(GLORIA, obra.id, terminada);

    expect(actual.hitos.map((h) => h.listo)).toEqual([true, true, true]);
    expect(actual.estado).toBe('En curso');
  });

  it('el administrador termina una obra con todos los hitos listos', () => {
    const { reloj, modulo, obra, remover, preparar, terminada } = conTresHitos();
    for (const hito of [remover, preparar, terminada]) modulo.marcarHito(GLORIA, obra.id, hito);
    reloj.mover('2026-12-30T17:00-05:00');

    const final = modulo.marcarTerminada(GLORIA, obra.id);

    expect(final.estado).toBe('Terminada');
    expect(final.terminadaEn).toEqual(en('2026-12-30T17:00-05:00'));
  });

  it('el administrador termina una obra sin hitos', () => {
    const { modulo, obra } = conObra();

    expect(modulo.marcarTerminada(GLORIA, obra.id).estado).toBe('Terminada');
  });

  it('se puede terminar con hitos sin marcar', () => {
    const { modulo, obra, remover } = conTresHitos();
    const conUno = modulo.marcarHito(GLORIA, obra.id, remover);

    const final = modulo.marcarTerminada(GLORIA, obra.id);

    expect(final.estado).toBe('Terminada');
    expect(final.hitos).toEqual(conUno.hitos);
  });

  it.each<[string, (m: ReturnType<typeof nuevoModulo>['modulo'], obraId: string, listo: string, sinMarcar: string) => unknown]>([
    ['marcarla terminada otra vez', (m, o) => m.marcarTerminada(GLORIA, o)],
    ['agregar un hito', (m, o) => m.agregarHito(GLORIA, o, { nombre: 'Nuevo' })],
    ['marcar el hito sin marcar como listo', (m, o, _l, s) => m.marcarHito(GLORIA, o, s)],
    ['desmarcar el hito listo', (m, o, l) => m.desmarcarHito(GLORIA, o, l)],
    ['renombrar un hito', (m, o, _l, s) => m.renombrarHito(GLORIA, o, s, 'Otro')],
    ['ponerle o cambiarle la fecha meta a un hito', (m, o, _l, s) => m.ponerFechaMeta(GLORIA, o, s, '2026-12-20')],
    ['quitar un hito', (m, o, _l, s) => m.quitarHito(GLORIA, o, s)],
    ['cambiar la fecha de entrega', (m, o) => m.cambiarCondiciones(GLORIA, o, { fechaEntrega: '2027-01-15' })],
    ['cambiar el valor base', (m, o) => m.cambiarCondiciones(GLORIA, o, { valorBase: 50_000_000 })],
  ])('una obra Terminada no acepta cambios de hitos, fechas ni valores: %s', (_nombre, operacion) => {
    const { modulo, obra, remover, preparar } = conTresHitos();
    modulo.marcarHito(GLORIA, obra.id, remover);
    modulo.marcarTerminada(GLORIA, obra.id);
    const antes = modulo.obrasDe(GLORIA);

    const error = falla(() => operacion(modulo, obra.id, remover, preparar));

    expect(error).toBeInstanceOf(TransicionInvalida);
    expect((error as TransicionInvalida).estado).toBe('Terminada');
    expect((error as Error).message).toContain('Terminada');
    expect(modulo.obrasDe(GLORIA)).toEqual(antes);
  });
});

type Modulo = ReturnType<typeof nuevoModulo>['modulo'];

/** Una obra de Hernán en pance con un hito sin marcar. */
const obraDeHernan = (modulo: Modulo) => {
  const obra = modulo.registrarObra(HERNAN, 'pance', obraDeEjemplo());
  const conHito = modulo.agregarHito(HERNAN, obra.id, REMOVER);
  return { obra: conHito, hitoId: conHito.hitos[0]!.id };
};

describe('Separación por administrador', () => {
  it('un administrador no registra obras en un conjunto ajeno', () => {
    const { modulo } = nuevoModulo();

    const ajeno = falla(() => modulo.registrarObra(GLORIA, 'pance', obraDeEjemplo()));

    expect(ajeno).toEqual(new NoEncontrado());
    expect(modulo.obrasDe(HERNAN)).toEqual([]);
    expect(falla(() => modulo.registrarObra(GLORIA, 'conjunto-inventado', obraDeEjemplo()))).toEqual(ajeno);
  });

  it.each<[string, (m: Modulo, obraId: string, hitoId: string) => unknown]>([
    ['cambiar la entrega', (m, o) => m.cambiarCondiciones(GLORIA, o, { fechaEntrega: '2027-01-15' })],
    ['cambiar el valor base', (m, o) => m.cambiarCondiciones(GLORIA, o, { valorBase: 1 })],
    ['agregar un hito', (m, o) => m.agregarHito(GLORIA, o, { nombre: 'Nuevo' })],
    ['renombrar un hito', (m, o, h) => m.renombrarHito(GLORIA, o, h, 'Otro')],
    ['ponerle fecha meta a un hito', (m, o, h) => m.ponerFechaMeta(GLORIA, o, h, '2026-12-20')],
    ['quitar un hito', (m, o, h) => m.quitarHito(GLORIA, o, h)],
    ['marcar un hito', (m, o, h) => m.marcarHito(GLORIA, o, h)],
    ['desmarcar un hito', (m, o, h) => m.desmarcarHito(GLORIA, o, h)],
    ['marcarla terminada', (m, o) => m.marcarTerminada(GLORIA, o)],
  ])('un administrador no cambia una obra de otro: %s', (_nombre, operacion) => {
    const { modulo } = nuevoModulo();
    const { obra, hitoId } = obraDeHernan(modulo);

    expect(falla(() => operacion(modulo, obra.id, hitoId))).toEqual(new NoEncontrado());
    expect(modulo.obrasDe(HERNAN)).toMatchObject([obra]);
  });

  it('una obra o un administrador que no existen dan el mismo error que una obra ajena', () => {
    const { modulo, obra } = conTresHitos();
    const { obra: deHernan } = obraDeHernan(modulo);
    const hito = obra.hitos[0]!.id;
    const intentos = (admin: string, obraId: string, hitoDe: string) => [
      () => modulo.cambiarCondiciones(admin, obraId, { valorBase: 1 }),
      () => modulo.agregarHito(admin, obraId, { nombre: 'Nuevo' }),
      () => modulo.marcarHito(admin, obraId, hitoDe),
      () => modulo.marcarTerminada(admin, obraId),
    ];
    const ajeno = falla(() => modulo.marcarTerminada(GLORIA, deHernan.id));

    const todos = [...intentos(GLORIA, 'obra-inventada', hito), ...intentos('admin-inventado', obra.id, hito), ...intentos('', obra.id, hito)];

    for (const intento of todos) expect(falla(intento)).toEqual(ajeno);
    expect(ajeno).toEqual(new NoEncontrado());
    expect(modulo.obrasDe(GLORIA, ALMENDROS)).toMatchObject([obra]);
  });

  it.each<[string, (m: Modulo, obraId: string) => unknown]>([
    ['cambiar la entrega a "30/12/2026" (dato inválido)', (m, o) => m.cambiarCondiciones(GLORIA, o, { fechaEntrega: '30/12/2026' })],
    ['agregar un hito con nombre "  " (dato inválido)', (m, o) => m.agregarHito(GLORIA, o, { nombre: '  ' })],
    ['marcarla terminada otra vez (transición inválida)', (m, o) => m.marcarTerminada(GLORIA, o)],
  ])('"no encontrado" gana sobre los otros errores: %s', (_nombre, intento) => {
    const { modulo } = nuevoModulo();
    const { obra } = obraDeHernan(modulo);
    modulo.marcarTerminada(HERNAN, obra.id);

    expect(falla(() => intento(modulo, obra.id))).toEqual(new NoEncontrado());
  });

  it('un administrador no ve obras de un conjunto que no es suyo', () => {
    const { modulo } = nuevoModulo();
    const enAlmendros = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());
    const enLili = modulo.registrarObra(GLORIA, 'lili', obraDeEjemplo());
    modulo.registrarObra(HERNAN, 'pance', obraDeEjemplo());

    const ajeno = falla(() => modulo.obrasDe(GLORIA, 'pance'));

    expect(ajeno).toEqual(new NoEncontrado());
    expect(falla(() => modulo.obrasDe(GLORIA, 'conjunto-inventado'))).toEqual(ajeno);
    expect(modulo.obrasDe(GLORIA).map((o) => o.id)).toEqual([enAlmendros.id, enLili.id]);
  });

  it('un conjunto con el mismo nombre de otro administrador no mezcla obras', () => {
    const { modulo } = nuevoModulo();
    const deGloria = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());
    const deHernan = modulo.registrarObra(HERNAN, 'almendros-hernan', obraDeEjemplo());

    expect(modulo.obrasDe(GLORIA).map((o) => o.id)).toEqual([deGloria.id]);
    expect(modulo.obrasDe(HERNAN).map((o) => o.id)).toEqual([deHernan.id]);
  });

  it('lo que devuelven las operaciones no cambia las obras', () => {
    const { modulo } = nuevoModulo();
    const registrada = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());
    const conHito = modulo.agregarHito(GLORIA, registrada.id, REMOVER);
    const consultada = modulo.obrasDe(GLORIA)[0]!;
    const original = structuredClone(modulo.obrasDe(GLORIA)[0]!);

    for (const devuelta of [registrada, conHito, consultada]) {
      devuelta.estado = 'Terminada';
      devuelta.proveedor.nombre = 'Otro';
      devuelta.valorAprobado = 1;
      devuelta.historial.push({ campo: 'valorBase', antes: 1, despues: 2, cuando: new Date() });
      devuelta.hitos.push({ id: 'x', nombre: 'Colado', listo: false });
      if (devuelta.hitos[0]) devuelta.hitos[0].nombre = 'Cambiado';
    }

    expect(modulo.obrasDe(GLORIA)).toEqual([original]);
  });
});

describe('Corrección tras la primera revisión: datos que no son un objeto', () => {
  it.each<[string, unknown]>([
    ['null', null],
    ['undefined', undefined],
    ['un texto', 'Pintura de fachada'],
    ['un número', 48_000_000],
  ])('registrar la obra con %s como datos da DatoInvalido y no guarda nada', (_nombre, datos) => {
    const { modulo } = nuevoModulo();

    const error = falla(() => modulo.registrarObra(GLORIA, ALMENDROS, datos as never));

    expect(error).toBeInstanceOf(DatoInvalido);
    expect((error as Error).message).toBe('Faltan los datos de la obra');
    expect(modulo.obrasDe(GLORIA)).toEqual([]);
  });

  it('un conjunto ajeno sigue dando "no encontrado" aunque los datos sean null', () => {
    const { modulo } = nuevoModulo();

    expect(falla(() => modulo.registrarObra(GLORIA, 'pance', null as never))).toEqual(new NoEncontrado());
  });
});

describe('Corrección tras la primera revisión: nombres de hito y cambios de un solo campo', () => {
  it.each([
    ['su mismo nombre', 'Preparar fachada'],
    ['su nombre con otras mayúsculas', 'PREPARAR FACHADA'],
  ])('renombrar un hito a %s se acepta', (_nombre, nuevo) => {
    const { modulo, obra, preparar } = conTresHitos();

    const cambiada = modulo.renombrarHito(GLORIA, obra.id, preparar, nuevo);

    expect(cambiada.hitos[1]).toMatchObject({ id: preparar, nombre: nuevo });
  });

  it('cambiar solo la fecha de entrega deja una entrada de historial y no toca el valor', () => {
    const { reloj, modulo, obra } = conObra();
    reloj.mover('2026-12-11T10:00-05:00');

    const cambiada = modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '2027-01-15' });

    expect(cambiada).toMatchObject({ fechaEntrega: '2027-01-15', valorBase: 48_000_000, valorAprobado: 48_000_000 });
    expect(cambiada.historial).toEqual([{ campo: 'fechaEntrega', antes: '2026-12-30', despues: '2027-01-15', cuando: en('2026-12-11T10:00-05:00') }]);
  });

  it('cambiar solo el valor base deja una entrada de historial y no toca la entrega', () => {
    const { reloj, modulo, obra } = conObra();
    reloj.mover('2026-12-11T10:00-05:00');

    const cambiada = modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 50_000_000 });

    expect(cambiada).toMatchObject({ fechaEntrega: '2026-12-30', valorBase: 50_000_000, valorAprobado: 50_000_000 });
    expect(cambiada.historial).toEqual([{ campo: 'valorBase', antes: 48_000_000, despues: 50_000_000, cuando: en('2026-12-11T10:00-05:00') }]);
  });
});

describe('Corrección tras la primera revisión: obrasDe sin obras', () => {
  it('un administrador sin conjuntos recibe una lista vacía', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());

    expect(modulo.obrasDe('administrador-sin-conjuntos')).toEqual([]);
  });

  it('un conjunto propio sin obras da una lista vacía, y el otro conjunto no se mezcla', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());

    expect(modulo.obrasDe(GLORIA, 'lili')).toEqual([]);
  });

  it('una obra sin identificar da "no encontrado"', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());

    expect(falla(() => modulo.marcarTerminada(GLORIA, undefined as never))).toEqual(new NoEncontrado());
  });
});

describe('Corrección tras la primera revisión: los errores dicen qué falló', () => {
  it('los tres errores tienen su nombre y su mensaje', () => {
    const { modulo, obra } = conObra();
    modulo.marcarTerminada(GLORIA, obra.id);

    const noEncontrado = falla(() => modulo.marcarTerminada(HERNAN, obra.id)) as Error;
    const transicion = falla(() => modulo.marcarTerminada(GLORIA, obra.id)) as Error;
    const dato = falla(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ nombre: ' ' }))) as Error;

    expect([noEncontrado.name, noEncontrado.message]).toEqual(['NoEncontrado', 'no encontrado']);
    expect([transicion.name, transicion.message]).toEqual(['TransicionInvalida', 'No se puede marcar terminada una obra en estado Terminada']);
    expect([dato.name, dato.message]).toEqual(['DatoInvalido', 'Falta el nombre de la obra']);
  });

  it.each<[string, Record<string, unknown>, string]>([
    ['nombre de obra vacío', { nombre: ' ' }, 'Falta el nombre de la obra'],
    ['nombre de obra que no es texto', { nombre: 123 }, 'Falta el nombre de la obra'],
    ['nombre de obra largo', { nombre: 'a'.repeat(201) }, 'el nombre de la obra es muy largo (hasta 200 letras)'],
    ['nombre de proveedor vacío', { proveedor: { nombre: ' ', telefono: '3205556677' } }, 'Falta el nombre del proveedor'],
    ['teléfono del proveedor malo', { proveedor: { nombre: 'Fachadas Cali', telefono: '123' } }, 'El teléfono del proveedor no es válido'],
    ['proveedor que no existe', { proveedor: null }, 'El teléfono del proveedor no es válido'],
    ['quién aprobó largo', { aprobadoPor: 'a'.repeat(201) }, 'quién aprobó es muy largo (hasta 200 letras)'],
    ['quién aprobó que no es texto', { aprobadoPor: 5 }, 'Falta quién aprobó'],
    ['valor aprobado malo', { valorAprobado: 0 }, 'el valor aprobado debe ser un número entero de pesos, mayor que cero'],
    ['entrega mal escrita', { fechaEntrega: '30/12/2026' }, 'La fecha de entrega no es válida'],
    ['entrega que no es texto', { fechaEntrega: 20261230 }, 'La fecha de entrega no es válida'],
    ['entrega que ya pasó', { fechaEntrega: '2026-12-09' }, 'La fecha de entrega ya pasó'],
  ])('registrar con %s dice "%s"', (_nombre, cambios, mensaje) => {
    const { modulo } = nuevoModulo();

    expect((falla(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo(cambios))) as Error).message).toBe(mensaje);
  });

  it('los cambios y los hitos inválidos dicen qué campo falló', () => {
    const { modulo, obra, preparar } = conTresHitos();
    const mensaje = (operacion: () => unknown) => (falla(operacion) as Error).message;

    expect(mensaje(() => modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '15/01/2027' }))).toBe('La fecha de entrega no es válida');
    expect(mensaje(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 0 }))).toBe('el valor base debe ser un número entero de pesos, mayor que cero');
    expect(mensaje(() => modulo.agregarHito(GLORIA, obra.id, { nombre: ' ' }))).toBe('Falta el nombre del hito');
    expect(mensaje(() => modulo.agregarHito(GLORIA, obra.id, { nombre: 'preparar fachada' }))).toBe('Ya hay un hito "preparar fachada" en esta obra');
    expect(mensaje(() => modulo.agregarHito(GLORIA, obra.id, { nombre: 'Pintar', fechaMeta: '18/12/2026' }))).toBe('La fecha de la meta del hito no es válida');
    expect(mensaje(() => modulo.ponerFechaMeta(GLORIA, obra.id, preparar, '18/12/2026'))).toBe('La fecha de la meta del hito no es válida');
  });
});

describe('Corrección tras la primera revisión: teléfono del proveedor', () => {
  const telefonoGuardado = (telefono: string) => {
    const { modulo } = nuevoModulo();
    return modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ proveedor: { nombre: 'Fachadas Cali', telefono } })).proveedor.telefono;
  };

  it.each([
    ['celular', '3205556677', '+573205556677'],
    ['celular con espacios y guiones', '(320) 555-66.77', '+573205556677'],
    ['fijo de Cali', '6023334455', '+576023334455'],
    ['celular con +57', '+57 320 555 6677', '+573205556677'],
    ['celular con 57 al inicio', '573205556677', '+573205556677'],
    ['fijo con +57', '+576023334455', '+576023334455'],
    ['internacional de 11 dígitos', '+1 202 555 0123', '+12025550123'],
    ['internacional de 8 dígitos', '+12345678', '+12345678'],
    ['internacional de 15 dígitos', '+123456789012345', '+123456789012345'],
    ['internacional de 10 dígitos que no empieza por 57', '+3205556677', '+3205556677'],
  ])('se acepta y se guarda con +: %s', (_nombre, entrada, esperado) => {
    expect(telefonoGuardado(entrada)).toBe(esperado);
  });

  it.each([
    ['con letras al final', '320555667a'],
    ['con letras al principio', 'a3205556677'],
    ['con letras en medio', '320abc6677'],
    ['de 9 dígitos', '320555667'],
    ['de 11 dígitos', '32055566778'],
    ['fijo que empieza por 60 pero de 9 dígitos', '602333445'],
    ['que empieza por 57 sin ser colombiano', '575555555555'],
    ['con +57 y número malo', '+57 123'],
    ['con +57 y 13 dígitos', '+5712345678901'],
    ['internacional de 7 dígitos', '+1234567'],
    ['internacional de 16 dígitos', '+1234567890123456'],
    ['internacional con letras al final', '+12345678901a'],
    ['internacional con letras al principio', '+a12345678'],
    ['sin + que no es colombiano', '12345678'],
    ['con el + al final', '3205556677+'],
    ['de 12 dígitos que no empieza por 57', '993205556677'],
    ['solo el +', '+'],
  ])('se rechaza: %s', (_nombre, entrada) => {
    const { modulo } = nuevoModulo();

    const error = falla(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ proveedor: { nombre: 'Fachadas Cali', telefono: entrada } })));

    expect((error as Error).message).toBe('El teléfono del proveedor no es válido');
  });
});

describe('Corrección tras la primera revisión: fechas de calendario', () => {
  it.each(['2026-12-30x', 'x2026-12-30', '2026-12-301', '2026-13-10', '2026-00-10', '2026-12-00', '2026-04-31', '2027-02-29', ''])(
    'la fecha de entrega %j no es de calendario',
    (fecha) => {
      const { modulo } = nuevoModulo();

      expect(falla(() => modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ fechaEntrega: fecha })))).toBeInstanceOf(DatoInvalido);
    },
  );

  it('el 29 de febrero de un año bisiesto sí es de calendario', () => {
    const { modulo } = nuevoModulo();

    expect(modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ fechaEntrega: '2028-02-29' })).fechaEntrega).toBe('2028-02-29');
  });
});

describe('Corrección tras la primera revisión: borde de 200 letras', () => {
  it('un nombre de obra de exactamente 200 letras se acepta', () => {
    const { modulo } = nuevoModulo();

    expect(modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ nombre: 'a'.repeat(200) })).nombre).toHaveLength(200);
  });
});
