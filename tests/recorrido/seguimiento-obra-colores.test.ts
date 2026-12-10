import { describe, expect, it } from 'vitest';
import { GLORIA } from '../apoyo/datos-de-prueba.js';
import { ALMENDROS, PREPARAR, REMOVER, TERMINADA, conObra } from '../apoyo/datos-de-obras.js';

describe('Recorrido 002b: colores de una obra', () => {
  it('amarilla el 19 por "Preparar fachada", se quita al marcarlo y sale roja el 31', () => {
    const { modulo, reloj, obra } = conObra();
    for (const hito of [REMOVER, PREPARAR, TERMINADA]) modulo.agregarHito(GLORIA, obra.id, hito);
    const vista = () => modulo.obrasDe(GLORIA, ALMENDROS)[0]!;
    const preparar = vista().hitos[1]!.id;
    modulo.marcarHito(GLORIA, obra.id, vista().hitos[0]!.id);

    reloj.mover('2026-12-19T00:00-05:00');
    expect(vista().color).toBe('Amarillo');
    expect(vista().motivosColor).toEqual(['hito atrasado: Preparar fachada']);

    modulo.marcarHito(GLORIA, obra.id, preparar);
    expect(vista().color).toBeUndefined();

    reloj.mover('2026-12-31T00:00-05:00');
    expect(vista().color).toBe('Rojo');
  });

  it('un hito sin fecha meta no atrasa la obra aunque pasen semanas', () => {
    const { modulo, reloj, obra } = conObra();
    modulo.agregarHito(GLORIA, obra.id, REMOVER);
    modulo.cambiarCondiciones(GLORIA, obra.id, { fechaEntrega: '2027-06-30' });

    reloj.mover('2027-01-20T09:00-05:00');

    expect(modulo.obrasDe(GLORIA, ALMENDROS)[0]!.color).toBeUndefined();
  });
});
