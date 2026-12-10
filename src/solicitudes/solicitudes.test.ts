import { describe, expect, it } from 'vitest';
import { GLORIA, HERNAN, conjuntos } from '../../tests/apoyo/datos-de-prueba.js';
import { JAIRO, MARTA, nuevoModulo, peticion } from '../../tests/apoyo/datos-de-solicitudes.js';
import { crearSolicitudes } from './solicitudes.js';
import { crearRelojFalso } from '../../tests/apoyo/reloj-falso.js';
import { DatoInvalido, NoEncontrado, TransicionInvalida } from './errores.js';

describe('errores', () => {
  it('cada error dice qué es, con un mensaje que no trae ids ni dueños', () => {
    const errores = [new NoEncontrado(), new TransicionInvalida('Respondida', 'responder'), new DatoInvalido('Falta algo')];

    expect(errores.map((e) => [e.name, e.message])).toEqual([
      ['NoEncontrado', 'no encontrado'],
      ['TransicionInvalida', 'No se puede responder una solicitud en estado Respondida'],
      ['DatoInvalido', 'Falta algo'],
    ]);
    expect(errores.every((e) => e instanceof Error)).toBe(true);
    expect((errores[1] as TransicionInvalida).estado).toBe('Respondida');
  });
});

const ALMENDROS = 'almendros-gloria';
const ACUSE_DE_MARTA =
  'Recibimos su solicitud. Su número de seguimiento es 2026-001. Le responderemos a más tardar el martes 15 de diciembre.';

