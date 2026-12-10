import { describe, expect, it } from 'vitest';
import { GLORIA, HERNAN } from '../../tests/apoyo/datos-de-prueba.js';
import { JAIRO, MARTA, nuevoModulo, peticion } from '../../tests/apoyo/datos-de-solicitudes.js';
import { DatoInvalido, NoEncontrado } from './errores.js';

const ALMENDROS = 'almendros-gloria';
const TEL_MARTA = '+573001112233';
const DE_JAIRO = () => peticion({ residente: { ...JAIRO } });

type Modulo = ReturnType<typeof nuevoModulo>['modulo'];
const conMartaMarcada = (hora?: string) => {
  const contexto = nuevoModulo(hora);
  contexto.modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
  return contexto;
};
const fechas = (modulo: Modulo) => modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.fechaRespuesta);

describe('marcas de residente prioritario', () => {
  it('el administrador marca y quita la marca de residente prioritario', () => {
    const { modulo } = nuevoModulo();

    modulo.marcarPrioritario(GLORIA, ALMENDROS, '300 111 2233');
    modulo.marcarPrioritario(GLORIA, ALMENDROS, '+57 300 111 2233');
    expect(modulo.prioritariosDe(GLORIA, ALMENDROS)).toEqual([TEL_MARTA]);

    modulo.quitarPrioritario(GLORIA, ALMENDROS, '300 111 2233');
    expect(modulo.prioritariosDe(GLORIA, ALMENDROS)).toEqual([]);
    expect(() => modulo.quitarPrioritario(GLORIA, ALMENDROS, '300 111 2233')).not.toThrow();
    expect(() => modulo.quitarPrioritario(GLORIA, 'lili', '300 111 2233')).not.toThrow();
  });

  it.each(['marcarPrioritario', 'quitarPrioritario'] as const)('un teléfono inválido no se %s', (operacion) => {
    const { modulo } = conMartaMarcada();

    for (const telefono of ['123', '', 'abc', null, 3001112233, {}]) {
      expect(() => modulo[operacion](GLORIA, ALMENDROS, telefono as never)).toThrow(new DatoInvalido('El teléfono del residente no es válido'));
    }

    expect(modulo.prioritariosDe(GLORIA, ALMENDROS)).toEqual([TEL_MARTA]);
  });

  it('la marca es por conjunto', () => {
    const { modulo } = conMartaMarcada();

    const enLili = modulo.registrarSolicitud(GLORIA, 'lili', peticion());

    expect(enLili).toMatchObject({ prioritaria: false, fechaRespuesta: '2026-12-15' });
    expect(modulo.prioritariosDe(GLORIA, 'lili')).toEqual([]);
  });
});

