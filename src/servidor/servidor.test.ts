import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { crearServidor } from './servidor.js';
import { crearTareasOperativas } from '../tareas-operativas/tareas-operativas.js';
import { crearContactos } from '../contactos/contactos.js';
import { crearReceptor } from '../whatsapp-entrada/receptor.js';
import { relojDelSistema } from '../reloj.js';

// ---------------------------------------------------------------------------
// Setup compartido
// ---------------------------------------------------------------------------

const conjuntos = [
  { id: 'almendros-gloria', nombre: 'Los Almendros', administradorId: 'gloria' },
  { id: 'lili', nombre: 'Bosques del Lili', administradorId: 'gloria' },
];

function nuevaApp() {
  const modulo = crearTareasOperativas({
    reloj: relojDelSistema,
    conjuntos,
    proveedoresFijos: [],
  });
  const contactos = crearContactos({ conjuntos });
  contactos.agregar('gloria', {
    nombre: 'Marta Gómez',
    telefono: '3001112233',
    papel: 'residente',
    conjuntoId: 'almendros-gloria',
  });
  const receptor = crearReceptor({ modulo, contactos });
  const servidor = crearServidor({ receptor, modulo, puerto: 0 });
  return { servidor, modulo };
}

// ---------------------------------------------------------------------------
// Helpers HTTP
// ---------------------------------------------------------------------------

async function post(url: string, body: unknown) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function get(url: string) {
  return fetch(url);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('POST /mensajes', () => {
  let url: string;
  let servidor: ReturnType<typeof crearServidor>;

  beforeEach(async () => {
    ({ servidor } = nuevaApp());
    const puerto = await servidor.escuchar();
    url = `http://localhost:${puerto}`;
  });

  afterEach(() => servidor.cerrar());

  it('mensaje reconocido crea una tarea y devuelve 201', async () => {
    const resp = await post(`${url}/mensajes`, {
      telefono: '+573001112233',
      texto: 'Hay una fuga de agua en Torre 2',
      conjuntoId: 'almendros-gloria',
    });

    expect(resp.status).toBe(201);
    const body = await resp.json() as { tipo: string; tareaId: string; esNueva: boolean };
    expect(body.tipo).toBe('tarea');
    expect(body.esNueva).toBe(true);
    expect(typeof body.tareaId).toBe('string');
  });

  it('mensaje ambiguo va a Revisar y devuelve 200', async () => {
    const resp = await post(`${url}/mensajes`, {
      telefono: '+573001112233',
      texto: 'Buenos días, tengo una consulta',
      conjuntoId: 'almendros-gloria',
    });

    expect(resp.status).toBe(200);
    const body = await resp.json() as { tipo: string; motivo: string };
    expect(body.tipo).toBe('revisar');
    expect(body.motivo).toBeTruthy();
  });

  it('cuerpo mal formado devuelve 400', async () => {
    const resp = await post(`${url}/mensajes`, { texto: 'Fuga' }); // falta telefono y conjuntoId

    expect(resp.status).toBe(400);
  });

  it('JSON inválido devuelve 400', async () => {
    const resp = await fetch(`${url}/mensajes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'no es json',
    });

    expect(resp.status).toBe(400);
  });

  it('conjunto inexistente devuelve 404', async () => {
    const resp = await post(`${url}/mensajes`, {
      telefono: '+573001112233',
      texto: 'Fuga en Torre 2',
      conjuntoId: 'no-existe',
    });

    expect(resp.status).toBe(404);
  });

  it('el reportante lleva el nombre del contacto conocido', async () => {
    await post(`${url}/mensajes`, {
      telefono: '+573001112233', // Marta Gómez
      texto: 'Fuga de agua en Torre 2',
      conjuntoId: 'almendros-gloria',
    });

    const tareas = await get(`${url}/tareas/gloria`);
    const body = await tareas.json() as Array<{ reportes: Array<{ reportante: { nombre: string } }> }>;
    expect(body[0]?.reportes[0]?.reportante.nombre).toBe('Marta Gómez');
  });
});

describe('GET /tareas/:adminId', () => {
  let url: string;
  let servidor: ReturnType<typeof crearServidor>;

  beforeEach(async () => {
    ({ servidor } = nuevaApp());
    const puerto = await servidor.escuchar();
    url = `http://localhost:${puerto}`;
    // Crear una tarea de base
    await post(`${url}/mensajes`, {
      telefono: '+573001112233',
      texto: 'Fuga en Torre 2',
      conjuntoId: 'almendros-gloria',
    });
  });

  afterEach(() => servidor.cerrar());

  it('devuelve las tareas del administrador', async () => {
    const resp = await get(`${url}/tareas/gloria`);

    expect(resp.status).toBe(200);
    const body = await resp.json() as unknown[];
    expect(Array.isArray(body)).toBe(true);
    expect(body).toHaveLength(1);
  });

  it('filtra por conjunto cuando se pasa conjuntoId', async () => {
    // Crear otra tarea en otro conjunto
    await post(`${url}/mensajes`, {
      telefono: '+573001112233',
      texto: 'Bombillo dañado en portería',
      conjuntoId: 'lili',
    });

    const resp = await get(`${url}/tareas/gloria/almendros-gloria`);
    const body = await resp.json() as unknown[];
    expect(body).toHaveLength(1);
  });

  it('administrador sin tareas devuelve array vacío', async () => {
    const resp = await get(`${url}/tareas/hernan`);

    expect(resp.status).toBe(200);
    const body = await resp.json() as unknown[];
    expect(body).toEqual([]);
  });

  it('ruta desconocida devuelve 404', async () => {
    const resp = await get(`${url}/ruta-que-no-existe`);

    expect(resp.status).toBe(404);
  });
});
