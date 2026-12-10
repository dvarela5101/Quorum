---
name: pruebas-utiles
description: Cómo escribir y correr pruebas en Quorum para que comprueben reglas de negocio reales y no solo cobertura. Úsala siempre que escribas, revises o corras pruebas, o cuando uses /tdd.
---

# Pruebas útiles

Una prueba vale si falla cuando una regla de negocio se rompe. Cuarenta pruebas de que "el botón existe" no dicen si Quorum sirve.

## Qué probar

1. Cada escenario de los criterios de aceptación de la tarea se vuelve al menos una prueba, con el mismo nombre en español.
2. Prioriza las reglas que cuestan plata o confianza si fallan:
   - Un gasto sobre el tope nunca sale sin aprobación del consejo.
   - Un reporte duplicado no crea otra tarea.
   - Un reporte crítico avisa al administrador de inmediato.
   - Solo el administrador o su asistente marca un hito como listo.
   - Ningún compromiso de un acta se crea sin la confirmación del administrador.
   - Un administrador nunca ve datos de un conjunto que no es suyo.
3. Prueba el borde: justo en el tope, a las 24 horas exactas del seguimiento, a las 48 horas del cierre.
4. Si la lógica llama a la IA o a WhatsApp, prueba con un doble que devuelva respuestas fijas, incluida una respuesta de baja confianza que debe mandar el reporte a la bandeja Revisar.

## Ver fallar cada prueba

Una prueba que nunca se vio fallar no demuestra nada: puede estar pasando por un error en la propia prueba.

1. Escribe la prueba, córrela y mírala fallar **antes** de escribir el código. Tiene que fallar por la razón correcta: la afirmación no se cumple (`expected … to be …`, `expected to throw …`). Un error de compilación, un import que no existe o una función que no está definida no cuentan como rojo: crea primero lo mínimo para que compile (la función vacía o que devuelve un valor fijo) y vuelve a correrla.
2. Escribe solo el código necesario y mírala pasar.
3. Si una prueba nueva pasa en la primera corrida, no la des por buena. Puede haber dos razones:
   - Ya la cubre un escenario anterior: dilo y nombra la prueba que la cubre.
   - O la prueba no comprueba nada.

   En los dos casos, demuestra que puede fallar: rompe a propósito el código que la hace pasar (invierte la condición, quita la línea), mírala fallar, restaura el código y mírala pasar otra vez.
4. Deja la evidencia en la ficha, en `## Implementación`, con una fila por escenario:

   | Escenario | Rojo (mensaje de la falla) | Verde |
   | --- | --- | --- |
   | reporte duplicado se suma a la tarea abierta | `expected 2 to be 1` | sí |
   | otra zona crea otra tarea | pasó de entrada; cubierta por "reporte duplicado…"; rota a mano: `expected 1 to be 2` | sí |

Las pruebas de mutación (`pruebas-mutacion`) confirman después, de forma independiente, que las pruebas detectan errores. No reemplazan ver cada prueba en rojo durante la implementación.

## Qué no escribir

- Pruebas que repiten la implementación o solo comprueban que algo no es nulo.
- Pruebas creadas para subir la cobertura sin una regla detrás.
- Pruebas que llaman a servicios reales de pago (IA, WhatsApp) en cada corrida.

## Cómo correrlas

- Mientras trabajas, corre solo las pruebas del módulo que cambiaste. La suite completa se corre antes de cerrar la tarea.
- Si la salida es larga, muestra solo las que fallaron y su mensaje, para no llenar el contexto.
- Una tarea no está terminada hasta que sus pruebas pasan y lo mostraste con la salida real.

Comandos (Vitest, `docs/adr/0002-monolito-en-typescript.md`):

- Solo el módulo que cambiaste: `npm test -- src/<modulo>` (por ejemplo `npm test -- src/tareas-operativas`).
- Suite completa: `npm test`. Tipos: `npm run typecheck`.
- Mutación: `npm run mutation`, o `npm run mutation -- --mutate <archivo>` para un archivo.
- Para no llenar el contexto: `npm test 2>&1 | grep -E "FAIL|Error|Tests "`.
- El tiempo se mueve con el reloj falso de `tests/apoyo/reloj-falso.ts`, con horas que traen el desfase escrito (`2026-12-07T09:00-05:00`).
