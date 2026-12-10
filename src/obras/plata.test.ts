import { describe, expect, it } from 'vitest';
import { DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';
import { GLORIA, HERNAN } from '../../tests/apoyo/datos-de-prueba.js';
import { ALMENDROS, conObra, nuevoModulo, obraDeEjemplo } from '../../tests/apoyo/datos-de-obras.js';
import { conCobros } from '../../tests/apoyo/datos-de-plata.js';

const en = (hora: string) => new Date(hora);

describe('Cobros', () => {
  it('los cobros suman y se compara con el valor aprobado', () => {
    const { reloj, modulo, obra } = conObra('2026-12-11T09:00-05:00');
    modulo.registrarCobro(GLORIA, obra.id, { monto: 15_000_000, fecha: '2026-12-11' });
    reloj.mover('2026-12-18T09:00-05:00');
    modulo.registrarCobro(GLORIA, obra.id, { monto: 20_000_000, fecha: '2026-12-18' });

    const vista = modulo.obrasDe(GLORIA)[0]!;

    expect(vista.cobrado).toBe(35_000_000);
    expect(vista.porCobrar).toBe(13_000_000);
    expect(vista.cobros).toMatchObject([
      { monto: 15_000_000, fecha: '2026-12-11', estado: 'Registrado' },
      { monto: 20_000_000, fecha: '2026-12-18', estado: 'Registrado' },
    ]);
  });

  it('un cobro normal que pasa el valor aprobado se rechaza', () => {
    const { modulo, obra } = conCobros(15_000_000, 20_000_000);

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 13_000_001, fecha: '2026-12-10' })).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]!.cobrado).toBe(35_000_000);
    const final = modulo.registrarCobro(GLORIA, obra.id, { monto: 13_000_000, fecha: '2026-12-10' });
    expect(final.porCobrar).toBe(0);
  });

  it.each<[string, Record<string, unknown>]>([
    ['monto 0', { monto: 0 }],
    ['monto -0', { monto: -0 }],
    ['monto -1000000', { monto: -1_000_000 }],
    ['monto 2500000.5', { monto: 2_500_000.5 }],
    ['monto NaN', { monto: NaN }],
    ['monto Infinity', { monto: Infinity }],
    ['monto null', { monto: null }],
    ['monto "2500000" (texto)', { monto: '2500000' }],
    ['monto 9007199254740992', { monto: 9_007_199_254_740_992 }],
    ['fecha "11/12/2026"', { fecha: '11/12/2026' }],
    ['fecha "2026-02-30"', { fecha: '2026-02-30' }],
    ['fecha con año 0050 ("0050-06-15")', { fecha: '0050-06-15' }],
    ['fecha con año 0000 ("0000-01-01")', { fecha: '0000-01-01' }],
    ['fecha con año 0099 ("0099-12-31")', { fecha: '0099-12-31' }],
    ['fecha dada como arreglo (["2026-12-10"])', { fecha: ['2026-12-10'] }],
  ])('un cobro con datos inválidos se rechaza: %s', (_nombre, cambios) => {
    const { modulo, obra } = conObra();

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 2_500_000, fecha: '2026-12-10', ...cambios } as never)).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]!.cobros).toEqual([]);
  });

  it('la fecha de un cobro no puede ser posterior a hoy en Cali', () => {
    const { modulo, obra } = conObra('2026-12-10T23:00-05:00');

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 1_000_000, fecha: '2026-12-11' })).toThrow(DatoInvalido);
    modulo.registrarCobro(GLORIA, obra.id, { monto: 1_000_000, fecha: '2026-12-10' });
    modulo.registrarCobro(GLORIA, obra.id, { monto: 1_000_000, fecha: '2026-11-01' });
    expect(modulo.obrasDe(GLORIA)[0]!.cobros).toHaveLength(2);
  });

  it('un cobro mal digitado se anula, queda visible como anulado y se registra el correcto', () => {
    const { reloj, modulo, obra } = conCobros(15_000_000);
    reloj.mover('2026-12-11T10:00-05:00');
    const malo = modulo.obrasDe(GLORIA)[0]!.cobros[0]!.id;

    modulo.anularCobro(GLORIA, obra.id, malo);
    modulo.registrarCobro(GLORIA, obra.id, { monto: 1_500_000, fecha: '2026-12-11' });

    const vista = modulo.obrasDe(GLORIA)[0]!;
    expect(vista.cobros[0]).toMatchObject({ monto: 15_000_000, estado: 'Anulado', anuladoEn: en('2026-12-11T10:00-05:00') });
    expect(vista.cobros[1]).toMatchObject({ monto: 1_500_000, estado: 'Registrado' });
    expect(vista.cobros[1]!.anuladoEn).toBeUndefined();
    expect(vista.cobrado).toBe(1_500_000);
  });
});