describe('registro y acuse', () => {
  it('el administrador registra una solicitud y recibe número y fecha de respuesta', () => {
    const { modulo } = nuevoModulo();

    const primera = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const segunda = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(primera).toMatchObject({
      conjuntoId: ALMENDROS,
      numero: '2026-001',
      tipo: 'Petición',
      descripcion: 'Necesito el paz y salvo para vender el apartamento',
      estado: 'Recibida',
      fechaRespuesta: '2026-12-15',
      vencida: false,
      prioritaria: false,
      residente: { telefono: '+573001112233', nombre: 'Marta Ruiz', torre: 'Torre 2', apartamento: '301' },
    });
    expect(primera.llegoEn).toEqual(new Date('2026-12-10T09:00-05:00'));
    expect(primera.id).not.toBe('');
    expect(segunda.id).not.toBe(primera.id);
    expect(segunda.numero).toBe('2026-002');
  });

  it.each(['Reparación', 'Petición', 'Queja o reclamo', 'Convivencia', 'Sugerencia'])(
    'el tipo %s se acepta y recibe número, acuse y plazo',
    (tipo) => {
      const { modulo } = nuevoModulo();
      const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ tipo }));
      expect(solicitud).toMatchObject({ tipo, estado: 'Recibida', fechaRespuesta: '2026-12-15', numero: '2026-001' });
      expect(solicitud.acuse.texto).toBe(ACUSE_DE_MARTA);
    },
  );

  const invalidos: Array<[string, () => unknown, string]> = [
    ['tipo "Otro"', () => peticion({ tipo: 'Otro' }), 'El tipo de solicitud no es válido'],
    ['tipo en minúscula', () => peticion({ tipo: 'petición' }), 'El tipo de solicitud no es válido'],
    ['tipo ausente', () => peticion({ tipo: undefined as never }), 'El tipo de solicitud no es válido'],
    ['tipo vacío', () => peticion({ tipo: '' }), 'El tipo de solicitud no es válido'],
    ['nombre que no es texto', () => peticion({ residente: { ...MARTA, nombre: 123 as never } }), 'Falta el nombre del residente'],
    ['torre numérica', () => peticion({ residente: { ...MARTA, torre: 5 as never } }), 'Escriba la torre como texto'],
    ['torre null', () => peticion({ residente: { ...MARTA, torre: null as never } }), 'Escriba la torre como texto'],
    ['apartamento null', () => peticion({ residente: { ...MARTA, apartamento: null as never } }), 'Escriba el apartamento como texto'],
    ['apartamento numérico', () => peticion({ residente: { ...MARTA, apartamento: 301 as never } }), 'Escriba el apartamento como texto'],
    ['residente que no es un objeto', () => peticion({ residente: 'Marta' as never }), 'Faltan los datos del residente'],
    ['nombre en blanco', () => peticion({ residente: { ...MARTA, nombre: '  ' } }), 'Falta el nombre del residente'],
    ['nombre de 201 caracteres', () => peticion({ residente: { ...MARTA, nombre: 'a'.repeat(201) } }), 'Escriba menos en el nombre del residente: hasta 200 letras'],
    ['teléfono "123"', () => peticion({ residente: { ...MARTA, telefono: '123' } }), 'El teléfono del residente no es válido'],
    ['teléfono vacío', () => peticion({ residente: { ...MARTA, telefono: '' } }), 'El teléfono del residente no es válido'],
    ['teléfono ausente', () => peticion({ residente: { ...MARTA, telefono: undefined as never } }), 'El teléfono del residente no es válido'],
    ['teléfono como número', () => peticion({ residente: { ...MARTA, telefono: 3001112233 as never } }), 'El teléfono del residente no es válido'],
    ['teléfono como objeto', () => peticion({ residente: { ...MARTA, telefono: {} as never } }), 'El teléfono del residente no es válido'],
    ['descripción en blanco', () => peticion({ descripcion: '  ' }), 'Falta la descripción'],
    ['descripción de 2001 caracteres', () => peticion({ descripcion: 'a'.repeat(2001) }), 'Escriba menos en la descripción: hasta 2000 letras'],
    ['torre de 201 caracteres', () => peticion({ residente: { ...MARTA, torre: 'a'.repeat(201) } }), 'Escriba menos en la torre: hasta 200 letras'],
    ['apartamento de 201 caracteres', () => peticion({ residente: { ...MARTA, apartamento: 'a'.repeat(201) } }), 'Escriba menos en el apartamento: hasta 200 letras'],
    ['residente ausente', () => peticion({ residente: null as never }), 'Faltan los datos del residente'],
  ];
  it.each(invalidos)('los datos inválidos se rechazan y no consumen número: %s', (_dato, datos, mensaje) => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.registrarSolicitud(GLORIA, ALMENDROS, datos() as never)).toThrow(new DatoInvalido(mensaje));

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS)).toEqual([]);
    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).numero).toBe('2026-001');
  });

  it('los límites de longitud se aceptan justo en 200 y en 2000 caracteres', () => {
    const { modulo } = nuevoModulo();
    const justo = { nombre: 'n'.repeat(200), telefono: MARTA.telefono, torre: 't'.repeat(200), apartamento: 'a'.repeat(200) };

    const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente: justo, descripcion: 'd'.repeat(2000) }));

    expect(solicitud.residente).toMatchObject({ nombre: 'n'.repeat(200), torre: 't'.repeat(200), apartamento: 'a'.repeat(200) });
    expect(solicitud.descripcion).toHaveLength(2000);
  });

  it('los textos se guardan limpios y la torre y el apartamento son opcionales', () => {
    const { modulo } = nuevoModulo();

    const sinTorre = modulo.registrarSolicitud(GLORIA, ALMENDROS, {
      tipo: 'Petición',
      residente: { nombre: '  Marta Ruiz  ', telefono: '300-111-2233' },
      descripcion: '  Necesito el paz y salvo  ',
    });
    const enBlanco = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente: { ...MARTA, torre: '  ', apartamento: '' } }));

    expect(sinTorre).toMatchObject({
      descripcion: 'Necesito el paz y salvo',
      residente: { nombre: 'Marta Ruiz', telefono: '+573001112233', torre: '', apartamento: '' },
    });
    expect(enBlanco.residente).toMatchObject({ torre: '', apartamento: '' });
  });

  it('cambiar lo que se pasó o lo que se recibió no cambia el módulo', () => {
    const reloj = crearRelojFalso('2026-12-10T09:00-05:00');
    const lista = conjuntos();
    const modulo = crearSolicitudes({ reloj, conjuntos: lista });
    const residente = { ...MARTA };

    const devuelta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente }));
    residente.nombre = 'Otra persona';
    lista.push({ id: 'nuevo', nombre: 'Nuevo', administradorId: GLORIA });
    devuelta.estado = 'Respondida';
    devuelta.fechaRespuesta = '2000-01-01';
    devuelta.residente.nombre = 'Cambiado';
    devuelta.acuse.texto = 'Cambiado';
    const listada = modulo.solicitudesDe(GLORIA, ALMENDROS);
    listada[0]!.estado = 'Respondida';
    listada[0]!.residente.nombre = 'Cambiado';
    listada.pop();

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS)).toMatchObject([
      { estado: 'Recibida', fechaRespuesta: '2026-12-15', residente: { nombre: 'Marta Ruiz' }, acuse: { texto: ACUSE_DE_MARTA } },
    ]);
    expect(() => modulo.registrarSolicitud(GLORIA, 'nuevo', peticion())).toThrow(new NoEncontrado());
  });

  it('el número es consecutivo por conjunto y no se mezcla entre conjuntos', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    const deLili = modulo.registrarSolicitud(GLORIA, 'lili', peticion());
    const tercera = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const deHernan = modulo.registrarSolicitud(HERNAN, 'almendros-hernan', peticion());

    expect([deLili.numero, tercera.numero, deHernan.numero]).toEqual(['2026-001', '2026-003', '2026-001']);
  });

  it('el número se reinicia con el año de Cali', () => {
    const { reloj, modulo } = nuevoModulo();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    reloj.mover('2026-12-31T23:00-05:00');
    const finDeAnio = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2027-01-01T00:00-05:00');
    const anioNuevo = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2027-01-04T09:00-05:00');
    const lunes = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect([finDeAnio.numero, anioNuevo.numero, lunes.numero]).toEqual(['2026-002', '2027-001', '2027-002']);
    expect([finDeAnio.fechaRespuesta, anioNuevo.fechaRespuesta, lunes.fechaRespuesta]).toEqual(['2027-01-06', '2027-01-07', '2027-01-07']);
  });

  it('el acuse sale de inmediato, con el número y la fecha, en palabras de la vida real', () => {
    const { modulo } = nuevoModulo();

    const { acuse } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(acuse).toEqual({ para: '+573001112233', texto: ACUSE_DE_MARTA });
  });

  it.each([
    ['2026-12-10T09:00-05:00', 'el martes 15 de diciembre'],
    ['2026-12-07T09:00-05:00', 'el viernes 11 de diciembre'],
    ['2026-12-31T23:00-05:00', 'el miércoles 6 de enero de 2027'],
    ['2027-03-23T09:00-05:00', 'el martes 30 de marzo'],
  ])('el acuse dice el día de la semana y el mes en palabras, y el año solo si cambia: llegada %s', (llegada, fecha) => {
    const { modulo } = nuevoModulo(llegada);

    const { acuse } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(acuse.texto.endsWith(`${fecha}.`)).toBe(true);
  });

  it('la fecha de llegada es la de Cali, no la de UTC', () => {
    const { modulo } = nuevoModulo('2026-12-10T23:30-05:00');

    const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(solicitud.fechaRespuesta).toBe('2026-12-15');
    expect(solicitud.acuse.texto).toBe(ACUSE_DE_MARTA);
    expect(solicitud.numero).toBe('2026-001');
    expect(solicitud.llegoEn).toEqual(new Date('2026-12-10T23:30-05:00'));
  });
});


