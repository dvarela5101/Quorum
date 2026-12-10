import { describe, expect, it } from 'vitest';
import { GLORIA } from '../apoyo/datos-de-prueba.js';
import { ALMENDROS, PREPARAR, conObra } from '../apoyo/datos-de-obras.js';
import { ADICIONAL } from '../apoyo/datos-de-plata.js';

describe('Recorrido 002b + 002c: plata y colores en la misma obra', () => {
  it('la lista de obras trae a la vez lo cobrado, lo que falta, el adicional pendiente y el color con su motivo', () => {
    const { modulo, reloj, obra } = conObra();
    modulo.agregarHito(GLORIA, obra.id, PREPARAR);
    modulo.registrarCobro(GLORIA, obra.id, { monto: 15_000_000, fecha: '2026-12-10' });
    modulo.registrarCobroAdicional(GLORIA, obra.id, ADICIONAL);

    reloj.mover('2026-12-19T00:00-05:00');
    const vista = modulo.obrasDe(GLORIA, ALMENDROS)[0]!;

    expect(vista).toMatchObject({
      cobrado: 15_000_000,
      porCobrar: 33_000_000,
      adicionalesPendientes: [expect.objectContaining({ monto: 6_500_000 })],
      color: 'Amarillo',
      motivosColor: ['hito atrasado: Preparar fachada'],
    });
  });
});
