---
name: ciclo-de-desarrollo
description: Lleva una funcionalidad de Quorum por el ciclo obligatorio plan → implementación → revisión → prueba, cada fase con su propio agente. Úsala siempre que la persona pida construir, cambiar o arreglar algo en el código, aunque parezca pequeño.
---

# Ciclo de desarrollo

Toda funcionalidad pasa por las cuatro fases, en orden y sin saltarse ninguna. Cada fase la hace un agente distinto, con contexto limpio, una sola tarea y sus propias skills. Tú, en la sesión principal, solo coordinas: no planeas, no implementas, no revisas ni pruebas tú mismo.

| Fase | Agente | Entrega |
| --- | --- | --- |
| 1. Plan | `planificador` | Plan con escenarios, seams y pruebas previstas |
| 2. Implementación | `implementador` | Código y pruebas unitarias en verde, hechas con TDD |
| 3. Revisión | `revisor` | Hallazgos: bloqueantes y menores |
| 4. Prueba | `probador` | Suite completa, extremo a extremo y mutación, con resultados |

## Antes de empezar

Si la funcionalidad no tiene spec, primero hay que hacerlo con la persona: `/grill-me` y `/to-spec`, y `/to-tickets` si es grande. Ese paso es una conversación y no lo hace un agente. Cada ticket recorre el ciclo por separado.

## La ficha de la tarea

Cada tarea tiene una ficha en `docs/tareas/NNN-nombre-corto.md` (NNN = número del issue de GitHub, o consecutivo si no hay issue). Es la única forma en que los agentes se pasan el trabajo, porque ninguno ve la conversación del otro. Crea la ficha con este esqueleto antes de llamar al planificador:

```markdown
# NNN. Título

Issue: <enlace o "sin issue">
Toca plata o permisos: <sí | no, lo decide el planificador>
Estado: plan

## Pedido
<lo que pidió la persona, con sus palabras, y el enlace al spec>

## Plan
## Implementación
## Revisión
## Prueba
## Cierre
```

Cada agente llena solo su sección y actualiza `Estado`.

## Pasos

1. **Plan.** Llama al agente `planificador` con la ruta de la ficha. Cuando termine, muéstrale el plan a la persona y espera su aprobación. Es la única pausa obligatoria del ciclo: el `tdd` exige que la persona confirme los seams antes de escribir pruebas. Si la ficha dice `Toca plata o permisos: sí`, antes de mostrar el plan pásalo por `doubt-driven-development` (lo haces tú, porque un subagente no puede lanzar otro) y agrega a la ficha lo que encuentre.
2. **Implementación.** Llama al `implementador` con la ruta de la ficha.
3. **Revisión.** Llama al `revisor` con la ruta de la ficha. No le pases nada más: ni tu resumen, ni la conversación, ni lo que dijo el implementador.
   - Si la ficha dice `Toca plata o permisos: sí`, no uses el subagente: lanza una sesión aparte de Claude Code, que no comparte nada con esta, y pega su respuesta tal cual en `## Revisión`:
     ```bash
     claude -p --agent revisor --allowedTools "Read,Grep,Glob,Bash(git diff:*),Bash(git status:*),Bash(git log:*)" \
       "Revisa docs/tareas/NNN-nombre.md. No edites archivos: responde solo con el texto de la sección Revisión."
     ```
     Cuando el stack tenga comando de pruebas, agrégalo a `--allowedTools`.
   - Si hay hallazgos bloqueantes, vuelve al paso 2 con la ficha. El implementador corrige y el revisor revisa de nuevo.
4. **Prueba.** Llama al `probador` con la ruta de la ficha.
   - Si algo falla o la mutación no llega al mínimo, vuelve al paso 2 y repite revisión y prueba.
5. **Cierre.** Cuando las cuatro fases están en verde, escribe en `## Cierre` un resumen de dos o tres líneas con la evidencia (pruebas que pasaron, porcentaje de mutantes eliminados). Actualiza `docs/memoria/estado.md`. Muéstrale el resultado a la persona y pregúntale si hace el commit.

Si una tarea da tres vueltas entre implementación y revisión, o entre implementación y prueba, sin quedar en verde, para y pregúntale a la persona. Probablemente el plan está mal.

## Reglas

- Una funcionalidad no está terminada hasta que pasa la fase 4. No hay atajos para cambios "pequeños": un arreglo de una línea también tiene plan (corto), revisión y prueba.
- Ningún agente aprueba su propio trabajo.
- Nada de commit ni push sin que la persona lo pida.
