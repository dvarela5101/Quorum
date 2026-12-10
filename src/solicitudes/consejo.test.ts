import { describe, expect, it } from 'vitest';
import { GLORIA, HERNAN } from '../../tests/apoyo/datos-de-prueba.js';
import { JAIRO, MARTA, nuevoModulo, peticion } from '../../tests/apoyo/datos-de-solicitudes.js';
import { NoEncontrado } from './errores.js';

const ALMENDROS = 'almendros-gloria';
const DE_JAIRO = () => peticion({ residente: { ...JAIRO } });

const conMartaMarcada = (hora?: string) => {
  const contexto = nuevoModulo(hora);
  contexto.modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
  return contexto;
};

describe('vista para el consejo', () => {
  it('la vista para el consejo tiene solo número, tipo, estado y fechas de llegada y respuesta', () => {
    const { modulo, reloj } = conMartaMarcada();
    const deMarta = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-11T09:00-05:00');
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion({ tipo: 'Queja o reclamo', residente: { ...JAIRO } }));
    reloj.mover('2026-12-14T10:00-05:00');
    modulo.responder(GLORIA, deMarta.id, 'Listo');

    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS)).toStrictEqual([
      { numero: '2026-001', tipo: 'Petición', estado: 'Respondida', llegoEl: '2026-12-10', respondidoEl: '2026-12-14' },
      { numero: '2026-002', tipo: 'Queja o reclamo', estado: 'Recibida', llegoEl: '2026-12-11' },
    ]);
    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.numero)).toEqual(['2026-002', '2026-001']);
  });

  it('la vista va en orden de llegada aunque la lista del administrador ponga primero al prioritario', () => {
    const { modulo, reloj } = nuevoModulo();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    modulo.marcarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    reloj.mover('2026-12-11T09:00-05:00');
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());

    expect(modulo.solicitudesDe(GLORIA, ALMENDROS).map((s) => s.numero)).toEqual(['2026-002', '2026-001']);
    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS).map((e) => e.numero)).toEqual(['2026-001', '2026-002']);
  });

  it('la vista va por hora de llegada aunque el reloj vuelva atrás, y solo trae el conjunto pedido', () => {
    const { modulo, reloj } = nuevoModulo('2026-12-11T09:00-05:00');
    modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());
    reloj.mover('2026-12-10T09:00-05:00');
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.registrarSolicitud(GLORIA, 'lili', peticion());
    modulo.registrarSolicitud(HERNAN, 'almendros-hernan', peticion());

    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS).map((e) => [e.numero, e.llegoEl])).toEqual([
      ['2026-002', '2026-12-10'],
      ['2026-001', '2026-12-11'],
    ]);
    expect(modulo.vistaParaElConsejo(GLORIA, 'lili')).toHaveLength(1);
  });

  it('las fechas de la vista para el consejo son las de Cali, no las de UTC', () => {
    const { modulo, reloj } = nuevoModulo('2026-12-10T23:30-05:00');
    const { id } = modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    reloj.mover('2026-12-14T23:30-05:00');
    modulo.responder(GLORIA, id, 'Listo');

    expect(modulo.vistaParaElConsejo(GLORIA, ALMENDROS)).toMatchObject([{ llegoEl: '2026-12-10', respondidoEl: '2026-12-14' }]);
  });

  it('nada de la vista para el consejo delata la marca', () => {
    const { modulo } = conMartaMarcada();
    modulo.registrarSolicitud(GLORIA, ALMENDROS, peticion());
    modulo.registrarSolicitud(GLORIA, ALMENDROS, DE_JAIRO());

    const antes = modulo.vistaParaElConsejo(GLORIA, ALMENDROS);
    modulo.quitarPrioritario(GLORIA, ALMENDROS, MARTA.telefono);
    const despues = modulo.vistaParaElConsejo(GLORIA, ALMENDROS);

    expect(antes).toHaveLength(2);
    expect({ ...antes[0]!, numero: '' }).toStrictEqual({ ...antes[1]!, numero: '' });
    expect(despues).toStrictEqual(antes);
    expect(JSON.stringify(antes)).not.toMatch(/prioritari|fechaRespuesta|2026-12-14/i);
  });

  it('la vista para el consejo de un conjunto ajeno se rechaza', () => {
    const { modulo } = nuevoModulo();
    modulo.registrarSolicitud(HERNAN, 'pance', peticion());

    expect(() => modulo.vistaParaElConsejo(GLORIA, 'pance')).toThrow(new NoEncontrado());
    expect(() => modulo.vistaParaElConsejo(GLORIA, 'conjunto-inventado')).toThrow(new NoEncontrado());
    expect(() => modulo.vistaParaElConsejo('admin-inventado', ALMENDROS)).toThrow(new NoEncontrado());
    expect(() => modulo.vistaParaElConsejo('', ALMENDROS)).toThrow(new NoEncontrado());
  });
});