describe('plazo corto de los prioritarios', () => {
  it('la solicitud de un prioritario tiene el plazo corto y su acuse promete esa fecha', () => {
    const { modulo } = conMartaMarcada();

    const deJairo = modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(deMarta).toMatchObject({ prioritaria: true, fechaRespuesta: '2026-12-14', numero: '2026-002' });
    expect(deMarta.acuse.texto).toBe(
      'Recibimos su solicitud. Su número de seguimiento es 2026-002. Le responderemos a más tardar el lunes 14 de diciembre.',
    );
    expect(deJairo).toMatchObject({ prioritaria: false, fechaRespuesta: '2026-12-15' });
    expect(deJairo.acuse.texto.replace('2026-001', 'N').replace('el martes 15 de diciembre', 'F')).toBe(
      deMarta.acuse.texto.replace('2026-002', 'N').replace('el lunes 14 de diciembre', 'F'),
    );
  });

  it('el plazo corto se configura y siempre queda por debajo del normal', () => {
    const { modulo } = conMartaMarcada();
    expect(modulo.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 3, plazoPrioritario: 2 });

    modulo.configurarPlazoPrioritario(GLORIA, ALMENDROS, 1);
    expect(modulo.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 3, plazoPrioritario: 1 });
    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).fechaRespuesta).toBe('2026-12-11');

    expect(() => modulo.configurarPlazoPrioritario(GLORIA, ALMENDROS, 3)).toThrow(DatoInvalido);
    expect(() => modulo.configurarPlazoPrioritario(GLORIA, ALMENDROS, 4)).toThrow(DatoInvalido);
    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazoPrioritario).toBe(1);

    const conNormal1 = nuevoModulo().modulo;
    conNormal1.configurarPlazo(GLORIA, ALMENDROS, 1);
    expect(conNormal1.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 1, plazoPrioritario: 1 });
    expect(() => conNormal1.configurarPlazoPrioritario(GLORIA, ALMENDROS, 2)).toThrow(DatoInvalido);
    expect(() => conNormal1.configurarPlazoPrioritario(GLORIA, ALMENDROS, 1)).not.toThrow();
  });

  it('si baja el plazo normal, el plazo corto efectivo baja con él', () => {
    const { modulo } = conMartaMarcada();

    modulo.configurarPlazo(GLORIA, ALMENDROS, 2);

    expect(modulo.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 2, plazoPrioritario: 1 });
    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).fechaRespuesta).toBe('2026-12-11');
  });

  it('un plazo corto configurado más bajo se respeta aunque el normal sea mayor', () => {
    const { modulo } = conMartaMarcada();

    modulo.configurarPlazo(GLORIA, ALMENDROS, 10);
    modulo.configurarPlazoPrioritario(GLORIA, ALMENDROS, 4);

    expect(modulo.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 10, plazoPrioritario: 4 });
    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).fechaRespuesta).toBe('2026-12-16');
  });

  it.each([0, -1, 31, 3, 2.5, NaN, Infinity, '2', null])('un plazo corto inválido (%s) se rechaza y no cambia nada', (plazo) => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.configurarPlazoPrioritario(GLORIA, ALMENDROS, plazo as never)).toThrow(
      new DatoInvalido('El plazo corto debe ser un número entero de días hábiles, de 1 a 2'),
    );

    expect(modulo.plazosDe(GLORIA, ALMENDROS)).toMatchObject({ plazo: 3, plazoPrioritario: 2 });
  });

  it('una prioritaria que llega en día no hábil se tiene por recibida el siguiente día hábil, y el recordatorio cuenta horas corridas', () => {
    const { modulo, reloj } = conMartaMarcada('2026-12-12T10:00-05:00');

    const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(solicitud).toMatchObject({ prioritaria: true, fechaRespuesta: '2026-12-16' });
    expect(solicitud.acuse.texto).toMatch(/a más tardar el miércoles 16 de diciembre\.$/);
    reloj.mover('2026-12-13T09:59-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toEqual([]);
    reloj.mover('2026-12-13T10:00-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([{ texto: expect.stringContaining('Debe responderse a más tardar el miércoles 16 de diciembre') }]);
  });

  it('poner o quitar la marca después no cambia lo ya prometido', () => {
    const { modulo, reloj } = nuevoModulo();
    const sinMarca = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    const conMarca = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.quitarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    reloj.mover('2026-12-11T09:00-05:00');

    const lista = modulo.solicitudesDe(GLORIA, ALMENDROS);

    expect(lista.map((s) => s.id)).toEqual([conMarca.id, sinMarca.id]);
    expect(lista[0]).toMatchObject({ prioritaria: true, fechaRespuesta: '2026-12-14', acuse: conMarca.acuse });
    expect(lista[1]).toMatchObject({ prioritaria: false, fechaRespuesta: '2026-12-15', acuse: sinMarca.acuse });
    expect(modulo.recordatoriosDe(GLORIA).map((r) => r.solicitudId)).toEqual([conMarca.id]);
  });
});

describe('orden de la lista con prioritarios', () => {
  it('las solicitudes de prioritarios salen primero aunque lleguen después', () => {
    const { modulo, reloj } = nuevoModulo();
    const deJairo = modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    reloj.mover('2026-12-14T09:00-05:00');
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-14T10:00-05:00');

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.id)).toEqual([deMarta.id, deJairo.id]);
    expect([deJairo.fechaRespuesta, deMarta.fechaRespuesta]).toEqual(['2026-12-15', '2026-12-16']);
  });

  it('dentro de los prioritarios va por fecha de respuesta y hora de llegada, y las Respondidas al final aunque sean prioritarias', () => {
    const { modulo, reloj } = conMartaMarcada();
    const p2 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-10T10:00-05:00');
    const p3 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-10T11:00-05:00');
    const p4 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.responder(GLORIA, p4.id, 'Listo');
    reloj.mover('2026-12-11T09:00-05:00');
    const n = modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    reloj.mover('2026-12-14T09:00-05:00');
    const p1 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-14T10:00-05:00');

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.id)).toEqual([p2.id, p3.id, p1.id, n.id, p4.id]);
    expect(fechas(modulo)).toEqual(['2026-12-14', '2026-12-14', '2026-12-16', '2026-12-16', '2026-12-14']);
  });
});