describe('corrección de menores de 003a', () => {
  it.each([null, undefined])('registrar con datos %s se rechaza como dato inválido, no como TypeError', (datos) => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.registrarSolicitud(GLORIA, ALMENDROS, datos as never)).toThrow(new DatoInvalido('Faltan los datos de la solicitud'));

    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).numero).toBe('2026-001');
  });

  it('"no encontrado" gana a los datos ausentes', () => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.registrarSolicitud(GLORIA, 'pance', null as never)).toThrow(new NoEncontrado());
    expect(() => modulo.registrarSolicitud('admin-inventado', ALMENDROS, undefined as never)).toThrow(new NoEncontrado());
  });

  it('el número pasa de 999 con las cifras que haga falta', () => {
    const { modulo } = nuevoModulo();
    const numeros = Array.from({ length: 1000 }, () => modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).numero);

    expect([numeros[0], numeros[98], numeros[99], numeros[998], numeros[999]]).toEqual(['2026-001', '2026-099', '2026-100', '2026-999', '2026-1000']);
  });
});

describe('plazos configurables', () => {
  it('la fecha de respuesta salta festivos y fines de semana al registrar', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-07T09:00-05:00');
    const vence = (hora: string) => {
      reloj.mover(hora);
      return modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).fechaRespuesta;
    };

    expect([
      vence('2026-12-07T09:00-05:00'),
      vence('2026-12-23T09:00-05:00'),
      vence('2027-01-07T09:00-05:00'),
      vence('2027-03-23T09:00-05:00'),
    ]).toEqual(['2026-12-11', '2026-12-29', '2027-01-13', '2027-03-30']);
  });

  it.each([
    ['2026-12-12T10:00-05:00', 3, '2026-12-17', 'el jueves 17 de diciembre'],
    ['2026-12-13T10:00-05:00', 3, '2026-12-17', 'el jueves 17 de diciembre'],
    ['2026-12-12T10:00-05:00', 1, '2026-12-15', 'el martes 15 de diciembre'],
    ['2026-12-08T09:00-05:00', 3, '2026-12-14', 'el lunes 14 de diciembre'],
    ['2026-12-25T09:00-05:00', 3, '2026-12-31', 'el jueves 31 de diciembre'],
    ['2027-01-01T09:00-05:00', 3, '2027-01-07', 'el jueves 7 de enero'],
    ['2027-03-25T09:00-05:00', 3, '2027-04-01', 'el jueves 1 de abril'],
  ])('una solicitud que llega en día no hábil (%s, plazo %i) se tiene por recibida el siguiente día hábil', (llegada, plazo, vence, palabras) => {
    const { modulo } = nuevoModulo(llegada);
    modulo.configurarPlazo(GLORIA, ALMENDROS, plazo);

    const solicitud = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(solicitud.fechaRespuesta).toBe(vence);
    expect(solicitud.llegoEn).toEqual(new Date(llegada));
    expect(solicitud.acuse.texto.endsWith(`${palabras}.`)).toBe(true);
  });

  it('el plazo se configura por conjunto, de 1 a 30 días hábiles, con 3 por defecto', () => {
    const { modulo } = nuevoModulo();
    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazo).toBe(3);

    modulo.configurarPlazo(GLORIA, ALMENDROS, 5);

    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazo).toBe(5);
    expect(modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion()).fechaRespuesta).toBe('2026-12-17');
    expect(modulo.plazosDe(GLORIA, 'lili').plazo).toBe(3);
    modulo.configurarPlazo(GLORIA, ALMENDROS, 1);
    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazo).toBe(1);
    modulo.configurarPlazo(GLORIA, ALMENDROS, 30);
    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazo).toBe(30);
  });

  it.each([0, -1, 31, 2.5, NaN, Infinity, '3', null])('un plazo inválido (%s) se rechaza y no cambia nada', (plazo) => {
    const { modulo } = nuevoModulo();

    expect(() => modulo.configurarPlazo(GLORIA, ALMENDROS, plazo as never)).toThrow(
      new DatoInvalido('El plazo debe ser un número entero de días hábiles, de 1 a 30'),
    );

    expect(modulo.plazosDe(GLORIA, ALMENDROS).plazo).toBe(3);
  });

  it('cambiar el plazo no mueve las fechas ya prometidas', () => {
    const { modulo } = nuevoModulo();
    const primera = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    modulo.configurarPlazo(GLORIA, ALMENDROS, 5);
    const segunda = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    const [antes] = modulo.solicitudesDe(GLORIA, ALMENDROS).filter((s) => s.id === primera.id);
    expect(antes).toMatchObject({ fechaRespuesta: '2026-12-15', acuse: primera.acuse });
    expect(segunda.fechaRespuesta).toBe('2026-12-17');
  });
});

