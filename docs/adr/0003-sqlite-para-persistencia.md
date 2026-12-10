# 0003. SQLite para persistencia en el MVP

Fecha: 2026-12-10. Estado: aceptada.

## Contexto

El módulo de tareas operativas y el de contactos viven en memoria. Si el proceso
se reinicia, todo se pierde. Se necesita persistencia para que el administrador
pueda consultar tareas entre sesiones.

## Opciones consideradas

| Opción | Pro | Contra |
| --- | --- | --- |
| SQLite + better-sqlite3 | Cero config, archivo local, síncrono, perfecto para un solo proceso | No escala a múltiples instancias |
| PostgreSQL | Escala, robusto | Requiere servidor separado, más setup |
| Archivo JSON | Simplicidad extrema | Sin transacciones, fácil corrupción |

## Decisión

SQLite con `better-sqlite3` para el MVP. Un archivo `quorum.db` en la raíz del
proyecto (o en la ruta que indique `DATABASE_PATH` en el entorno).

La capa de persistencia vive en `src/persistencia/` y expone las mismas
interfaces que los módulos en memoria: el resto del código no sabe si hay
SQLite o memoria detrás.

## Consecuencias

- Sin cambios en los módulos de dominio (`tareas-operativas`, `contactos`).
- Cuando el proyecto crezca a múltiples instancias, se reemplaza SQLite por
  PostgreSQL cambiando solo `src/persistencia/`.
- Las pruebas de los módulos de dominio siguen corriendo en memoria (rápidas).
  Las pruebas de persistencia usan una base de datos en memoria (`:memory:`).
