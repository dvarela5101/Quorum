# Quorum

Quorum es un centro de monitoreo para administradores de propiedad horizontal en Cali que manejan varios conjuntos. En una sola pantalla el administrador ve lo que tiene pendiente en cada conjunto: daños reportados por WhatsApp, obligaciones con la DIAN y compromisos de las reuniones de consejo. Lo paga el administrador, no el conjunto.

Usuaria principal: una administradora de 60 años que solo usa WhatsApp. Si no entiende una pantalla en 5 segundos, la pantalla está mal.

## Qué hace y qué no hace

- Hace (v1): convierte reportes y solicitudes de WhatsApp en tareas con dueño y plazo, le escribe al proveedor fijo, sigue las obras aprobadas por hitos con fotos, recuerda obligaciones legales y convierte actas en compromisos. El administrador puede tener asistentes.
- Al final de la v1: informe de transición y eliminar un conjunto de la cuenta. Es lo último que se construye.
- Después (v2): presentaciones de asamblea, conexión con el correo, SOS con llamada.
- No hace: contabilidad, cartera ni recaudo de cuotas; presentar declaraciones ante la DIAN; app para residentes; pagos a proveedores; atender emergencias que llegan por llamada.

Las reglas completas están en `docs/producto/reglas-de-negocio.md`, que es la fuente de verdad; no hay otra copia que mantener. Usa los términos de `GLOSSARY.md`.

## Estado

Primera tarea con código: `docs/tareas/001-ciclo-de-vida-tarea-operativa.md`. Trabajan tres personas en paralelo: quién hace qué y cómo, en `docs/equipo.md`. Cada decisión de stack va en `docs/adr/`; actualiza aquí tecnologías y comandos.

## Estructura

- `docs/producto/`: reglas de negocio y alcance.
- `docs/memoria/estado.md`: memoria compartida del proyecto. Léela al empezar y actualízala al terminar una sesión de trabajo.
- `docs/adr/`: decisiones de arquitectura y de producto, una por archivo.
- `docs/agents/`: configuración de las skills de mattpocock (issues, etiquetas, documentos de dominio).
- `docs/equipo.md`: reparto de tareas entre David, Yeiner y Juan Manuel, y reglas para no pisarse.
- `docs/tareas/`: una ficha por tarea, donde los agentes del ciclo se pasan el trabajo.
- `docs/diseno/`: propuesta de interfaz (tokens, contraste, prototipos). Aún sin aprobar.
- `.claude/skills/`: skills del proyecto. Las propias de Quorum están en español.
- `.claude/agents/`: un agente por fase del ciclo de desarrollo.

## Tecnologías y comandos

Monolito en TypeScript sobre Node.js 24 (`.nvmrc`), con npm, Vitest, StrykerJS y Playwright (`docs/adr/0002-monolito-en-typescript.md`). Framework web, base de datos y proveedor de WhatsApp: por definir. Sin linter.

Código en `src/` (un módulo por carpeta, con sus pruebas al lado); apoyo de pruebas (reloj falso, datos) en `tests/apoyo/` y pruebas de recorrido en `tests/recorrido/`. Las pruebas corren siempre en UTC: `vitest.config.ts` fija `TZ=UTC`.

- `npm test`: suite completa. `npm test -- src/tareas-operativas`: solo un módulo.
- `npm run test:watch`: pruebas en modo vigilancia.
- `npm run typecheck`: revisión de tipos (`tsc --noEmit`).
- `npm run mutation`: pruebas de mutación con Stryker (falla por debajo de 80 %). Un solo archivo: `npm run mutation -- --mutate src/tareas-operativas/tareas-operativas.ts`.

## Forma de trabajo

1. Antes de construir algo nuevo, define el spec con la persona: `/grill-me`, `/to-spec` y `/to-tickets`.
2. Todo cambio de código, aunque sea pequeño, sigue la skill `ciclo-de-desarrollo`: plan → implementación → revisión → prueba, con los agentes `planificador`, `implementador`, `revisor` y `probador` de `.claude/agents/`. Cada tarea lleva su ficha en `docs/tareas/`.
3. Se trabaja con TDD, pruebas de extremo a extremo y pruebas de mutación. Nadie revisa su propio trabajo.
4. Toda pantalla sigue `pantallas-para-mayores`.

## Convenciones

- Responde y documenta en español. Usa palabras de la vida real en la interfaz: "Bombillo dañado en Torre 3", no "Ticket #4512".
- La IA del producto propone y una persona confirma. Ningún pago, aprobación o envío al consejo sale sin un toque humano.

## Agent skills

### Issue tracker

Los issues viven en GitHub Issues de dvarela5101/Quorum. See `docs/agents/issue-tracker.md`.

### Triage labels

Etiquetas por defecto: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` y `docs/adr/` en la raíz. See `docs/agents/domain.md`.

## Qué no tocar

- No leas ni edites `.env` ni archivos con llaves. Si necesitas una variable nueva, agrégala a `.env.example` con un valor falso y avísale a la persona.
- No edites migraciones ya aplicadas. Crea una migración nueva.
- No hagas push, no despliegues y no crees recursos en la nube sin que la persona lo pida. Deja el commit listo y pregunta.
