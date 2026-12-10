import { describe, expect, it } from 'vitest';
import { DatoInvalido, NoEncontrado } from '../../src/obras/errores.js';
import { GLORIA, HERNAN } from '../apoyo/datos-de-prueba.js';
import { ALMENDROS, nuevoModulo, obraDeEjemplo } from '../apoyo/datos-de-obras.js';
import { ADICIONAL } from '../apoyo/datos-de-plata.js';

describe('Recorrido 002c: la plata de una obra', () => {
  it('Gloria cobra, aprueba un imprevisto, termina la obra y todavía cobra el saldo', () => {
    const { reloj, modulo } = nuevoModulo('2026-12-11T09:00-05:00');
    const obra = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());
    modulo.registrarCobro(GLORIA, obra.id, { monto: 15_000_000, fecha: '2026-12-11' });
    reloj.mover('2026-12-18T09:00-05:00');
    modulo.registrarCobro(GLORIA, obra.id, { monto: 20_000_000, fecha: '2026-12-18' });
    reloj.mover('2026-12-19T09:00-05:00');
    const conImprevisto = modulo.registrarCobroAdicional(GLORIA, obra.id, { ...ADICIONAL, fecha: '2026-12-19' });
    expect(conImprevisto).toMatchObject({ valorAprobado: 48_000_000, cobrado: 35_000_000 });

    const aprobado = modulo.resolverCobroAdicional(GLORIA, obra.id, conImprevisto.cobrosAdicionales[0]!.id, true);
    expect(aprobado).toMatchObject({ valorAprobado: 54_500_000, cobrado: 35_000_000, porCobrar: 19_500_000 });

    modulo.marcarTerminada(GLORIA, obra.id);
    reloj.mover('2026-12-21T09:00-05:00');
    const final = modulo.registrarCobro(GLORIA, obra.id, { monto: 19_500_000, fecha: '2026-12-21' });
    expect(final).toMatchObject({ estado: 'Terminada', cobrado: 54_500_000, porCobrar: 0 });
  });

  it('un cobro de más, un adicional rechazado, un cobro ajeno y un cobro anulado no mueven la plata como no deben', () => {
    const { modulo } = nuevoModulo();
    const obra = modulo.registrarObra(GLORIA, ALMENDROS, obraDeEjemplo());
    const ajena = modulo.registrarObra(HERNAN, 'pance', obraDeEjemplo());

    expect(() => modulo.registrarCobro(GLORIA, obra.id, { monto: 48_000_001, fecha: '2026-12-10' })).toThrow(DatoInvalido);
    const malo = modulo.registrarCobro(GLORIA, obra.id, { monto: 15_000_000, fecha: '2026-12-10' }).cobros[0]!.id;
    modulo.anularCobro(GLORIA, obra.id, malo);
    const conAdicional = modulo.registrarCobroAdicional(GLORIA, obra.id, ADICIONAL);
    const rechazado = modulo.resolverCobroAdicional(GLORIA, obra.id, conAdicional.cobrosAdicionales[0]!.id, false);
    expect(rechazado).toMatchObject({ valorAprobado: 48_000_000, cobrado: 0 });
    expect(() => modulo.registrarCobro(GLORIA, ajena.id, { monto: 1_000_000, fecha: '2026-12-10' })).toThrow(new NoEncontrado());
    expect(modulo.obrasDe(HERNAN, 'pance')[0]!.cobros).toEqual([]);
  });
});
