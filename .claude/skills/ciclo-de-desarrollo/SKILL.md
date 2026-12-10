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

1. **Plan.** Llama al agente `planificador` con la ruta de la ficha. Cuando termine, muéstrale el plan a la persona y espera su aprobación. Es la única pausa obligatoria del ciclo: el `tdd` exige que la persona confirme los seams antes de escribir pruebas. En esa misma pausa la persona aprueba la subsección `Lo que se necesita` del plan (paquetes por instalar, con nombre y versión, comandos nuevos, servicios o accesos externos). Después de la aprobación, instala tú en la sesión principal exactamente esa lista, en un solo comando que la persona ve, y anótalo en la ficha. Ningún agente instala nada. Si la ficha dice `Toca plata o permisos: sí`, antes de mostrar el plan pásalo por `doubt-driven-development` (lo haces tú, porque un subagente no puede lanzar otro) y agrega a la ficha lo que encuentre.
2. **Implementación.** Llama al `implementador` con la ruta de la ficha.
3. **Revisión.** Llama al `revisor` con la ruta de la ficha. No le pases nada más: ni tu resumen, ni la conversación, ni lo que dijo el implementador.
   - Si la ficha dice `Toca plata o permisos: sí`, no uses el subagente: lanza una sesión aparte de Claude Code, que no comparte nada con esta, y pega su respuesta tal cual en `## Revisión`:
     ```bash
     claude -p --agent revisor --model sonnet --allowedTools "Read,Grep,Glob,Bash(git diff:*),Bash(git status:*),Bash(git log:*),Bash(npm test:*),Bash(npm run typecheck:*)" -- \
       "Revisa docs/tareas/NNN-nombre.md. No edites archivos: responde solo con el texto de la sección Revisión."
     ```
     El `--` antes del prompt es obligatorio: sin él, el prompt se toma como otro valor de `--allowedTools` y la sesión falla. A partir de la segunda vuelta, dile en el prompt qué subsección revisar ("solo la corrección tras la cuarta revisión, más cualquier regresión"). La revisión tarda varios minutos; córrela con un tiempo límite largo o en segundo plano y guarda la salida en un archivo antes de pegarla.
   - Si hay hallazgos bloqueantes, vuelve al paso 2 con la ficha. El implementador corrige y el revisor revisa de nuevo.
4. **Prueba.** Llama al `probador` con la ruta de la ficha.
   - Si algo falla o la mutación no llega al mínimo, vuelve al paso 2 y repite revisión y prueba.
5. **Cierre.** Cuando las cuatro fases están en verde, escribe en `## Cierre` un resumen de dos o tres líneas con la evidencia (pruebas que pasaron, porcentaje de mutantes eliminados). Actualiza `docs/memoria/estado.md`. Muéstrale el resultado a la persona y pregúntale si hace el commit.

Si una tarea da tres vueltas entre implementación y revisión, o entre implementación y prueba, sin quedar en verde, para y pregúntale a la persona. Probablemente el plan está mal.

## Reglas

- Una funcionalidad no está terminada hasta que pasa la fase 4. No hay atajos para cambios "pequeños": un arreglo de una línea también tiene plan (corto), revisión y prueba.
- Ningún agente aprueba su propio trabajo.
- Todo subagente corre en Sonnet: los cuatro del ciclo ya tienen `model: sonnet`, y cuando lances uno sin archivo propio (por ejemplo, el revisor adversario de `doubt-driven-development`) pásale `model: "sonnet"`. La sesión principal corre en Opus y solo coordina y supervisa. No subas a un modelo más caro sin que la persona lo pida.
- Nada de commit ni push sin que la persona lo pida.
- Nada se instala sin aprobación. Si un agente descubre que le falta algo que no está en `Lo que se necesita`, se detiene y lo escribe en la ficha. Tú se lo preguntas a la persona y, si lo aprueba, lo instalas y vuelves a llamar al agente.

## Instalaciones

El hook `.claude/hooks/instalaciones-aprobadas.mjs` hace cumplir esto:
- Un subagente nunca instala: el hook bloquea `npm install`, `npx`, `pnpm`, `yarn` y similares cuando los pide un agente.
- La sesión principal solo puede correr un comando idéntico a una línea aprobada de una ficha. Cualquier otro comando de instalación queda bloqueado, también en modo automático. La persona puede instalar por su cuenta con `!` en el prompt.

