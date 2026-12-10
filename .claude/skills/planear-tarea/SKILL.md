---
name: planear-tarea
description: Convierte una idea o un spec de Quorum en tareas pequeñas con criterios de aceptación verificables. Úsala antes de implementar cualquier funcionalidad nueva, cuando la persona diga "planeemos", "partamos esto en tareas" o cuando una petición no quepa en una sola sesión.
---

# Planear una tarea

Un problema grande se parte en pasos que un agente y una persona puedan entender y revisar uno por uno. Ninguna tarea se implementa sin criterios de aceptación.

## Pasos

1. Si la idea todavía es vaga, corre `/grill-me` (o `/grill-with-docs` si salen términos nuevos) hasta que se sepa qué hace y qué no hace. Luego `/to-spec`.
2. Lee `docs/producto/reglas-de-negocio.md`, `GLOSSARY.md` y los ADR relacionados. Si el spec contradice una regla, dilo antes de seguir.
3. Parte el trabajo con `/to-tickets`. Cada tarea:
   - Cabe en una sesión con contexto limpio.
   - Es una rebanada vertical que se puede probar sola (dato, lógica, pantalla o mensaje de WhatsApp).
   - Dice de qué otras tareas depende. Las que no dependen de nada se pueden hacer en paralelo.
4. Escribe los criterios de aceptación de cada tarea con el formato de abajo.
5. Escribe en cada plan una subsección `Lo que se necesita`: comandos nuevos, servicios o accesos externos y, por cada paquete, una línea `- Instalación propuesta: \`npm install -D paquete@1.2.3\`. Razón: ...` con la versión fija y por qué no basta lo que ya hay (formato en `ciclo-de-desarrollo`). Si no necesita nada, escribe "Nada". La persona la aprueba junto con el plan y nadie instala lo que no esté ahí.
6. Marca las tareas que dependen de un **[Supuesto]** de las reglas, para que la persona decida si se hacen ya o esperan la validación.

## Criterios de aceptación

Usa escenarios concretos con datos del dominio, uno por regla que la tarea toque:

```
Escenario: reporte duplicado se suma a la tarea abierta
  Dado un conjunto "Los Almendros" con una tarea abierta de plomería en Torre 2
  Cuando un residente reporta una fuga en Torre 2
  Entonces no se crea una tarea nueva
  Y el reporte queda dentro de la tarea abierta
```

Incluye al menos un escenario del caso que debe fallar o bloquearse (por ejemplo, un gasto sobre el tope que no puede salir sin aprobación). Cada escenario se vuelve una prueba (ver `pruebas-utiles`).

## No hagas

- No mandes una tarea que diga "implementar el módulo de X". Si no se puede escribir un escenario, la tarea todavía es muy grande o muy vaga.
- No inventes el stack en una tarea de producto. Si hace falta una decisión técnica, créala como tarea aparte que termine en un ADR.
