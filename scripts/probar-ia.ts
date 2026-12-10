/**
 * Script manual para verificar que el clasificador de IA funciona con la clave
 * de OpenRouter configurada en .env.
 *
 * Uso:
 *   npm run probar-ia
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { crearClasificadorIA } from '../src/whatsapp-entrada/clasificar-ia.js';
import { crearReceptor, simularMensajeEntrante } from '../src/whatsapp-entrada/receptor.js';
import { crearTareasOperativas } from '../src/tareas-operativas/tareas-operativas.js';
import { relojDelSistema } from '../src/reloj.js';
import type { MensajeWhatsApp } from '../src/whatsapp-entrada/tipos.js';

// ---------------------------------------------------------------------------
// Leer .env (debe hacerse antes de usar process.env)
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
  } catch {
    // Sin .env está bien; las variables pueden venir del entorno del sistema
  }
}

cargarEnv();

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const apiKey = process.env['OPENROUTER_API_KEY'];
  if (!apiKey) {
    console.error('❌  Falta OPENROUTER_API_KEY en el archivo .env');
    process.exit(1);
  }

  const modelo = process.env['OPENROUTER_MODEL'] ?? 'nvidia/nemotron-3.5-lightning:free';
  console.log(`🤖  Modelo: ${modelo}\n`);

  const modulo = crearTareasOperativas({
    reloj: relojDelSistema,
    conjuntos: [
      { id: 'almendros', nombre: 'Los Almendros', administradorId: 'gloria' },
    ],
    proveedoresFijos: [
      { conjuntoId: 'almendros', categoria: 'plomería', proveedor: { nombre: 'Plomería Rengifo', telefono: '3157778899' } },
    ],
  });

  const receptor = crearReceptor({
    modulo,
    clasificador: crearClasificadorIA({ apiKey, modelo }),
  });

  const mensajes: MensajeWhatsApp[] = [
    {
      telefono: '+573001112233',
      texto: 'Buenas, hay una gotera en el baño del piso 2 de Torre 1, ya lleva dos días',
      conjuntoId: 'almendros',
    },
    {
      telefono: '+573004445566',
      texto: 'Se dañaron dos bombillos en el pasillo de la portería',
      conjuntoId: 'almendros',
    },
    {
      telefono: '+573009990000',
      texto: 'Buenos días, ¿a qué hora abren la piscina hoy?',
      conjuntoId: 'almendros',
    },
    {
      telefono: '+573001112233',
      texto: 'El ascensor de Torre 2 hace un ruido raro y se demora mucho',
      conjuntoId: 'almendros',
    },
  ];

  console.log(`🔍  Probando con ${mensajes.length} mensajes...\n`);

  for (const msg of mensajes) {
    console.log(`📱  "${msg.texto}"`);
    try {
      const resultado = await simularMensajeEntrante(receptor, msg);
      if (resultado.tipo === 'tarea') {
        const tareas = modulo.tareasDe('gloria', 'almendros');
        const tarea = tareas.find((t) => t.id === resultado.tareaId);
        console.log(`   ✅  Tarea ${resultado.esNueva ? 'nueva' : 'actualizada'}: [${tarea?.categoria}] zona: "${tarea?.zona}"`);
      } else {
        console.log(`   📋  Bandeja Revisar: ${resultado.motivo}`);
      }
    } catch (err) {
      console.log(`   ❌  Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    console.log();
  }
}

main();