describe('estados y vencimiento', () => {
  const RESPUESTA = 'Su paz y salvo está listo, puede recogerlo en la oficina.';

  it('la solicitud pasa de Recibida a En trámite y a Respondida, y la respuesta queda por enviar', () => {
    const { reloj, modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    reloj.mover('2026-12-11T09:00-05:00');
    expect(modulo.ponerEnTramite(GLORIA, id)).toMatchObject({ id, estado: 'En trámite' });
    reloj.mover('2026-12-14T10:00-05:00');
    const respondida = modulo.responder(GLORIA, id, `  ${RESPUESTA}  `);

    expect(respondida).toMatchObject({ id, estado: 'Respondida', respuesta: { para: '+573001112233', texto: RESPUESTA } });
    expect(respondida.respondidaEn).toEqual(new Date('2026-12-14T10:00-05:00'));
    expect(Object.keys(respondida.respuesta!).sort()).toEqual(['para', 'texto']);
    expect(modulo.solicitudesDe(GLORIA, ALMENDROS)[0]).toMatchObject({ estado: 'Respondida', respuesta: { texto: RESPUESTA } });
  });

  it('el administrador puede responder directo desde Recibida', () => {
    const { modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    const respondida = modulo.responder(GLORIA, id, RESPUESTA);

    expect(respondida).toMatchObject({ estado: 'Respondida', respuesta: { para: '+573001112233', texto: RESPUESTA } });
  });

  it.each([
    ['En trámite', 'poner en trámite', 'ponerla En trámite otra vez'],
    ['Respondida', 'poner en trámite', 'ponerla En trámite'],
    ['Respondida', 'responder', 'responderla otra vez'],
  ])('las transiciones que no existen se rechazan: %s, %s', (estado, operacion) => {
    const { reloj, modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.ponerEnTramite(GLORIA, id);
    reloj.mover('2026-12-11T09:00-05:00');
    if (estado === 'Respondida') modulo.responder(GLORIA, id, RESPUESTA);
    const antes = modulo.solicitudesDe(GLORIA, ALMENDROS)[0];
    reloj.mover('2026-12-14T09:00-05:00');

    const intento = () => (operacion === 'responder' ? modulo.responder(GLORIA, id, 'Otra respuesta') : modulo.ponerEnTramite(GLORIA, id));

    expect(intento).toThrow(new TransicionInvalida(estado, operacion));
    expect(modulo.solicitudesDe(GLORIA, ALMENDROS)[0]).toEqual(antes);
  });

  it.each([
    ['   ', 'Falta la respuesta'],
    ['', 'Falta la respuesta'],
    ['r'.repeat(2001), 'Escriba menos en la respuesta: hasta 2000 letras'],
  ])('una respuesta vacía o demasiado larga se rechaza: %#', (texto, mensaje) => {
    const { modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.ponerEnTramite(GLORIA, id);

    expect(() => modulo.responder(GLORIA, id, texto)).toThrow(new DatoInvalido(mensaje));

    const [solicitud] = modulo.solicitudesDe(GLORIA, ALMENDROS);
    expect(solicitud).toMatchObject({ estado: 'En trámite' });
    expect(solicitud!.respuesta).toBeUndefined();
    expect(solicitud!.respondidaEn).toBeUndefined();
  });

  it('una respuesta de exactamente 2000 caracteres se acepta', () => {
    const { modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(modulo.responder(GLORIA, id, 'r'.repeat(2000)).respuesta!.texto).toHaveLength(2000);
  });

  it('la transición inválida gana al dato inválido', () => {
    const { modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.responder(GLORIA, id, RESPUESTA);
    const antes = modulo.solicitudesDe(GLORIA, ALMENDROS)[0];

    expect(() => modulo.responder(GLORIA, id, '  ')).toThrow(new TransicionInvalida('Respondida', 'responder'));

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS)[0]).toEqual(antes);
  });

  it('la solicitud sin responder se vence a las 00:00 en Cali del día siguiente a la fecha de respuesta', () => {
    const { reloj, modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const vencida = () => modulo.solicitudesDe(GLORIA, ALMENDROS)[0]!.vencida;

    reloj.mover('2026-12-15T23:59-05:00');
    expect(vencida()).toBe(false);
    reloj.mover('2026-12-16T00:00-05:00');
    expect(vencida()).toBe(true);
    const respondida = modulo.responder(GLORIA, id, RESPUESTA);

    expect(respondida.vencida).toBe(false);
    expect(vencida()).toBe(false);
    expect(respondida.respondidaEn).toEqual(new Date('2026-12-16T00:00-05:00'));
  });

  it('la lista del administrador va por fecha de respuesta, luego por hora de llegada, y las Respondidas al final', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-10T09:00-05:00');
    modulo.configurarPlazo(GLORIA, ALMENDROS, 5);
    const s1 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.configurarPlazo(GLORIA, ALMENDROS, 1);
    reloj.mover('2026-12-10T09:30-05:00');
    const s4 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-10T09:40-05:00');
    modulo.responder(GLORIA, s4.id, RESPUESTA);
    reloj.mover('2026-12-10T10:00-05:00');
    const s2 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-10T11:00-05:00');
    const s3 = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(modulo.solicitudesDe(GLORIA).map((s) => s.id)).toEqual([s2.id, s3.id, s1.id, s4.id]);
  });

  it('con la misma fecha de respuesta, va primero la que llegó antes aunque se haya registrado después', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-10T11:00-05:00');
    const tarde = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-10T10:00-05:00');
    const temprano = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(modulo.solicitudesDe(GLORIA).map((s) => s.id)).toEqual([temprano.id, tarde.id]);
  });

  it('con la misma fecha de respuesta y la misma hora de llegada, va primero la que se registró primero', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ residente: { ...JAIRO } }));

    for (let veces = 0; veces < 3; veces++) {
      expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.numero)).toEqual(['2026-001', '2026-002']);
    }
  });
});

