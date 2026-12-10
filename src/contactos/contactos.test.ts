import { describe, expect, it } from 'vitest';
import { DatoInvalido, NoEncontrado } from '../tareas-operativas/errores.js';
import { crearContactos } from './contactos.js';
import type { Contacto } from './tipos.js';

const conjuntos = () => [
  { id: 'almendros-gloria', nombre: 'Los Almendros', administradorId: 'gloria' },
  { id: 'lili', nombre: 'Bosques del Lili', administradorId: 'gloria' },
  { id: 'pance', nombre: 'Torres de Pance', administradorId: 'hernan' },
];

function nuevoModulo() {
  return crearContactos({ conjuntos: conjuntos() });
}

const marta: Omit<Contacto, 'telefono'> & { telefono: string } = {
  nombre: 'Marta Gómez',
  telefono: '3001112233',
  papel: 'residente',
  conjuntoId: 'almendros-gloria',
  torre: 'Torre 2',
  apartamento: '201',
};

const jairo: Omit<Contacto, 'telefono'> & { telefono: string } = {
  nombre: 'Jairo Pérez',
  telefono: '3004445566',
  papel: 'guarda',
  conjuntoId: 'almendros-gloria',
};

describe('Agregar contacto', () => {
  it('agrega un contacto válido y lo devuelve con teléfono normalizado', () => {
    const m = nuevoModulo();

    const resultado = m.agregar('gloria', marta);

    expect(resultado).toMatchObject({
      nombre: 'Marta Gómez',
      telefono: '+573001112233',
      papel: 'residente',
      conjuntoId: 'almendros-gloria',
      torre: 'Torre 2',
      apartamento: '201',
    });
  });

  it('rechaza teléfono inválido', () => {
    const m = nuevoModulo();

    expect(() => m.agregar('gloria', { ...marta, telefono: 'no-es-un-numero' })).toThrow(DatoInvalido);
  });

  it('rechaza nombre vacío', () => {
    const m = nuevoModulo();

    expect(() => m.agregar('gloria', { ...marta, nombre: '   ' })).toThrow(DatoInvalido);
  });

  it('rechaza conjunto que no pertenece al administrador', () => {
    const m = nuevoModulo();

    expect(() => m.agregar('gloria', { ...marta, conjuntoId: 'pance' })).toThrow(NoEncontrado);
  });

  it('rechaza conjunto inexistente', () => {
    const m = nuevoModulo();

    expect(() => m.agregar('gloria', { ...marta, conjuntoId: 'no-existe' })).toThrow(NoEncontrado);
  });

  it('un contacto con el mismo teléfono en el mismo conjunto reemplaza al anterior', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);

    const actualizado = m.agregar('gloria', { ...marta, nombre: 'Marta Actualizada' });

    expect(actualizado.nombre).toBe('Marta Actualizada');
    expect(m.listar('gloria', 'almendros-gloria')).toHaveLength(1);
  });
});

describe('Buscar contacto', () => {
  it('devuelve el contacto cuando el teléfono está en la base', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);

    const resultado = m.buscar('almendros-gloria', '+573001112233');

    expect(resultado?.nombre).toBe('Marta Gómez');
  });

  it('normaliza el teléfono al buscar', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);

    // Guardado como 3001112233, buscado como +573001112233
    const resultado = m.buscar('almendros-gloria', '3001112233');

    expect(resultado?.nombre).toBe('Marta Gómez');
  });

  it('devuelve null cuando el teléfono no está en la base', () => {
    const m = nuevoModulo();

    const resultado = m.buscar('almendros-gloria', '+573009990000');

    expect(resultado).toBeNull();
  });

  it('mismo teléfono en conjuntos distintos devuelve el del conjunto correcto', () => {
    const m = nuevoModulo();
    m.agregar('gloria', { ...marta, conjuntoId: 'almendros-gloria', nombre: 'Marta en Almendros' });
    m.agregar('gloria', { ...marta, conjuntoId: 'lili', nombre: 'Marta en Lili' });

    expect(m.buscar('almendros-gloria', marta.telefono)?.nombre).toBe('Marta en Almendros');
    expect(m.buscar('lili', marta.telefono)?.nombre).toBe('Marta en Lili');
  });

  it('devuelve null para un conjunto inexistente sin lanzar error', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);

    const resultado = m.buscar('no-existe', marta.telefono);

    expect(resultado).toBeNull();
  });
});

describe('Listar contactos', () => {
  it('devuelve todos los contactos del administrador', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);
    m.agregar('gloria', jairo);

    const lista = m.listar('gloria');

    expect(lista).toHaveLength(2);
    expect(lista.map((c) => c.nombre).sort()).toEqual(['Jairo Pérez', 'Marta Gómez']);
  });

  it('filtra por conjunto cuando se pasa conjuntoId', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta); // almendros-gloria
    m.agregar('gloria', { ...jairo, conjuntoId: 'lili' });

    const lista = m.listar('gloria', 'almendros-gloria');

    expect(lista).toHaveLength(1);
    expect(lista[0]?.nombre).toBe('Marta Gómez');
  });

  it('no devuelve contactos de otro administrador', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);
    m.agregar('hernan', { ...marta, conjuntoId: 'pance' });

    expect(m.listar('gloria')).toHaveLength(1);
    expect(m.listar('hernan')).toHaveLength(1);
  });

  it('lanzar NoEncontrado si el conjuntoId no es del administrador', () => {
    const m = nuevoModulo();

    expect(() => m.listar('gloria', 'pance')).toThrow(NoEncontrado);
  });

  it('devuelve copias: modificar el resultado no afecta la base', () => {
    const m = nuevoModulo();
    m.agregar('gloria', marta);

    const lista = m.listar('gloria');
    lista[0]!.nombre = 'Nombre Modificado';

    expect(m.listar('gloria')[0]?.nombre).toBe('Marta Gómez');
  });
});
