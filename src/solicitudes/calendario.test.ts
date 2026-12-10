import { describe, expect, it } from 'vitest';
import { esDiaHabil, fechaDeRecibo, festivosDe, sumarDiasHabiles } from './calendario.js';

const FESTIVOS_2026 = [
  '2026-01-01', '2026-01-12', '2026-03-23', '2026-04-02', '2026-04-03', '2026-05-01',
  '2026-05-18', '2026-06-08', '2026-06-15', '2026-06-29', '2026-07-20', '2026-08-07',
  '2026-08-17', '2026-10-12', '2026-11-02', '2026-11-16', '2026-12-08', '2026-12-25',
];
const FESTIVOS_2027 = [
  '2027-01-01', '2027-01-11', '2027-03-22', '2027-03-25', '2027-03-26', '2027-05-01',
  '2027-05-10', '2027-05-31', '2027-06-07', '2027-07-05', '2027-07-20', '2027-08-07',
  '2027-08-16', '2027-10-18', '2027-11-01', '2027-11-15', '2027-12-08', '2027-12-25',
];

describe('calendario de Colombia', () => {
  it('los festivos de 2026 son los de la ley colombiana', () => {
    const festivos = festivosDe(2026);
    expect(festivos).toEqual(FESTIVOS_2026);
    expect(festivos).toContain('2026-10-12');
    expect(festivos).toContain('2026-11-02');
    expect(festivos).not.toContain('2026-11-01');
    expect(festivos).toContain('2026-08-17');
    expect(festivos).not.toContain('2026-08-15');
  });

  it('los festivos de 2027 son los de la ley colombiana, con Reyes corrido al lunes 11 de enero y Semana Santa', () => {
    const festivos = festivosDe(2027);
    expect(festivos).toEqual(FESTIVOS_2027);
    expect(festivos).not.toContain('2027-01-06');
    expect(festivos).toContain('2027-01-11');
    expect(festivos).toEqual(expect.arrayContaining(['2027-03-25', '2027-03-26', '2027-05-10', '2027-05-31', '2027-06-07']));
  });

  it('dos festivos que caen el mismo día cuentan una sola vez', () => {
    const f2025 = festivosDe(2025);
    expect(f2025).toHaveLength(17);
    expect(f2025).toEqual([...new Set(f2025)].sort());
    expect(f2025.filter((f) => f === '2025-06-30')).toHaveLength(1);
    expect(f2025).toEqual(expect.arrayContaining(['2025-06-02', '2025-06-23', '2025-06-30']));
    const f2038 = festivosDe(2038);
    expect(f2038).toHaveLength(17);
    expect(f2038).toEqual([...new Set(f2038)].sort());
    expect(f2038).toEqual(expect.arrayContaining(['2038-06-07', '2038-06-28', '2038-07-05']));
  });

  it('la Pascua se calcula bien en otros años', () => {
    const santos: Array<[number, string, string]> = [
      [2025, '2025-04-17', '2025-04-18'],
      [2028, '2028-04-13', '2028-04-14'],
      [2038, '2038-04-22', '2038-04-23'],
      [2049, '2049-04-15', '2049-04-16'],
      [2076, '2076-04-16', '2076-04-17'],
      [2000, '2000-04-20', '2000-04-21'],
      [2011, '2011-04-21', '2011-04-22'],
      [2019, '2019-04-18', '2019-04-19'],
      [2024, '2024-03-28', '2024-03-29'],
      [2029, '2029-03-29', '2029-03-30'],
      [2030, '2030-04-18', '2030-04-19'],
      [2031, '2031-04-10', '2031-04-11'],
      [2032, '2032-03-25', '2032-03-26'],
      [2033, '2033-04-14', '2033-04-15'],
      [2034, '2034-04-06', '2034-04-07'],
      [2035, '2035-03-22', '2035-03-23'],
    ];
    for (const [anio, jueves, viernes] of santos) {
      expect(festivosDe(anio)).toEqual(expect.arrayContaining([jueves, viernes]));
    }
  });

  it.each([
    ['2026-12-14', true, 'lunes normal'],
    ['2026-12-12', false, 'sábado'],
    ['2026-12-13', false, 'domingo'],
    ['2026-12-08', false, 'Inmaculada (martes)'],
    ['2026-12-24', true, 'víspera de Navidad, no es festivo'],
    ['2026-12-25', false, 'Navidad'],
    ['2026-10-12', false, 'festivo que cae en lunes, no se corre'],
    ['2027-01-06', true, 'Reyes ya no cae el 6'],
    ['2027-01-11', false, 'Reyes corrido al lunes'],
    ['2027-03-19', true, 'San José se corre al lunes 22'],
    ['2027-03-22', false, 'San José corrido'],
    ['2027-03-26', false, 'Viernes Santo'],
    ['2027-03-25', false, 'Jueves Santo'],
  ])('qué días son hábiles: %s es hábil=%s (%s)', (fecha, habil) => {
    expect(esDiaHabil(fecha)).toBe(habil);
  });

  it.each([
    ['2026-12-10', 3, '2026-12-15'],
    ['2026-12-07', 3, '2026-12-11'],
    ['2026-12-23', 3, '2026-12-29'],
    ['2026-12-31', 3, '2027-01-06'],
    ['2027-01-07', 3, '2027-01-13'],
    ['2027-03-23', 3, '2027-03-30'],
    ['2027-03-19', 1, '2027-03-23'],
    ['2026-12-11', 1, '2026-12-14'],
  ])('se suman días hábiles sin contar la fecha de partida: %s + %i = %s', (partida, dias, vence) => {
    expect(sumarDiasHabiles(partida, dias)).toBe(vence);
  });

  it.each([
    ['2026-12-10', '2026-12-10', '2026-12-15'],
    ['2026-12-12', '2026-12-14', '2026-12-17'],
    ['2026-12-13', '2026-12-14', '2026-12-17'],
    ['2026-12-08', '2026-12-09', '2026-12-14'],
    ['2026-12-25', '2026-12-28', '2026-12-31'],
    ['2027-01-01', '2027-01-04', '2027-01-07'],
    ['2027-01-09', '2027-01-12', '2027-01-15'],
    ['2027-03-25', '2027-03-29', '2027-04-01'],
  ])('una solicitud que llega en día no hábil se tiene por recibida el siguiente día hábil: %s', (llegada, recibo, vence) => {
    expect(fechaDeRecibo(llegada)).toBe(recibo);
    expect(sumarDiasHabiles(fechaDeRecibo(llegada), 3)).toBe(vence);
  });
});

describe('lo que devuelve festivosDe', () => {
  it('cambiar la lista devuelta no cambia el calendario', () => {
    const lista = festivosDe(2026);
    lista.pop();
    lista.push('2026-12-14');

    expect(festivosDe(2026)).toEqual(FESTIVOS_2026);
    expect(esDiaHabil('2026-12-25')).toBe(false);
    expect(esDiaHabil('2026-12-14')).toBe(true);
  });
});
