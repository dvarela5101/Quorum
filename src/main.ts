/**
 * Punto de entrada de Quorum.
 * Levanta el servidor HTTP con persistencia SQLite y clasificador de IA.
 *
 * Variables de entorno:
 *   PORT                  Puerto HTTP (default: 3000)
 *   DATABASE_PATH         Ruta al archivo SQLite (default: quorum.db)
 *   OPENROUTER_API_KEY    Clave de OpenRouter para el clasificador de IA
 *   OPENROUTER_MODEL      Modelo a usar (default: nvidia/nemotron-3.5-lightning:free)
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
cargarEnv();

import { crearTareasOperativas } from './tareas-operativas/tareas-operativas.js';
import { crearContactos } from './contactos/contactos.js';
import { crearPersistencia } from './persistencia/persistencia.js';
import { crearClasificadorIA } from './whatsapp-entrada/clasificar-ia.js';
import { clasificadorPorPalabrasClave } from './whatsapp-entrada/clasificar.js';
import { crearReceptor } from './whatsapp-entrada/receptor.js';
import { crearServidor } from './servidor/servidor.js';
import { relojDelSistema } from './reloj.js';

// ---------------------------------------------------------------------------
// Configuración
// ---------------------------------------------------------------------------

const puerto = parseInt(process.env['PORT'] ?? '3000', 10);
const dbRuta = process.env['DATABASE_PATH'] ?? 'quorum.db';
const apiKey = process.env['OPENROUTER_API_KEY'];
const modelo = process.env['OPENROUTER_MODEL'];

// ---------------------------------------------------------------------------
// Conjuntos de ejemplo (en producción vendrán de la base de datos)
// ---------------------------------------------------------------------------

const conjuntos = [
  { id: 'almendros-gloria', nombre: 'Los Almendros', administradorId: 'gloria' },
  { id: 'lili', nombre: 'Bosques del Lili', administradorId: 'gloria' },
];

// ---------------------------------------------------------------------------
// Inicialización
// ---------------------------------------------------------------------------

const db = crearPersistencia({ ruta: dbRuta });

const modulo = crearTareasOperativas({
  reloj: relojDelSistema,
  conjuntos,
  proveedoresFijos: [
    { conjuntoId: 'almendros-gloria', categoria: 'plomería', proveedor: { nombre: 'Plomería Rengifo', telefono: '3157778899' } },
  ],
});

const contactos = crearContactos({ conjuntos });

const clasificador = apiKey
  ? crearClasificadorIA({ apiKey, modelo })
  : clasificadorPorPalabrasClave;

const receptor = crearReceptor({ modulo, clasificador, contactos });

const servidor = crearServidor({
  receptor,
  modulo,
  puerto,
  uiDir: resolve(process.cwd(), 'ui', 'dist'),
});

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------

const puertoReal = await servidor.escuchar();

console.log(`\n🏢  Quorum levantado en http://localhost:${puertoReal}`);
console.log(`🗄   Base de datos: ${dbRuta}`);
console.log(`🤖  Clasificador: ${apiKey ? `IA (${modelo ?? 'nvidia/nemotron-3.5-lightning:free'})` : 'palabras clave (sin OPENROUTER_API_KEY)'}`);
console.log(`\nEndpoints:`);
console.log(`  POST http://localhost:${puertoReal}/mensajes`);
console.log(`  GET  http://localhost:${puertoReal}/tareas/gloria`);
console.log(`  GET  http://localhost:${puertoReal}/tareas/gloria/almendros-gloria\n`);

// ---------------------------------------------------------------------------
// Helpers de entorno
// ---------------------------------------------------------------------------

function cargarEnv() {
  try {
    const ruta = resolve(process.cwd(), '.env');
    const lineas = readFileSync(ruta, 'utf-8').split('\n');
    for (const linea of lineas) {
      const limpia = linea.trim();
      if (!limpia || limpia.startsWith('#')) continue;
      const idx = limpia.indexOf('=');
      if (idx === -1) continue;
      const clave = limpia.slice(0, idx).trim();
      const valor = limpia.slice(idx + 1).trim();
      if (clave) process.env[clave] ??= valor;
    }
  } catch { /* sin .env está bien */ }
}
