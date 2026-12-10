import { describe, expect, it } from 'vitest';
import { crearRelojFalso } from './reloj-falso.js';

describe('Configuración de las pruebas', () => {
  it('el reloj falso no acepta horas sin desfase (debe fallar)', () => {
    expect(() => crearRelojFalso('2026-12-07T09:00')).toThrow();
    const reloj = crearRelojFalso('2026-12-07T09:00-05:00');
    expect(reloj.ahora().toISOString()).toBe('2026-12-07T14:00:00.000Z');
    expect(() => reloj.mover('2026-12-07T09:00')).toThrow();
    expect(reloj.ahora().toISOString()).toBe('2026-12-07T14:00:00.000Z');
    reloj.mover('2026-12-08T10:00-05:00');
    expect(reloj.ahora().toISOString()).toBe('2026-12-08T15:00:00.000Z');
  });
});