describe('Cobros anulados', () => {
  it('anular dos veces conserva la fecha original y un cobro ajeno da "no encontrado"', () => {
    const { reloj, modulo, obra } = conCobros(15_000_000);
    const otra = modulo.registrarObra(GLORIA, 'lili', obraDeEjemplo());
    const deLili = modulo.registrarCobro(GLORIA, otra.id, { monto: 1_000_000, fecha: '2026-12-10' }).cobros[0]!.id;
    const cobroId = obra.cobros[0]!.id;
    reloj.mover('2026-12-11T10:00-05:00');
    modulo.anularCobro(GLORIA, obra.id, cobroId);
    reloj.mover('2026-12-12T09:00-05:00');

    expect(() => modulo.anularCobro(GLORIA, obra.id, cobroId)).toThrow(new TransicionInvalida('Anulado', 'anular', 'un cobro'));
    expect(() => modulo.anularCobro(GLORIA, obra.id, cobroId)).toThrow('No se puede anular un cobro en estado Anulado');
    expect(modulo.obrasDe(GLORIA, ALMENDROS)[0]!.cobros[0]!.anuladoEn).toEqual(en('2026-12-11T10:00-05:00'));
    expect(() => modulo.anularCobro(GLORIA, obra.id, 'cobro-inventado')).toThrow(new NoEncontrado());
    expect(() => modulo.anularCobro(GLORIA, obra.id, deLili)).toThrow(new NoEncontrado());
    expect(() => modulo.anularCobro('admin-inventado', obra.id, cobroId)).toThrow(new NoEncontrado());
    expect(() => modulo.anularCobro('', obra.id, cobroId)).toThrow(new NoEncontrado());
  });

  it('un cobro anulado no cuenta al cobrar de nuevo ni al bajar la base', () => {
    const { modulo, obra } = conCobros(40_000_000);
    modulo.anularCobro(GLORIA, obra.id, obra.cobros[0]!.id);
    modulo.registrarCobro(GLORIA, obra.id, { monto: 10_000_000, fecha: '2026-12-10' });

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 38_000_001, fecha: '2026-12-10' })).toThrow(DatoInvalido);
    expect(modulo.registrarCobro(GLORIA, obra.id, { monto: 38_000_000, fecha: '2026-12-10' }).cobrado).toBe(48_000_000);
    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 47_999_999 })).toThrow(DatoInvalido);
    expect(modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 48_000_000 }).valorBase).toBe(48_000_000);
  });

  it('en una obra Terminada todavía se anula un cobro mal digitado', () => {
    const { reloj, modulo, obra } = conCobros(15_000_000);
    modulo.marcarTerminada(GLORIA, obra.id);
    reloj.mover('2026-12-21T09:00-05:00');

    modulo.anularCobro(GLORIA, obra.id, obra.cobros[0]!.id);
    const final = modulo.registrarCobro(GLORIA, obra.id, { monto: 1_500_000, fecha: '2026-12-21' });

    expect(final.estado).toBe('Terminada');
    expect(final.cobros[0]).toMatchObject({ estado: 'Anulado', anuladoEn: en('2026-12-21T09:00-05:00') });
    expect(final.cobrado).toBe(1_500_000);
  });
});

