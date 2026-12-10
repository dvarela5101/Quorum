import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { NoEncontrado } from '../tareas-operativas/errores.js';
import type { crearTareasOperativas } from '../tareas-operativas/tareas-operativas.js';
import type { crearReceptor } from '../whatsapp-entrada/receptor.js';

export interface ConfiguracionServidor {
  receptor: ReturnType<typeof crearReceptor>;
  modulo: ReturnType<typeof crearTareasOperativas>;
  puerto: number;
  /** Carpeta con la UI compilada. Si existe, se sirve como archivos estáticos. */
  uiDir?: string;
}

export function crearServidor({ receptor, modulo, puerto, uiDir }: ConfiguracionServidor) {
  const servidor = createServer((req, res) => manejar(req, res, receptor, modulo, uiDir));

  return {
    escuchar(): Promise<number> {
      return new Promise((resolve) => {
        servidor.listen(puerto, () => {
          const addr = servidor.address();
          const puertoReal = typeof addr === 'object' && addr ? addr.port : puerto;
          resolve(puertoReal);
        });
      });
    },

    cerrar(): Promise<void> {
      return new Promise((resolve, reject) => {
        servidor.close((err) => (err ? reject(err) : resolve()));
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Enrutador
// ---------------------------------------------------------------------------

async function manejar(
  req: IncomingMessage,
  res: ServerResponse,
  receptor: ReturnType<typeof crearReceptor>,
  modulo: ReturnType<typeof crearTareasOperativas>,
  uiDir?: string,
) {
  const metodo = req.method ?? 'GET';
  const ruta = (req.url ?? '/').split('?')[0]!;

  try {
    // POST /mensajes
    if (metodo === 'POST' && ruta === '/mensajes') {
      await manejarMensaje(req, res, receptor);
      return;
    }

    // GET /tareas/:adminId  y  GET /tareas/:adminId/:conjuntoId
    const matchTareas = ruta.match(/^\/tareas\/([^/]+)(?:\/([^/]+))?$/);
    if (metodo === 'GET' && matchTareas) {
      const adminId = decodeURIComponent(matchTareas[1]!);
      const conjuntoId = matchTareas[2] ? decodeURIComponent(matchTareas[2]) : undefined;
      manejarTareas(res, modulo, adminId, conjuntoId);
      return;
    }

    // Archivos estáticos de la UI (solo GET)
    if (metodo === 'GET' && uiDir) {
      const servido = servirEstatico(res, uiDir, ruta);
      if (servido) return;
    }

    json(res, 404, { error: 'Ruta no encontrada' });
  } catch (err) {
    if (err instanceof NoEncontrado) {
      json(res, 404, { error: 'No encontrado' });
    } else {
      json(res, 500, { error: 'Error interno' });
    }
  }
}

// ---------------------------------------------------------------------------
// Archivos estáticos
// ---------------------------------------------------------------------------

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.png':  'image/png',
};

function servirEstatico(res: ServerResponse, uiDir: string, ruta: string): boolean {
  // Raíz → index.html
  const rutaLimpia = ruta === '/' ? '/index.html' : ruta;
  const archivo = join(uiDir, rutaLimpia);

  if (!existsSync(archivo)) {
    // SPA fallback: cualquier ruta que no sea un asset vuelve a index.html
    const index = join(uiDir, 'index.html');
    if (!existsSync(index)) return false;
    const contenido = readFileSync(index);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(contenido);
    return true;
  }

  const ext = extname(archivo);
  const mime = MIME[ext] ?? 'application/octet-stream';
  const contenido = readFileSync(archivo);
  res.writeHead(200, { 'Content-Type': mime });
  res.end(contenido);
  return true;
}

// ---------------------------------------------------------------------------
// Handlers de API
// ---------------------------------------------------------------------------

async function manejarMensaje(
  req: IncomingMessage,
  res: ServerResponse,
  receptor: ReturnType<typeof crearReceptor>,
) {
  let body: unknown;
  try {
    body = await leerJSON(req);
  } catch {
    json(res, 400, { error: 'JSON inválido' });
    return;
  }

  if (!esMensajeValido(body)) {
    json(res, 400, { error: 'Faltan campos: telefono, texto, conjuntoId' });
    return;
  }

  const resultado = await receptor.procesar(body);
  const status = resultado.tipo === 'tarea' ? 201 : 200;
  json(res, status, resultado);
}

function manejarTareas(
  res: ServerResponse,
  modulo: ReturnType<typeof crearTareasOperativas>,
  adminId: string,
  conjuntoId?: string,
) {
  try {
    const tareas = modulo.tareasDe(adminId, conjuntoId);
    json(res, 200, tareas);
  } catch (err) {
    if (err instanceof NoEncontrado) {
      json(res, 404, { error: 'No encontrado' });
    } else {
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

function leerJSON(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(data)); }
      catch { reject(new Error('JSON inválido')); }
    });
    req.on('error', reject);
  });
}

interface MensajeEntrante {
  telefono: string;
  texto: string;
  conjuntoId: string;
}

function esMensajeValido(body: unknown): body is MensajeEntrante {
  if (typeof body !== 'object' || body === null) return false;
  const b = body as Record<string, unknown>;
  return typeof b['telefono'] === 'string' &&
    typeof b['texto'] === 'string' &&
    typeof b['conjuntoId'] === 'string';
}

function json(res: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(payload);
}
