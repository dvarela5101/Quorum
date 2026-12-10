# Trabajo en equipo

Tres personas desarrollan Quorum en paralelo, cada una con su propia sesión de Claude Code. Este archivo dice quién hace qué y cómo se trabaja. Si eres una sesión de Claude Code que acaba de empezar, léelo completo después de `AGENTS.md` y `docs/memoria/estado.md`.

## Quién hace qué

| Persona | Ficha | Qué construye | Carpeta | Toca plata o permisos |
| --- | --- | --- | --- | --- |
| David | `001` (parte 001b) | Plazos de la tarea operativa: 24 h sin respuesta del proveedor, cierre solo a las 48 h, "también preguntó", reasignación tras un "no quedó bien". Ya está planeada en la ficha 001. | `src/tareas-operativas/` | sí |
| Yeiner | `002-seguimiento-de-obra` | Seguimiento de una obra ya aprobada: registrar proveedor elegido, valor aprobado, fecha de entrega y quién aprobó; hitos con nombre libre que solo el administrador o su asistente marca como listos; colores (amarillo si un hito se atrasa, rojo si pasa la entrega); valor aprobado frente a lo cobrado, y todo cobro adicional queda pendiente de nueva aprobación. Reglas: sección "Obras" de `docs/producto/reglas-de-negocio.md`. | `src/obras/` | sí (plata) |
| Juan Manuel | `003-solicitudes-de-residentes` | Solicitudes de residentes: registrar una solicitud con su tipo, acuse con número de seguimiento y fecha de respuesta, plazos, estados, y residentes prioritarios (salen primero, plazo más corto, recordatorio a las 24 h, y la marca nunca se muestra al residente ni al consejo). Reglas: sección "Solicitudes de residentes". | `src/solicitudes/` | sí (permisos: quién ve la marca de prioritario) |

Igual que la 001a, todo es un módulo en memoria con reloj inyectado: sin WhatsApp, sin IA, sin base de datos y sin pantallas. Quedan para fichas posteriores: el cuadro comparativo de cotizaciones, las fotos por etapa y la IA que propone hitos (obras); el borrador de respuesta con IA, el registro de convivencia y el informe mensual (solicitudes); y convertir una tarea operativa en obra.

Si el plan sale grande, pártelo como la 001 (002a y 002b). Que cada parte quepa en una sesión.

### Lo que está pendiente en las reglas

Lo marcado **[Pendiente]** o **[Por verificar]** en las reglas no se implementa como regla firme. Ejemplos que les tocan:
- Solicitudes: el plazo de 3 días hábiles está pendiente. Que sea configurable por conjunto, con 3 por defecto. Antes de planear, decidan con Maria cómo se cuentan los días hábiles (festivos de Colombia).
- Obras: "Tope" sigue pendiente. La obra existe porque el consejo ya la aprobó; no hace falta el tope para seguirla.

Las preguntas de producto las responde Maria. Anoten la respuesta en la ficha, en "Respuestas de la persona", con la fecha.

### Números de ficha

Para no chocar: David usa 001 y luego 100 a 199, Yeiner 002 y luego 200 a 299, Juan Manuel 003 y luego 300 a 399. Si una tarea tiene issue en GitHub, igual usen su rango y pongan el enlace en `Issue:`.

## Antes de empezar

1. La rama `skills-por-fase` tiene el ciclo, el hook de instalaciones y la 001a. Hasta que se una a `main`, creen su rama desde ella: `git switch skills-por-fase && git pull && git switch -c 002-seguimiento-de-obra` (cada uno con su número).
2. Node 24 con nvm (`nvm install 24 && nvm use`, toma la versión de `.nvmrc`). Después instalen las dependencias **en su propia terminal, fuera de Claude Code**: `npm ci`. Claude Code no puede instalar nada que no esté aprobado en una ficha (ver "Instalaciones").
3. Comprueben que todo esté en verde: `npm run typecheck`, `npm test` y `npm run mutation`.
4. Abran Claude Code en la carpeta del proyecto y pídanle: "Empecemos la ficha NNN con el ciclo de desarrollo: <lo que construyes, de la tabla de arriba>".

## El ciclo de desarrollo

Todo cambio de código, aunque sea de una línea, sigue la skill `ciclo-de-desarrollo`. La sesión principal (la que abre cada persona, en Opus) solo coordina: no planea, no implementa, no revisa ni prueba. Cada fase la hace un agente de `.claude/agents/`, en Sonnet, con contexto limpio. Los agentes se pasan el trabajo solo por la ficha en `docs/tareas/`.

| Fase | Agente | Skills que carga | Entrega en la ficha |
| --- | --- | --- | --- |
| 1. Plan | `planificador` | `planear-tarea`, `codebase-design`, `pruebas-utiles`, `pruebas-extremo-a-extremo` | Escenarios de aceptación marcados por parte, seams, pruebas previstas y "Lo que se necesita" |
| 2. Implementación | `implementador` | `tdd`, `pruebas-utiles`, `codebase-design`, `pantallas-para-mayores`, `diagnosing-bugs`, `ponytail` | Código y pruebas con TDD, con la tabla rojo/verde |
| 3. Revisión | `revisor` | `revision-independiente`, `codebase-design`, `tdd`, `pantallas-para-mayores`, `code-review`, `ponytail-review` | Bloqueantes y menores, sin corregir nada |
| 4. Prueba | `probador` | `pruebas-extremo-a-extremo`, `pruebas-mutacion`, `pruebas-utiles`, `verification-before-completion`, `constraint-driven-development`, `accessibility-engineering` | Suite completa, recorrido y mutación, con números y veredicto |

