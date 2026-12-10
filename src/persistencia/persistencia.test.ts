import { describe, expect, it, beforeEach } from 'vitest';
import { crearPersistencia } from './persistencia.js';
import type { Tarea } from '../tareas-operativas/tipos.js';
import type { Contacto } from '../contactos/tipos.js';

// Todas las pruebas usan :memory: → base limpia en cada it
function nuevaBase() {
  return crearPersistencia({ ruta: ':memory:' });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const tarea = (parcial: Partial<Tarea> = {}): Tarea => ({
  id: 'tarea-1',
  conjuntoId: 'almendros-gloria',
  zona: 'Torre 2',
  categoria: 'plomería',
  descripcion: 'Fuga en el baño',
  estado: 'Reportada',
  reportes: [{ zona: 'Torre 2', descripcion: 'Fuga', reportante: { nombre: 'Marta', telefono: '+573001112233' } }],
  motivosRojo: [],
  ...parcial,
});

const contacto = (parcial: Partial<Contacto> = {}): Contacto => ({
  nombre: 'Marta Gómez',
  telefono: '+573001112233',
  papel: 'residente',
  conjuntoId: 'almendros-gloria',
  torre: 'Torre 2',
  apartamento: '201',
  ...parcial,
});

// ---------------------------------------------------------------------------
// Tareas
// ---------------------------------------------------------------------------

describe('Persistencia de tareas', () => {
  it('guarda una tarea y la recupera por id', () => {
    const db = nuevaBase();
    const t = tarea();

    db.tareas.guardar(t);
    const recuperada = db.tareas.porId(t.id);

    expect(recuperada).toEqual(t);
  });

  it('actualiza una tarea existente', () => {
    const db = nuevaBase();
    db.tareas.guardar(tarea());

    db.tareas.guardar(tarea({ estado: 'Asignada', proveedor: { nombre: 'Rengifo', telefono: '+573157778899' } }));

    expect(db.tareas.porId('tarea-1')?.estado).toBe('Asignada');
    expect(db.tareas.porId('tarea-1')?.proveedor?.nombre).toBe('Rengifo');
  });

  it('lista tareas por conjunto', () => {
    const db = nuevaBase();
    db.tareas.guardar(tarea({ id: 'tarea-1', conjuntoId: 'almendros-gloria' }));
    db.tareas.guardar(tarea({ id: 'tarea-2', conjuntoId: 'almendros-gloria' }));
    db.tareas.guardar(tarea({ id: 'tarea-3', conjuntoId: 'pance' }));

    const lista = db.tareas.porConjunto('almendros-gloria');

    expect(lista).toHaveLength(2);
    expect(lista.map((t) => t.id).sort()).toEqual(['tarea-1', 'tarea-2']);
  });

  it('lista tareas por varios conjuntos', () => {
    const db = nuevaBase();
    db.tareas.guardar(tarea({ id: 'tarea-1', conjuntoId: 'almendros-gloria' }));
    db.tareas.guardar(tarea({ id: 'tarea-2', conjuntoId: 'lili' }));
    db.tareas.guardar(tarea({ id: 'tarea-3', conjuntoId: 'pance' }));

    const lista = db.tareas.porConjuntos(['almendros-gloria', 'lili']);

    expect(lista).toHaveLength(2);
    expect(lista.map((t) => t.id).sort()).toEqual(['tarea-1', 'tarea-2']);
  });

  it('devuelve null para un id inexistente', () => {
    const db = nuevaBase();

    expect(db.tareas.porId('no-existe')).toBeNull();
  });

  it('persiste reportes con sus datos completos', () => {
    const db = nuevaBase();
    const t = tarea({
      reportes: [
        { zona: 'Torre 2', descripcion: 'Fuga', reportante: { nombre: 'Marta', telefono: '+573001112233' } },
        { zona: 'Torre 2', descripcion: 'Sale agua', reportante: { nombre: 'Jairo', telefono: '+573004445566' } },
      ],
    });

    db.tareas.guardar(t);
    const recuperada = db.tareas.porId(t.id);

    expect(recuperada?.reportes).toHaveLength(2);
    expect(recuperada?.reportes[1]?.reportante.nombre).toBe('Jairo');
  });

  it('persiste motivosRojo', () => {
    const db = nuevaBase();
    db.tareas.guardar(tarea({ motivosRojo: ['no quedó bien'] }));

    expect(db.tareas.porId('tarea-1')?.motivosRojo).toEqual(['no quedó bien']);
  });
});

// ---------------------------------------------------------------------------
// Contactos
// ---------------------------------------------------------------------------

describe('Persistencia de contactos', () => {
  it('guarda un contacto y lo recupera por conjunto y teléfono', () => {
    const db = nuevaBase();
    const c = contacto();

    db.contactos.guardar(c);
    const recuperado = db.contactos.porTelefono('almendros-gloria', '+573001112233');

    expect(recuperado).toEqual(c);
  });

  it('actualiza un contacto existente', () => {
    const db = nuevaBase();
    db.contactos.guardar(contacto());

    db.contactos.guardar(contacto({ nombre: 'Marta Actualizada' }));

    expect(db.contactos.porTelefono('almendros-gloria', '+573001112233')?.nombre).toBe('Marta Actualizada');
  });

  it('lista contactos por conjunto', () => {
    const db = nuevaBase();
    db.contactos.guardar(contacto({ nombre: 'Marta', telefono: '+573001112233', conjuntoId: 'almendros-gloria' }));
    db.contactos.guardar(contacto({ nombre: 'Jairo', telefono: '+573004445566', conjuntoId: 'almendros-gloria' }));
    db.contactos.guardar(contacto({ nombre: 'Pedro', telefono: '+573009990000', conjuntoId: 'pance' }));

    const lista = db.contactos.porConjunto('almendros-gloria');

    expect(lista).toHaveLength(2);
    expect(lista.map((c) => c.nombre).sort()).toEqual(['Jairo', 'Marta']);
  });

  it('devuelve null para un teléfono inexistente', () => {
    const db = nuevaBase();

    expect(db.contactos.porTelefono('almendros-gloria', '+573009990000')).toBeNull();
  });

  it('mismo teléfono en conjuntos distintos son registros distintos', () => {
    const db = nuevaBase();
    db.contactos.guardar(contacto({ conjuntoId: 'almendros-gloria', nombre: 'Marta Almendros' }));
    db.contactos.guardar(contacto({ conjuntoId: 'lili', nombre: 'Marta Lili' }));

    expect(db.contactos.porTelefono('almendros-gloria', '+573001112233')?.nombre).toBe('Marta Almendros');
    expect(db.contactos.porTelefono('lili', '+573001112233')?.nombre).toBe('Marta Lili');
  });

  it('persiste campos opcionales torre y apartamento', () => {
    const db = nuevaBase();
    db.contactos.guardar(contacto({ torre: 'Torre 3', apartamento: '301' }));

    const recuperado = db.contactos.porTelefono('almendros-gloria', '+573001112233');

    expect(recuperado?.torre).toBe('Torre 3');
    expect(recuperado?.apartamento).toBe('301');
  });

  it('contacto sin torre ni apartamento no tiene esos campos', () => {
    const db = nuevaBase();
    db.contactos.guardar(contacto({ nombre: 'Jairo', papel: 'guarda', torre: undefined, apartamento: undefined }));

    const recuperado = db.contactos.porTelefono('almendros-gloria', '+573001112233');

    expect(recuperado?.torre).toBeUndefined();
    expect(recuperado?.apartamento).toBeUndefined();
  });
});
