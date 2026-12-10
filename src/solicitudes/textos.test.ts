import { describe, expect, it } from 'vitest';
import { fechaEnPalabras } from './textos.js';

describe('textos para el residente', () => {
  it.each([
    ['2026-12-14', 'el lunes 14 de diciembre'],
    ['2026-12-15', 'el martes 15 de diciembre'],
    ['2026-12-16', 'el miércoles 16 de diciembre'],
    ['2026-12-17', 'el jueves 17 de diciembre'],
    ['2026-12-18', 'el viernes 18 de diciembre'],
    ['2026-12-19', 'el sábado 19 de diciembre'],
    ['2026-12-20', 'el domingo 20 de diciembre'],
  ])('la fecha en palabras dice bien los siete días de la semana: %s', (fecha, texto) => {
    expect(fechaEnPalabras(fecha, 2026)).toBe(texto);
  });

  it.each([
    ['2026-01-15', 'el jueves 15 de enero'],
    ['2026-02-15', 'el domingo 15 de febrero'],
    ['2026-03-15', 'el domingo 15 de marzo'],
    ['2026-04-15', 'el miércoles 15 de abril'],
    ['2026-05-15', 'el viernes 15 de mayo'],
    ['2026-06-15', 'el lunes 15 de junio'],
    ['2026-07-15', 'el miércoles 15 de julio'],
    ['2026-08-15', 'el sábado 15 de agosto'],
    ['2026-09-15', 'el martes 15 de septiembre'],
    ['2026-10-15', 'el jueves 15 de octubre'],
    ['2026-11-15', 'el domingo 15 de noviembre'],
    ['2026-12-15', 'el martes 15 de diciembre'],
  ])('la fecha en palabras dice bien los doce meses: %s', (fecha, texto) => {
    expect(fechaEnPalabras(fecha, 2026)).toBe(texto);
  });

  it('el año solo aparece si cambia respecto al de llegada', () => {
    expect(fechaEnPalabras('2027-01-06', 2026)).toBe('el miércoles 6 de enero de 2027');
    expect(fechaEnPalabras('2027-01-06', 2027)).toBe('el miércoles 6 de enero');
  });
});