const adicional = (cambios: Record<string, unknown> = {}) => ({ monto: 6_500_000, fecha: '2026-12-19', motivo: 'Humedad en el muro de Torre 2', ...cambios }) as never;

/** La obra de ejemplo con 35.000.000 cobrados y un adicional de 6.500.000 pendiente, con el reloj el sábado 19. */
const conAdicional = () => {
  const base = conCobros(15_000_000, 20_000_000);
  base.reloj.mover('2026-12-19T09:00-05:00');
  const obra = base.modulo.registrarCobroAdicional(GLORIA, base.obra.id, adicional());
  return { ...base, obra, adicionalId: obra.cobrosAdicionales[0]!.id };
};

describe('Cobros adicionales', () => {
  it('un cobro adicional queda pendiente y no cambia la plata', () => {
    const { obra } = conAdicional();

    expect(obra.cobrosAdicionales).toMatchObject([
      { monto: 6_500_000, fecha: '2026-12-19', motivo: 'Humedad en el muro de Torre 2', estado: 'Pendiente' },
    ]);
    expect(obra.cobrosAdicionales[0]!.resueltoEn).toBeUndefined();
    expect(obra.adicionalesPendientes).toMatchObject([{ monto: 6_500_000, estado: 'Pendiente' }]);
    expect(obra).toMatchObject({ valorAprobado: 48_000_000, cobrado: 35_000_000 });
  });

  it('aprobar el cobro adicional sube el valor aprobado y solo guarda fecha y hora', () => {
    const { reloj, modulo, obra, adicionalId } = conAdicional();
    reloj.mover('2026-12-20T10:00-05:00');

    const final = modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, true);

    expect(final.cobrosAdicionales[0]).toEqual({
      id: adicionalId,
      monto: 6_500_000,
      fecha: '2026-12-19',
      motivo: 'Humedad en el muro de Torre 2',
      estado: 'Aprobado',
      resueltoEn: en('2026-12-20T10:00-05:00'),
    });
    expect(final).toMatchObject({ valorBase: 48_000_000, valorAprobado: 54_500_000, cobrado: 35_000_000, porCobrar: 19_500_000, adicionalesPendientes: [] });
  });

  it('después de aprobar el adicional se puede cobrar hasta el valor nuevo', () => {
    const { reloj, modulo, obra, adicionalId } = conAdicional();
    modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, true);
    reloj.mover('2026-12-21T09:00-05:00');

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 19_500_001, fecha: '2026-12-21' })).toThrow(DatoInvalido);
    const final = modulo.registrarCobro(GLORIA, obra.id, { monto: 19_500_000, fecha: '2026-12-21' });
    expect(final).toMatchObject({ cobrado: 54_500_000, porCobrar: 0 });
  });

  it('rechazar el cobro adicional no cambia el valor aprobado', () => {
    const { reloj, modulo, obra, adicionalId } = conAdicional();
    reloj.mover('2026-12-20T10:00-05:00');

    const final = modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, false);

    expect(final.cobrosAdicionales[0]).toMatchObject({ estado: 'Rechazado', resueltoEn: en('2026-12-20T10:00-05:00') });
    expect(final).toMatchObject({ valorAprobado: 48_000_000, adicionalesPendientes: [] });
    expect(modulo.obrasDe(GLORIA)[0]!.cobrosAdicionales).toHaveLength(1);
  });

  it.each<[string, boolean, boolean]>([
    ['aprobar el Aprobado', true, true],
    ['rechazar el Aprobado', true, false],
    ['aprobar el Rechazado', false, true],
    ['rechazar el Rechazado', false, false],
  ])('un cobro adicional ya resuelto no se resuelve otra vez: %s', (_nombre, primero, segundo) => {
    const { modulo, obra, adicionalId } = conAdicional();
    const resuelto = modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, primero);

    expect(() => modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, segundo)).toThrow(
      new TransicionInvalida(primero ? 'Aprobado' : 'Rechazado', 'resolver', 'un cobro adicional'),
    );
    expect(modulo.obrasDe(GLORIA)[0]).toMatchObject(resuelto);
  });

  it.each([['"si"', 'si'], ['1', 1], ['0', 0], ['null', null], ['undefined', undefined]])(
    'resolver el Pendiente con %s es dato inválido y sigue Pendiente',
    (_nombre, respuesta) => {
      const { modulo, obra, adicionalId } = conAdicional();

      expect(() => modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, respuesta as never)).toThrow(DatoInvalido);
      expect(modulo.obrasDe(GLORIA)[0]).toMatchObject({ valorAprobado: 48_000_000, cobrosAdicionales: [{ estado: 'Pendiente' }] });
    },
  );

  it('un cobro adicional que no existe o es de otra obra se rechaza', () => {
    const { modulo, obra } = conAdicional();
    const otra = modulo.registrarObra(GLORIA, 'lili', obraDeEjemplo());
    const deLili = modulo.registrarCobroAdicional(GLORIA, otra.id, adicional()).cobrosAdicionales[0]!.id;

    for (const respuesta of [true, false]) {
      expect(() => modulo.resolverCobroAdicional(GLORIA, obra.id, 'adicional-inventado', respuesta)).toThrow(new NoEncontrado());
      expect(() => modulo.resolverCobroAdicional(GLORIA, obra.id, deLili, respuesta)).toThrow(new NoEncontrado());
    }
    expect(modulo.obrasDe(GLORIA, 'lili')[0]).toMatchObject({ valorAprobado: 48_000_000, cobrosAdicionales: [{ estado: 'Pendiente' }] });
  });

  it('dos adicionales aprobados suman, y aprobar uno tras rechazar otro funciona', () => {
    const { modulo, obra } = conAdicional();
    const dos = modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: 2_000_000 }));
    const tres = modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: 1_000_000 }));
    const [uno, segundo, tercero] = tres.cobrosAdicionales.map((a) => a.id) as [string, string, string];
    expect(dos.cobrosAdicionales).toHaveLength(2);

    modulo.resolverCobroAdicional(GLORIA, obra.id, uno, true);
    modulo.resolverCobroAdicional(GLORIA, obra.id, segundo, false);
    const final = modulo.resolverCobroAdicional(GLORIA, obra.id, tercero, true);

    expect(final.valorAprobado).toBe(55_500_000);
    expect(final.valorBase).toBe(48_000_000);
  });

  const largo = 'a'.repeat(201);
  it.each<[string, Record<string, unknown>]>([
    ['monto 0', { monto: 0 }],
    ['monto -0', { monto: -0 }],
    ['monto 6500000.5', { monto: 6_500_000.5 }],
    ['monto NaN', { monto: NaN }],
    ['monto Infinity', { monto: Infinity }],
    ['monto null', { monto: null }],
    ['monto "6500000" (texto)', { monto: '6500000' }],
    ['monto que, sumado al valor aprobado, pasa 9007199254740991', { monto: Number.MAX_SAFE_INTEGER - 48_000_000 + 1 }],
    ['motivo "  "', { motivo: '  ' }],
    ['motivo de 201 caracteres', { motivo: largo }],
    ['fecha "19/12/2026"', { fecha: '19/12/2026' }],
    ['fecha posterior a hoy en Cali', { fecha: '2026-12-20' }],
    ['fecha con año 0050', { fecha: '0050-06-15' }],
  ])('un cobro adicional con datos inválidos se rechaza: %s', (_nombre, cambios) => {
    const { reloj, modulo, obra } = conObra();
    reloj.mover('2026-12-19T09:00-05:00');

    expect(() => modulo.registrarCobroAdicional(GLORIA, obra.id, adicional(cambios))).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]!.cobrosAdicionales).toEqual([]);
  });

  it('el monto que justo cabe en el máximo seguro y un motivo de 200 letras se aceptan', () => {
    const { reloj, modulo, obra } = conObra();
    reloj.mover('2026-12-19T09:00-05:00');

    modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: Number.MAX_SAFE_INTEGER - 48_000_000, motivo: 'a'.repeat(200) }));

    expect(modulo.obrasDe(GLORIA)[0]!.cobrosAdicionales).toHaveLength(1);
  });

  it('aprobar un adicional que haría pasar el máximo seguro se rechaza', () => {
    const { modulo, reloj } = nuevoModulo();
    const obra = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo({ valorAprobado: 9_007_199_254_740_000 }));
    reloj.mover('2026-12-19T09:00-05:00');
    const dos = modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: 900 }));
    const [novecientos, cien] = modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: 100 })).cobrosAdicionales.map((a) => a.id) as [string, string];
    expect(dos.cobrosAdicionales).toHaveLength(1);

    expect(modulo.resolverCobroAdicional(GLORIA, obra.id, novecientos, true).valorAprobado).toBe(9_007_199_254_740_900);
    expect(() => modulo.resolverCobroAdicional(GLORIA, obra.id, cien, true)).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]).toMatchObject({ valorAprobado: 9_007_199_254_740_900, cobrosAdicionales: [{ estado: 'Aprobado' }, { estado: 'Pendiente' }] });
    expect(modulo.resolverCobroAdicional(GLORIA, obra.id, cien, false).cobrosAdicionales[1]!.estado).toBe('Rechazado');
  });
});