Cada paquete propuesto, en el plan o a mitad de una fase, va en la ficha con su razón:

```
- Instalación propuesta: `npm install -D paquete@1.2.3`. Razón: <para qué lo necesita esta tarea y por qué no basta lo que ya hay>
```

Sin razón no se evalúa: devuélveselo al agente. Con razón, evalúalo antes de llevárselo a la persona:
1. Que el nombre sea el oficial (no una imitación con una letra cambiada) y que la versión esté fija.
2. Que esté mantenido y tenga uso real (última versión reciente, descargas, repositorio activo).
3. Que la licencia permita usarlo en un producto que se cobra, y cuánto agrega a `node_modules`.
4. Que no se pueda resolver con lo que ya está instalado o con pocas líneas propias.
5. Que no contradiga un ADR. Si es una decisión de stack nueva, va como ADR aparte.

Llévale a la persona la razón del agente, tu evaluación y tu recomendación. Solo cuando ella apruebe, escribe debajo de la propuesta, con la fecha de hoy y el comando idéntico:

```
- Instalación aprobada (AAAA-MM-DD): `npm install -D paquete@1.2.3`
```

Nunca escribas una línea "Instalación aprobada" sin una respuesta de la persona en la conversación; el hook confía en ella. Luego corre el comando tal cual.

## Lo que aprendimos en la 001

La 001 (ciclo de vida de una tarea operativa) fue la primera ficha con código, el 2026-12-09 y 10. La 001a se cerró con 77 pruebas y 93,49 % de mutantes eliminados, después de cinco revisiones y tres pruebas.

Lo que sirvió:
- **La duda adversaria del plan.** Tres ciclos de `doubt-driven-development` encontraron 16, 15 y 12 cambios obligatorios antes de escribir código. Las preguntas que dejaron se le hicieron a la persona en rondas cortas, y sus respuestas mandan sobre la duda.
- **Partir la ficha** (001a con 36 escenarios y 001b con 22) cuando el plan pasa de unos 30 escenarios. Cada parte recorre el ciclo completo.
- **La revisión en sesión aparte.** Encontró lo que el implementador no vio: falta de evidencia rojo/verde en la segunda vuelta y, en la cuarta, un `.trim()` que el implementador quitó creyendo que sobraba y que partía duplicados.
- **El probador con la mutación oficial.** La primera prueba mostró que Stryker no corría y que faltaban pruebas; la segunda, que un archivo estaba bajo 80 % aunque el total pasara.
- **Pegar todo en la ficha tal cual** (revisiones, respuestas de la persona, decisiones de la sesión principal). Cuando se acabó el límite de uso a mitad de una corrección, la ficha bastó para retomar.
- **Darle al implementador decisiones cerradas.** Cuando la sesión principal ya decidió el cómo (por ejemplo, "usa `setupFiles`, demuéstralo con una sonda y quítala"), el agente termina en una vuelta.

Lo que no funcionó y cómo se corrigió:
- **Instalaciones sin control.** Antes del hook, el implementador corrió `npx` y `npm install` y la persona aprobó los avisos sin mirarlos. En modo automático las reglas `ask` no siempre preguntan. Por eso existe el hook y la regla de `Lo que se necesita`.
- **Agentes en el modelo grande.** Los subagentes corren en Sonnet (`model: sonnet` en cada agente); la sesión principal coordina y supervisa.
- **Pruebas que nunca se vieron fallar.** La primera implementación no tenía evidencia de rojo. Ahora la tabla Escenario | Rojo | Verde es obligatoria y su falta es bloqueante (`pruebas-utiles`).
- **"Pruebas que cubren" deducidas.** Cuando una prueba pasa a la primera, no basta con nombrar la que supuestamente la cubre: hay que romper el código a mano y ver fallar alguna.
- **Requisitos de la máquina.** La máquina tenía Node 18; hubo que instalar Node 24 con nvm y reiniciar. Comprueba `node --version` contra `.nvmrc` antes de llamar al implementador.
- **Revisar con el prompt ambiguo.** Sin el `--`, la primera revisión aparte falló. Sin acotar qué revisar, las vueltas repetidas releen toda la ficha.
- **Detener un agente a mitad de trabajo.** Si hay que pararlo (límite de uso, error), antes de relanzarlo revisa con `git diff` qué alcanzó a cambiar y busca sondas o cambios temporales.
