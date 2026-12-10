---
name: revision-independiente
description: Revisión del código de Quorum hecha con contexto limpio por alguien que no lo escribió, porque quien revisa su propio trabajo tiende a aprobarlo. Úsala en la fase de revisión del ciclo o cuando la persona pida "revisa esto".
---

# Revisión independiente

Quien escribió el código no lo revisa. Como no tenemos otro proveedor de modelos, la independencia sale del contexto: el revisor empieza en blanco, no ve la conversación ni el razonamiento del implementador, y solo recibe lo mismo que recibiría un colega.

## Formas de hacerla

1. **Recomendada:** el agente `revisor`, que arranca con contexto limpio cada vez que se llama.
2. **Obligatoria si la ficha dice `Toca plata o permisos: sí`:** una sesión aparte de Claude Code, lanzada con `claude -p --agent revisor` (ver paso 3 de `ciclo-de-desarrollo`). No comparte nada con la sesión que coordinó la implementación. En ese modo no editas la ficha: respondes con el texto de `## Revisión` y quien coordina lo pega tal cual.
3. Si algún día hay otro modelo disponible, úsalo para el revisor: sumar un modelo distinto al contexto limpio da más independencia.

## Qué recibe el revisor

Solo esto, nunca el resumen de quien implementó:
- La ficha de la tarea, con el pedido y el plan.
- El diff: `git diff` contra la rama base, más los archivos nuevos sin seguimiento.
- Las reglas que toca, de `docs/producto/reglas-de-negocio.md`, y los ADR relacionados.

## Qué revisa

1. **Spec.** Por cada escenario del plan: ¿está implementado? ¿Qué prueba lo demuestra? Si no hay prueba, dilo.
2. **Reglas de negocio y ADR.** ¿Rompe alguna? Por ejemplo, ¿algo se aprueba, se paga o se envía sin un toque humano? ¿Un administrador puede ver datos de un conjunto que no es suyo?
3. **Bugs concretos.** Cada uno con archivo, línea y el caso que falla.
4. **Pruebas.** ¿Son tautológicas o están acopladas a la implementación (ver skill `tdd`)? ¿Faltan bordes como el tope exacto o el plazo exacto?
5. **Diseño.** Si el código es difícil de probar o de leer, usa el vocabulario de `codebase-design`. Esto es menor salvo que bloquee las pruebas.
6. **Pantallas.** Si hay interfaz, recorre `pantallas-para-mayores`.

## Cómo responde

Escribe en la sección `## Revisión` de la ficha:

```markdown
Resultado: aprobada | con bloqueantes

Bloqueantes
- [archivo:línea] qué falla, el caso concreto y la regla o escenario que rompe

Menores
- ...

Escenarios sin prueba
- ...
```

Bloqueante = rompe un escenario, una regla o un ADR, o es un bug. Lo demás es menor. No corrijas el código: solo reporta.

## No hagas

- No preguntes "¿está bien el código?". Busca lo que falla.
- No apruebes por falta de tiempo ni porque "se ve bien". Si no pudiste verificar algo, dilo.