describe('recordatorio a las 24 horas', () => {
  const TEXTO_SIN_RESPUESTA =
    'Han pasado 24 horas y la solicitud 2026-001 de Marta Ruiz en Los Almendros sigue sin respuesta. Debe responderse a más tardar el lunes 14 de diciembre.';

  it('el recordatorio a las 24 horas va al administrador, no al residente, con borde exacto', () => {
    const { modulo, reloj } = conMartaMarcada();
    const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    reloj.mover('2026-12-11T08:59-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toEqual([]);

    reloj.mover('2026-12-11T09:00-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toEqual([
      { administradorId: GLORIA, conjuntoId: ALMENDROS, solicitudId: solicitud.id, numero: '2026-001', texto: TEXTO_SIN_RESPUESTA },
    ]);
    expect(JSON.stringify(modulo.recordatoriosDe(GLORIA))).not.toContain(TEL_MARTA);
  });

  it('con dos conjuntos, cada recordatorio dice el nombre y el conjunto de su solicitud', () => {
    const { modulo, reloj } = conMartaMarcada();
    modulo.marcarPrioritario(GLORIA, 'lili', MARTA.telefono);
    modulo.registrarSolicitud(GLORIA, 'lili', peticion());
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-11T09:00-05:00');

    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([
      { conjuntoId: 'lili', numero: '2026-001', texto: expect.stringContaining('de Marta Ruiz en Bosques del Lili sigue') },
      { conjuntoId: ALMENDROS, numero: '2026-001', texto: expect.stringContaining('de Marta Ruiz en Los Almendros sigue') },
    ]);
  });

  it('solo los prioritarios generan recordatorio y una sola vez', () => {
    const { modulo, reloj } = nuevoModulo();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-16T09:00-05:00');

    const uno = modulo.recordatoriosDe(GLORIA);
    const dos = modulo.recordatoriosDe(GLORIA);
    const tres = modulo.recordatoriosDe(GLORIA);

    expect(uno).toMatchObject([{ solicitudId: deMarta.id, numero: '2026-002' }]);
    expect(dos).toEqual(uno);
    expect(tres).toEqual(uno);
    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).every((s) => s.vencida)).toBe(true);
  });

  it('responder antes de las 24 horas evita el recordatorio, y responder después no lo borra ni dice que sigue sin respuesta', () => {
    const { modulo, reloj } = conMartaMarcada();
    const [a, b, c] = [1, 2, 3].map(() => modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()));
    reloj.mover('2026-12-10T15:00-05:00');
    modulo.responder(GLORIA, a!.id, 'Listo');
    reloj.mover('2026-12-11T09:00-05:00');
    modulo.responder(GLORIA, b!.id, 'Listo');
    reloj.mover('2026-12-11T09:01-05:00');
    modulo.responder(GLORIA, c!.id, 'Listo');
    reloj.mover('2026-12-12T09:00-05:00');

    expect(modulo.recordatoriosDe(GLORIA)).toEqual([
      {
        administradorId: GLORIA,
        conjuntoId: ALMENDROS,
        solicitudId: c!.id,
        numero: '2026-003',
        texto: 'Pasaron 24 horas sin respuesta a la solicitud 2026-003 de Marta Ruiz en Los Almendros. Ya se respondió.',
      },
    ]);
  });

  it('el mismo recordatorio cambia de texto cuando se responde después de las 24 horas', () => {
    const { modulo, reloj } = conMartaMarcada();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-11T12:00-05:00');
    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([{ solicitudId: id, texto: TEXTO_SIN_RESPUESTA }]);

    modulo.responder(GLORIA, id, 'Listo');

    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([
      { solicitudId: id, texto: 'Pasaron 24 horas sin respuesta a la solicitud 2026-001 de Marta Ruiz en Los Almendros. Ya se respondió.' },
    ]);
  });

  it('el recordatorio usa el año de llegada de Cali para decir la fecha', () => {
    const { modulo, reloj } = conMartaMarcada('2026-12-31T23:00-05:00');
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2027-01-01T23:00-05:00');

    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([
      { texto: expect.stringMatching(/Debe responderse a más tardar el martes 5 de enero de 2027\.$/) },
    ]);
  });

  it('el recordatorio solo lo ve el dueño del conjunto', () => {
    const { modulo, reloj } = nuevoModulo();
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    modulo.marcarPrioritario(HERNAN, 'pance', JAIRO.telefono);
    const deGloria = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const deHernan = modulo.registrarSolicitud(HERNAN, 'pance', DE_JAIRO());
    reloj.mover('2026-12-12T09:00-05:00');

    expect(modulo.recordatoriosDe(GLORIA).map((r) => r.solicitudId)).toEqual([deGloria.id]);
    expect(modulo.recordatoriosDe(HERNAN).map((r) => r.solicitudId)).toEqual([deHernan.id]);
    expect(() => modulo.recordatoriosDe('admin-inventado')).toThrow(new NoEncontrado());
    expect(() => modulo.recordatoriosDe('')).toThrow(new NoEncontrado());
  });
});

