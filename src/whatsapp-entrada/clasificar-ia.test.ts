import { describe, expect, it, vi } from 'vitest';
import type { MensajeWhatsApp } from './tipos.js';
import { crearClasificadorIA } from './clasificar-ia.js';

// ---------------------------------------------------------------------------
// Fetch falso: nunca llama a la red real
// ---------------------------------------------------------------------------

function fetchQueDevuelve(clasificacion: { categoria: string; zona: string }) {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      choices: [
        {
          message: {
            content: JSON.stringify(clasificacion),
          },
        },
      ],
    }),
  });
}

function fetchQueDevuelveTexto(texto: string) {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      choices: [{ message: { content: texto } }],
    }),
  });
}

function fetchConError(status: number) {
  return vi.fn().mockResolvedValue({
    ok: false,
    status,
    text: async () => 'upstream error',
  });
}

function fetchQueRechaza() {
  return vi.fn().mockRejectedValue(new Error('network error'));
}

const msgFuga: MensajeWhatsApp = {
  telefono: '+573001112233',
  texto: 'Hay una fuga de agua en Torre 2',
  conjuntoId: 'almendros-gloria',
};

const msgAmbiguo: MensajeWhatsApp = {
  telefono: '+573001112233',
  texto: 'Buenas tardes, tengo una consulta',
  conjuntoId: 'almendros-gloria',
};

// ---------------------------------------------------------------------------
// Pruebas
// ---------------------------------------------------------------------------

describe('ClasificadorIA', () => {
  it('devuelve la clasificación que propone el modelo', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'plomería', zona: 'Torre 2' });
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgFuga);

    expect(resultado).toEqual({ categoria: 'plomería', zona: 'Torre 2' });
  });

  it('llama a la API con la clave correcta', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'plomería', zona: 'Torre 2' });
    const clasificador = crearClasificadorIA({ apiKey: 'mi-clave-secreta', fetch: fetchFalso });

    await clasificador.clasificar(msgFuga);

    const [, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
    expect((opciones.headers as Record<string, string>)['Authorization']).toBe('Bearer mi-clave-secreta');
  });

  it('incluye el texto del mensaje en el prompt enviado al modelo', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'plomería', zona: 'Torre 2' });
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    await clasificador.clasificar(msgFuga);

    const [, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(opciones.body as string);
    const promptCompleto = body.messages.map((m: { content: string }) => m.content).join(' ');
    expect(promptCompleto).toContain(msgFuga.texto);
  });

  it('devuelve null cuando el modelo responde que no reconoce la categoría', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'desconocido', zona: '' });
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgAmbiguo);

    expect(resultado).toBeNull();
  });

  it('devuelve null cuando el modelo responde JSON malformado', async () => {
    const fetchFalso = fetchQueDevuelveTexto('no sé clasificar esto');
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgAmbiguo);

    expect(resultado).toBeNull();
  });

  it('devuelve null cuando la API responde con error HTTP', async () => {
    const fetchFalso = fetchConError(429);
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgFuga);

    expect(resultado).toBeNull();
  });

  it('devuelve null cuando la red falla', async () => {
    const fetchFalso = fetchQueRechaza();
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgFuga);

    expect(resultado).toBeNull();
  });

  it('usa el modelo configurado en la llamada a la API', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'eléctrico', zona: 'Portería' });
    const clasificador = crearClasificadorIA({
      apiKey: 'test-key',
      modelo: 'otro/modelo:free',
      fetch: fetchFalso,
    });

    await clasificador.clasificar(msgFuga);

    const [, opciones] = fetchFalso.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(opciones.body as string);
    expect(body.model).toBe('otro/modelo:free');
  });

  it('zona vacía se devuelve tal cual (el receptor decide si va a Revisar)', async () => {
    const fetchFalso = fetchQueDevuelve({ categoria: 'eléctrico', zona: '' });
    const clasificador = crearClasificadorIA({ apiKey: 'test-key', fetch: fetchFalso });

    const resultado = await clasificador.clasificar(msgFuga);

    expect(resultado).toEqual({ categoria: 'eléctrico', zona: '' });
  });
});
