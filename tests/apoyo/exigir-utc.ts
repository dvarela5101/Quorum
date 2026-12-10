// Corre antes de cada archivo de pruebas, también dentro de Stryker (que solo corre las pruebas relacionadas).
if (new Date().getTimezoneOffset() !== 0) {
  throw new Error('Las pruebas deben correr en UTC (TZ=UTC), pero la zona horaria no es UTC');
}
