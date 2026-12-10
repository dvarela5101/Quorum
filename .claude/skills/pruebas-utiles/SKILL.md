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

## Qué no escribir

- Pruebas que repiten la implementación o solo comprueban que algo no es nulo.
- Pruebas creadas para subir la cobertura sin una regla detrás.
- Pruebas que llaman a servicios reales de pago (IA, WhatsApp) en cada corrida.

## Cómo correrlas

- Mientras trabajas, corre solo las pruebas del módulo que cambiaste. La suite completa se corre antes de cerrar la tarea.
- Si la salida es larga, muestra solo las que fallaron y su mensaje, para no llenar el contexto.
- Una tarea no está terminada hasta que sus pruebas pasan y lo mostraste con la salida real.

Los comandos exactos se agregan aquí cuando se elija el stack.