describe('permisos (ADR 0001)', () => {
  const operaciones: Array<[string, (m: ReturnType<typeof nuevoModulo>['modulo'], admin: string, conjunto: string) => unknown]> = [
    ['registrar una solicitud', (m, a, c) => m.registrarSolicitud(a, c, peticion())],
    ['configurar el plazo', (m, a, c) => m.configurarPlazo(a, c, 5)],
    ['consultar el plazo', (m, a, c) => m.plazosDe(a, c)],
    ['pedir sus solicitudes', (m, a, c) => m.solicitudesDe(a, c)],
  ];

  it.each(operaciones)('un administrador no opera en un conjunto ajeno ni inventado: %s', (_nombre, operar) => {
    const { modulo } = nuevoModulo();
    const intentos = [
      () => operar(modulo, GLORIA, 'pance'),
      () => operar(modulo, GLORIA, 'conjunto-inventado'),
      () => operar(modulo, 'admin-inventado', ALMENDROS),
      () => operar(modulo, '', ALMENDROS),
    ];

    for (const intento of intentos) expect(intento).toThrow(new NoEncontrado());
    expect(modulo.plazosDe(HERNAN, 'pance').plazo).toBe(3);
    expect(modulo.solicitudesDe(HERNAN, 'pance')).toEqual([]);
  });

  it.each([
    ['ponerla En trámite', (m: ReturnType<typeof nuevoModulo>['modulo'], id: string) => m.ponerEnTramite(GLORIA, id)],
    ['responderla', (m: ReturnType<typeof nuevoModulo>['modulo'], id: string) => m.responder(GLORIA, id, 'Respuesta')],
  ])('un administrador no cambia la solicitud de otro: %s', (_nombre, operar) => {
    const { modulo } = nuevoModulo();
    const ajena = modulo.registrarSolicitud(HERNAN, 'pance', peticion());

    expect(() => operar(modulo, ajena.id)).toThrow(new NoEncontrado());
    expect(() => operar(modulo, 'solicitud-inventada')).toThrow(new NoEncontrado());

    expect(modulo.solicitudesDe(HERNAN, 'pance')).toEqual([ajena]);
  });

  it.each(['admin-inventado', ''])('un administrador inexistente (%j) no opera sobre una solicitud real ni lista nada', (admin) => {
    const { modulo } = nuevoModulo();
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(() => modulo.ponerEnTramite(admin, id)).toThrow(new NoEncontrado());
    expect(() => modulo.responder(admin, id, 'Respuesta')).toThrow(new NoEncontrado());
    expect(() => modulo.solicitudesDe(admin)).toThrow(new NoEncontrado());

    expect(modulo.solicitudesDe(GLORIA)).toMatchObject([{ id, estado: 'Recibida' }]);
  });

  it('"no encontrado" gana a transición inválida y a dato inválido', () => {
    const { modulo } = nuevoModulo();
    const ajena = modulo.registrarSolicitud(HERNAN, 'pance', peticion());
    modulo.responder(HERNAN, ajena.id, 'Respuesta de Hernán');

    expect(() => modulo.responder(GLORIA, ajena.id, 'Otra')).toThrow(new NoEncontrado());
    expect(() => modulo.responder(GLORIA, ajena.id, '  ')).toThrow(new NoEncontrado());
    expect(() => modulo.registrarSolicitud(GLORIA, 'pance', peticion({ tipo: 'Otro' }))).toThrow(new NoEncontrado());
    expect(() => modulo.configurarPlazo(GLORIA, 'pance', 0)).toThrow(new NoEncontrado());
  });

  it('cada administrador ve solo lo suyo, aunque los conjuntos se llamen igual', () => {
    const { modulo } = nuevoModulo();
    const a = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    const b = modulo.registrarSolicitud(GLORIA, 'lili', peticion());
    const c = modulo.registrarSolicitud(HERNAN, 'almendros-hernan', peticion());

    expect(modulo.solicitudesDe(GLORIA).map((s) => s.id).sort()).toEqual([a.id, b.id].sort());
    expect(modulo.solicitudesDe(GLORIA, 'lili').map((s) => s.id)).toEqual([b.id]);
    expect(modulo.solicitudesDe(HERNAN).map((s) => s.id)).toEqual([c.id]);
  });
});
