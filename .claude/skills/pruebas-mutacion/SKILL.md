---
name: pruebas-mutacion
description: Pruebas de mutación en Quorum, para comprobar que las pruebas de verdad detectan errores y no solo pasan. Úsala en la fase de prueba del ciclo, cuando alguien dude de la calidad de las pruebas o cuando se pregunte por la cobertura.
---

# Pruebas de mutación

La herramienta de mutación cambia el código a propósito (un `>` por `>=`, un `true` por `false`, borra una línea) y corre las pruebas. Si las pruebas siguen pasando, el mutante "sobrevivió": hay una regla que nadie está vigilando. Así se descubren las pruebas que inflan la cobertura sin probar nada.

## Herramienta

Se elige con el stack y se anota en un ADR. Opciones según el lenguaje:

| Lenguaje | Herramienta |
| --- | --- |
| TypeScript o JavaScript | StrykerJS |
| Python | mutmut o Cosmic Ray |
| Java o Kotlin | PIT |
| C# | Stryker.NET |

Elegida: StrykerJS 10 con el runner de Vitest (`docs/adr/0002-monolito-en-typescript.md`), configurada en `stryker.config.json` (umbral `break` 80).

- Todo lo configurado: `npm run mutation`. Es el comando oficial para aprobar la fase de prueba.
- Un solo archivo, para iterar rápido: `npm run mutation -- --mutate src/<modulo>/<archivo>.ts`.
- El reporte por archivo sale en la consola; el HTML queda en `reports/` (ignorado por git).

Lo que aprendimos en la 001a:
- Stryker no funciona con TypeScript 7 (le falta la API de compilación que usa). TypeScript quedó fijo en 6.0.3; no lo suban sin probar `npm run mutation`.
- Stryker corre en hilos y con Vitest solo ejecuta las pruebas *relacionadas* con el archivo mutado. Una prueba de configuración suelta (por ejemplo, la que exige UTC) no corre dentro de Stryker: lo que deba valer siempre va en `setupFiles` de `vitest.config.ts`. Cambiar `process.env.TZ` dentro de un hilo no cambia la hora.
- El mínimo cuenta **por archivo**, no solo en total. La 001a dio 93 % en total con `zona.ts` en 77 %, y eso es falla.

## Cómo correrla

1. Corre la mutación **solo sobre los archivos que cambió la tarea**, no sobre todo el proyecto. Es lenta y gasta mucho.
2. Prioriza el código de reglas de negocio (topes, plazos, estados, permisos). El código de pantallas y la configuración tienen poco valor aquí.
3. Mínimo para aprobar: **80 % de mutantes eliminados** en el código de reglas de negocio que tocó la tarea. **[Pendiente]** Ajustar el número cuando haya datos reales.

## Qué hacer con los sobrevivientes

Por cada mutante que sobrevive, decide una de tres cosas y anótala en la ficha:

- **Falta una prueba.** El mutante rompe una regla y ninguna prueba lo nota: la tarea vuelve al implementador con el escenario concreto ("si el tope fuera `>=` en vez de `>`, ninguna prueba falla").
- **Mutante equivalente.** El cambio no altera el comportamiento: se marca como tal, con una línea que explique por qué.
- **Código sobrante.** El mutante borra algo y nada cambia porque ese código no hace falta: se le avisa al implementador para quitarlo. Antes de declararlo sobrante, busca una entrada que lo distinga. En la 001a se quitó un `.trim()` de `zona.ts` "porque `validar.texto` ya recortaba", y no era cierto: quitar tildes sueltas ("Torre 2 ´") dejaba un espacio al final y partía un duplicado en dos tareas. El mutante sobrevivía porque faltaba esa prueba, no porque el código sobrara.
- **No se baja el mínimo** ni se anotan excepciones para pasar. Si un archivo no llega, se escribe la prueba que falta o se quita el código que de verdad sobra.

Nunca agregues una prueba solo para matar un mutante si no corresponde a una regla del negocio. Eso es inflar la cifra.
