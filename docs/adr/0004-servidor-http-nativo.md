# 0004. Servidor HTTP con el módulo nativo de Node.js

Fecha: 2026-12-10. Estado: aceptada.

## Contexto

Se necesita una interfaz de consulta mínima para que el administrador (o cualquier
cliente HTTP) pueda enviar mensajes simulados y consultar tareas. El ADR 0002
dejó el framework web abierto.

## Decisión

Para el MVP: `node:http` nativo, sin framework. Dos endpoints, enrutamiento
manual, sin dependencias adicionales.

Cuando el proyecto crezca (autenticación, más rutas, pantallas) se introduce
un framework (Hono o Fastify) con su propio ADR. La migración es directa
porque el dominio no depende del servidor.

## Endpoints v1

| Método | Ruta | Qué hace |
| --- | --- | --- |
| POST | /mensajes | Recibe un mensaje simulado, crea la tarea |
| GET | /tareas/:adminId | Lista tareas del administrador |
| GET | /tareas/:adminId/:conjuntoId | Lista tareas de un conjunto específico |

## Consecuencias

- Cero dependencias nuevas.
- Sin middleware, sin validación de esquema automática: se hace a mano.
- Fácil de reemplazar cuando llegue el framework.
