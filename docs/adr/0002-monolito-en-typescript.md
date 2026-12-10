# 0002. Monolito en TypeScript

Fecha: 2026-12-10. Estado: aceptada.

## Contexto

Quorum lo construye un equipo pequeño apoyado por agentes. Tiene pantallas, reglas de negocio, conexión con WhatsApp y uso de IA por API (LLM y transcripción). Todavía no hay código, así que cambiar esta decisión ahora es barato.

## Decisión

- Un solo monolito, en TypeScript sobre Node.js, para el front y el back.
- Pruebas: Vitest (unidad e integración), StrykerJS (mutación) y Playwright (extremo a extremo, cuando haya pantallas).
- Framework web, base de datos, proveedor de WhatsApp y alojamiento quedan abiertos: se deciden, con su propio ADR, cuando una tarea los necesite.

## Consecuencias

- Las reglas de negocio se escriben una vez y sirven en servidor y pantalla.
- Una sola caja de herramientas de prueba para los agentes del ciclo.
- Si algún día hay que procesar mucho audio o datos en el propio servidor, revisar si conviene un servicio aparte en Python.