describe('permisos de las marcas (ADR 0001)', () => {
  it('otro administrador no ve ni cambia las marcas', () => {
    const { modulo } = nuevoModulo();
    modulo.marcarPrioritario(HERNAN, 'pance', MARTA.telefono);
    const intentos = [
      (c: string) => modulo.marcarPrioritario(GLORIA, c, JAIRO.telefono),
      (c: string) => modulo.quitarPrioritario(GLORIA, c, MARTA.telefono),
      (c: string) => modulo.prioritariosDe(GLORIA, c),
      (c: string) => modulo.marcarPrioritario(GLORIA, c, '123'),
      (c: string) => modulo.configurarPlazoPrioritario(GLORIA, c, 1),
      (c: string) => modulo.configurarPlazoPrioritario(GLORIA, c, 99),
      (c: string) => modulo.plazosDe(GLORIA, c),
    ];

    for (const conjunto of ['pance', 'conjunto-inventado']) {
      for (const intento of intentos) expect(() => intento(conjunto)).toThrow(new NoEncontrado());
    }
    for (const admin of ['admin-inventado', '']) expect(() => modulo.marcarPrioritario(admin, ALMENDROS, '123')).toThrow(new NoEncontrado());

    expect(modulo.prioritariosDe(HERNAN, 'pance')).toEqual([TEL_MARTA]);
    expect(modulo.plazosDe(HERNAN, 'pance')).toMatchObject({ plazo: 3, plazoPrioritario: 2 });
  });
});

describe('la marca no sale hacia el residente', () => {
  it('la marca no aparece en el acuse, el número ni la respuesta al residente', () => {
    const { modulo } = conMartaMarcada();
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const deJairo = modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    modulo.responder(GLORIA, deMarta.id, 'Listo, puede pasar por la oficina.');
    modulo.responder(GLORIA, deJairo.id, 'Listo, puede pasar por la oficina.');

    const porNumero = (n: string) => modulo.solicitudesDe(GLORIA, ALMENDROS).find((s) => s.numero === n)!;
    const [marta, jairo] = [porNumero('2026-001'), porNumero('2026-002')];

    for (const s of [marta, jairo]) {
      expect(Object.keys(s.acuse).sort()).toEqual(['para', 'texto']);
      expect(Object.keys(s.respuesta!).sort()).toEqual(['para', 'texto']);
      expect(`${s.numero} ${s.acuse.texto} ${s.respuesta!.texto}`).not.toMatch(/prioritari/i);
      expect(s.numero).toMatch(/^2026-00\d$/);
    }
    expect(marta).toMatchObject({ prioritaria: true });
    expect(jairo).toMatchObject({ prioritaria: false });
  });
});

describe('copias', () => {
  it('lo que devuelven la lista de marcas, los recordatorios y la vista no cambia el módulo', () => {
    const { modulo, reloj } = conMartaMarcada();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-11T09:00-05:00');

    const marcas = modulo.prioritariosDe(GLORIA, ALMENDROS);
    marcas.push('+573009999999');
    marcas.shift();
    const recordatorios = modulo.recordatoriosDe(GLORIA);
    recordatorios[0]!.texto = 'Cambiado';
    recordatorios.pop();
    const vista = modulo.vistaParaElConsejo(GLORIA, ALMENDROS);
    vista[0]!.estado = 'Respondida';
    vista.pop();

    expect(modulo.prioritariosDe(GLORIA, ALMENDROS)).toEqual([TEL_MARTA]);
    expect(modulo.recordatoriosDe(GLORIA)).toMatchObject([{ texto: expect.stringContaining('Han pasado 24 horas') }]);
    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS)).toMatchObject([{ estado: 'Recibida' }]);
  });
});