describe('Condiciones, terminación y permisos sobre la plata', () => {
  it('cambiar el valor base conserva los adicionales aprobados y no baja de lo cobrado', () => {
    const { modulo, obra, adicionalId } = conAdicional();
    modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, true);

    const subida = modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 50_000_000 });
    expect(subida).toMatchObject({ valorBase: 50_000_000, valorAprobado: 56_500_000, porCobrar: 21_500_000, cobrosAdicionales: [{ estado: 'Aprobado' }] });

    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 28_499_999 })).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]).toMatchObject({ valorBase: 50_000_000, valorAprobado: 56_500_000 });
    expect(modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 28_500_000 })).toMatchObject({ valorAprobado: 35_000_000, porCobrar: 0 });
  });

  it('se puede terminar con hitos sin marcar y con un adicional pendiente', () => {
    const { modulo, obra } = conAdicional();
    for (const nombre of ['Remover', 'Preparar', 'Pintar']) modulo.agregarHito(GLORIA, obra.id, { nombre });
    const primero = modulo.obrasDe(GLORIA)[0]!.hitos[0]!.id;
    modulo.marcarHito(GLORIA, obra.id, primero);

    const final = modulo.marcarTerminada(GLORIA, obra.id);

    expect(final.estado).toBe('Terminada');
    expect(final.hitos.map((h) => h.listo)).toEqual([true, false, false]);
    expect(final.cobrosAdicionales).toMatchObject([{ estado: 'Pendiente' }]);
  });

  it('en una obra Terminada todavía se registran cobros y se resuelven adicionales, pero no se abren adicionales nuevos', () => {
    const { modulo, obra, adicionalId } = conAdicional();
    modulo.marcarTerminada(GLORIA, obra.id);

    modulo.registrarCobro(GLORIA, obra.id, { monto: 5_000_000, fecha: '2026-12-19' });
    const final = modulo.resolverCobroAdicional(GLORIA, obra.id, adicionalId, true);

    expect(final).toMatchObject({ estado: 'Terminada', cobrado: 40_000_000, valorAprobado: 54_500_000 });
    expect(() => modulo.registrarCobroAdicional(GLORIA, obra.id, adicional())).toThrow(new TransicionInvalida('Terminada', 'registrar un cobro adicional de'));
    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 50_000_000 })).toThrow(new TransicionInvalida('Terminada', 'cambiar las condiciones de'));
    expect(modulo.obrasDe(GLORIA)[0]!.cobrosAdicionales).toHaveLength(1);
  });

  /** Una obra de Hernán en pance, con un cobro y un adicional pendiente. */
  const deHernan = (terminada = false) => {
    const { reloj, modulo } = nuevoModulo();
    const obra = modulo.registrarObra(HERNAN, 'pance', obraDeEjemplo());
    const cobro = modulo.registrarCobro(HERNAN, obra.id, { monto: 1_000_000, fecha: '2026-12-10' }).cobros[0]!.id;
    const pendiente = modulo.registrarCobroAdicional(HERNAN, obra.id, adicional({ fecha: '2026-12-10' })).cobrosAdicionales[0]!.id;
    const aprobado = modulo.registrarCobroAdicional(HERNAN, obra.id, adicional({ fecha: '2026-12-10', monto: 1_000 })).cobrosAdicionales[1]!.id;
    modulo.resolverCobroAdicional(HERNAN, obra.id, aprobado, true);
    modulo.anularCobro(HERNAN, obra.id, cobro);
    if (terminada) modulo.marcarTerminada(HERNAN, obra.id);
    const antes = modulo.obrasDe(HERNAN, 'pance');
    return { reloj, modulo, obra, cobro, pendiente, aprobado, antes };
  };

  const operaciones: [string, (m: ReturnType<typeof nuevoModulo>['modulo'], quien: string, d: ReturnType<typeof deHernan>) => unknown][] = [
    ['registrar un cobro', (m, quien, d) => m.registrarCobro(quien, d.obra.id, { monto: 1_000, fecha: 'mal' })],
    ['anular un cobro', (m, quien, d) => m.anularCobro(quien, d.obra.id, d.cobro)],
    ['registrar un cobro adicional', (m, quien, d) => m.registrarCobroAdicional(quien, d.obra.id, adicional({ monto: -1 }))],
    ['aprobar un cobro adicional', (m, quien, d) => m.resolverCobroAdicional(quien, d.obra.id, d.pendiente, true)],
    ['rechazar un cobro adicional', (m, quien, d) => m.resolverCobroAdicional(quien, d.obra.id, d.aprobado, false)],
    ['resolver un adicional con respuesta inválida', (m, quien, d) => m.resolverCobroAdicional(quien, d.obra.id, d.pendiente, 'si' as never)],
  ];

  it.each(operaciones)('nadie toca la plata de una obra ajena, ni siquiera con datos inválidos: %s', (_nombre, operacion) => {
    for (const terminada of [false, true]) {
      const datos = deHernan(terminada);

      expect(() => operacion(datos.modulo, GLORIA, datos)).toThrow(new NoEncontrado());
      expect(datos.modulo.obrasDe(HERNAN, 'pance')).toEqual(datos.antes);
    }
  });

  it.each(operaciones)('un administrador inexistente o vacío recibe el mismo "no encontrado": %s', (_nombre, operacion) => {
    const datos = deHernan();
    const deGloria = falla(() => operacion(datos.modulo, GLORIA, datos));

    for (const quien of ['admin-inventado', '']) {
      expect(falla(() => operacion(datos.modulo, quien, datos))).toEqual(deGloria);
    }
    expect(deGloria).toEqual(new NoEncontrado());
    expect(datos.modulo.obrasDe(HERNAN, 'pance')).toEqual(datos.antes);
  });

  it('cambiar el valor base no puede pasar el máximo seguro con los adicionales aprobados', () => {
    const { modulo, obra } = conObra();
    modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 1_000_000 });
    const id = modulo.registrarCobroAdicional(GLORIA, obra.id, adicional({ monto: 5_000_000, fecha: '2026-12-10' })).cobrosAdicionales[0]!.id;
    modulo.resolverCobroAdicional(GLORIA, obra.id, id, true);

    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 9_007_199_254_740_000 })).toThrow(DatoInvalido);
    expect(modulo.obrasDe(GLORIA)[0]).toMatchObject({ valorBase: 1_000_000, valorAprobado: 6_000_000 });
    expect(() => modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 9_007_199_249_740_992 })).toThrow(DatoInvalido);
    expect(modulo.cambiarCondiciones(GLORIA, obra.id, { valorBase: 9_007_199_249_740_991 }).valorAprobado).toBe(Number.MAX_SAFE_INTEGER);
  });
});

/** El error que lanza la operación; falla si no lanza nada. */
function falla(operacion: () => unknown): unknown {
  try {
    operacion();
  } catch (error) {
    return error;
  }
  throw new Error("expected function to throw an error, but it didn't");
}
