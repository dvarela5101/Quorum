import Database from 'better-sqlite3';
import type { Tarea } from '../tareas-operativas/tipos.js';
import type { Contacto } from '../contactos/tipos.js';

export interface ConfiguracionPersistencia {
  /** Ruta al archivo SQLite. Usar ':memory:' en pruebas. */
  ruta: string;
}

export function crearPersistencia({ ruta }: ConfiguracionPersistencia) {
  const db = new Database(ruta);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  inicializar(db);

  return {
    tareas: crearRepoTareas(db),
    contactos: crearRepoContactos(db),
    cerrar: () => db.close(),
  };
}

// ---------------------------------------------------------------------------
// Esquema
// ---------------------------------------------------------------------------

function inicializar(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tareas (
      id           TEXT PRIMARY KEY,
      conjunto_id  TEXT NOT NULL,
      zona         TEXT NOT NULL,
      categoria    TEXT NOT NULL,
      descripcion  TEXT NOT NULL,
      estado       TEXT NOT NULL,
      proveedor    TEXT,          -- JSON { nombre, telefono } | null
      fecha_visita TEXT,
      foto         TEXT,
      reportes     TEXT NOT NULL, -- JSON Reporte[]
      motivos_rojo TEXT NOT NULL  -- JSON string[]
    );

    CREATE TABLE IF NOT EXISTS contactos (
      conjunto_id  TEXT NOT NULL,
      telefono     TEXT NOT NULL,
      nombre       TEXT NOT NULL,
      papel        TEXT NOT NULL,
      torre        TEXT,
      apartamento  TEXT,
      PRIMARY KEY (conjunto_id, telefono)
    );
  `);
}

// ---------------------------------------------------------------------------
// Repositorio de tareas
// ---------------------------------------------------------------------------

function crearRepoTareas(db: Database.Database) {
  const upsert = db.prepare<[string, string, string, string, string, string, string | null, string | null, string | null, string, string]>(`
    INSERT INTO tareas (id, conjunto_id, zona, categoria, descripcion, estado, proveedor, fecha_visita, foto, reportes, motivos_rojo)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      zona         = excluded.zona,
      categoria    = excluded.categoria,
      descripcion  = excluded.descripcion,
      estado       = excluded.estado,
      proveedor    = excluded.proveedor,
      fecha_visita = excluded.fecha_visita,
      foto         = excluded.foto,
      reportes     = excluded.reportes,
      motivos_rojo = excluded.motivos_rojo
  `);

  const selectPorId = db.prepare<[string]>('SELECT * FROM tareas WHERE id = ?');
  const selectPorConjunto = db.prepare<[string]>('SELECT * FROM tareas WHERE conjunto_id = ?');

  return {
    guardar(tarea: Tarea): void {
      upsert.run(
        tarea.id,
        tarea.conjuntoId,
        tarea.zona,
        tarea.categoria,
        tarea.descripcion,
        tarea.estado,
        tarea.proveedor ? JSON.stringify(tarea.proveedor) : null,
        tarea.fechaVisita ?? null,
        tarea.foto ?? null,
        JSON.stringify(tarea.reportes),
        JSON.stringify(tarea.motivosRojo),
      );
    },

    porId(id: string): Tarea | null {
      const fila = selectPorId.get(id) as FilaTarea | undefined;
      return fila ? filaATarea(fila) : null;
    },

    porConjunto(conjuntoId: string): Tarea[] {
      return (selectPorConjunto.all(conjuntoId) as FilaTarea[]).map(filaATarea);
    },

    porConjuntos(conjuntoIds: string[]): Tarea[] {
      if (conjuntoIds.length === 0) return [];
      const placeholders = conjuntoIds.map(() => '?').join(', ');
      const stmt = db.prepare<string[]>(`SELECT * FROM tareas WHERE conjunto_id IN (${placeholders})`);
      return (stmt.all(...conjuntoIds) as FilaTarea[]).map(filaATarea);
    },
  };
}

interface FilaTarea {
  id: string;
  conjunto_id: string;
  zona: string;
  categoria: string;
  descripcion: string;
  estado: string;
  proveedor: string | null;
  fecha_visita: string | null;
  foto: string | null;
  reportes: string;
  motivos_rojo: string;
}

function filaATarea(fila: FilaTarea): Tarea {
  return {
    id: fila.id,
    conjuntoId: fila.conjunto_id,
    zona: fila.zona,
    categoria: fila.categoria as Tarea['categoria'],
    descripcion: fila.descripcion,
    estado: fila.estado as Tarea['estado'],
    ...(fila.proveedor ? { proveedor: JSON.parse(fila.proveedor) } : {}),
    ...(fila.fecha_visita ? { fechaVisita: fila.fecha_visita } : {}),
    ...(fila.foto ? { foto: fila.foto } : {}),
    reportes: JSON.parse(fila.reportes),
    motivosRojo: JSON.parse(fila.motivos_rojo),
  };
}

// ---------------------------------------------------------------------------
// Repositorio de contactos
// ---------------------------------------------------------------------------

function crearRepoContactos(db: Database.Database) {
  const upsert = db.prepare<[string, string, string, string, string | null, string | null]>(`
    INSERT INTO contactos (conjunto_id, telefono, nombre, papel, torre, apartamento)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(conjunto_id, telefono) DO UPDATE SET
      nombre      = excluded.nombre,
      papel       = excluded.papel,
      torre       = excluded.torre,
      apartamento = excluded.apartamento
  `);

  const selectPorTelefono = db.prepare<[string, string]>(
    'SELECT * FROM contactos WHERE conjunto_id = ? AND telefono = ?',
  );
  const selectPorConjunto = db.prepare<[string]>('SELECT * FROM contactos WHERE conjunto_id = ?');

  return {
    guardar(contacto: Contacto): void {
      upsert.run(
        contacto.conjuntoId,
        contacto.telefono,
        contacto.nombre,
        contacto.papel,
        contacto.torre ?? null,
        contacto.apartamento ?? null,
      );
    },

    porTelefono(conjuntoId: string, telefono: string): Contacto | null {
      const fila = selectPorTelefono.get(conjuntoId, telefono) as FilaContacto | undefined;
      return fila ? filaAContacto(fila) : null;
    },

    porConjunto(conjuntoId: string): Contacto[] {
      return (selectPorConjunto.all(conjuntoId) as FilaContacto[]).map(filaAContacto);
    },
  };
}

interface FilaContacto {
  conjunto_id: string;
  telefono: string;
  nombre: string;
  papel: string;
  torre: string | null;
  apartamento: string | null;
}

function filaAContacto(fila: FilaContacto): Contacto {
  return {
    conjuntoId: fila.conjunto_id,
    telefono: fila.telefono,
    nombre: fila.nombre,
    papel: fila.papel as Contacto['papel'],
    ...(fila.torre ? { torre: fila.torre } : {}),
    ...(fila.apartamento ? { apartamento: fila.apartamento } : {}),
  };
}
