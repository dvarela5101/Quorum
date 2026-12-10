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

Cuando se elija, agrega aquí el comando exacto para correrla solo sobre archivos cambiados.

## Cómo correrla

1. Corre la mutación **solo sobre los archivos que cambió la tarea**, no sobre todo el proyecto. Es lenta y gasta mucho.
2. Prioriza el código de reglas de negocio (topes, plazos, estados, permisos). El código de pantallas y la configuración tienen poco valor aquí.
3. Mínimo para aprobar: **80 % de mutantes eliminados** en el código de reglas de negocio que tocó la tarea. **[Pendiente]** Ajustar el número cuando haya datos reales.

## Qué hacer con los sobrevivientes

Por cada mutante que sobrevive, decide una de tres cosas y anótala en la ficha:

- **Falta una prueba.** El mutante rompe una regla y ninguna prueba lo nota: la tarea vuelve al implementador con el escenario concreto ("si el tope fuera `>=` en vez de `>`, ninguna prueba falla").
- **Mutante equivalente.** El cambio no altera el comportamiento: se marca como tal, con una línea que explique por qué.
- **Código sobrante.** El mutante borra algo y nada cambia porque ese código no hace falta: se le avisa al implementador para quitarlo.

Nunca agregues una prueba solo para matar un mutante si no corresponde a una regla del negocio. Eso es inflar la cifra.
