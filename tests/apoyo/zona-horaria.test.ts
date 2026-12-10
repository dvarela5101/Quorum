import { describe, expect, it } from 'vitest';

describe('Configuración de las pruebas', () => {
  it('las pruebas corren en UTC', () => {
    expect(new Date().getTimezoneOffset()).toBe(0);
  });
});
