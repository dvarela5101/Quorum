import { describe, expect, it } from 'vitest';
import { NoEncontrado } from '../tareas-operativas/errores.js';
import { nuevoModulo } from '../../tests/apoyo/datos-de-prueba.js';
import { crearContactos } from '../contactos/contactos.js';
import { crearReceptor } from './receptor.js';
import type { MensajeWhatsApp } from './tipos.js';

const conjuntosDePrueba = [
  { id: 'almendros-gloria', nombre: 'Los Almendros', administradorId: 'gloria' },
  { id: 'lili', nombre: 'Bosques del Lili', administradorId: 'gloria' },
  { id: 'pance', nombre: 'Torres de Pance', administradorId: 'hernan' },
  { id: 'almendros-hernan', nombre: 'Los Almendros', administradorId: 'hernan' },
];

function nuevoReceptor() {
  const { modulo, reloj } = nuevoModulo();
  // Sin clasificador ni contactos explícitos → palabras clave, reportante 'Desconocido'
  const receptor = crearReceptor({ modulo });
  return { receptor, modulo, reloj };
}

function nuevoReceptorConContactos() {
  const { modulo, reloj } = nuevoModulo();
  const contactos = crearContactos({ conjuntos: conjuntosDePrueba });
  contactos.agregar('gloria', {
    nombre: 'Marta Gómez',
    telefono: '3001112233',
    papel: 'residente',
    conjuntoId: 'almendros-gloria',
    torre: 'Torre 2',
    apartamento: '201',
  });
  contactos.agregar('gloria', {
    nombre: 'Jairo Pérez',
    telefono: '3004445566',
    papel: 'guarda',
    conjuntoId: 'almendros-gloria',
  });
  const receptor = crearReceptor({ modulo, contactos });
  return { receptor, modulo, reloj, contactos };
}

// Mensaje con palabras clave claras
const msgFuga: MensajeWhatsApp = {
  telefono: '+573001112233', // Marta
  texto: 'Hay una fuga de agua en Torre 2',
  conjuntoId: 'almendros-gloria',
};

const msgBombillo: MensajeWhatsApp = {
  telefono: '+573004445566', // Jairo
  texto: 'Se dañó un bombillo en el pasillo de Torre 3',
  conjuntoId: 'almendros-gloria',
};

const msgAmbiguo: MensajeWhatsApp = {
  telefono: '+573001112233',
  texto: 'Buenas tardes, tengo una consulta',
  conjuntoId: 'almendros-gloria',
};

const msgSinZona: MensajeWhatsApp = {
  telefono: '+573001112233',
  texto: 'Se dañó el bombillo',
  conjuntoId: 'almendros-gloria',
};

describe('Receptor de WhatsApp', () => {
  it('mensaje con categoría y zona claras crea una tarea operativa', async () => {
    const { receptor, modulo } = nuevoReceptor();

    const resultado = await receptor.procesar(msgFuga);

    expect(resultado.tipo).toBe('tarea');
    if (resultado.tipo !== 'tarea') return;
    expect(resultado.esNueva).toBe(true);

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas).toHaveLength(1);
    expect(tareas[0]).toMatchObject({
      categoria: 'plomería',
      zona: 'Torre 2',
      estado: 'Reportada',
    });
    expect(tareas[0]?.reportes[0]?.reportante.telefono).toBe('+573001112233');
  });

  it('segundo mensaje del mismo daño se suma a la tarea existente', async () => {
    const { receptor } = nuevoReceptor();

    await receptor.procesar(msgFuga);
    const resultado = await receptor.procesar({
      telefono: '+573004445566', // Jairo
      texto: 'También hay fuga en Torre 2, sale agua',
      conjuntoId: 'almendros-gloria',
    });

    expect(resultado.tipo).toBe('tarea');
    if (resultado.tipo !== 'tarea') return;
    expect(resultado.esNueva).toBe(false);
  });

  it('mensaje con otra categoría crea otra tarea', async () => {
    const { receptor, modulo } = nuevoReceptor();

    await receptor.procesar(msgFuga);
    await receptor.procesar(msgBombillo);

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas).toHaveLength(2);
    expect(tareas.map((t) => t.categoria).sort()).toEqual(['eléctrico', 'plomería']);
  });

  it('mensaje sin categoría reconocible va a bandeja Revisar', async () => {
    const { receptor } = nuevoReceptor();

    const resultado = await receptor.procesar(msgAmbiguo);

    expect(resultado.tipo).toBe('revisar');
    if (resultado.tipo !== 'revisar') return;
    expect(resultado.mensaje).toEqual(msgAmbiguo);
    expect(resultado.motivo).toBeTruthy();
  });

  it('mensaje sin zona detectada va a bandeja Revisar', async () => {
    const { receptor } = nuevoReceptor();

    const resultado = await receptor.procesar(msgSinZona);

    expect(resultado.tipo).toBe('revisar');
    if (resultado.tipo !== 'revisar') return;
    expect(resultado.motivo).toMatch(/zona/i);
  });

  it('mensaje de conjunto inexistente lanza NoEncontrado', async () => {
    const { receptor } = nuevoReceptor();

    await expect(receptor.procesar({ ...msgFuga, conjuntoId: 'no-existe' })).rejects.toThrow(NoEncontrado);
  });

  it('extrae la zona mencionada en el texto', async () => {
    const { receptor, modulo } = nuevoReceptor();

    await receptor.procesar(msgBombillo);

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas[0]?.zona).toBe('Torre 3');
  });

  it('usa el clasificador de IA cuando se inyecta', async () => {
    const { modulo } = nuevoModulo();
    const clasificadorFalso = {
      clasificar: async () => ({ categoria: 'ascensor' as const, zona: 'Torre 1' }),
    };
    const receptor = crearReceptor({ modulo, clasificador: clasificadorFalso });

    const resultado = await receptor.procesar(msgAmbiguo);

    expect(resultado.tipo).toBe('tarea');
    if (resultado.tipo !== 'tarea') return;
    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas[0]).toMatchObject({ categoria: 'ascensor', zona: 'Torre 1' });
  });
});

describe('Receptor con contactos', () => {
  it('número conocido llega con nombre real en el reporte', async () => {
    const { receptor, modulo } = nuevoReceptorConContactos();

    await receptor.procesar(msgFuga); // teléfono de Marta: +573001112233

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas[0]?.reportes[0]?.reportante.nombre).toBe('Marta Gómez');
  });

  it('número desconocido queda como Desconocido', async () => {
    const { receptor, modulo } = nuevoReceptorConContactos();

    await receptor.procesar({ ...msgFuga, telefono: '+573009990000' });

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas[0]?.reportes[0]?.reportante.nombre).toBe('Desconocido');
  });

  it('sin módulo de contactos también queda como Desconocido', async () => {
    const { receptor, modulo } = nuevoReceptor();

    await receptor.procesar(msgFuga);

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    expect(tareas[0]?.reportes[0]?.reportante.nombre).toBe('Desconocido');
  });

  it('dos personas distintas reportan el mismo daño con sus nombres', async () => {
    const { receptor, modulo } = nuevoReceptorConContactos();

    await receptor.procesar(msgFuga); // Marta
    await receptor.procesar({
      telefono: '+573004445566', // Jairo
      texto: 'También hay fuga en Torre 2, sale agua',
      conjuntoId: 'almendros-gloria',
    });

    const tareas = modulo.tareasDe('gloria', 'almendros-gloria');
    const nombres = tareas[0]?.reportes.map((r) => r.reportante.nombre);
    expect(nombres).toEqual(['Marta Gómez', 'Jairo Pérez']);
  });
});