Los agentes cargan sus skills solos. La sesión principal usa además `ciclo-de-desarrollo` y `doubt-driven-development`.

Paso a paso:
1. **Ficha.** La sesión principal crea `docs/tareas/NNN-nombre.md` con el esqueleto de `ciclo-de-desarrollo` y el pedido con las palabras de la persona.
2. **Plan.** Llama al `planificador`. Si la ficha toca plata o permisos (las tres de ahora lo hacen), pasa el plan por `doubt-driven-development`: hasta 3 ciclos de duda adversaria, que se anotan en la ficha. Luego le muestra el plan a la persona y le hace las preguntas que quedaron abiertas. **Es la única pausa obligatoria: nada se implementa sin que la persona apruebe el plan.**
3. **Implementación.** Llama al `implementador` con la ruta de la ficha.
4. **Revisión.** Si la ficha toca plata o permisos, la revisión va en una sesión aparte de Claude Code, que no comparte nada con esta, y su respuesta se pega tal cual en `## Revisión`:
   ```bash
   claude -p --agent revisor --model sonnet --allowedTools "Read,Grep,Glob,Bash(git diff:*),Bash(git status:*),Bash(git log:*),Bash(npm test:*),Bash(npm run typecheck:*)" -- "Revisa docs/tareas/NNN-nombre.md. No edites archivos: responde solo con el texto de la sección Revisión."
   ```
   El `--` antes del prompt es obligatorio; sin él, el prompt se toma como parte de `--allowedTools`. Si hay bloqueantes, se vuelve al paso 3.
5. **Prueba.** Llama al `probador`. Si algo falla o un archivo queda bajo 80 % de mutación, se vuelve al paso 3 y luego se repiten revisión y prueba.
6. **Cierre.** La sesión principal escribe `## Cierre` con la evidencia, actualiza `docs/memoria/estado.md` y le pregunta a la persona si hace el commit.

Tres vueltas sin quedar en verde: se para y se le pregunta a la persona. Probablemente el plan está mal.

## Reglas que no se negocian

- **Pruebas que se ven fallar.** Cada prueba se ve fallar por la razón correcta antes de escribir el código, y luego pasar. Un error de compilación o de import no cuenta como rojo. La ficha lleva la tabla Escenario | Rojo (mensaje) | Verde. Si falta, el revisor lo marca como bloqueante.
- **Mutación.** Mínimo 80 % por archivo. No se baja el mínimo ni se anotan excepciones. Antes de quitar código "redundante" para matar un mutante, busquen la entrada que lo distinga: en la 001a quitamos un `.trim()` que sí hacía falta y la revisión lo atrapó.
- **Hora.** Las pruebas corren en UTC (`vitest.config.ts` y `tests/apoyo/exigir-utc.ts`). Las fechas del negocio son de Bogotá: usen un reloj inyectado, nunca `new Date()` directo en el código.
- **Nadie revisa su propio trabajo**, y la revisión de plata o permisos siempre va en sesión aparte.
- **Términos.** Usen los de `GLOSSARY.md` en código, pruebas y textos. Si necesitan un término nuevo, agréguenlo ahí en su rama.
- **Git.** Ni commit ni push sin que la persona lo pida. Nada de `.env` ni llaves.

## Instalaciones

Un hook (`.claude/hooks/instalaciones-aprobadas.mjs`) bloquea `npm install`, `npx` y parecidos, salvo que el comando exacto esté aprobado en una ficha:

1. El planificador escribe en "Lo que se necesita": ``- Instalación propuesta: `npm install -D --save-exact paquete@x.y.z`. Razón: …``.
2. La sesión principal la evalúa (nombre oficial y versión fija, mantenido, licencia y tamaño, no hay forma sin instalar, no choca con un ADR) y le pregunta a la persona.
3. Con el sí de la persona escribe ``- Instalación aprobada (AAAA-MM-DD): `comando` `` y solo entonces la ejecuta. Los subagentes nunca instalan.

Como `package.json` y `package-lock.json` son compartidos, avisen en el grupo antes de instalar algo. El que llegue segundo hace `git pull` y `npm ci` antes de seguir.

## Para no pisarse

- Cada quien trabaja solo en su carpeta de `src/` y en su ficha. No toquen el módulo de otro; si lo necesitan, díganlo en el grupo.
- `tests/apoyo/` es compartido. Usen `reloj-falso.ts` tal cual. Si necesitan datos de prueba propios, créenlos en un archivo nuevo (`tests/apoyo/datos-obras.ts`, `tests/apoyo/datos-solicitudes.ts`) en vez de cambiar `datos-de-prueba.ts`.
- Si su módulo necesita algo que ya existe en otro (por ejemplo, normalizar teléfonos), por ahora impórtenlo sin cambiarlo. Si hay que cambiarlo, es una ficha aparte.
- `docs/memoria/estado.md`, `AGENTS.md` y `GLOSSARY.md` los editan todos: cambios pequeños, cada quien en su propia línea con fecha y nombre, para que los conflictos al unir sean fáciles.
- Una rama por ficha y un pull request hacia `main`. Antes de abrirlo, `git pull` de `main`, y `npm test` y `npm run mutation` en verde otra vez.
- Las decisiones de stack (framework web, base de datos, proveedor de WhatsApp) siguen pendientes y van en un ADR que se acuerda entre los tres. Ninguna ficha de ahora las necesita.
