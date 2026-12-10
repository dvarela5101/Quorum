import { describe, expect, it } from 'vitest';
import { GLORIA } from '../../tests/apoyo/datos-de-prueba.js';
import { ALMENDROS, PREPARAR, REMOVER, conObra } from '../../tests/apoyo/datos-de-obras.js';
import { MOTIVO_ENTREGA, motivoHitoAtrasado } from './tipos.js';

/** Lo que ve Gloria al consultar la única obra de almendros-gloria. */
const vista = (modulo: ReturnType<typeof conObra>['modulo']) => modulo.obrasDe(GLORIA, ALMENDROS)[0]!;

const conPreparar = () => {
  const base = conObra();
  const hito = base.modulo.agregarHito(GLORIA, base.obra.id, PREPARAR).hitos[0]!;
  return { ...base, hito: hito.id };
};

describe('Colores', () => {
  it('un hito sin marcar pasa su fecha meta y la obra se pone amarilla', () => {
    const { modulo, reloj } = conPreparar();

    reloj.mover('2026-12-18T23:59-05:00');
    expect(vista(modulo).color).toBeUndefined();
    expect(vista(modulo).motivosColor).toEqual([]);

    reloj.mover('2026-12-19T00:00-05:00');
    expect(vista(modulo).color).toBe('Amarillo');
    expect(vista(modulo).motivosColor).toEqual([motivoHitoAtrasado('Preparar fachada')]);
    expect(motivoHitoAtrasado('Preparar fachada')).toBe('hito atrasado: Preparar fachada');
  });

  it('un hito sin fecha meta o ya listo nunca atrasa la obra, y una obra sin hitos nunca es amarilla', () => {
    const { modulo, reloj, obra, hito } = conPreparar();
    modulo.agregarHito(GLORIA, obra.id, REMOVER);
    modulo.marcarHito(GLORIA, obra.id, hito);
    const sinHitos = conObra();

    for (const hora of ['2026-12-21T09:00-05:00', '2027-01-31T09:00-05:00']) {
      reloj.mover(hora);
      sinHitos.reloj.mover(hora);
      if (hora.startsWith('2027')) {
        modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '2027-02-28' });
        sinHitos.modulo.cambiarCondiciones(GLORIA, sinHitos.obra.id, { fechaEntrega: '2027-02-28' });
      }
      expect(vista(modulo).color).toBeUndefined();
      expect(vista(sinHitos.modulo).color).toBeUndefined();
    }
  });

  it('marcar el hito atrasado quita el amarillo', () => {
    const { modulo, reloj, obra, hito } = conPreparar();
    reloj.mover('2026-12-19T09:00-05:00');
    expect(vista(modulo).color).toBe('Amarillo');

    modulo.marcarHito(GLORIA, obra.id, hito);

    expect(vista(modulo).color).toBeUndefined();
    expect(vista(modulo).motivosColor).toEqual([]);
  });

  it('la obra pasa la fecha de entrega y se pone roja', () => {
    const { modulo, reloj } = conObra();

    reloj.mover('2026-12-30T23:59-05:00');
    expect(vista(modulo).color).toBeUndefined();

    reloj.mover('2026-12-31T00:00-05:00');
    expect(vista(modulo).color).toBe('Rojo');
    expect(vista(modulo).motivosColor).toEqual([MOTIVO_ENTREGA]);
    expect(MOTIVO_ENTREGA).toBe('pasó la fecha de entrega');
  });

  it('una obra sin hitos también se pone roja al pasar la entrega', () => {
    const { modulo, reloj } = conObra();
    reloj.mover('2026-12-31T00:00-05:00');
    expect(vista(modulo).color).toBe('Rojo');
  });

  it('el rojo gana al amarillo', () => {
    const { modulo, reloj } = conPreparar();
    reloj.mover('2026-12-31T09:00-05:00');

    expect(vista(modulo).color).toBe('Rojo');
    expect(vista(modulo).motivosColor).toEqual([MOTIVO_ENTREGA, motivoHitoAtrasado('Preparar fachada')]);
  });

  it('cambiar las fechas saca la obra del color', () => {
    const { modulo, reloj, obra, hito } = conPreparar();
    reloj.mover('2026-12-31T09:00-05:00');
    expect(vista(modulo).color).toBe('Rojo');

    modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '2027-01-15' });
    expect(vista(modulo).color).toBe('Amarillo');

    modulo.ponerFechaMeta(GLORIA, obra.id, hito, '2027-01-05');
    expect(vista(modulo).color).toBeUndefined();
  });

  it('una obra Terminada no tiene color aunque haya pasado la entrega', () => {
    const { modulo, reloj, obra } = conPreparar();
    reloj.mover('2026-12-31T09:00-05:00');
    expect(vista(modulo).color).toBe('Rojo');

    modulo.marcarTerminada(GLORIA, obra.id);

    expect(vista(modulo).color).toBeUndefined();
    expect(vista(modulo).motivosColor).toEqual([]);
  });

  it('un hito que nace atrasado pone la obra amarilla en la misma consulta', () => {
    const { modulo, obra } = conObra();

    modulo.agregarHito(GLORIA, obra.id, { nombre: 'Revisión inicial', fechaMeta: '2026-12-01' });

    expect(vista(modulo).color).toBe('Amarillo');
    expect(vista(modulo).motivosColor).toEqual([motivoHitoAtrasado('Revisión inicial')]);
  });

  it('desmarcar un hito vencido devuelve el amarillo', () => {
    const { modulo, reloj, obra, hito } = conPreparar();
    reloj.mover('2026-12-17T10:00-05:00');
    modulo.marcarHito(GLORIA, obra.id, hito);
    reloj.mover('2026-12-19T09:00-05:00');
    expect(vista(modulo).color).toBeUndefined();

    modulo.desmarcarHito(GLORIA, obra.id, hito);

    expect(vista(modulo).color).toBe('Amarillo');
    expect(vista(modulo).motivosColor).toEqual([motivoHitoAtrasado('Preparar fachada')]);
  });
});
