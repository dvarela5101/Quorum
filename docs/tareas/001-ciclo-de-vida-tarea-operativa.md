# 001. Ciclo de vida de una tarea operativa

Issue: sin issue
Toca plata o permisos: sí (no toca plata: Maria quitó montos y tope de la 001; sí toca permisos, porque duplicados, escrituras y consultas deben separar conjuntos y administradores, ADR 0001)
Estado: 001a y 001b cerradas; 001c sin empezar; 001d en `docs/tareas/001d-residentes.md`

## Pedido

Primera ficha del ciclo, tal como la dejó `docs/memoria/estado.md` (2026-12-10): "el ciclo de vida de una tarea operativa (reporte simulado, duplicados, estados, seguimiento a 24 h y cierre a 48 h), sin WhatsApp ni IA. Envío al proveedor fijo fuera de alcance mientras el tope esté pendiente."

Spec: sección "Tareas operativas (daños)" de `docs/producto/reglas-de-negocio.md`, reglas 1, 3, 7 y 8 y los estados Reportada → Asignada → Programada → Hecha → Cerrada. Términos de `GLOSSARY.md`.

Fuera de alcance en esta ficha:
- WhatsApp real y la IA: el reporte llega simulado, con conjunto, zona y categoría ya puestos.
- La clasificación automática y la bandeja Revisar (regla 2).
- El aviso de crítico (regla 4), el envío al proveedor fijo y el tope (reglas 5 y 6, tope [Pendiente]).
- Mantenimientos programados (regla 9) y la conversión en obra.
- Pantallas: todavía no hay framework web (ADR 0002).

### Pedido de la 001b (David, 2026-12-10)

David: "Me tocó la 001b: la segunda parte de la ficha docs/tareas/001-ciclo-de-vida-tarea-operativa.md. Son los plazos de 24 y 48 h, el registro de 'también preguntó' y qué pasa después de un 'no quedó bien'." Después de la quinta ronda de preguntas pidió arrancar el ciclo.

Para el planificador:
- **Mandan la quinta ronda** ("Respuestas de la persona") y las reglas 3, 5 a 8, 10 y 11 de Tareas operativas, ya actualizadas. Lo que diga distinto el plan de abajo (secciones 1 a 6) se reescribe. El alcance de la 001b es el de P11. Los mensajes automáticos a residentes son de la ficha 100 y la fecha que propone el proveedor, de la 101: no entran.
- **No se toca lo que ya está cerrado de la 001a,** salvo lo que cambie por la quinta ronda: la fila "Asignada → marcarla Hecha", el +0, el aviso con el texto del residente, un aviso por persona sobre una Cerrada y la respuesta de quien reportó después de otro "no". Cada escenario de 001a que cambie se marca [001b] y dice qué cambia.
- **Coordinación con Yeiner (ficha 002, rama `002-seguimiento-de-obra`):**
  - `tests/apoyo/datos-de-prueba.ts` lo usa la 002 tal cual: no se cambia nada de lo que ya tiene. Lo nuevo va en otro archivo de `tests/apoyo/`, o se agrega sin tocar lo existente.
  - En `stryker.config.json`, si hay que tocar `mutate`, que sea en pocas líneas. Mejor no crear archivos nuevos con reglas si caben en los que ya se mutan.
  - La 002 copia `normalizarTelefono` y `esFechaDeCalendario`. El cambio del +0 se le avisa a Yeiner; aquí no se toca `src/obras/`.
- **Engram:** no está instalado en esta máquina. Los agentes de esta rama no lo usan.
- **Toca plata o permisos: sí** (permisos), igual que la 001a: la revisión va en sesión aparte y el plan pasa por la duda adversaria.

## Plan

### 1. Qué hace y qué no hace

Hace: deja listo el proyecto mínimo (package.json, TypeScript, Vitest, StrykerJS y comandos) y crea el módulo `tareas-operativas`. Todo vive en memoria y el tiempo lo da un reloj que se inyecta. El módulo:
- Recibe un reporte simulado: conjunto por id, zona, categoría, descripción corta, y nombre y teléfono de quien reporta. Rechaza textos vacíos, categorías fuera de la lista, teléfonos que no se pueden normalizar y conjuntos que no existen. Suma el reporte a la tarea abierta de la misma categoría y zona normalizada del mismo conjunto, o crea una tarea nueva con un id no predecible que genera el módulo. La categoría "otro" nunca suma.
- Tiene, por conjunto, la tabla categoría → proveedor fijo (cuarta ronda de Maria). Asignar es un solo toque del administrador: si la categoría tiene proveedor fijo, se usa ese; si no, el administrador escoge uno. Al asignar o reasignar sale un mensaje por enviar al proveedor pidiendo fecha de visita. No hay montos, tope ni aprobación de gasto. Esto cambia lo que decía el Pedido sobre el envío al proveedor fijo.
- Lleva la tarea por Reportada → Asignada → Programada → Hecha → Cerrada, con una tabla de transiciones cerrada (sección 3). El administrador asigna y reasigna, registra y cambia la fecha de visita (válida y, en 001b, no anterior a hoy en Cali) y marca Hecha con la foto del proveedor, desde Programada o (001b, P9) desde Asignada si el proveedor ya vino y nadie registró la fecha.
- En cada ronda de Hecha le pregunta "¿Quedó bien?" una vez a cada persona que reportó. El primer "sí" cierra la tarea. En 001b las preguntas salen siempre en el acto y las 48 horas del cierre cuentan desde `marcarHecha`. En 001c, si se marca Hecha entre las 21:00 y las 6:59 de Cali, las preguntas esperan y salen a las 7:00 por `revisarPlazos` (sexta ronda, P3), y las 48 horas cuentan desde que salen, para que quien reportó tenga 48 horas completas.
- Un "no" de quien reportó, o un reporte nuevo del mismo daño cuando la tarea está Hecha, devuelve la tarea a Asignada con el mismo proveedor y sin fecha. La tarea queda en rojo con el motivo "no quedó bien" y sale un aviso al administrador, con lo que escribió la persona (001d). El caso lo lleva el administrador: no hay recordatorios al proveedor hasta que registre una fecha nueva, y reasignar no quita ese motivo. Si pasan 3 días corridos sin fecha nueva, el administrador recibe un solo recordatorio (001d). Un "no" de quien reportó sobre una tarea Cerrada la deja Cerrada y avisa al administrador, una vez por persona (001d; en 001b y 001c avisa cada vez, como en 001a).
- La respuesta de alguien que no reportó nunca cambia el estado ni dispara avisos. En 001d queda anotada en la tarea ("también preguntó", con cuántas veces y la última vez), la tarea muestra "residente espera respuesta" y el administrador la quita con "Ya le respondí". El mensaje automático de respuesta a esa persona es de la ficha 100.
- En 001b: el rojo y el cierre a las 48 horas se calculan con el reloj en un solo lugar, el "estado efectivo" de la tarea, que todas las operaciones aplican antes de hacer lo suyo (`recibirReporte`, `asignar`, `programar`, `marcarHecha`, `responderArreglo` y `tareasDe`). `revisarPlazos` es una operación interna del programador del sistema (no de un administrador) y devuelve los grupos de todos: recordatorios al proveedor (24 horas sin fecha, no llegó en la fecha), un aviso al administrador 24 horas después de que un recordatorio salió ("Puede llamarlo o cambiar de proveedor") y el informe de cierres. Todo agrupado por administrador y sin repetir. Su forma final (con `preguntas`, hoy vacío) se fija desde 001b. **En 001b no conoce el horario silencioso.**
- En 001c: el horario silencioso (nada por plazo sale entre las 9:00 p. m. y las 7:00 a. m. de Cali) y las preguntas "¿Quedó bien?" de una Hecha marcada de noche, que salen a las 7:00 en el campo `preguntas`. Lo que sale en el acto, a cualquier hora: el mensaje al proveedor de `asignar` y el aviso de "no quedó bien" al administrador (sexta ronda).
- En 001d: lo de los residentes ("también preguntó", "Ya le respondí", respuestas tras otro "no", un aviso por persona sobre una Cerrada y el texto del residente en los avisos) y el recordatorio de 3 días al administrador después de un "no".
- Recibe quién pide cada escritura y cada consulta, y la respuesta del residente llega con el conjunto por donde entró. Si el conjunto o la tarea no existen o son de otro administrador, responde siempre con el mismo error. Lo que devuelve son copias profundas.

No hace: WhatsApp, IA, urgencia, crítico, bandeja Revisar, montos, tope, aprobación del consejo, conversión en obra, mantenimientos programados, asistentes, registro de quién hizo cada acción, adjuntos del reporte ni fotos en el mensaje al proveedor, validar el proveedor contra los contactos, base de datos ni pantallas. Tampoco los mensajes automáticos a residentes (tranquilidad y "gracias", ficha 100), la fecha que propone el proveedor con su aprobación a más de 7 días (ficha 101), ni mostrar fechas en palabras. Los mensajes al proveedor, recordatorios, preguntas y avisos se devuelven como mensajes por enviar; nadie los envía todavía.

### 2. Escenarios de aceptación

Datos comunes:
- Conjuntos, identificados por id y con un solo administrador cada uno: `almendros-gloria` ("Los Almendros") y `lili` ("Bosques del Lili") son de la administradora Gloria; `pance` ("Torres de Pance") y `almendros-hernan` (otro "Los Almendros", mismo nombre) son del administrador Hernán.
- Proveedores fijos:
  - almendros-gloria: plomería → "Plomería Rengifo" (3157778899). Eléctrico no tiene proveedor fijo.
  - pance: ascensor → "Ascensores Andinos" (fijo 602 333 4455).
- Otros proveedores: "Plomería Caicedo" (3168887766) y "Eléctricos Mina" (3112223344).
- Personas que reportan: la residente Marta (3001112233) y el guarda Jairo (3004445566). Pedro (3009990000) no reportó nada.
- Teléfonos guardados en formato internacional: `+573001112233`.
- Horas en hora de Cali (America/Bogota, UTC-5). El lunes 7 de diciembre de 2026 es el día de partida. En el reloj falso y en los datos de prueba las horas se escriben con el desfase, por ejemplo `2026-12-07T09:00-05:00`. Las pruebas corren con `TZ=UTC`.
- Cada escenario lleva su parte del corte (sección 5): [001a], [001b], [001c] o [001d]. El corte vigente es el de la sexta ronda, punto 4: 001b = plazos del proveedor (24 horas, "no llegó", aviso al administrador) y cierre a 48 horas contado desde `marcarHecha`; 001c = horario silencioso y preguntas "¿Quedó bien?" que esperan a la mañana; 001d = lo de los residentes y el recordatorio de 3 días. Un escenario de 001a que cambia lleva la marca [001b] o [001d] en su título y, debajo, dice qué cambia; el texto de 001a queda como se cerró.
- Plazos: "revisar plazos" es llamar a `revisarPlazos()` con el reloj en esa hora. Mientras no haya WhatsApp ni un programador de tareas, un mensaje "sale" cuando `revisarPlazos` lo devuelve. **En 001b, `revisarPlazos` no conoce el horario silencioso**: devuelve lo vencido a cualquier hora, y `marcarHecha` devuelve las preguntas siempre en el acto. Ninguna aserción de 001b habla de noche. En 001c, de 21:00 a 6:59 de Cali no sale nada "por plazo" (recordatorios, avisos por plazo, informe de cierres y las preguntas de una Hecha marcada de noche); desde las 7:00 sí. Salen siempre en el acto: el mensaje al proveedor de `asignar` y el aviso de "no quedó bien" al administrador.
- Estado efectivo: toda operación mira primero la tarea con el reloj. Una tarea Hecha cuyas preguntas salieron hace 48 horas o más es Cerrada desde esa hora exacta, aunque nadie haya revisado plazos. En 001b las preguntas salen al marcar Hecha; en 001c pueden salir después.
- Datos nuevos de prueba (001b): todas las tareas son de plomería en almendros-gloria con "Plomería Rengifo", y se distinguen por zona ("Torre 2", "Torre 3", "Torre 4"). Jueves 10, viernes 11, sábado 12, domingo 13 y lunes 14 de diciembre de 2026.

Reporte y duplicados (regla 3):

```
Escenario: un reporte sin tarea abierta crea una tarea nueva [001a]
  Dado "Los Almendros" de Gloria sin tareas abiertas
  Cuando Marta reporta "Fuga en el baño comunal" en almendros-gloria, zona "Torre 2", categoría plomería, el lunes 7 a las 9:00
  Entonces se crea una tarea Reportada en almendros-gloria, zona "Torre 2", plomería, con descripción "Fuga en el baño comunal"
  Y la tarea tiene un id que generó el módulo
  Y la tarea tiene un reporte, el de Marta, con teléfono "+573001112233"

Escenario: reporte duplicado se suma a la tarea abierta [001a]
  Dado la tarea abierta de plomería en "Torre 2" de almendros-gloria, nacida del reporte de Marta
  Cuando Jairo reporta "Sale agua por el techo" en almendros-gloria, zona "Torre 2", plomería
  Entonces no se crea una tarea nueva
  Y la tarea queda con dos reportes, el de Marta y el de Jairo
  Y su descripción sigue siendo "Fuga en el baño comunal"

Escenario: misma zona pero otra categoría crea otra tarea [001a]
  Dado la tarea abierta de plomería en "Torre 2" de almendros-gloria
  Cuando Jairo reporta "Bombillo dañado" en "Torre 2", categoría eléctrico
  Entonces se crea una tarea nueva de eléctrico en "Torre 2"

Escenario: misma categoría pero otra zona crea otra tarea [001a]
  Dado la tarea abierta de plomería en "Torre 2" de almendros-gloria
  Cuando Jairo reporta una fuga en "Torre 3", plomería
  Entonces se crea una tarea nueva de plomería en "Torre 3"

Escenario: la zona se compara sin mayúsculas, tildes ni espacios de más [001a]
  Dado una tarea abierta de plomería en "Portería" y otra en "Torre 2" de almendros-gloria
  Cuando llegan reportes de plomería con zona "porteria" y con zona " Torre  2 "
  Entonces cada uno se suma a su tarea y no se crea ninguna nueva
  Y un reporte con zona "Torre 2, piso 3" sí crea una tarea nueva

Escenario: la categoría "otro" nunca se suma como duplicado [001a]
  Dado una tarea abierta de categoría otro en "Portería" de almendros-gloria
  Cuando Jairo reporta "Huele a gas" en "Portería", categoría otro
  Entonces se crea una tarea nueva

Escenario: un reporte igual en otro conjunto de la misma administradora no se suma [001a]
  Dado la tarea abierta de plomería en "Torre 2" de almendros-gloria con un reporte
  Cuando llega un reporte de fuga en lili, zona "Torre 2", plomería
  Entonces se crea una tarea nueva en lili, con un id distinto al de la tarea de almendros-gloria
  Y la tarea de almendros-gloria sigue con un solo reporte

Escenario: un conjunto con el mismo nombre de otro administrador no mezcla tareas (debe bloquearse) [001a]
  Dado la tarea abierta de plomería en "Torre 2" de almendros-gloria
  Cuando llega un reporte de fuga en almendros-hernan, zona "Torre 2", plomería
  Entonces se crea una tarea nueva en almendros-hernan
  Y Gloria no ve la tarea de almendros-hernan y Hernán no ve la de almendros-gloria

Escenario: un reporte después del cierre abre una tarea nueva [001a]
  Dado la tarea de plomería en "Torre 2" de almendros-gloria en estado Cerrada
  Cuando Marta reporta otra fuga en "Torre 2", plomería
  Entonces se crea una tarea nueva en estado Reportada

Escenario: un reporte de un conjunto que no existe se rechaza (debe fallar) [001a]
  Dado que no hay ningún conjunto con id "conjunto-inventado"
  Cuando llega un reporte para "conjunto-inventado"
  Entonces se rechaza con el error "no encontrado" y no se crea ninguna tarea

Escenario: los datos inválidos del reporte se rechazan (debe fallar) [001a]
  Dado "Los Almendros" de Gloria sin tareas
  Cuando llega un reporte con zona "   ", con descripción "", con nombre de quien reporta "  " o con categoría "jardinería"
  Entonces cada uno se rechaza como dato inválido y no se crea ninguna tarea

Escenario: los teléfonos se normalizan o se rechazan [001a; cambia en 001b: ver "Escenarios de 001a que cambian"]
  Dado "Los Almendros" de Gloria
  Cuando llegan reportes desde "300 111 2233", "573001112233", "602 555 1234" (fijo de Cali) y "+58 412 555 1234" (Venezuela)
  Entonces quedan guardados como "+573001112233", "+573001112233", "+576025551234" y "+584125551234"
  Y los reportes desde "hola", "300111223" (9 dígitos), "30011122334" (11 dígitos) y "+57 300 111 223" se rechazan como dato inválido
```

Asignación con proveedor fijo (cuarta ronda de Maria):

```
Escenario: asignar con un toque usa el proveedor fijo y le pide fecha [001a]
  Dado la tarea Reportada de plomería en "Torre 2" de almendros-gloria
  Cuando Gloria la asigna sin escoger proveedor
  Entonces la tarea queda Asignada con "Plomería Rengifo"
  Y hay un mensaje por enviar a "+573157778899" que pide fecha de visita para "Fuga en el baño comunal, Torre 2, Los Almendros"

Escenario: sin proveedor fijo el administrador tiene que escoger uno (debe fallar si no escoge) [001a]
  Dado la tarea Reportada de eléctrico en "Torre 2" de almendros-gloria, categoría sin proveedor fijo
  Cuando Gloria la asigna sin escoger proveedor
  Entonces se rechaza como dato inválido, la tarea sigue Reportada y no hay mensaje
  Y cuando la asigna a "Eléctricos Mina", queda Asignada y hay un mensaje por enviar a "+573112223344"

Escenario: el administrador cambia de proveedor [001a]
  Dado la tarea Programada con "Plomería Rengifo" para "2026-12-09"
  Cuando Gloria la reasigna a "Plomería Caicedo"
  Entonces la tarea queda Asignada con "Plomería Caicedo" y sin fecha de visita
  Y hay un mensaje por enviar a "+573168887766" que pide fecha de visita
  Y una tarea Asignada a Rengifo que Gloria reasigna a Caicedo también queda Asignada con Caicedo

Escenario: un proveedor con datos inválidos se rechaza (debe fallar) [001a]
  Dado la tarea Reportada de eléctrico en "Torre 2" de almendros-gloria
  Cuando Gloria la asigna a un proveedor con nombre "  " o con teléfono "123"
  Entonces se rechaza como dato inválido, la tarea sigue Reportada y no hay mensaje
```

Estados y respuesta de quien reportó (regla 8 y respuestas de Maria):

```
Escenario: la tarea recorre los estados en orden [001a]
  Dado la tarea de plomería en "Torre 2" de almendros-gloria, Reportada, con reportes de Marta y Jairo
  Cuando Gloria la asigna con un toque
  Entonces queda Asignada con "Plomería Rengifo"
  Cuando Gloria registra la fecha de visita "2026-12-09" que dio el proveedor
  Entonces queda Programada
  Cuando Gloria marca Hecha con la foto del proveedor "foto-arreglo-torre2.jpg"
  Entonces queda Hecha
  Y hay una pregunta "¿Quedó bien el arreglo?" por enviar a Marta y otra a Jairo
  Cuando Marta responde que sí quedó bien, por almendros-gloria
  Entonces queda Cerrada

Escenario: una sola pregunta por persona aunque haya reportado dos veces con otro formato de teléfono [001a]
  Dado la tarea con un reporte de Marta desde "3001112233", otro de Marta desde "+57 300 111 2233" y uno de Jairo desde "573004445566", Programada
  Cuando Gloria marca Hecha con foto
  Entonces hay exactamente dos preguntas por enviar: una a "+573001112233" y una a "+573004445566"
  Y cuando Marta responde que sí desde "573001112233", la respuesta se acepta y la tarea queda Cerrada

Esquema del escenario: una transición que no vale se rechaza (debe fallar) [001a; cambia en 001b: sale la fila "Asignada | marcarla Hecha"]
  Dado una tarea en estado <estado>
  Cuando Gloria intenta <operación>
  Entonces se rechaza con un error de transición inválida que dice "<estado>"
  Y la tarea sigue <estado>, con el mismo proveedor y la misma fecha

  Ejemplos:
    | estado     | operación                  |
    | Reportada  | registrar una fecha        |
    | Reportada  | marcarla Hecha             |
    | Asignada   | marcarla Hecha             |
    | Hecha      | marcarla Hecha             |
    | Hecha      | asignarla                  |
    | Hecha      | registrar una fecha        |
    | Cerrada    | asignarla                  |
    | Cerrada    | registrar una fecha        |
    | Cerrada    | marcarla Hecha             |

Escenario: una respuesta sobre una tarea que no está Hecha se ignora [001a]
  Dado la tarea en estado Asignada con el reporte de Marta
  Cuando Marta responde que sí quedó bien, o que no
  Entonces no hay error ni aviso y la tarea sigue Asignada

Escenario: Hecha sin foto se rechaza (debe fallar) [001a]
  Dado la tarea en estado Programada
  Cuando Gloria intenta marcarla Hecha con foto "" o con foto "   "
  Entonces se rechaza como dato inválido y la tarea sigue Programada

Escenario: una fecha de visita mal escrita o imposible se rechaza (debe fallar) [001a]
  Dado la tarea Asignada
  Cuando Gloria registra la fecha "9/12/2026", "2026-13-01" o "2026-02-30"
  Entonces cada una se rechaza como dato inválido y la tarea sigue Asignada

Escenario: un "sí" después del cierre no cambia nada [001a]
  Dado la tarea Cerrada porque Marta dijo que sí
  Cuando Jairo responde después que sí quedó bien
  Entonces no hay error, no hay aviso y la tarea sigue Cerrada

Escenario: un "no" después del cierre avisa al administrador [001a; cambia en 001d: un aviso por persona y con su texto]
  Dado la tarea Cerrada porque Marta dijo que sí
  Cuando Jairo responde que no quedó bien
  Entonces la tarea sigue Cerrada
  Y hay un aviso por enviar a Gloria que nombra "Fuga en el baño comunal, Torre 2, Los Almendros"

Escenario: "no quedó bien" devuelve la tarea al proveedor y al administrador [001a]
  Dado la tarea Hecha, asignada a "Plomería Rengifo", con fecha "2026-12-09"
  Cuando Marta responde que no quedó bien
  Entonces la tarea vuelve a Asignada con "Plomería Rengifo" y sin fecha de visita
  Y está en rojo con el motivo "no quedó bien"
  Y hay un aviso por enviar a Gloria que nombra "Fuga en el baño comunal, Torre 2, Los Almendros"
  Y no hay ningún mensaje por enviar al proveedor

Escenario: un reporte del mismo daño sobre una tarea Hecha cuenta como "no quedó bien" [001a]
  Dado la tarea de plomería en "Torre 2" Hecha
  Cuando Jairo reporta otra fuga en "Torre 2", plomería
  Entonces no se crea una tarea nueva y el reporte se suma
  Y la tarea vuelve a Asignada con el mismo proveedor, sin fecha, en rojo con el motivo "no quedó bien", con aviso a Gloria

Escenario: se vuelve a preguntar en cada ronda de Hecha [001a]
  Dado la tarea Hecha y Marta respondió que no quedó bien, así que está Asignada con "Plomería Rengifo"
  Cuando Gloria registra la fecha nueva "2026-12-11"
  Entonces queda Programada y sin el motivo "no quedó bien"
  Cuando Gloria la marca Hecha otra vez con una foto nueva
  Entonces hay de nuevo una pregunta para Marta y otra para Jairo
  Y cuando Marta responde que sí, la tarea queda Cerrada

Escenario: el administrador cambia la fecha de visita [001a]
  Dado la tarea Programada para "2026-12-09"
  Cuando Gloria registra la fecha nueva "2026-12-11"
  Entonces la tarea sigue Programada con fecha "2026-12-11"

Escenario: quien no reportó no cambia la tarea ni dispara avisos (debe bloquearse) [001a; sigue igual, y en 001d además queda anotado]
  Dado la tarea Hecha con reportes de Marta y Jairo, y otra tarea Cerrada de almendros-gloria
  Cuando Pedro, que no reportó, responde "no quedó bien" sobre cada una, y "sí" sobre la Hecha
  Entonces no hay error ni aviso
  Y la primera sigue Hecha y la segunda sigue Cerrada
```

Separación por administrador (ADR 0001):

```
Escenario: una tarea que no existe da el mismo error que una ajena (debe fallar) [001a]
  Dado que no hay ninguna tarea con id "tarea-inventada"
  Cuando Gloria intenta asignarla, registrar una fecha o marcarla Hecha, o Marta responde sobre ella por almendros-gloria
  Entonces cada operación se rechaza con el error "no encontrado"
  Y es el mismo error que recibe Gloria con la tarea de ascensor de pance

Escenario: un administrador no puede cambiar una tarea de un conjunto ajeno (debe bloquearse) [001a]
  Dado la tarea de ascensor en "Torre A" de pance, de Hernán, Reportada
  Cuando Gloria intenta asignarla, registrar una fecha o marcarla Hecha
  Entonces cada operación se rechaza con el error "no encontrado"
  Y la tarea sigue Reportada, sin proveedor y sin mensaje por enviar

Escenario: una respuesta que llega por otro conjunto no toca la tarea (debe bloquearse) [001a]
  Dado la tarea Hecha de almendros-gloria con el reporte de Marta
  Cuando Marta responde que sí sobre esa tarea pero por lili, por almendros-hernan o por "conjunto-inventado"
  Entonces cada respuesta se rechaza con el error "no encontrado" y la tarea sigue Hecha

Escenario: un administrador no ve tareas de un conjunto que no es suyo (debe bloquearse) [001a]
  Dado una tarea abierta en almendros-gloria, otra en lili y una de ascensor en pance
  Cuando Gloria pide las tareas de pance
  Entonces se rechaza con el error "no encontrado"
  Y cuando pide las de "conjunto-inventado" recibe exactamente el mismo error
  Y cuando pide todas sus tareas ve las dos suyas y ninguna de pance

Escenario: lo que devuelven las operaciones no cambia las tareas [001a]
  Dado la tarea Asignada a "Plomería Rengifo" en almendros-gloria, con el reporte de Marta
  Cuando una prueba cambia, en lo que devolvieron `recibirReporte`, `asignar` y la consulta de Gloria, el estado, el nombre del proveedor y `reportes[0].reportante.telefono`, y agrega un reporte a la lista
  Y cambia el teléfono en las preguntas que devolvió `marcarHecha` y en el aviso que devolvió `responderArreglo`
  Entonces la siguiente consulta sigue mostrando la tarea como estaba
  Y la siguiente ronda de preguntas sale con los teléfonos guardados
```

Configuración de las pruebas:

```
Escenario: las pruebas corren en UTC [001a]
  Dado la configuración de Vitest
  Cuando corre la prueba testigo, también dentro de Stryker
  Entonces `new Date().getTimezoneOffset()` es 0

Escenario: el reloj falso no acepta horas sin desfase (debe fallar) [001a]
  Cuando una prueba crea el reloj falso con "2026-12-07T09:00" o lo mueve a esa hora
  Entonces se rechaza
  Y con "2026-12-07T09:00-05:00" funciona
```

Datos del módulo [001b]:

```
Escenario: la configuración inválida no deja crear el módulo (debe fallar) [001b]
  Cuando se crea el módulo con dos conjuntos con el mismo id, con dos conjuntos del mismo administrador y el mismo nombre (los textos de los mensajes no los distinguirían), con un conjunto de nombre "  " o de administrador "", con un proveedor fijo de un conjunto que no existe, con un proveedor fijo de categoría "jardinería", con dos proveedores fijos para plomería en almendros-gloria, con un proveedor fijo de nombre "  ", o con un proveedor fijo de teléfono "123" o "+0 300 111 2233"
  Entonces cada intento se rechaza al crear el módulo (no al asignar) con un error de configuración inválida

Escenario: cambiar la lista de conjuntos después de crear el módulo no lo afecta [001b]
  Dado el módulo creado con la lista de conjuntos y proveedores fijos
  Cuando una prueba cambia el administrador de pance a Gloria en la lista original y borra el proveedor fijo de plomería
  Entonces Gloria sigue sin ver pance y asignar con un toque sigue usando "Plomería Rengifo"
```

Zona (regla 3, P6):

```
Escenario: "Peña" y "Pena" son la misma zona [001b, prueba de caracterización: ya pasa con el código de 001a; su rojo se ve rompiendo `normalizarZona` a mano]
  Dado una tarea abierta de plomería en "Bloque Peña" de almendros-gloria
  Cuando llega un reporte de plomería con zona "bloque pena"
  Entonces el reporte se suma a esa tarea y no se crea otra
  Y un reporte con zona "Bloque Pina" sí crea una tarea nueva
```

Escenarios de 001a que cambian:

```
Escenario: los teléfonos que empiezan por +0 se rechazan (debe fallar) [001b, cambia el de 001a "los teléfonos se normalizan o se rechazan"]
  Cambia: se agrega el rechazo de un teléfono internacional cuyo indicativo empieza por 0 (P7.4). Lo demás del escenario de 001a sigue igual.
  Dado "Los Almendros" de Gloria y la tarea Reportada de eléctrico
  Cuando llegan reportes desde "+0 300 111 2233" y desde "+0123456789", y Gloria asigna a un proveedor con teléfono "+0 300 111 2233"
  Entonces cada uno se rechaza como dato inválido y no se crea tarea, ni queda proveedor, ni sale mensaje
  Y un reporte desde "+1 234 567 8901" (otro país, indicativo 1) sí se acepta y queda "+12345678901"

Esquema del escenario: una transición que no vale se rechaza (debe fallar) [001b, cambia el esquema de 001a]
  Cambia: sale la fila "Asignada | marcarla Hecha" (ahora vale, ver "Hecha desde Asignada"). Quedan 8 ejemplos: Reportada con registrar una fecha y con marcarla Hecha; Hecha con marcarla Hecha, asignarla y registrar una fecha; Cerrada con asignarla, registrar una fecha y marcarla Hecha. Lo demás (el error dice el estado, la tarea queda igual) no cambia.
```

Pasar a Hecha sin fecha y fecha pasada (P9):

```
Escenario: el proveedor ya vino y nadie registró la fecha: se marca Hecha desde Asignada [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, sin fecha de visita, con reportes de Marta y Jairo
  Cuando Gloria la marca Hecha con la foto "foto-arreglo-torre2.jpg" el lunes 7 a las 15:00
  Entonces queda Hecha, con una pregunta "¿Quedó bien el arreglo?" por enviar a Marta y otra a Jairo
  Y el martes 8 a las 10:00 la tarea no está en rojo y revisar plazos no da recordatorios (ya no hay plazo de 24 horas)
  Y una tarea Reportada de la misma categoría sigue sin poder marcarse Hecha (transición inválida)
  Y cuando Marta responde que no quedó bien el martes 8 a las 15:00, la tarea vuelve a Asignada solo con el motivo "no quedó bien": el plazo de 24 horas que arrancó el lunes 7 a las 10:00 se cerró al pasar a Hecha y no revive (no hay rojo "sin respuesta" ni recordatorio al proveedor el martes 8 a las 15:00, ni el miércoles 9 a las 10:00)

Escenario: una fecha de visita pasada en Cali se rechaza (debe fallar) [001b]
  Dado la tarea Asignada y el reloj en el lunes 7 a las 23:00 en Cali (`2026-12-07T23:00-05:00`, ya martes 8 en UTC)
  Cuando Gloria registra la fecha "2026-12-06"
  Entonces se rechaza como dato inválido y la tarea sigue Asignada
  Y cuando registra "2026-12-07", la fecha se acepta porque en Cali todavía es hoy
  Y no hay límite hacia adelante: "2027-03-15" se acepta (P9.1; la aprobación a más de 7 días es de la ficha 101)
```

Seguimiento al proveedor (regla 7). Un recordatorio lleva `id`, `tipo` ("sin respuesta" o "no llegó"), `tareaId`, `para` y `texto`. El `id` lo genera el módulo y es único (no se deriva de la hora), para que dos plazos abiertos en el mismo instante no choquen; cada plazo tiene el suyo y sale una sola vez:

```
Escenario: el proveedor no responde en 24 horas [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, sin fecha de visita
  Cuando el reloj marca el martes 8 a las 10:00 (festivo de la Inmaculada Concepción: las horas son corridas y cuentan igual)
  Entonces la consulta de Gloria muestra la tarea en rojo con el motivo "sin respuesta", sin que nadie haya revisado plazos
  Y al revisar plazos el grupo de Gloria trae un recordatorio de tipo "sin respuesta" para "+573157778899" con "Fuga en el baño comunal, Torre 2, Los Almendros"

Escenario: un minuto antes de las 24 horas no pasa nada (borde) [001b]
  Dado la misma tarea asignada el lunes 7 a las 10:00
  Cuando el reloj marca el martes 8 a las 9:59
  Entonces la tarea no está en rojo y revisar plazos no da recordatorios

Escenario: las 24 horas cuentan igual de viernes a sábado (fin de semana) [001b]
  Dado la tarea asignada a "Plomería Rengifo" el viernes 11 a las 10:00
  Cuando el reloj marca el sábado 12 a las 9:59
  Entonces no está en rojo
  Y el sábado 12 a las 10:00 está en rojo y revisar plazos trae el recordatorio

Escenario: revisar dos veces no duplica el recordatorio [001b]
  Dado la tarea en rojo y con el recordatorio ya generado el martes 8 a las 10:00
  Cuando se revisan los plazos otra vez a las 11:00
  Entonces no hay recordatorios nuevos

Escenario: cuando el proveedor da fecha la tarea sale del rojo [001b]
  Dado la tarea en rojo por falta de respuesta
  Cuando Gloria registra la fecha "2026-12-09"
  Entonces la tarea queda Programada y no está en rojo

Escenario: el proveedor no llega en la fecha [001b]
  Dado la tarea Programada para "2026-12-09"
  Cuando el reloj marca el miércoles 9 a las 23:59 en Cali (jueves 10, 04:59 UTC)
  Entonces la tarea no está en rojo
  Cuando el reloj marca el jueves 10 a las 0:00 en Cali (05:00 UTC), con la tarea sin Hecha
  Entonces la tarea está en rojo con el motivo "no llegó", a esa hora exacta
  Y al revisar plazos a las 0:00 da un recordatorio de tipo "no llegó" para "Plomería Rengifo" (en 001b `revisarPlazos` no conoce el horario silencioso: eso es de 001c)

Escenario: dos vencimientos seguidos dan dos recordatorios [001b]
  Dado la tarea asignada el lunes 7 a las 10:00 que vence sin respuesta y recibe su recordatorio el martes 8 a las 10:00
  Cuando Gloria registra la fecha "2026-12-09" el martes 8 a las 11:00 y el proveedor tampoco llega
  Entonces al revisar plazos el jueves 10 a las 0:00 hay un segundo recordatorio, de tipo "no llegó", con un id distinto del primero

Escenario: cambiar la fecha saca la tarea del rojo por "no llegó" [001b]
  Dado la tarea en rojo porque no llegó el "2026-12-09", con su recordatorio salido el jueves 10 a las 0:00
  Cuando Gloria registra la fecha nueva "2026-12-11" el jueves 10 a las 9:00
  Entonces la tarea no está en rojo
  Y el viernes 11 a las 0:00 no hay aviso al administrador por el vencimiento anterior
  Y el viernes 11 a las 23:59 (`2026-12-11T23:59-05:00`) sigue sin rojo
  Y el sábado 12 a las 0:00 (`2026-12-12T00:00-05:00`) vuelve a estar en rojo
  Y al revisar plazos a esa hora hay un recordatorio nuevo, distinto del anterior

Escenario: después de un "no quedó bien" no salen recordatorios al proveedor (debe bloquearse) [001b]
  Dado la tarea Hecha el miércoles 9 a las 15:00 y Marta responde que no quedó bien el jueves 10 a las 10:00
  Cuando el reloj marca el viernes 11 a las 10:00 y luego el sábado 12 a las 10:00, y se revisan los plazos
  Entonces no hay ningún recordatorio para "Plomería Rengifo" y la tarea sigue Asignada
  Y la tarea está en rojo solo con el motivo "no quedó bien", sin "sin respuesta"
  Y cuando Gloria registra la fecha "2026-12-15", la tarea queda Programada y sin rojo
  (El recordatorio de 3 días al administrador es de 001d.)

Escenario: reasignar después de un "no" no quita el motivo ni abre recordatorios [001b]
  Dado la tarea Asignada en rojo por "no quedó bien" desde el jueves 10 a las 10:00
  Cuando Gloria la reasigna a "Plomería Caicedo" el jueves 10 a las 11:00
  Entonces hay un mensaje por enviar a Caicedo pidiendo fecha
  Y la tarea sigue en rojo con el motivo "no quedó bien"
  Y el viernes 11 a las 11:00 revisar plazos no da recordatorios al proveedor
  Y cuando Gloria registra una fecha, el motivo se quita

Escenario: reasignar abre un plazo nuevo de 24 horas y cancela el aviso del proveedor anterior [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, con su recordatorio salido al revisar plazos el martes 8 a las 10:00
  Cuando Gloria la reasigna a "Plomería Caicedo" el martes 8 a las 11:00
  Entonces la tarea no está en rojo
  Y el miércoles 9 a las 10:00 revisar plazos no da el aviso por Rengifo (ya no es su proveedor)
  Y el miércoles 9 a las 10:59 revisar plazos no da recordatorios
  Y el miércoles 9 a las 11:00 la tarea está en rojo y hay un recordatorio para "Plomería Caicedo", distinto del de Rengifo

Escenario: reasignar al mismo proveedor también cancela lo pendiente y abre 24 horas nuevas [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, con su recordatorio salido el martes 8 a las 10:00
  Cuando Gloria la reasigna otra vez a "Plomería Rengifo" el martes 8 a las 11:00
  Entonces hay un mensaje por enviar a Rengifo pidiendo fecha y la tarea no está en rojo
  Y el miércoles 9 a las 10:00 no hay aviso al administrador por el plazo anterior
  Y el miércoles 9 a las 11:00 está en rojo y sale un recordatorio nuevo, con un id distinto del primero

Escenario: reasignar una tarea Programada en rojo por "no llegó" borra la fecha y con ella el motivo [001b]
  Dado la tarea Programada para "2026-12-09", en rojo por "no llegó" el jueves 10 a las 8:00
  Cuando Gloria la reasigna a "Plomería Caicedo" el jueves 10 a las 9:00
  Entonces queda Asignada, sin fecha y sin el motivo "no llegó"
  Y el viernes 11 a las 8:59 no está en rojo
  Y el viernes 11 a las 9:00 está en rojo por "sin respuesta" y sale un recordatorio para Caicedo

Escenario: cada motivo de rojo se quita por su cuenta [001b]
  Dado la tarea Programada para "2026-12-09" y en rojo con el motivo "no llegó" el jueves 10 a las 8:00
  Cuando Gloria la marca Hecha con foto
  Entonces la tarea no tiene el motivo "no llegó" ni ningún otro
  Y una tarea asignada en rojo por "sin respuesta" que Gloria marca Hecha desde Asignada también queda sin motivos
  Y una tarea Asignada en rojo por "no quedó bien" que Gloria marca Hecha desde Asignada también queda sin motivos
  Y los motivos "sin respuesta" y "no quedó bien" se quitan al registrar una fecha (escenarios anteriores)

Escenario: asignar a otro proveedor no cambia el proveedor fijo (P7.1) [001b]
  Dado las tareas de plomería de "Torre 2" y de "Torre 3" en almendros-gloria, ambas Reportadas
  Cuando Gloria asigna la primera a "Plomería Caicedo" y después asigna la segunda con un toque
  Entonces la primera queda con Caicedo y la segunda con "Plomería Rengifo", el proveedor fijo
```

Aviso al administrador 24 horas después del recordatorio (P10). Un aviso lleva `id` (único, generado por el módulo), `tipo`, `tareaId` y `texto`; el grupo ya trae el `administradorId`:

```
Escenario: 24 horas después del recordatorio, el administrador recibe un solo aviso [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00 y el recordatorio que salió al revisar plazos el martes 8 a las 10:00
  Cuando se revisan los plazos el miércoles 9 a las 9:59
  Entonces no hay aviso
  Cuando se revisan el miércoles 9 a las 10:00
  Entonces el grupo de Gloria trae un aviso de tipo "sin respuesta" que nombra "Plomería Rengifo" y "Fuga en el baño comunal, Torre 2, Los Almendros" y dice "Puede llamarlo o cambiar de proveedor"
  Y revisar otra vez a las 11:00, el jueves 10 y el viernes 11 no da avisos ni recordatorios nuevos para esa tarea (si el aviso se repitiera o el recordatorio saliera de nuevo, esta aserción falla)
  Y la tarea sigue en rojo con el motivo "sin respuesta"

Escenario: lo mismo cuando el proveedor no llega en la fecha [001b]
  Dado la tarea Programada para "2026-12-09" y el recordatorio de tipo "no llegó" que salió al revisar plazos el jueves 10 a las 0:00
  Cuando se revisan los plazos el jueves 10 a las 23:59
  Entonces no hay aviso
  Cuando se revisan el viernes 11 a las 0:00
  Entonces el grupo de Gloria trae un aviso de tipo "no llegó" que dice "Puede llamarlo o cambiar de proveedor"
  Y no sale ningún recordatorio más para el proveedor

Escenario: si el proveedor reacciona antes, no hay aviso al administrador (debe bloquearse) [001b]
  Dado dos tareas asignadas a "Plomería Rengifo" el lunes 7 a las 10:00 (A en "Torre 2" y B en "Torre 3"), cada una con su recordatorio salido el martes 8 a las 10:00
  Cuando el miércoles 9 a las 9:59 Gloria registra la fecha "2026-12-10" en A y marca Hecha a B con foto
  Entonces el miércoles 9 a las 10:00 revisar plazos no trae aviso por A ni por B

Escenario: después del aviso, una fecha nueva empieza un ciclo normal [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, con su recordatorio salido el martes 8 a las 10:00 y su aviso al administrador salido el miércoles 9 a las 10:00
  Cuando Gloria registra la fecha "2026-12-10" el miércoles 9 a las 11:00 y el proveedor no llega
  Entonces la tarea queda Programada y sin rojo hasta el jueves 10 a las 23:59
  Y el viernes 11 a las 0:00 está en rojo por "no llegó" y al revisar plazos a esa hora sale otra vez un recordatorio de tipo "no llegó", con un id distinto de los anteriores

Escenario: pasar a Hecha cancela con una marca los recordatorios y avisos pendientes, aunque un "no" devuelva la tarea (debe bloquearse) [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, con su recordatorio salido al revisar plazos el martes 8 a las 10:00
  Cuando Gloria la marca Hecha desde Asignada el martes 8 a las 11:00 y Marta responde que no quedó bien el martes 8 a las 12:00
  Entonces la tarea está Asignada, en rojo solo por "no quedó bien"
  Y el miércoles 9 a las 10:00 revisar plazos no trae el aviso al administrador por el proveedor que no respondió
```

**Desde aquí hasta "Agrupación" son escenarios de 001c** (horario silencioso y preguntas que esperan a la mañana; ninguno entra en 001b). Horario silencioso (regla 11, P8.1). El rojo y el cierre pasan a la hora exacta; solo esperan los mensajes:

```
Escenario: los mensajes por plazo no salen entre las 9:00 p. m. y las 7:00 a. m. (borde) [001c]
  Dado dos tareas asignadas a "Plomería Rengifo": A en "Torre 2" el lunes 7 a las 20:59 y B en "Torre 3" el lunes 7 a las 21:00
  Cuando el reloj marca el martes 8 a las 20:58
  Entonces ninguna está en rojo
  Cuando marca las 20:59
  Entonces A está en rojo y revisar plazos trae su recordatorio (20:59 todavía es hora de enviar)
  Cuando marca las 21:00
  Entonces B está en rojo y revisar plazos no trae nada (21:00 ya es silencio)
  Y a las 23:00, a las 0:00 y el miércoles 9 a las 6:59 revisar plazos tampoco trae nada
  Y el miércoles 9 a las 7:00 trae el recordatorio de B, y a las 7:01 no se repite

Escenario: las 24 horas del aviso cuentan desde que el recordatorio salió, no desde que venció [001c]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 21:00, que vence el martes 8 a las 21:00 sin que nadie revise plazos de noche
  Cuando se revisan los plazos el miércoles 9 a las 9:00
  Entonces sale el recordatorio de tipo "sin respuesta"
  Y el jueves 10 a las 7:00 y a las 8:59 no hay aviso al administrador
  Y el jueves 10 a las 9:00 sí hay aviso

Escenario: si el proveedor da fecha antes de las 7:00, el recordatorio de la noche no sale (debe bloquearse) [001c]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 21:00, en rojo desde el martes 8 a las 21:00
  Cuando Gloria registra la fecha "2026-12-10" el miércoles 9 a las 6:30
  Entonces la tarea no está en rojo
  Y al revisar plazos el miércoles 9 a las 7:00 no hay recordatorio

Escenario: el aviso de "no quedó bien" al administrador sale de una vez, aunque sea de noche (sexta ronda, pregunta 2) [001c]
  Dado dos tareas Hechas del jueves 10 a las 15:00: una con el reporte de Marta y otra de "Torre 3" con el reporte de Jairo
  Cuando Marta responde que no quedó bien el jueves 10 a las 23:30
  Entonces el aviso para Gloria viene en lo que devuelve `responderArreglo` en ese momento, sin esperar a las 7:00
  Y cuando Jairo reporta otra vez la fuga de "Torre 3" el jueves 10 a las 23:45, el aviso viene en lo que devuelve `recibirReporte`
  Y a las 7:00 `revisarPlazos` no trae para esas dos tareas ningún aviso ni pregunta (los avisos por una respuesta viajan solo en lo que devuelve la operación)

Escenario: el mensaje al proveedor de asignar sale de una vez, aunque sea de noche (sexta ronda, pregunta 3) [001c]
  Dado la tarea Reportada de plomería en "Torre 2"
  Cuando Gloria la asigna con un toque el lunes 7 a las 23:00
  Entonces el mensaje para "+573157778899" viene en lo que devuelve `asignar`, sin esperar a las 7:00
  Y el plazo de 24 horas arranca a las 23:00: el martes 8 a las 23:00 la tarea está en rojo y su recordatorio sale el miércoles 9 a las 7:00
```

Preguntas "¿Quedó bien?" de una Hecha marcada de noche (sexta ronda, preguntas 3 y 5; todo esto es 001c). Si se marca Hecha de 21:00 a 6:59, `marcarHecha` devuelve `preguntas: []`, la tarea queda Hecha con `preguntasPendientes: true` y las preguntas salen a las 7:00 en el campo `preguntas` del grupo de `revisarPlazos`. Las 48 horas del cierre arrancan cuando las preguntas salen (en el acto, o en la revisión que las devolvió). Mientras están pendientes no corre ningún plazo de cierre:

```
Escenario: marcar Hecha a las 20:59 manda las preguntas en el acto y a las 21:00 las deja para las 7:00 (borde) [001c]
  Dado dos tareas asignadas, A en "Torre 2" y B en "Torre 3", cada una con el reporte de Marta
  Cuando Gloria marca Hecha a A el miércoles 9 a las 20:59
  Entonces `marcarHecha` devuelve la pregunta para "+573001112233" y `preguntasPendientes` es falso
  Cuando Gloria marca Hecha a B el miércoles 9 a las 21:00
  Entonces `marcarHecha` devuelve `preguntas` vacío y la consulta muestra B Hecha con `preguntasPendientes` verdadero
  Y revisar plazos a las 21:00, a las 23:00 y el jueves 10 a las 6:59 no trae preguntas
  Y el jueves 10 a las 7:00 el grupo de Gloria trae en `preguntas` la de Marta para B, con `tareaId`, `para` y `texto`
  Y a las 7:01 no se repite y `preguntasPendientes` es falso

Escenario: las 48 horas del cierre cuentan desde que la pregunta salió, no desde que se marcó Hecha [001c]
  Dado B marcada Hecha el miércoles 9 a las 21:00, con su pregunta salida al revisar plazos el jueves 10 a las 7:00
  Cuando el reloj marca el jueves 10 a las 21:00 (24 horas después de marcar Hecha) y el sábado 12 a las 6:59
  Entonces B sigue Hecha
  Y el sábado 12 a las 7:00 está Cerrada
  (Cambia el cálculo de 001b, que cuenta desde `marcarHecha`: solo difiere cuando la pregunta espera a la mañana.)

Escenario: la primera revisión tarde cuenta las 48 horas desde esa revisión [001c]
  Dado una tarea C marcada Hecha el miércoles 9 a las 22:00 (pregunta pendiente) en un módulo aparte
  Cuando la primera revisión de plazos es el jueves 10 a las 9:00
  Entonces la pregunta sale a las 9:00 y C se cierra el sábado 12 a las 9:00, no a las 7:00

Escenario: nadie revisa plazos y una Hecha de noche sigue Hecha, sin pregunta enviada (deuda aceptada) [001c]
  Dado una tarea marcada Hecha el miércoles 9 a las 22:00 con la pregunta pendiente
  Cuando el reloj marca el domingo 13 a las 10:00 y nadie ha corrido `revisarPlazos`
  Entonces la tarea sigue Hecha con `preguntasPendientes` verdadero y no se cerró
  Y la primera revisión de ese domingo trae la pregunta, y las 48 horas empiezan ahí
  (Hace falta un programador que corra `revisarPlazos` al menos cada hora: es de la ficha de WhatsApp.)

Escenario: una respuesta antes de que salga la pregunta vale igual y cancela la pregunta [001c]
  Dado B marcada Hecha el miércoles 9 a las 21:00, con la pregunta pendiente
  Cuando Marta responde que sí el miércoles 9 a las 23:00
  Entonces B queda Cerrada y a las 7:00 no sale ninguna pregunta
  Y en otra tarea igual, si Marta responde que no a las 23:00, queda Asignada en rojo con el aviso en lo que devuelve `responderArreglo` y a las 7:00 no sale ninguna pregunta

Escenario: un reporte nuevo antes de que salga la pregunta cuenta como "no quedó bien" y cancela la pregunta [001c]
  Dado B marcada Hecha el miércoles 9 a las 21:00, con la pregunta pendiente
  Cuando Jairo reporta otra vez la fuga de "Torre 3" el miércoles 9 a las 22:00
  Entonces el reporte se suma, la tarea vuelve a Asignada en rojo por "no quedó bien" y el aviso viene en lo que devuelve `recibirReporte`
  Y a las 7:00 no sale ninguna pregunta
```

Agrupación (ADR 0001):

```
Escenario: revisar plazos agrupa por administrador [001b]
  Dado una tarea vencida sin respuesta en almendros-gloria y otra en pance (asignada a "Ascensores Andinos" por Hernán)
  Y otras dos tareas de plomería en "Torre 2", una en almendros-gloria (Gloria) y otra en almendros-hernan (Hernán, asignada con proveedor explícito porque ese conjunto no tiene proveedor fijo), que vencen a la misma hora
  Cuando se revisan los plazos a una hora de día
  Entonces el grupo de Gloria trae solo los recordatorios de almendros-gloria
  Y el grupo de Hernán trae solo los de pance y almendros-hernan, el de pance dirigido a "+576023334455"
  Y los cuatro recordatorios tienen ids distintos, aunque hayan vencido en el mismo instante
  Y cada grupo trae sus cinco campos (`administradorId`, `recordatorios`, `avisos`, `preguntas` y `cierres`), y en 001b `preguntas` viene vacío
  Y sin nada que sacar devuelve una lista vacía
  Y si una prueba cambia lo devuelto (agrega un recordatorio y cambia el `para` de otro), `tareasDe` sigue igual y la revisión siguiente, con otra tarea que vence una hora después, trae ese recordatorio con su `para` original
```

Después de un "no quedó bien": recordatorio de 3 días (P3, 001d). `revisarPlazos` lo devuelve como aviso de tipo "no quedó bien" (ese tipo existe en la forma final desde 001b, pero solo se llena en 001d):

```
Escenario: sin fecha nueva a los 3 días de un "no", el administrador recibe un solo recordatorio [001d]
  Dado la tarea Hecha el miércoles 9 a las 15:00 y Marta responde que no quedó bien el jueves 10 a las 10:00
  Cuando se revisan los plazos el domingo 13 a las 9:59
  Entonces no hay recordatorio
  Cuando se revisan el domingo 13 a las 10:00 (72 horas corridas, en domingo)
  Entonces el grupo de Gloria trae un aviso de tipo "no quedó bien" que nombra "Marta" y "Torre 2", por ejemplo "La fuga de Torre 2 sigue sin arreglarse desde que Marta dijo que no quedó bien"
  Y revisar otra vez, también el lunes 14, no lo repite
  Y no hay ningún recordatorio para "Plomería Rengifo"
  Y si Jairo responde que no el sábado 12 a las 9:00, ese "no" no reinicia los 3 días: el aviso sale igual el domingo 13 a las 10:00, no el martes 15

Escenario: el recordatorio de 3 días se cancela con una fecha o con Hecha, pero no con reasignar (debe bloquearse) [001d]
  Dado tres tareas ("Torre 2", "Torre 3", "Torre 4") devueltas por un "no" el jueves 10 a las 10:00
  Cuando el viernes 11 Gloria registra la fecha "2026-12-14" en la primera, marca Hecha a la segunda desde Asignada, y reasigna la tercera a "Plomería Caicedo"
  Entonces el domingo 13 a las 10:00 revisar plazos no trae aviso por la primera ni por la segunda
  Y trae el aviso de la tercera, porque reasignar no cancela ni reinicia los 3 días

Escenario: el recordatorio de 3 días de noche espera a las 7:00 [001c; pasó de la 001d, ver `docs/tareas/001d-residentes.md`]
  Dado la tarea devuelta por un "no" el jueves 10 a las 21:30
  Cuando se revisan los plazos el domingo 13 a las 21:30 y el lunes 14 a las 6:59
  Entonces no hay aviso
  Y el lunes 14 a las 7:00 sí
```

Cierre a 48 horas (regla 8). En 001b cuenta desde `marcarHecha`, porque las preguntas siempre salen en el acto; el escenario de informe de noche es de 001c:

```
Escenario: sin respuesta en 48 horas la tarea se cierra sola [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00 (preguntas enviadas en el acto) y nadie ha respondido
  Cuando el reloj marca el viernes 11 a las 15:00
  Entonces la consulta de Gloria ya muestra la tarea Cerrada, sin que nadie haya revisado plazos
  Y al revisar plazos el grupo de Gloria trae en `cierres` que se cerró sola, con `tareaId` y `texto`
  Y al revisar plazos otra vez no se vuelve a informar
  Y un reporte de Marta de fuga en "Torre 2", plomería, a esa hora crea una tarea nueva

Escenario: a las 47 horas y 59 minutos sigue Hecha (borde) [001b]
  Dado la misma tarea marcada Hecha el miércoles 9 a las 15:00
  Cuando el reloj marca el viernes 11 a las 14:59 y se revisan los plazos
  Entonces la tarea sigue Hecha

Escenario: un "no quedó bien" detiene el cierre automático (debe bloquearse) [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00
  Y Marta responde que no quedó bien el jueves 10 a las 10:00
  Cuando el reloj marca el viernes 11 a las 15:00 y se revisan los plazos
  Entonces la tarea no se cierra y sigue Asignada

Escenario: el cierre a 48 horas cuenta desde la última Hecha [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00, Marta dijo que no el jueves 10 a las 10:00, Gloria registró la fecha "2026-12-11" y la marcó Hecha otra vez el viernes 11 a las 16:00
  Cuando el reloj marca el domingo 13 a las 15:59
  Entonces la tarea sigue Hecha
  Y el domingo 13 a las 16:00 la tarea está Cerrada

Escenario: un "no" que llega después de las 48 horas cuenta como respuesta a una tarea Cerrada [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00 y nadie ha respondido
  Cuando Jairo responde que no quedó bien el viernes 11 a las 15:01, sin que nadie haya revisado plazos
  Entonces la tarea sigue Cerrada
  Y hay un aviso por enviar a Gloria

Escenario: el informe de un cierre no sale de noche y espera a las 7:00 [001c]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00 (se cierra el viernes 11 a las 15:00) y nadie ha revisado plazos desde entonces
  Cuando el reloj marca el viernes 11 a las 22:00
  Entonces la consulta ya muestra la tarea Cerrada y un reporte nuevo crea una tarea nueva
  Y revisar plazos a las 22:00 y el sábado 12 a las 6:59 no informa el cierre
  Y el sábado 12 a las 7:00 lo informa una sola vez

Escenario: el estado efectivo se aplica en todas las operaciones, no solo al consultar [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00, de modo que el viernes 11 a las 15:00 cumple 48 horas, y nadie ha consultado ni revisado plazos
  Cuando el reloj marca el viernes 11 a las 15:00 y, en tareas iguales (una por operación), Gloria intenta asignarla, registrar una fecha o marcarla Hecha, Marta responde que sí, y llega un reporte nuevo del mismo daño
  Entonces `asignar`, `programar` y `marcarHecha` se rechazan con transición inválida que dice "Cerrada"
  Y la respuesta de Marta se ignora sin error y sin aviso, porque ya está Cerrada
  Y el reporte nuevo crea una tarea nueva y no se suma a la vencida
  Y a las 14:59 de ese mismo viernes las mismas operaciones siguen viendo la tarea Hecha (el reporte nuevo, en cambio, cuenta como "no quedó bien")
```

Quien escribe sin haber reportado (001d; tercera y cuarta ronda de Maria; P1.3, P1.6, P1.7 y P1.8 de David). En la línea de cada persona la consulta trae `telefono`, `nombre` (si llegó), `veces`, `ultimaVez` y `esperaDesde` (desde cuándo espera, ausente si ya le respondieron):

```
Escenario: quien no reportó queda anotado con cuántas veces preguntó y cuándo fue la última [001d]
  Dado la tarea Hecha con reportes de Marta y Jairo
  Cuando Pedro responde que no quedó bien el jueves 10 a las 8:00, otra vez que sí a las 8:30, y desde "300 999 0000" a las 9:00
  Entonces la tarea sigue Hecha y no hay aviso en ninguna de las tres
  Y la consulta de Gloria muestra una sola línea de "+573009990000" con 3 veces y última vez el jueves 10 a las 9:00
  Y en la siguiente ronda de Hecha no hay pregunta para Pedro

Escenario: la tarea muestra "residente espera respuesta" hasta que el administrador toca "Ya le respondí" [001d]
  Dado Pedro preguntó el jueves 10 a las 8:00 y otra vez a las 8:30 sobre la tarea Hecha
  Entonces la consulta muestra "residente espera respuesta" y Pedro espera desde las 8:00 (no desde las 8:30)
  Y la tarea no está en rojo, ni cinco días después, y revisar plazos no trae nada por esto
  Cuando Gloria toca "Ya le respondí" para Pedro
  Entonces la señal desaparece y la línea de Pedro sigue con 2 veces
  Y tocarlo otra vez no da error
  Cuando Pedro vuelve a preguntar el viernes 11 a las 9:00
  Entonces la señal aparece otra vez, con 3 veces y esperando desde el viernes 11 a las 9:00

Escenario: quien escribe sobre una tarea Cerrada también queda anotado [001d]
  Dado la tarea Cerrada porque Marta dijo que sí
  Cuando Pedro responde que no quedó bien
  Entonces la tarea sigue Cerrada, sin aviso, y Pedro aparece anotado con "residente espera respuesta"

Escenario: "Ya le respondí" sobre una tarea ajena o una persona que no preguntó no hace nada (debe bloquearse) [001d]
  Dado la tarea Hecha de almendros-gloria con Pedro esperando respuesta
  Cuando Hernán toca "Ya le respondí" para Pedro en esa tarea, o Gloria lo toca para "tarea-inventada", o para el teléfono de Marta (que reportó) o para "+573000000000" (que nunca escribió)
  Entonces cada intento se rechaza con el error "no encontrado" y Pedro sigue esperando respuesta

Escenario: lo anotado no cruza conjuntos ni se puede alterar desde afuera (debe bloquearse) [001d]
  Dado la tarea Hecha de almendros-gloria
  Cuando Pedro escribe sobre esa tarea pero por lili, por almendros-hernan o por "conjunto-inventado"
  Entonces cada intento se rechaza con el error "no encontrado" y no queda anotado en ninguna tarea
  Y cambiar `tambienPreguntaron` en lo que devuelve la consulta no cambia lo guardado
```

Lo que dicen los demás que reportaron, y un solo aviso por persona (P3.2, P4, P4.1):

```
Escenario: después de un "no", lo que dice otra persona que reportó queda anotado sin avisos nuevos [001d]
  Dado la tarea Hecha con reportes de Marta y Jairo, y Marta dijo que no el jueves 10 a las 10:00, así que está Asignada
  Cuando Jairo responde que no quedó bien a las 10:30
  Entonces la tarea sigue Asignada, no hay aviso nuevo y queda anotado que Jairo también dijo que no
  Y en otra tarea igual, donde Jairo responde que sí a las 10:30, queda anotado su sí, la tarea sigue Asignada y no se cierra
  Y si Marta repite su "no", no hay un segundo aviso
  (Los mensajes automáticos de "gracias" a cada uno son de la ficha 100.)

Escenario: un solo aviso por persona sobre una tarea Cerrada, y los "no" siguientes quedan contados [001d]
  Dado la tarea Cerrada porque Marta dijo que sí el jueves 10 a las 10:00
  Cuando Jairo responde que no quedó bien el jueves 10 a las 11:00
  Entonces hay un aviso por enviar a Gloria
  Cuando Jairo responde que no otra vez el jueves 10 a las 12:00 y el viernes 11 a las 9:00
  Entonces no hay más avisos, y la tarea anota a Jairo con 3 veces y última vez el viernes 11 a las 9:00
  Y cuando Marta responde que no el viernes 11 a las 10:00, sí hay un aviso, porque es otra persona

Escenario: el aviso de "no quedó bien" lleva lo que escribió el residente [001d]
  Dado la tarea Hecha, la tarea Hecha de otra zona y la tarea Cerrada, con reportes de Marta y Jairo
  Cuando Marta responde que no con el texto "Sigue goteando por la unión del tubo", y Jairo reporta otra vez la fuga de la segunda tarea con la descripción "Otra vez sale agua", y Jairo responde que no sobre la Cerrada con "Hoy volvió el charco"
  Entonces cada aviso a Gloria trae el texto entre comillas: "Sigue goteando por la unión del tubo", "Otra vez sale agua" y "Hoy volvió el charco"
  Y si responden solo "no", o con un texto de espacios, el aviso queda como el de 001a, sin comillas
```

### 3. Seams de prueba (aprobados con el plan)

1. **Interfaz del módulo `tareas-operativas`**, seam externo. Es el único lugar donde se prueban los escenarios, con Vitest. El implementador puede ajustar nombres, pero no la cantidad de operaciones ni lo que exige cada una:
   - `crearTareasOperativas({ reloj, conjuntos, proveedoresFijos })`. `conjuntos` es `[{ id, nombre, administradorId }]` y `proveedoresFijos` es `[{ conjuntoId, categoria, proveedor: { nombre, telefono } }]`. El módulo copia las dos listas. En 001b además valida la configuración.
   - `recibirReporte({ conjuntoId, zona, categoria, descripcion, reportante: { nombre, telefono } })` devuelve una copia de la tarea, si es nueva y, si el reporte contó como "no quedó bien", el aviso al administrador. El `tareaId` lo genera el módulo con `crypto.randomUUID()`: es único en todo el almacén y no se puede adivinar.
   - `asignar(administradorId, tareaId, proveedor?)`. Sin proveedor usa el proveedor fijo de la categoría en ese conjunto; sin proveedor fijo, rechaza como dato inválido. Con proveedor explícito usa ese. Devuelve la tarea y el mensaje por enviar al proveedor pidiendo fecha (descripción, zona y conjunto). Al reasignar se borra la fecha. El mensaje sale en el acto, a cualquier hora (así desde 001a). (001b) Toda reasignación, también al mismo proveedor, cancela los recordatorios y avisos pendientes y abre un plazo nuevo de 24 horas, salvo cuando la tarea está en rojo por "no quedó bien". Reasignar desde Programada en rojo por "no llegó" borra la fecha y con ella ese motivo.
   - `programar(administradorId, tareaId, fechaVisita: "AAAA-MM-DD")` registra o cambia la fecha. Rechaza una fecha mal escrita o imposible (001a) y una anterior a hoy en Cali (001b); hoy se acepta y no hay límite hacia adelante. Quita los motivos "sin respuesta", "no llegó" y "no quedó bien" y cancela los recordatorios y avisos pendientes.
   - `marcarHecha(administradorId, tareaId, foto)` (001b) vale desde Asignada y desde Programada. Devuelve `{ tarea, preguntas }`: las preguntas "¿Quedó bien?" por enviar, una por teléfono normalizado de quien reportó, en cada ronda. **En 001b salen siempre en el acto, a cualquier hora**, y el cierre a 48 horas cuenta desde que se marca Hecha. En 001c, si el reloj marca entre las 21:00 y las 6:59 de Cali, `preguntas` viene vacío, la tarea queda Hecha con `preguntasPendientes: true` y las preguntas salen a las 7:00 por `revisarPlazos` (campo `preguntas` del grupo; las 48 horas cuentan desde la revisión que las devolvió). Quita todos los motivos de rojo y cancela, con una marca explícita en la tarea (no con una comparación de estado), los recordatorios y avisos pendientes, incluido el de 3 días, y cierra el plazo de 24 horas de la asignación.
   - `responderArreglo(conjuntoId, tareaId, telefono, quedoBien, extra?)` **sigue devolviendo `{ aviso? }`** en 001b, 001c y 001d, con `aviso = { administradorId, tareaId, telefono, texto }`: las aserciones cerradas de 001a (`toEqual({})` y `Object.keys(resultado)`) siguen valiendo. Si la ficha 100 necesita saber qué pasó para elegir su mensaje automático, agrega entonces un campo `efecto`; no se agrega aquí. `extra = { comentario?, nombre? }` solo existe desde 001d (un texto de solo espacios cuenta como ausente). `conjuntoId` es el conjunto por donde llegó la respuesta. Revisa en este orden:
     1. Si la tarea no existe o no es de ese conjunto, responde "no encontrado".
     2. (001b) Estado efectivo: si la tarea cumplió 48 horas en Hecha, la cierra primero.
     3. Si el teléfono no es de nadie que reportó, no hay efecto sobre el estado: sin error, sin cambio y sin aviso. En 001d queda anotado en `tambienPreguntaron` (una línea por teléfono normalizado).
     4. Si sí reportó, aplica la tabla de transiciones. En 001c también vale mientras las preguntas esperan a las 7:00, y cancela la pregunta pendiente. En 001d, el "sí" o "no" sobre una tarea Asignada que volvió por un "no" queda anotado en `respuestasDeLaRonda` sin aviso nuevo ni cambio de estado, y un "no" sobre una Cerrada avisa una sola vez por persona y cuenta los siguientes en `noTrasElCierre`. (En 001b y 001c cada "no" sobre una Cerrada sigue avisando, como en 001a.)

     El aviso por una respuesta sale en el acto, a cualquier hora (sexta ronda), con el texto entre comillas si hay comentario (001d).
   - `revisarPlazos()` es una operación interna del programador del sistema, no de un administrador: no recibe quién la llama y devuelve los grupos de todos. **Forma final desde 001b**: una lista con un grupo por administrador que tenga algo, y cada grupo trae siempre los cinco campos, aunque estén vacíos: `administradorId`; `recordatorios` (al proveedor: `id`, `tipo` "sin respuesta" o "no llegó", `tareaId`, `para`, `texto`); `avisos` (al administrador: `id`, `tipo` "sin respuesta", "no llegó" o, en 001d, "no quedó bien", `tareaId`, `texto`); `preguntas` ("¿Quedó bien?" que esperaban a las 7:00: `tareaId`, `para`, `texto`); y `cierres` (`tareaId`, `texto`). Qué se llena en cada parte: en 001b `recordatorios`, `avisos` ("sin respuesta" y "no llegó") y `cierres`; `preguntas` viene siempre vacío hasta 001c; el aviso "no quedó bien" se llena en 001d. Los `id` los genera el módulo y son únicos. **En 001b no conoce el horario silencioso**: devuelve lo vencido a cualquier hora. En 001c, entre las 21:00 y las 6:59 de Cali devuelve la lista vacía sin marcar nada como enviado. Lo que devuelve queda marcado como enviado y no se repite. El aviso de un recordatorio vence 24 horas después de la revisión que devolvió el recordatorio, y solo sale si la tarea sigue igual (misma causa, mismo proveedor, sin fecha nueva ni Hecha); la cancelación al pasar a Hecha o reasignar es una marca explícita en la tarea. En 001c, las 48 horas de una Hecha con la pregunta pendiente arrancan en la revisión que devolvió sus preguntas. No cierra nada que la consulta no muestre ya Cerrada. Deuda aceptada: entrega cada mensaje como máximo una vez y sin confirmación de envío; se resuelve en la ficha de WhatsApp.
   - `yaLeRespondi(administradorId, tareaId, telefono)` (001d) quita el pendiente de esa persona y devuelve la tarea. Sin error si ya estaba quitado. "No encontrado" si la tarea es ajena o no existe, o si ese teléfono no figura en `tambienPreguntaron`.
   - `tareasDe(administradorId, conjuntoId?)` devuelve copias profundas, con el estado efectivo, y desde 001b **todos estos campos** (los de 001c y 001d existen vacíos o en falso hasta que su parte los llena). Ningún campo interno de plazos sale en las copias públicas: nada que dependa de la hora de consulta aparece fuera de `motivosRojo`, el estado efectivo y estos campos, para que las comparaciones `toEqual(antes)` de 001a sigan estables: `motivosRojo` ("no quedó bien" en 001a; "sin respuesta" y "no llegó" en 001b, con el reloj en ese momento; la lista es un tipo, pero ningún flujo produce dos motivos a la vez), `preguntasPendientes`, `tambienPreguntaron` (`telefono`, `nombre?`, `veces`, `ultimaVez`, `esperaDesde?`), `residenteEsperaRespuesta` (verdadero si alguna línea tiene `esperaDesde`), `respuestasDeLaRonda` (`telefono`, `nombre`, `quedoBien`, `comentario?`, `cuando`) y `noTrasElCierre` (`telefono`, `nombre`, `veces`, `ultimaVez`).
   - Estado efectivo: `recibirReporte`, `asignar`, `programar`, `marcarHecha`, `responderArreglo`, `tareasDe` y, en 001d, `yaLeRespondi` aplican primero el rojo y el cierre a 48 horas con el reloj, con una sola función. `recibirReporte` también: una tarea Hecha con 48 horas cumplidas ya no suma el reporte, se crea una tarea nueva. Como mueven el reloj, el implementador corre también el recorrido de 001a, no solo las pruebas unitarias.
   - Errores con tipo:
     - "no encontrado", el mismo para conjunto o tarea inexistente, de otro administrador o de otro conjunto;
     - transición inválida, que dice el estado actual;
     - dato inválido: un texto que queda vacío después de quitar espacios, una categoría fuera de la lista, un teléfono que no se puede normalizar, falta de proveedor sin proveedor fijo, o una fecha mal escrita, imposible o pasada;
     - configuración inválida (001b).

   Tabla de transiciones. Lo que no aparece se rechaza con transición inválida:

   | Operación | Reportada | Asignada | Programada | Hecha | Cerrada |
   | --- | --- | --- | --- | --- | --- |
   | asignar | Asignada + mensaje en el acto (001b: plazo de 24 h) | Asignada, borra fecha, + mensaje en el acto (001b: plazo de 24 h nuevo, también con el mismo proveedor, salvo rojo por "no") | igual que Asignada (en rojo "no llegó", la fecha borrada quita el motivo) | rechaza | rechaza |
   | programar | rechaza | Programada (001b: no pasada) | Programada (cambia fecha) | rechaza | rechaza |
   | marcarHecha | rechaza | **cambia en 001b:** Hecha + preguntas, sin motivos de rojo | Hecha + preguntas, sin motivos | rechaza | rechaza |
   | "sí" de quien reportó | se ignora | se ignora (001d: si ya hay un "no" en la ronda, se anota) | se ignora | Cerrada (001c: también con la pregunta pendiente, y la cancela) | se ignora |
   | "no" de quien reportó | se ignora | se ignora (001d: si ya hay un "no", se anota sin aviso) | se ignora | Asignada, borra fecha, rojo "no quedó bien", aviso (001d: con el texto; 001c: también con la pregunta pendiente, y la cancela) | sigue Cerrada, aviso (001d: un aviso por persona) |
   | respuesta de quien no reportó | sin efecto (001d: se anota) | igual | igual | igual | igual |
   | reporte del mismo daño | se suma | se suma | se suma | se suma y cuenta como "no" (001d: aviso con la descripción) | tarea nueva |
   | 24 horas desde asignar (001b) | | rojo "sin respuesta" + recordatorio + aviso 24 h después | | | |
   | fin del día de la visita (001b) | | | rojo "no llegó" + recordatorio + aviso 24 h después | | |
   | 3 días desde el "no" (001d) | | aviso al administrador si sigue sin fecha | | | |
   | 48 horas desde `marcarHecha` (001b; en 001c, desde que salieron las preguntas) | | | | Cerrada (informe en `cierres`) | |
   | marcarHecha entre 21:00 y 6:59 (001c) | | | | Hecha con `preguntasPendientes`; las preguntas salen a las 7:00 en `preguntas` | |

   Detecta: duplicados, zona y teléfono normalizados (con el +0 rechazado), validación de datos y de la configuración, proveedor fijo (que escoger otro no cambia) y asignación con un toque, mensajes al proveedor, toda la tabla de transiciones, preguntas por ronda, rojo con sus motivos, recordatorios y avisos sin repetir y cancelados por marca, el plazo de 24 horas del aviso contado desde que el recordatorio salió, cierre automático con su estado efectivo en todas las operaciones, agrupación por administrador; en 001c, que nada por plazo salga de noche y que las preguntas esperen a las 7:00; en 001d, respuestas de quien reportó y de quien no (con su contador y su "Ya le respondí") y el recordatorio de 3 días; copias profundas y separación entre conjuntos y administradores. No detecta: persistencia real, envío por WhatsApp (ni que de verdad un programador llame a `revisarPlazos` a tiempo), concurrencia, asistentes ni pantallas.
2. **Reloj** (`Reloj` con `ahora(): Date`), dos adapters:
   - el reloj del sistema, en `src/reloj.ts`, fuera de `mutate`;
   - un reloj falso que la prueba mueve, en `tests/apoyo/reloj-falso.ts`. Solo acepta horas con el desfase escrito (`2026-12-10T00:00-05:00`) y rechaza las que no lo traen.

   Detecta: bordes de 24 y 48 horas, el fin del día de la visita y el "hoy" de Cali (001b); los bordes del horario silencioso (20:59, 21:00, 6:59 y 7:00; 001c) y de 72 horas (001d), sin esperar. `TZ=UTC` queda fijado en `vitest.config.ts` y lo comprueba la prueba testigo. Los cálculos de Cali se hacen con un desfase fijo de -5 horas y sin métodos locales de `Date`. Con `TZ=UTC` fijo en las pruebas, un método local sobre un `Date` ya desplazado igual pasaría, así que la garantía de no depender de la zona del servidor la da la revisión, que rechaza `getHours()` y compañeros en el código. No detecta: un error del reloj del sistema mismo.
3. **Conjuntos y proveedores fijos**, datos fijos que se pasan al crear el módulo. Detecta: consultas, escrituras, respuestas y duplicados que cruzan conjuntos o administradores, incluidos dos conjuntos con el mismo nombre, y qué proveedor se usa con un toque. No detecta: cómo se cargan de verdad (no hay base de datos ni módulo de contactos). Tiene un solo adapter, así que es una lista en memoria y no una interfaz nueva.

Seams internos permitidos, sin que las pruebas de aceptación los llamen:
- la tabla de transiciones y la lista de categorías, en `reglas.ts`;
- la validación de texto, una sola función para todos los campos (quita espacios y mira si queda vacío);
- la normalización de zona y la de teléfono;
- los cálculos de fecha en Bogotá, en `fechas-bogota.ts` (001b agrega: hoy en Cali, fin del día de la visita y sumar horas corridas; 001c agrega la hora de Cali y "es hora de enviar"; Colombia no tiene horario de verano, así que Cali es UTC-5 fijo);
- las constantes de plazos (24 y 48 horas en 001b; 21:00 y 7:00 en 001c; 72 horas en 001d; los 7 días de la ficha 101 no entran) en `reglas.ts`.

Si el implementador les pone pruebas propias, son pruebas de apoyo y no reemplazan a las de la interfaz. Las copias se hacen con copia profunda, no con `Object.freeze`.

### 4. Prueba de extremo a extremo

No hay servidor, pantallas ni webhook (ADR 0002 deja abierto el framework web), así que no se puede escribir una prueba de Playwright honesta. En su lugar, el probador escribe una **prueba de recorrido** con Vitest en `tests/recorrido/`, que usa solo la interfaz pública y el reloj falso:

- **001a, camino principal:** Marta reporta "Fuga en el baño comunal" en Torre 2 de almendros-gloria y Jairo reporta lo mismo, que se suma. Gloria asigna con un toque y sale el mensaje a Plomería Rengifo pidiendo fecha. Gloria registra la fecha y marca Hecha con la foto; salen dos preguntas (Marta y Jairo). Marta dice que sí y la tarea queda Cerrada.
- **001a, caso que falla:** Gloria intenta asignar la tarea de ascensor de pance, de Hernán, y se rechaza sin mensaje a Ascensores Andinos. El reporte igual en almendros-hernan (mismo nombre "Los Almendros") no se suma a la tarea de Gloria. Pedro dice "no quedó bien" y la tarea no cambia.
- **001b, camino principal** (escenarios "el proveedor no responde en 24 horas", "24 horas después del recordatorio…" y "reasignar abre un plazo nuevo…"): Gloria asigna con un toque el lunes 7 a las 10:00. El martes 8 a las 10:00 la consulta la muestra en rojo y `revisarPlazos` trae en el grupo de Gloria el recordatorio para Rengifo. El miércoles 9 a las 10:00 trae el aviso "Puede llamarlo o cambiar de proveedor". Gloria reasigna a Caicedo (mensaje pidiendo fecha) y registra la fecha que da; la tarea queda Programada, sin rojo, y el proveedor anterior no recibe nada más.
  Continúa con el cierre: Gloria marca Hecha (`marcarHecha` devuelve las preguntas en el acto) y, sin respuesta, 48 horas después la consulta la muestra Cerrada y `revisarPlazos` informa el cierre una sola vez en `cierres`.
- **001b, caso que falla:** el grupo de Gloria no trae la tarea vencida de pance (Hernán). Gloria registra la fecha antes de que venza el aviso de 24 horas y el aviso no sale. Marta responde "no" a una tarea Hecha: el aviso sale en el acto, a las 48 horas la tarea no se cierra y no sale ningún recordatorio para Rengifo.
- **001c, camino principal** (amplía el recorrido): una tarea vence a las 21:00 y `revisarPlazos` no trae nada hasta las 7:00, aunque la consulta ya la muestra en rojo. Gloria marca Hecha a las 21:00 (`marcarHecha` devuelve `preguntas` vacío); a las 7:00 `revisarPlazos` trae la pregunta para Marta y las 48 horas cuentan desde ahí.
- **001c, caso que falla:** Gloria registra la fecha a las 6:30 y a las 7:00 no sale el recordatorio. En otra tarea Hecha de noche, Marta responde "no" antes de las 7:00: el aviso sale en el acto y a las 7:00 no sale ninguna pregunta.
- **001d, camino principal** (nueva tarea del recorrido): Gloria marca Hecha, Marta responde "no" con "Sigue goteando…" y el aviso trae su texto entre comillas. Pedro pregunta tres veces, la tarea muestra "residente espera respuesta" y Gloria toca "Ya le respondí". Pasan 3 días sin fecha y `revisarPlazos` trae el aviso al administrador una sola vez; ningún recordatorio sale para Rengifo.
- **001d, caso que falla:** Jairo dice "no" tres veces sobre una tarea Cerrada y Gloria recibe un solo aviso; Hernán toca "Ya le respondí" sobre la tarea de Gloria y recibe "no encontrado".

La prueba de Playwright queda pendiente hasta la tarea que elija framework web. El probador lo dice en `## Prueba` en vez de darla por hecha.

### 5. Archivos y corte

Proyecto mínimo (001a):
- `package.json`: `"type": "module"`, `engines.node`, scripts `test` (`vitest run`), `test:watch` (`vitest`), `typecheck` (`tsc --noEmit`) y `mutation` (`stryker run`). Dependencias de desarrollo: `typescript`, `vitest`, `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` y `@types/node`.
- `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`, `module` y `moduleResolution` en `NodeNext`, `noEmit`.
- `vitest.config.ts`: incluye `src/**/*.test.ts` y `tests/**/*.test.ts` y fija `TZ=UTC` dentro del propio archivo, para que `npm test`, `npx vitest` y Stryker corran en UTC.
- `stryker.config.json`: runner vitest y `thresholds.break: 80`. `mutate` lleva solo los archivos con reglas: `src/tareas-operativas/tareas-operativas.ts`, `reglas.ts`, `validar.ts`, `zona.ts`, `telefono.ts` y `fechas-bogota.ts`. Quedan fuera `tipos.ts`, `errores.ts` y `src/reloj.ts`. El probador revisa el porcentaje de cada archivo, no solo el total.
- `.nvmrc` (Node 24) y `.gitignore` (node_modules, reportes de Stryker, `.stryker-tmp`).
- `package-lock.json`, que genera `npm install`.

Dominio:
- `src/tareas-operativas/tareas-operativas.ts` (interfaz y lógica).
- `src/tareas-operativas/reglas.ts` (lista de categorías y tabla de transiciones, que son constantes con reglas y por eso se mutan).
- `src/tareas-operativas/validar.ts` (validación de texto), `zona.ts`, `telefono.ts` y `fechas-bogota.ts`. En 001a, `fechas-bogota.ts` solo valida la fecha de calendario; en 001b suma "hoy en Cali" y el fin del día.
- `src/tareas-operativas/tipos.ts` (Categoría, Estado, Reporte, Tarea, Conjunto, ProveedorFijo y mensajes por enviar) y `errores.ts`.
- `src/tareas-operativas/tareas-operativas.test.ts` (un `it` por escenario, o `it.each` para el esquema de transiciones, con el mismo nombre en español).
- `src/reloj.ts` (interfaz `Reloj` y reloj del sistema).
- `tests/apoyo/reloj-falso.ts` y su prueba, `tests/apoyo/zona-horaria.test.ts` (prueba testigo de UTC) y `tests/apoyo/datos-de-prueba.ts` (Gloria, Hernán, los cuatro conjuntos y los proveedores fijos).
- `tests/recorrido/ciclo-tarea-operativa.test.ts`, que escribe el probador.

Documentos (001a):
- `AGENTS.md`, sección "Tecnologías y comandos".
- `.claude/skills/pruebas-utiles/SKILL.md` y `.claude/skills/pruebas-extremo-a-extremo/SKILL.md`, donde dicen que los comandos se agregan cuando se elija el stack.
- (001a) No se tocaron las reglas 5 y 6 de `docs/producto/reglas-de-negocio.md`. Ya están actualizadas (quinta ronda): sin tope, y el plan de 001b no las toca.

Comandos:
- `npm install`
- `npm test` (suite completa) y `npx vitest run src/tareas-operativas` (solo el módulo)
- `npm run typecheck`
- `npm run mutation`, o `npx stryker run --mutate src/tareas-operativas/tareas-operativas.ts` para un archivo

**Corte aprobado por Maria (2026-12-10).** Son 58 escenarios: 36 de 001a (el esquema de transiciones cuenta como uno, con 9 ejemplos) y 22 de 001b. Cada parte pasa por su propio ciclo completo (implementación, revisión y prueba), y 001b empieza cuando 001a quede en verde.
- **001a. Proyecto, reportes, asignación, estados y separación.** Es la parte que está en implementación ahora.
  - Proyecto mínimo, comandos, `TZ=UTC` con su prueba testigo y reloj falso estricto.
  - Duplicados, zona y teléfono normalizados (incluidos fijos e internacionales), "otro", ids generados y validación de datos.
  - Proveedor fijo y asignación con un toque, con el mensaje al proveedor; reasignación.
  - Tabla de transiciones completa; fecha mal escrita o imposible; preguntas por ronda; "sí" y "no" de quien reportó, también sobre una tarea Cerrada; "no quedó bien", que borra la fecha y deja el rojo con ese motivo sin depender del tiempo.
  - Quien no reportó no tiene efecto; respuestas por otro conjunto; tarea inexistente; separación por administrador; copias profundas.

  La tabla de proveedores fijos va en 001a porque cambia la forma de `asignar`, que usan casi todos los escenarios. Si se dejara para 001b, habría que reescribir las pruebas de 001a. Para que 001a quepa en una sesión se movieron a 001b la validación de la configuración y la copia de las listas, la anotación "también preguntó" (en 001a quien no reportó simplemente no tiene efecto, y 001b solo agrega la anotación), la fecha pasada en Cali y la reasignación después de un "no", que trata de recordatorios.
- **001b. Plazos y lo que se movió.** Depende de 001a. (Reemplazado por el corte de la quinta ronda, más abajo.)

Orden sugerido dentro de 001a: proyecto y prueba testigo → reporte y duplicados → asignación → transiciones → respuestas → separación y copias.

**Corte vigente (David, sexta ronda, pregunta 1; recuento del ciclo 1 de la duda adversaria).** El alcance de P11 son 57 escenarios en tres partes: 001b (34) + 001c (12) + 001d (11); 2 de ellos son escenarios de 001a que cambian. Cada parte pasa por su ciclo completo (implementación, revisión y prueba) y empieza cuando la anterior queda en verde. Ninguna aserción de noche está en 001b.
- **001b. Plazos del proveedor y cierre a 48 horas (34 escenarios).**
  - Configuración inválida (con dos conjuntos del mismo administrador y el mismo nombre) y copia de las listas (2).
  - Zona: "Peña" = "Pena", prueba de caracterización (1).
  - Cambian de 001a: teléfono +0 rechazado y esquema de transiciones sin "Asignada | marcarla Hecha" (2).
  - Hecha desde Asignada (con el plazo de 24 horas que se cierra) y fecha pasada en Cali (2).
  - Seguimiento al proveedor: 24 horas (festivo), borde de un minuto, viernes a sábado, revisar dos veces, fecha que saca del rojo, no llegó en la fecha, dos vencimientos, cambio de fecha, sin recordatorios al proveedor después de un "no", reasignar después de un "no", reasignar con plazo nuevo, reasignar al mismo proveedor, reasignar Programada en rojo, cada motivo que se quita por su cuenta, escoger otro proveedor no cambia el fijo (15).
  - Aviso al administrador 24 horas después del recordatorio, con "sin respuesta" y con "no llegó", su cancelación, la fecha nueva después del aviso y la cancelación por marca al pasar a Hecha (5).
  - `revisarPlazos` agrupado por administrador, con homónimos, ids únicos y copia (1).
  - Cierre a 48 horas desde `marcarHecha`: cierre e informe, borde de 47:59, "no" que lo detiene, cuenta desde la última Hecha, "no" después de las 48 horas y estado efectivo en todas las operaciones (6).
- **001c. Horario silencioso y preguntas que esperan a la mañana (13 escenarios: los 12 de abajo más "el recordatorio de 3 días de noche espera a las 7:00", que pasó de la 001d).**
  - Horario silencioso: bordes 20:59, 21:00, 6:59 y 7:00; plazo del aviso contado desde que salió el recordatorio; cancelación antes de las 7:00; aviso de "no quedó bien" en el acto; mensaje de `asignar` en el acto (5).
  - Preguntas de una Hecha de noche: bordes 20:59 y 21:00; 48 horas desde que sale la pregunta; primera revisión tarde; nadie revisa; respuesta antes de que salga; reporte antes de que salga (6).
  - Informe de un cierre de noche (1).
- **001d. Lo que dicen los residentes y el recordatorio de 3 días (10 escenarios; plan propio en `docs/tareas/001d-residentes.md`).**
  - Recordatorio de 3 días después de un "no" (con el "no" de otra persona que no lo reinicia), su cancelación y el horario silencioso (3).
  - "También preguntó" con contador, "residente espera respuesta" y "Ya le respondí", sobre Hecha y sobre Cerrada, con sus bloqueos por conjunto y administrador (5).
  - "Sí" o "no" de otra persona que reportó después de un "no", un aviso por persona sobre una tarea Cerrada y el texto del residente en los avisos (3).

**Advertencia de tamaño.** 001b pasa de los 30 escenarios que caben cómodos en una sesión con contexto limpio (34). 001c (12) y 001d (11) caben de sobra. Recomendación: que el implementador trabaje 001b en tres bloques, cada uno con sus pruebas en verde antes del siguiente: (1) datos, teléfono, Hecha desde Asignada y fecha pasada (7); (2) rojo, recordatorios, reasignaciones y avisos al administrador (20); (3) agrupación y cierre a 48 horas (7). Ver "Preguntas para la persona".

**Lo que 001b sola todavía no cumple** (ciclo 2, punto 6). Cada parte se prueba y se entrega sola, pero 001b sola deja estas diferencias con las reglas:
- Regla 11 (horario silencioso): recordatorios, avisos por plazo e informes de cierre pueden salir de noche, y las preguntas de una Hecha marcada de noche salen en el acto.
- Regla 8, 48 horas "completas": una Hecha marcada de noche cuenta las 48 horas desde que se marca, no desde que le llega la pregunta a la persona (en 001b le llega al mismo tiempo, así que solo queda corta si el mensaje real se demora).
- Regla 8, un solo aviso por persona sobre una Cerrada: cada "no" repetido avisa de nuevo.
- Regla 8, recordatorio de 3 días al administrador después de un "no": no existe.
- Regla 10: quien pregunta sin haber reportado sigue sin efecto y sin anotación.
- Quedan vacíos, pero ya con su forma final, `preguntas` en el grupo de `revisarPlazos` y los campos de 001c y 001d de la tarea.

001c cierra las dos primeras diferencias y 001d las otras tres. Las fichas 100 y 101 siguen después de 001d (la 101 solo necesita 001b y 001c).

**Archivos de 001b.**
- `src/tareas-operativas/tareas-operativas.ts`: configuración validada y copiada, plazos, estado efectivo (rojo y cierre) aplicado en todas las operaciones, `revisarPlazos` con sus cinco campos (`preguntas` siempre vacío en 001b), `marcarHecha` desde Asignada, cancelación por marca, validación de la configuración y ids únicos. `responderArreglo` sigue devolviendo `{ aviso? }`. Si pasa de unas 400 líneas se puede sacar `plazos.ts`; en ese caso se agrega una sola línea a `mutate` de `stryker.config.json` y se le avisa a Yeiner.
- `src/tareas-operativas/reglas.ts`: constantes de plazos y `VALE_DESDE['marcar Hecha']` con Asignada.
- `src/tareas-operativas/fechas-bogota.ts`: hoy en Cali, fin del día de la visita y sumar horas corridas (001c agrega la hora de Cali y "es hora de enviar").
- `src/tareas-operativas/telefono.ts`: rechazar indicativo que empieza por 0.
- `src/tareas-operativas/tipos.ts` y `errores.ts`: `Recordatorio`, `AvisoPlazo`, `PreguntaPorEnviar`, `CierreInformado`, `GrupoDePlazos`, `ConfiguracionInvalida`, motivos de rojo nuevos, los campos finales de la tarea (`preguntasPendientes`, `tambienPreguntaron`, `residenteEsperaRespuesta`, `respuestasDeLaRonda`, `noTrasElCierre`, vacíos o en falso hasta 001c y 001d) y los campos internos de plazos, que no salen en las copias públicas.
- `src/tareas-operativas/tareas-operativas.test.ts`: un `it` por escenario [001b]; se ajustan el esquema de transiciones y el de teléfonos. No cambia ninguna aserción de 001a sobre `responderArreglo`.
- `tests/apoyo/escenas-de-plazos.ts` (nuevo): ayudas para dejar una tarea asignada o Hecha en una hora dada. `tests/apoyo/datos-de-prueba.ts` no se toca (la 002 lo usa tal cual).
- `tests/recorrido/ciclo-tarea-operativa.test.ts`: el recorrido de 001b, que escribe el probador.
- `AGENTS.md` solo si cambian comandos (no deberían).
- No se toca `src/obras/` ni `tests/apoyo/reloj-falso.ts`. El cambio del +0 se le avisa a Yeiner (su copia de `normalizarTelefono`) y la hora de Cali, que su copia de `esFechaDeCalendario` no necesita.

**Archivos de 001c.** `tareas-operativas.ts` (horario silencioso en `revisarPlazos`, preguntas pendientes, el cierre contado desde que sale la pregunta), `fechas-bogota.ts` (hora de Cali y "es hora de enviar"), `reglas.ts` (21:00 y 7:00), su parte de `tareas-operativas.test.ts` y el recorrido de 001c. No cambian firmas: `marcarHecha`, `responderArreglo` y `revisarPlazos` ya tienen su forma final desde 001b.

**Archivos de 001d.** `tareas-operativas.ts` con `yaLeRespondi`, `responderArreglo` con su quinto parámetro, las anotaciones y el aviso de 3 días (72 horas en `reglas.ts`); `tipos.ts` con `LineaDePregunta`, `RespuestaDeLaRonda` y `NoTrasElCierre`; su parte de las pruebas y el recorrido de 001d. Sin archivos nuevos de reglas.

**Stryker.** Las reglas nuevas caben en `tareas-operativas.ts`, `reglas.ts`, `fechas-bogota.ts` y `telefono.ts`, que ya están en `mutate`: `stryker.config.json` no cambia (salvo la línea de `plazos.ts`, si se saca). Los dos mutantes del filtro de motivos de rojo (`tareas-operativas.ts:114`) no se exigen matar: ningún flujo produce dos motivos a la vez, así que si siguen siendo equivalentes el probador los clasifica como tales.

**Lo que se necesita.** Nada. No hay comandos nuevos ni paquetes nuevos: Vitest, StrykerJS y TypeScript ya están instalados y las horas de Cali se calculan con `Date` en UTC y un desfase fijo de -5 horas. Hace falta Node 24 en la máquina, como en 001a.

### 6. Supuestos

De las reglas y de Maria:
- **Sin plata en la 001 (cuarta ronda).** No hay montos, tope ni aprobación de gasto. Asignar con un toque al proveedor fijo no aprueba nada. Las reglas 5 y 6 ya se actualizaron en la quinta ronda (el tope salió de la v1; el paso de un daño a obra es un botón del administrador, fuera de esta ficha).
- **Asistentes y registro de quién hizo cada acción (Cliente 2).** Deuda aceptada por Maria; van en la ficha de asistentes. Las operaciones reciben el `administradorId`.
- **Mensaje a quien escribe sin haber reportado.** Ya no está pendiente (P1): sale solo, con textos fijos según el estado, pero es de la ficha 100. Aquí solo se anota "también preguntó" (001d).
- El administrador marca Hecha con la foto del proveedor. El residente no participa en ese paso.
- "No quedó bien" devuelve la tarea a Asignada con el mismo proveedor, sin fecha, en rojo con ese motivo y con aviso al administrador. No se cierra sola. No salen recordatorios al proveedor hasta que el administrador registre una fecha nueva, que es lo único que quita el motivo (el administrador sí recibe un recordatorio a los 3 días, 001d). Reasignar no tiene trato especial: manda el mensaje al proveedor nuevo, pero no quita el motivo ni abre el plazo de 24 horas. Esto reemplaza el cambio 3 del ciclo 2 (en lo que toca al "no") y el cambio 5 del ciclo 3.
- Un reporte del mismo daño sobre una tarea Hecha se suma y cuenta como "no quedó bien".
- Un "no" de quien reportó sobre una tarea Cerrada la deja Cerrada y avisa al administrador.
- Quien escribe sin haber reportado nunca cambia el estado ni dispara avisos, no recibe la pregunta "¿Quedó bien?" y queda anotado una sola vez por teléfono, con cuántas veces preguntó y la última vez (001d, P1.3).

Lecturas del plan, sin objeción de la persona:
- Con un proveedor explícito, `asignar` usa ese aunque la categoría tenga proveedor fijo: es la forma de reasignar. Sin proveedor explícito ni fijo, se rechaza.
- El mensaje al proveedor lleva descripción, zona y conjunto, sin fotos (el reporte no trae adjuntos).
- Cada recordatorio y cada aviso tiene un `id` único que genera el módulo (ya no se deriva de tarea, tipo y hora, para que dos plazos abiertos en el mismo instante no choquen). Asignar y reasignar, también al mismo proveedor, abren un plazo nuevo de 24 horas, salvo cuando la tarea está en rojo por "no quedó bien". Pasar a Hecha cierra el plazo de 24 horas de la asignación y no revive si un "no" devuelve la tarea.
- Teléfonos, según el cambio 6 del ciclo 3:
  - se quitan espacios, guiones, puntos y paréntesis;
  - 10 dígitos que empiezan por 3 (celular) o por 60 (fijo) se guardan con `+57` adelante;
  - 12 dígitos que empiezan por 57 y siguen así se guardan con `+` adelante;
  - un número que empieza con `+` y otro indicativo se acepta si tiene de 8 a 15 dígitos (E.164); con `+57`, tiene que cumplir la regla colombiana;
  - todo lo demás es dato inválido.
- Motivos de rojo. `programar` quita "sin respuesta", "no llegó" y "no quedó bien"; `marcarHecha` quita todos. Con las reglas de hoy ningún flujo produce dos motivos a la vez: `motivosRojo` sigue siendo una lista como tipo, pero la interfaz no promete combinaciones (reemplaza el cambio 12 del ciclo 2 en lo que prometía varios motivos).
- "Hoy en Cali" se calcula con el reloj en America/Bogota. La fecha de hoy se acepta; la de ayer se rechaza.
- Categorías tal cual la regla 2. "Otro" nunca suma duplicados.
- Zona: se compara sin mayúsculas, sin tildes y con los espacios reducidos. "Torre 2, piso 3" y "Torre 2" son zonas distintas.
- Tarea abierta: cualquier estado distinto de Cerrada, incluida Hecha.
- Horas corridas, no hábiles, para 24, 48 y 72 horas, también en festivos (el martes 8 de diciembre de 2026 es festivo). El borde exacto (24:00, 48:00 y 72:00) ya cuenta como vencido.
- "No llega en la fecha" vence a la medianoche en America/Bogota del día de la visita.
- La pregunta "¿Quedó bien?" va una vez a cada persona que reportó, en cada ronda de Hecha. El primer "sí" cierra la tarea.
- Proyecto con npm, Node 24 y sin linter. Pruebas unitarias junto al código y la de recorrido en `tests/recorrido/`.

Supuestos nuevos de 001b, 001c y 001d (quinta y sexta ronda y decisiones del planificador):
- **"Salir" es que `revisarPlazos` lo devuelva.** No hay WhatsApp ni programador de tareas. Las 24 horas del aviso al administrador (P10, confirmado por David: "se cuentan desde el recordatorio") cuentan desde la revisión que devolvió el recordatorio, no desde que venció el plazo. Consecuencia que hay que conocer: si nadie corre `revisarPlazos` hasta las 9:00, el aviso se va a las 9:00 del día siguiente, no a las 7:00. El día que haya un programador real, tiene que correr `revisarPlazos` al menos cada hora para que la diferencia sea pequeña.
- **Horario silencioso (001c; 001b no lo conoce).** De 21:00 a 6:59 de Cali no sale nada por plazo (ver el supuesto de lo que sale en el acto); 20:59 todavía sale y 7:00 ya sale (lectura de "entre las 9:00 p. m. y las 7:00 a. m."). Cali no tiene horario de verano: UTC-5 fijo. El rojo y el cierre pasan a la hora exacta; solo esperan los mensajes. Cuando `revisarPlazos` corre de noche no marca nada como enviado.
- **Lo que sale en el acto, a cualquier hora** (sexta ronda; 001c lo prueba, en 001b todo sale en el acto): el aviso de "no quedó bien" al administrador (pregunta 2, "A") y el mensaje al proveedor de `asignar` (pregunta 3). **Lo que espera a las 7:00**: las preguntas "¿Quedó bien?" de una Hecha marcada entre las 21:00 y las 6:59, y sus 48 horas cuentan desde la revisión que las devolvió (pregunta 3), para que quien reportó tenga 48 horas completas. Mientras esperan, una respuesta o un reporte nuevo valen igual y cancelan la pregunta pendiente (sexta ronda, punto 5, confirmado por David). Una pregunta nunca sale de noche, así que ningún cierre cae de noche salvo que nadie revise plazos; el informe de ese cierre espera a las 7:00. Una Hecha de noche sin programador queda Hecha, sin pregunta enviada, hasta la primera revisión: deuda aceptada (ciclo 2, punto 1), el programador que corre `revisarPlazos` al menos cada hora es de la ficha de WhatsApp.
- **Un recordatorio o aviso se cancela si cambió la causa.** El recordatorio de 24 horas no sale si ya hay fecha, está Hecha o cambió de proveedor; el aviso de 24 horas después, igual. Hecha desde Asignada y registrar fecha quitan todo lo pendiente. Reasignar tras un "no" no cancela ni reinicia el recordatorio de 3 días (P3, sin objeción).
- **Los 3 días cuentan desde el "no" que devolvió la tarea** (72 horas corridas). Un "no" posterior de otra persona no reinicia. Marcar Hecha otra vez y un nuevo "no" abren un plazo nuevo.
- **`revisarPlazos` es del programador, no de un administrador:** no recibe quién la llama y devuelve los grupos de todos (deuda aceptada: entrega cada mensaje como máximo una vez y sin confirmación de envío; se resuelve en la ficha de WhatsApp). `responderArreglo` sigue devolviendo `{ aviso? }`; si la ficha 100 necesita saber qué pasó, agrega allí un campo `efecto`.
- **Una fecha de visita igual a hoy, registrada a las 23:00,** deja la tarea en rojo "no llegó" a las 0:00. Es lo que dice la regla (vence a la medianoche de Cali del día de la visita); no se cambia.
- **Dos conjuntos del mismo administrador con el mismo nombre** se rechazan como configuración inválida, porque los textos de los mensajes no los distinguirían.
- **Después del aviso al administrador, una fecha nueva empieza un ciclo normal:** si el proveedor no llega, vuelve a salir el recordatorio "no llegó" (misma lectura que el "no quedó bien").
- **Hecha desde Asignada** (P9) quita todos los motivos de rojo, incluido "no quedó bien", y cancela el recordatorio de 3 días. La fecha pasada sigue rechazada, sin límite hacia adelante (P9.1); la aprobación a más de 7 días es de la ficha 101.
- **Un teléfono internacional cuyo indicativo empieza por 0 es dato inválido** (P7.4); los otros países se aceptan (P7.3).
- **"Ya le respondí"** solo lo toca el administrador de la tarea; es idempotente. Si la persona vuelve a preguntar, `veces` sube y `esperaDesde` vuelve a empezar. `esperaDesde` es el primer mensaje sin responder (lo que Juan Manuel necesita para la regla general de mensajes sin responder).
- **El nombre de quien pregunta sin haber reportado** no llega todavía (el WhatsApp de Meta lo traerá): `nombre` es opcional y, si falta, la línea muestra el teléfono. "Pedro (300 999 0000)" de P1.3 lo arma la pantalla.
- **Una anotación por persona y ronda** en `respuestasDeLaRonda`: si repite, se reemplaza. Una "ronda" empieza al marcar Hecha.
- **Las fechas de las pruebas de 001a no se rompen** con "no anterior a hoy en Cali": el reloj por defecto de los datos de prueba es el lunes 7 y las fechas van del 9 en adelante. El implementador lo comprueba con la suite completa antes de seguir.
- **Avisos a otras personas.** Yeiner: el +0 en su copia de `normalizarTelefono` (ya está en `docs/memoria/estado.md`). Juan Manuel: `esperaDesde` existe desde 001d.

Deuda aceptada en la duda adversarial: el reporte no trae adjuntos y `asignar` no valida el proveedor contra los contactos (no existe el módulo de contactos; los proveedores fijos llegan como datos al crear el módulo).

### Preguntas para la persona

Ya respondidas y fuera de esta lista: la categoría "otro" (P5), el corte en tres partes (sexta ronda, punto 4), el aviso de "no quedó bien" de noche (punto 2), lo que sale de noche cuando lo dispara el administrador (punto 3) y qué pasa con una respuesta antes de la pregunta de la mañana (punto 5). Lo que queda abierto de verdad:

1. **El tamaño de 001b: 34 escenarios.** Es algo más de lo que cabe cómodo en una sesión con contexto limpio (001c tiene 12 y 001d 11). Recomendación: dejarla así y que el implementador la trabaje en los tres bloques de "Advertencia de tamaño" (sección 5), con las pruebas en verde antes de pasar al siguiente. Si prefieres partirla, el corte natural es el bloque 3 (agrupación y cierre a 48 horas, 7 escenarios) a una ficha propia; 001b quedaría en 27. No hace falta decidirlo para empezar: se puede decidir al terminar el bloque 2.

### Duda adversarial del plan (doubt-driven-development, ciclo 1, 2026-12-10)

Revisor con contexto limpio, solo con el plan y el contrato (Pedido, reglas "Cliente" y "Tareas operativas", ADR 0001 y 0002, glosario, skills de pruebas). Revisión de un solo modelo; la segunda opinión con otro modelo se le ofreció a la persona. Clasificación de la sesión principal:

Cambios obligatorios al plan:
1. Las escrituras (`asignar`, `programar`, `marcarHecha`, `confirmarArreglo`) reciben quién las pide y rechazan un conjunto ajeno, igual que `tareasDe`. Escenario: Gloria intenta asignar la tarea de ascensor de Torres de Pance y se rechaza.
2. Los conjuntos se identifican con un id, no con el nombre, y cada conjunto tiene un solo administrador. Escenario: Hernán también tiene un conjunto llamado "Los Almendros"; un reporte igual en el suyo no se suma a la tarea de Gloria y ninguno ve las del otro.
3. `revisarPlazos` devuelve los recordatorios y cierres agrupados por administrador, con un escenario que lo pruebe.
4. Fecha de visita como fecha de calendario; el fin del día se calcula en America/Bogota de forma explícita, sin métodos locales de `Date`. Las pruebas corren con `TZ=UTC` fijado en la configuración, para que un cálculo local falle.
5. `confirmarArreglo` recibe quién confirma y solo acepta a alguien que reportó. Una confirmación sobre una tarea ya Cerrada se ignora sin error. Una sola pregunta "¿Quedó bien?" por persona aunque haya reportado dos veces.
6. Un "no quedó bien" se registra y detiene el cierre automático de 48 horas. Lo que pasa después depende de la respuesta de la persona.
7. Escenario con dos vencimientos seguidos en la misma tarea (sin respuesta a 24 horas y luego no llega en la fecha): cada uno genera su recordatorio.
8. Reprogramar: una tarea Programada acepta una fecha nueva y sale del rojo por "no llegó".
9. Un reporte de un conjunto que no está en la lista se rechaza. El error es el mismo para "no existe" y "es de otra cuenta", para no revelar conjuntos ajenos.
10. El escenario de separación pone tareas también en los conjuntos de Gloria, para que un `tareasDe` que siempre devuelve vacío falle.
11. El rojo se calcula con el reloj al consultar, no solo cuando alguien corre `revisarPlazos`. `revisarPlazos` solo genera recordatorios y cierres.
12. `tareasDe` y `revisarPlazos` devuelven copias de solo lectura.
13. El reporte simulado trae una descripción corta ("Fuga en el baño comunal"); la tarea toma la del primer reporte y el recordatorio la usa con zona y conjunto.
14. Zona: se comparan sin mayúsculas, sin tildes y con los espacios reducidos, con un escenario que lo pruebe ("Portería" = "porteria", "Torre  2" = "Torre 2").
15. La foto de Hecha es un texto no vacío después de quitar espacios.
16. `src/reloj.ts` con el reloj del sistema queda fuera de `mutate` en Stryker.

Aceptado como deuda, con motivo:
- El reporte simulado no trae adjuntos (regla 1): no hay WhatsApp ni almacenamiento todavía. La foto del arreglo sí se exige.
- `asignar` no valida que el proveedor sea contacto del conjunto: todavía no existe el módulo de contactos. Se valida cuando exista.

Depende de la persona (ver respuestas abajo): tope pendiente frente a asignación manual, quién marca Hecha, qué pasa con un "no quedó bien", reporte sobre una tarea Hecha y la categoría "otro".

### Duda adversarial del plan, ciclo 2 (2026-12-10)

Mismo procedimiento, sobre el plan ajustado. Todos los hallazgos se clasifican como cambios obligatorios:

1. Una tarea inexistente da el mismo error que una tarea o un conjunto ajeno, en todas las escrituras. Escenario con un `tareaId` inventado.
2. La pregunta "¿Quedó bien?" se hace en cada ronda de Hecha. Escenario Hecha → "no" → Asignada → Programada → Hecha: se vuelve a preguntar y el cierre a 48 horas cuenta desde la segunda Hecha.
3. Después de un "no", las 24 horas para que el proveedor dé fecha cuentan desde la vuelta a Asignada. Un recordatorio se identifica por tarea, tipo y momento en que empezó el plazo, para que el segundo vencimiento de 24 horas sí se recuerde y no salga uno falso. Escenario que lo pruebe.
4. El cierre a 48 horas no depende de que corra `revisarPlazos`: al consultar o al responder, una tarea Hecha con 48 horas cumplidas ya cuenta como Cerrada. Un "no" que llega después de las 48 horas se trata como respuesta a una tarea Cerrada. `revisarPlazos` solo informa lo que se cerró.
5. El reloj falso y los datos de prueba reciben horas con el desfase escrito (`2026-12-10T00:00-05:00`). Agregar el borde de un minuto antes al escenario del sábado.
6. `TZ=UTC` se fija en `vitest.config.ts` (no solo en el script), para que `npx vitest` y Stryker también corran en UTC.
7. `programar` rechaza una fecha mal escrita, imposible (`2026-02-30`) o anterior a hoy en Cali. Escenarios que lo prueben.
8. Transiciones que faltaban: reasignar desde Asignada o Programada cambia el proveedor y deja la tarea Asignada; `programar` sobre una tarea Reportada se rechaza.
9. Las copias son profundas (reportes y proveedor incluidos) y se prueban también en `recibirReporte` y `revisarPlazos`. No se usa `Object.freeze`.
10. El módulo genera los `tareaId`, únicos en todo el almacén, no por conjunto.
11. Los teléfonos se normalizan a formato internacional colombiano (`3001112233`, `573001112233` y `+57 300 111 2233` son el mismo número) antes de comparar.
12. El rojo puede tener varios motivos a la vez. Cada motivo se quita por su cuenta: dar fecha quita "sin respuesta" y "no quedó bien"; marcar Hecha quita "no llegó".
13. `responderArreglo` comprueba primero que la tarea exista y sea visible, después que esté Hecha (si no, se ignora) y por último que quien responde haya reportado.
14. Stryker muta solo los archivos de reglas de negocio (`tareas-operativas.ts`, `zona.ts`, `fin-del-dia.ts`, teléfono); `tipos.ts` y `errores.ts` quedan fuera.
15. Zona, descripción y nombre y teléfono del proveedor no pueden estar vacíos; se rechazan como dato inválido.

### Duda adversarial del plan, ciclo 3 (2026-12-10, último ciclo permitido)

Cambios obligatorios:
1. Un "no" (o un "sí") de alguien que no reportó nunca cambia el estado ni dispara el aviso de "no quedó bien". Se anota como "también preguntó" (tercera ronda de Maria). Escenarios con Pedro diciendo "no" sobre una tarea Hecha y sobre una Cerrada.
2. `responderArreglo` recibe el conjunto por donde llegó la respuesta; un id de otro conjunto o uno inventado dan el mismo "no encontrado". Los ids no son predecibles.
3. Tabla completa de transiciones, con un escenario de rechazo por cada una que no vale: `marcarHecha` sobre Hecha y sobre Reportada, y `asignar` o `programar` sobre Hecha.
4. Un "no quedó bien" borra la fecha de visita, igual que reasignar.
5. Reasignar después de un "no" (propuesta de la sesión principal, para confirmar con Maria): es el administrador tomando el caso, así que quita el motivo "no quedó bien" y abre un plazo nuevo de 24 horas para el proveedor nuevo. Se quita la contradicción entre la sección 3 y los supuestos.
6. Teléfonos: se aceptan los números internacionales con indicativo (+58…). Los colombianos de 10 dígitos, celulares (3…) y fijos (60…), se normalizan a +57. Escenarios de rechazo para texto basura y longitudes que no cuadran, en reportante y en proveedor.
7. Validación de todos los campos de texto con la misma función (quita espacios y luego mira si queda vacío). Escenarios para el nombre de quien reporta vacío, una categoría fuera de la lista y textos con solo espacios.
8. Copias profundas probadas en un nivel anidado real (`reportes[0].reportante.telefono`) y en una tarea que ya tiene proveedor. También para las preguntas que devuelve `marcarHecha` y el aviso de `responderArreglo`.
9. Prueba testigo de que las pruebas corren en UTC (`new Date().getTimezoneOffset() === 0`), que debe fallar si `TZ` no llega a Vitest o a Stryker.
10. El reloj falso rechaza horas escritas sin desfase.
11. El módulo copia la lista de conjuntos al crearse y rechaza ids repetidos.
12. Constantes con reglas (lista de categorías, orden de los estados) van en archivos que Stryker muta. El probador revisa el porcentaje de cada archivo, no solo el total.

Depende de Maria: confirmar que asignar a mano no aprueba gasto (regla 6), aceptar como deuda el registro de quién hizo cada acción y confirmar el punto 5.

### Duda adversaria del plan 001b, ciclo 1 (2026-12-10)

Revisor con contexto limpio (Sonnet), con el plan, el contrato (pedido de la 001b, respuestas de la persona, reglas de Tareas operativas, glosario) y el código de 001a. Encontró 17 hallazgos. Clasificación de la sesión principal. Todos son cambios obligatorios salvo los marcados como deuda:

1. "Peña" = "Pena" (regla 3, P6) no tiene escenario. Se agrega uno [001b]: tarea abierta en "Bloque Peña" y reporte de la misma categoría en "bloque pena", que se suma.
2. Corte: 001b sola dejaba tareas Hechas para siempre. Resuelto por David (sexta ronda, pregunta 1): el cierre a 48 horas vuelve a 001b.
3. Supuestos desactualizados. "Rojo con varios motivos" contradice la sección 3, y "las reglas 5 y 6 todavía hablan de tope" ya no es cierto. Queda así: `programar` quita "sin respuesta", "no llegó" y "no quedó bien"; `marcarHecha` quita todos. Ningún flujo produce dos motivos a la vez, así que la lista se mantiene como tipo pero no se promete por la interfaz, y no se exige matar los mutantes del filtro de `tareas-operativas.ts:114` si siguen siendo equivalentes: el probador los clasifica.
4. El plazo de 24 horas se cierra al pasar a Hecha, no solo "no se abre". Escenario con el arranque exacto: asignada el lunes 7 a las 10:00, Hecha desde Asignada ese lunes, "no" el martes 8 a las 15:00. Después no hay rojo "sin respuesta" ni recordatorio al proveedor.
5. Ids y reasignación:
   - los ids de recordatorios y avisos son únicos (generados por el módulo), no derivados de la hora, para que dos plazos abiertos en el mismo instante no choquen;
   - toda reasignación, también al mismo proveedor, cancela lo pendiente y abre 24 horas nuevas (salvo en rojo por "no quedó bien", como ya estaba);
   - reasignar desde Programada en rojo "no llegó" borra la fecha y con ella ese motivo.
   
   Escenarios para el mismo proveedor y para Programada en rojo.
6. Mensajes que dispara una acción del administrador de noche. Resuelto por David (sexta ronda, pregunta 3), con escenarios.
7. El escenario de noche daba por resuelta una pregunta abierta. Resuelto por David (sexta ronda, pregunta 2). Se renombra: no es "respuesta a quien acaba de escribir", es "aviso de 'no quedó bien' al administrador".
8. `revisarPlazos` no recibe quién la llama. Se escribe en el seam que es una operación interna del programador del sistema, no de un administrador, y que devuelve los grupos de todos. Deuda aceptada: entrega cada mensaje como máximo una vez y sin confirmación de envío; se resuelve en la ficha de WhatsApp.
9. Agrupar por administrador con los dos "Los Almendros" (almendros-gloria y almendros-hernan, que no tiene proveedor fijo: se asigna con proveedor explícito), misma zona y categoría. Cada grupo trae solo la suya.
10. El cierre a 48 horas se aplica en todas las operaciones con un solo "estado efectivo": `recibirReporte`, `asignar`, `programar`, `marcarHecha`, `responderArreglo`, `tareasDe` y, en 001c, `yaLeRespondi`. Escenarios para un reporte nuevo (crea tarea nueva), para `asignar` y para `marcarHecha` (transición inválida que dice "Cerrada").
11. Después del aviso al administrador (P10), si registra una fecha nueva empieza un ciclo normal: si el proveedor no llega, sale otra vez el recordatorio "no llegó". Es la misma lectura del "no quedó bien" (la fecha nueva devuelve el caso al flujo normal). Escenario.
12. Menor. La sección 3 dice que un cálculo que dependa de la zona del servidor falla con Vitest y Stryker, y es falso: con `TZ=UTC`, `getHours()` sobre un `Date` desplazado pasa. Se corrige la frase: la garantía la da la revisión, que rechaza métodos locales de `Date` en el código.
13. Menor. Configuración inválida: se suman un conjunto con nombre o administrador vacíos, un proveedor fijo con nombre vacío y un proveedor fijo con teléfono que empieza por +0 (falla al crear el módulo, no al asignar).
14. Menor. Horas corridas: el martes 8 de diciembre de 2026 es festivo (Inmaculada Concepción). Se dice en el escenario de 24 horas y se agrega uno de viernes a sábado.
15. Menor (001c). Un segundo "no" de otra persona no reinicia los 3 días: Marta "no" el jueves 10 a las 10:00, Jairo "no" el sábado 12 a las 9:00, y el aviso sale el domingo 13 a las 10:00.
16. Menor. Mutantes del filtro de motivos: ver el punto 3.
17. Menor. Se fija ahora la forma final de lo que devuelven `responderArreglo` y `revisarPlazos`, con los campos de 001c ya nombrados (vacíos en 001b), para que 001c, 100 y 101 no cambien firmas.

Segunda opinión con otro modelo: se le ofreció a David. Se sigue con un solo modelo, como en la 001a.

### Duda adversaria del plan 001b, ciclo 2 (2026-12-10)

Mismo procedimiento, sobre el plan corregido en el ciclo 1. Encontró 14 hallazgos. Clasificación de la sesión principal:

1. **Una Hecha marcada de noche queda Hecha para siempre si nadie corre `revisarPlazos`.** Las 48 horas cuentan desde que sale la pregunta (sexta ronda), y la pregunta solo sale cuando `revisarPlazos` la devuelve. Es deuda aceptada: Quorum necesita un programador que corra `revisarPlazos` al menos cada hora, y eso es de la ficha de WhatsApp. Se escribe en los supuestos y se agrega un escenario: nadie revisa plazos y la tarea sigue Hecha, sin pregunta enviada.
2. **El aviso de 24 horas después del recordatorio puede revivir después de Hecha y un "no".** Cambio obligatorio: pasar a Hecha cancela con una marca explícita los recordatorios y avisos pendientes, no con una comparación de estado. Escenario: recordatorio el martes a las 10:00, Hecha desde Asignada a las 11:00, "no" a las 12:00; el miércoles a las 10:00 no sale el aviso.
3. **`responderArreglo` cambiaba de forma** (`{ aviso?, efecto }`) y rompía aserciones cerradas de 001a (`toEqual({})` en las líneas 405, 406, 488, 489, 490 y 500, y `Object.keys(resultado)` en la 474 de `tareas-operativas.test.ts`). Cambio obligatorio: se queda `{ aviso? }` en 001b. `efecto` lo agrega la ficha 100 si lo necesita. Esto resuelve también el hallazgo 4 (literales de `efecto` sin aserciones).
4. Ver el 3.
5. **El corte no dejaba 001b consistente.** Las aserciones de noche estaban repartidas en escenarios de plazos. Cambio obligatorio, según la sexta ronda (David aprobó partir en 001b, 001c y 001d): todo lo de noche sale de los escenarios de 001b y va a 001c. En 001b, `revisarPlazos` no conoce el horario silencioso; la forma final del grupo (con `preguntas` y los demás campos) se fija desde 001b, con los campos que todavía no se llenan vacíos y dicho así.
6. Menor. **Ventana entre 001b y 001d:** un "no" repetido sobre una Cerrada sigue avisando cada vez, y no hay recordatorio de 3 días. Se documenta en el corte que 001b sola no cumple todavía la regla 8 en esos dos puntos.
7. Menor. **"Peña" = "Pena" ya pasa sin tocar código.** Se marca como prueba de caracterización: su rojo se ve rompiendo `normalizarZona` a mano, como en la 001a.
8. Menor. **El escenario con las tareas B y C tiene dos premisas incompatibles** en el mismo módulo. Se parte en dos escenarios o se usan dos módulos.
9. Menor. **Dos aserciones vacías** ("revisar a las 7:00 no repite esos avisos" y "cambiar el resultado no cambia la siguiente revisión"). Se reescriben para que puedan fallar: la copia profunda se comprueba contra `tareasDe` o contra algo todavía no enviado.
10. Menor. **P7.1 no tiene escenario:** asignar a Caicedo una tarea de plomería no cambia el fijo. Otra tarea de plomería asignada con un toque sigue yendo a Rengifo. Se agrega.
11. Menor. **Fecha de visita igual a hoy, registrada a las 23:00:** a las 0:00 ya está en rojo "no llegó". Es lo que dice la regla. Se escribe como supuesto, sin cambiarlo.
12. Menor. **Dos conjuntos con el mismo nombre y el mismo administrador:** los textos no los distinguen. Decisión de la sesión principal: se rechaza como configuración inválida, con escenario.
13. Menor. **Los campos internos de plazos no salen en las copias públicas.** `tareasDe` y las demás operaciones no muestran nada que dependa de la hora de consulta fuera de `motivosRojo`, el estado efectivo y los campos documentados, para no volver inestables las comparaciones `toEqual(antes)` de 001a.
14. Menor. El implementador corre también el recorrido de 001a, no solo la suite unitaria, porque mueve el reloj.

### Respuestas de la persona (Maria, 2026-12-10)

- **Tope frente a asignación manual:** "dejamos esto como pendiente". Lectura de la sesión principal: la asignación manual sigue en esta ficha y asignar no aprueba ningún gasto; la relación entre tope, aprobación del consejo y obra queda [Pendiente] y no se implementa aquí.
- **Quién marca Hecha:** "el administrador confirma, el residente no dice nada". El proveedor manda la foto, el administrador (o su asistente) toca Hecha y el residente no participa en ese paso. Después se le pregunta "¿Quedó bien?" como dice la regla 8. `marcarHecha` la pide el administrador, con la foto del proveedor.
- **"No quedó bien":** la tarea vuelve a Asignada con el mismo proveedor, en rojo, con aviso al administrador. No se cierra sola.
- **Reporte nuevo del mismo daño sobre una tarea Hecha:** se suma a la tarea y cuenta como un "no quedó bien".

Segunda ronda (Maria, 2026-12-10):
- **Corte:** sí, se parte en 001a y 001b.
- **Plazo después de un "no quedó bien":** el proveedor ya dijo cuándo podía venir al agendar, así que no se reinician las 24 horas. Cita: "lo que se debe hacer si el residente dice que no quedó es mostrárselo al administrador, él debe tomar las riendas ya personalmente porque toma revisión de que quedó mal y que se le reclama al proveedor". Consecuencia para el plan: con un "no", la tarea vuelve a Asignada con el mismo proveedor y queda marcada en rojo con el motivo "no quedó bien" para el administrador. Quorum no le manda recordatorios automáticos al proveedor por esa tarea mientras el administrador no registre una fecha nueva; el motivo se quita cuando la registra. Esto reemplaza el cambio 3 del ciclo 2 en lo que toca al "no".
- **"No" después de cerrada:** la tarea sigue Cerrada y Quorum le avisa al administrador (aviso por enviar, igual que los recordatorios).
- **Segunda opinión de otro modelo:** no; se sigue con los dos ciclos hechos.

Tercera ronda (Maria, 2026-12-10), sobre la respuesta de alguien que no reportó (el plan la ignoraba sin aviso). Cita: "se deberían agregar al status de la tarea, para poder ver las personas que han preguntado por esto, no debería ser una tarea adicional pero igual el administrador debe de preguntar". Lectura de la sesión principal, pendiente de que Maria la confirme: quien escribe sobre una tarea sin haberla reportado queda anotado en la tarea como "también preguntó", visible para el administrador. No se crea una tarea nueva y su mensaje no cierra ni reabre la tarea. Quorum no le manda la pregunta "¿Quedó bien?" por su cuenta: es el administrador quien decide preguntarle.

Cuarta ronda (Maria, 2026-12-10), sobre el ciclo 3:
- **Tope y asignación.** Cita: "Quorum no se encarga de llevar finanzas por ahora, la idea es que deje establecidos los proveedores para ciertas reparaciones y que se pueda agendar con un solo botón desde Quorum". Para el plan: cada conjunto tiene su tabla categoría → proveedor fijo (datos que se pasan al crear el módulo, como los conjuntos). Asignar es un solo toque del administrador: si la categoría tiene proveedor fijo, se usa ese; si no, el administrador escoge uno. Al asignar sale un mensaje por enviar al proveedor pidiendo fecha de visita. No hay montos, tope ni aprobación de gasto. Pendiente para la revisión de mañana: ajustar las reglas 5 y 6 de `docs/producto/reglas-de-negocio.md`, que todavía hablan de tope.
- **Registro de quién hizo cada acción:** queda para la ficha de asistentes (deuda aceptada).
- **Reasignar después de un "no".** Cita: "no se pasa a otro proveedor, lo normal es que el proveedor deba responder por esto, por lo que se delega al administrador". Reemplaza el cambio 5 del ciclo 3: después de un "no", la tarea sigue con el mismo proveedor y en rojo por "no quedó bien" hasta que el administrador registre una fecha nueva. No hay recordatorios automáticos. Reasignar no tiene trato especial y no quita ese motivo.
- **Quien escribe sin haber reportado:** queda anotado como "también preguntó" y no se le pregunta "¿Quedó bien?". Maria propone contestarle algo como "se está resolviendo con el proveedor X y debería estar solucionado para tal día", pero teme que dar una fecha cause pánico si el proveedor se atrasa. **[Pendiente]** para la revisión de mañana: el mensaje queda fuera de la 001.
- Maria aprobó seguir con la implementación ("déjala en pendientes y sigue implementando, mañana revisamos").

Sin respuesta, quedan los valores por defecto del plan: un recordatorio por vencimiento; npm, Node 24 y sin linter; pruebas unitarias junto al código y la de recorrido en `tests/recorrido/`. Propuesta nueva por defecto: la categoría "otro" nunca suma reportes como duplicados, porque junta daños sin relación.

Quinta ronda (David, 2026-12-10), preguntas de negocio antes de planear la 001b. Una pregunta a la vez, con la recomendación de la sesión principal. Entre comillas, las palabras de David; "acepta" quiere decir que aceptó la recomendación tal cual.

Quien escribe sin haber reportado (mensaje de tranquilidad):
- **P1. ¿Se le contesta?** Sí, sin fecha y sin nombre del proveedor ("b"). No se promete una fecha que dependa del proveedor, y así los residentes no lo presionan directamente.
- **P1.1. ¿Sale solo o lo confirma el administrador?** Sale solo ("A"). Es un texto fijo que no promete nada.
- **P1.2. ¿Cuántas veces?** Una sola vez por persona y por tarea. Cita: "A y el administrador ve que volvio a preguntar".
- **P1.3. ¿Cómo ve el administrador que volvió a preguntar?** Una línea por persona con cuántas veces preguntó y cuándo fue la última, por ejemplo "Pedro (300 999 0000): preguntó 3 veces, la última el jueves 10 a las 9:00" ("A"). Reemplaza el "una sola vez en también preguntó" del plan.
- **P1.4. ¿Insistir genera aviso?** No ("A"). Se ve en la tarea.
- **P1.5. ¿El texto cambia según el estado?** Sí; acepta los tres textos ("para p1.5 acepto tu propuesta"):
  - Reportada, Asignada o Programada: "Hola Pedro, ya sabemos del daño en Torre 2 (fuga en el baño comunal) y lo estamos atendiendo."
  - Hecha: "Hola Pedro, ya se hizo el arreglo de la fuga en el baño comunal de Torre 2 y estamos confirmando que haya quedado bien."
  - Cerrada: "Hola Pedro, el arreglo de la fuga en el baño comunal de Torre 2 ya se terminó. Si el daño sigue, mándenos una foto y lo revisamos." Si manda la foto, entra como reporte nuevo y, sobre una tarea Cerrada, crea una tarea nueva.
  
  Además, cita: "pero igual se muestra en el estado de la tarea que hay algo pendiente para responderle a un residente". La tarea muestra la señal "residente espera respuesta", aparte del rojo (coincide con Maria, tercera ronda: "igual el administrador debe de preguntar").
- **P1.6. ¿Cuándo se quita ese pendiente?** Cuando el administrador toca "Ya le respondí" sobre esa persona. Si vuelve a preguntar, el pendiente aparece otra vez y sube el contador ("A").
- **P1.7. ¿Tiene plazo?** No pone la tarea en rojo. Cita: "A , pero igual deberia advertir, como cualquier otro mensaje sin responder".
- **P1.8. ¿De dónde sale esa advertencia?** De la regla general de mensajes sin responder, que se define en Solicitudes (ficha 003, Juan Manuel) ("A"). La 001b solo guarda desde cuándo espera cada persona: la primera pregunta que no se ha respondido. Hay que avisarle a Juan Manuel para que su regla cubra este caso.

Tope y obras:
- **P2. ¿Se quita el tope?** Sí, de la v1 ("A"). Se ajustan las reglas 5 y 6 y el glosario (Tope, Consejo, Proveedor fijo), y el tope queda anotado como idea para después.
- **P2.1. Sin tope, ¿cómo pasa un daño a obra?** Lo decide el administrador con un botón, "Necesita aprobación del consejo", antes de Hecha. Más adelante la IA podrá proponerlo a partir del mensaje del proveedor ("C").
- **P2.2. ¿Qué pasa con la tarea y con quienes reportaron al convertirla?** Se deja para la ficha de conversión en obra ("si"). Dudas que quedan anotadas: si la tarea queda Cerrada o en un estado nuevo ("Pasó a obra"), si los reportes nuevos del mismo daño se suman a la obra, y si se les pregunta "¿Quedó bien?" a quienes reportaron cuando la obra termina.

Después de un "no quedó bien":
- **P3. ¿El administrador tiene plazo?** La tarea ya queda en rojo desde el "no". Además le sale un solo recordatorio al administrador a los 3 días corridos sin fecha nueva ("B"): "La fuga de Torre 2 sigue sin arreglarse desde que Marta dijo que no quedó bien". Sin objeción de David: los 3 días cuentan desde el "no" que devolvió la tarea, y el recordatorio se cancela si el administrador registra una fecha nueva o marca Hecha.
- **P3.1. ¿Quien reportó recibe respuesta?** Sí, automática ("de una"):
  - "Sí": "Gracias, Marta. Damos por terminado el arreglo de la fuga en el baño comunal de Torre 2."
  - "No": "Gracias por avisar, Marta. Ya le pasamos el caso al administrador para que lo revise con el proveedor."
- **P3.2. ¿Y la respuesta de Jairo cuando Marta ya dijo que no?** ("va asi"). Si dice "no", recibe el texto del "no" y la tarea anota que él también dijo que no. Si dice "sí", recibe "Gracias, Jairo. Lo tendremos en cuenta." y su "sí" queda anotado. En los dos casos no hay aviso nuevo ni cambio de estado. Cambia el "se ignora" de la tabla para quien reportó y responde sobre una tarea Asignada después de un "no".

Avisos después del cierre:
- **P4. "No" repetido sobre una tarea Cerrada.** Un solo aviso por persona y por tarea; los "no" siguientes quedan anotados con cuántas veces y la última vez ("A").
- **P4.1. ¿El aviso incluye lo que escribió el residente?** Sí, entre comillas, en todos los avisos de "no quedó bien": el "no" sobre Hecha, el reporte nuevo sobre Hecha y el "no" sobre Cerrada. Cita: "lo incluimos para no perder el contexto real". Si solo respondió "no", el aviso queda como hoy.

Duplicados y zona:
- **P5. "Otro".** Nunca se junta ("A"). Juntar dos tareas a mano queda como idea para después.
- **P6. "Peña" y "Pena".** Son la misma zona ("A"). Se escribe en la regla 3 que la ñ se compara como n.

Decisiones del planificador:
- **P7.1.** Un proveedor que escoge el administrador manda sobre el fijo, y el fijo no cambia ("confirmo").
- **P7.2. Mensaje al proveedor sin fotos.** Se confirma como algo temporal. Cita: "confirmalo pero dejalo como pendiente en el alcanze porque es primordial para que el proveedor entienda el problema". David va a conectar una API de WhatsApp para probar. La sesión principal le recordó que el proveedor de WhatsApp va en un ADR acordado entre los tres (`docs/equipo.md`) y en una ficha propia con el ciclo.
- **P7.3. Teléfonos de otros países.** Se aceptan. Cita: "se aceptan de otros paises, puede haber un inquiliino de otro pais".
- **P7.4. Teléfono que empieza por +0.** Se rechaza como dato inválido ("rechazalo").

Plazos y fechas:
- **P8. ¿24 y 48 horas corridas o hábiles?** Corridas, también en fines de semana y festivos ("corridas").
- **P8.1. ¿Y si un plazo vence de noche?** ("de una"). El rojo y el cierre pasan a la hora exacta. Los mensajes que salen solos (recordatorios al proveedor, recordatorios y avisos al administrador por plazos, informe de cierres) no se envían entre las 9:00 p. m. y las 7:00 a. m. de Cali: esperan hasta las 7:00. Las respuestas a quien acaba de escribir (tranquilidad, "gracias") y el aviso de crítico salen de una vez. Fines de semana y festivos, normal en horario de día.
- **P9. ¿Y si el proveedor ya vino y nadie registró la fecha?** Se puede marcar Hecha desde Asignada, con la foto ("A"). La fecha pasada sigue rechazada. Cambia la fila "Asignada → marcarla Hecha" de la tabla de la 001a. Sin objeción de David: marcar Hecha quita todos los motivos de rojo y cancela el recordatorio de 3 días.
- **P9.1. ¿Límite para la fecha de visita?** No hay límite. Cita: "sin limite pero a partir de 7 dias se tiene que confirmar con el administrador, le advierte la fecha que pacto el proveedor y la aprueba o desaprueba el administrador para concretar ya el trabajo". Sobre una fecha mal escrita, cita: "pueden pasar ambos casos, pero lo mas importante es que la app haga el mejor esfuerzo, si muestra la fecha se la muestara y si no le dice que no existe". La fecha se muestra en palabras ("lunes 15 de marzo de 2027") y, si no existe, se dice "esa fecha no existe".
- **P9.2. ¿Quién registra la fecha y cuándo necesita aprobación?** Acepta la propuesta ("sobre 9.2 estoy de acuerdo contigo"):
  - Si el proveedor responde con una fecha a 7 días o menos, queda registrada sola y la tarea pasa a Programada.
  - Si es a más de 7 días, queda "por aprobar" y le llega un aviso al administrador.
  - Si el administrador escribe la fecha él mismo, queda en firme sin aprobación.
  - Con "hoy + 7" (días de calendario, hoy en Cali) no hace falta aprobar; con "hoy + 8", sí.
- **P9.3. ¿Y si el administrador no aprueba?** ("p9.3 estoy de acuerdo"). La tarea sigue Asignada con el mismo proveedor y sin fecha, y le sale solo un mensaje al proveedor pidiéndole una fecha antes de hoy + 7. Empieza un plazo nuevo de 24 horas. El administrador puede reasignar.
- **P9.4. ¿Cómo se ve mientras está "por aprobar"?** ("va asi"). No está en rojo: se quita "sin respuesta" y la tarea muestra la señal "Fecha por aprobar". Le sale un solo recordatorio al administrador si pasan 24 horas sin decidir, respetando el horario silencioso. Si el administrador escribe otra fecha, esa reemplaza la propuesta.
- **P10. ¿Y si el proveedor tampoco responde al recordatorio, o sigue sin venir?** ("acepto tu recomendacion"). 24 horas después del recordatorio le llega un solo aviso al administrador, con dos salidas: "Puede llamarlo o cambiar de proveedor". Al proveedor no le salen más recordatorios automáticos.

  Confirmado por David: esas 24 horas cuentan desde que el recordatorio sale de verdad, después del horario silencioso, y no desde que venció el plazo ("se cuentan desde el recordatorio").

Alcance:
- **P11. Corte** ("va ese corte"):
  - **001b: plazos y todo lo que depende de `revisarPlazos`.** Los 22 escenarios ajustados; "también preguntó" con contador, última vez y desde cuándo espera; la señal "residente espera respuesta" con "Ya le respondí"; el "sí" o "no" de quien reportó después de otro "no", anotado; un aviso por persona sobre una tarea Cerrada; el texto del residente en el aviso; marcar Hecha desde Asignada; rechazar +0; el recordatorio de 3 días después de un "no"; el aviso al administrador 24 horas después del recordatorio al proveedor; y el horario silencioso.
  - **100. Mensajes automáticos a residentes:** tranquilidad según el estado y "gracias" del "sí" y del "no" (`docs/tareas/100-mensajes-automaticos-a-residentes.md`).
  - **101. Fecha que propone el proveedor:** aprobación a más de 7 días, rechazo con pedido de fecha más cercana y recordatorio de 24 horas (`docs/tareas/101-fecha-que-propone-el-proveedor.md`).
  - **Reglas y glosario:** David aprobó los cambios ("pon los cambios"). Quedaron en `docs/producto/reglas-de-negocio.md` (reglas 3, 5, 6, 7, 8, 10 y 11 de Tareas operativas, y Alcance) y en `GLOSSARY.md` (sale Tope; cambian Consejo, Proveedor fijo y Tarea operativa; entra También preguntó).
  - **Sin ficha todavía** (cita: "pero registra los pendientes para cogerlos despues"; quedan en `docs/memoria/estado.md`): fotos en el mensaje al proveedor (pendiente primordial); conectar la API de WhatsApp, con su ADR acordado entre los tres; convertir un daño en obra, con las dudas de P2.2; mostrar la fecha en palabras (pantallas); juntar dos tareas a mano; que la IA proponga convertir en obra; y la regla general de mensajes sin responder (Solicitudes, Juan Manuel).

Sexta ronda (David, 2026-12-10), sobre la duda adversaria del plan 001b:
1. **¿El cierre automático a 48 horas va en la 001b?** Sí ("de una"). La 001c queda con lo de los residentes: "también preguntó", "Ya le respondí", el recordatorio de 3 días, un aviso por persona sobre una Cerrada, el texto del residente en los avisos y las respuestas de quien reportó después de otro "no".
2. **¿El aviso de "no quedó bien" le llega al administrador de noche?** Sí, de una vez ("A"), igual que el de crítico.
3. **¿Qué pasa con lo que dispara una acción del administrador de noche?** ("va asi"):
   - el mensaje al proveedor al asignar sale de una vez;
   - las preguntas "¿Quedó bien?" al marcar Hecha esperan a las 7:00 si se marcó entre las 21:00 y las 6:59;
   - las 48 horas del cierre cuentan desde que sale la pregunta, para que quien reportó tenga 48 horas completas.
4. **¿Se parte la 001b?** Sí ("esta bien"). Tres partes, cada una con su ciclo completo:
   - **001b:** plazos del proveedor (24 horas, "no llegó", aviso al administrador) y cierre a 48 horas;
   - **001c:** horario silencioso y preguntas "¿Quedó bien?" que esperan a la mañana;
   - **001d:** lo de los residentes ("también preguntó", "Ya le respondí", recordatorio de 3 días, un aviso por persona sobre una Cerrada, texto del residente en los avisos, respuestas después de otro "no").
5. **¿Vale lo que diga quien reportó antes de que le llegue la pregunta de la mañana?** Sí ("va asi"). Si dice que no, la tarea vuelve al proveedor con aviso al administrador; si dice que sí, se cierra. Un reporte nuevo del mismo daño cuenta como "no". En los tres casos, a las 7:00 ya no sale ninguna pregunta de esa ronda (001c).
6. **Aprobación del plan de la 001b** (2026-12-10). Cita: "tranquilo, pasalo despues de esto de una al implementador sonnet". David aprueba el plan corregido en el ciclo 2, con sus seams y sin instalaciones, y renuncia al tercer ciclo de duda adversaria. La 001b queda con 34 escenarios (un poco más de 30) y se trabaja en los bloques que propone el plan, con la suite en verde entre bloques, como recomendó el planificador.

## Implementación

### 001b (2026-12-10)

Solo [001b]. No se tocó `src/obras/`, `tests/apoyo/reloj-falso.ts`, `tests/apoyo/datos-de-prueba.ts` ni `stryker.config.json`. `responderArreglo` sigue devolviendo `{ aviso? }`. No salió `plazos.ts`: `tareas-operativas.ts` quedó en 279 líneas. Sin instalaciones.

**Archivos**
- `src/tareas-operativas/tareas-operativas.ts`: configuración validada y copiada; plazo interno por tarea (`plazo` ausente es la marca de "nada pendiente"; `hechaEn`; `cierreSinInformar`), fuera de las copias públicas; `alDia()` (estado efectivo, aplicado en `recibirReporte`, `asignar`/`programar`/`marcarHecha` por `paraOperar`, `responderArreglo`, `tareasDe` y `revisarPlazos`); rojo por plazo calculado en `copia`; `revisarPlazos` con los cinco campos; recordatorios y avisos con id de `crypto.randomUUID()`.
- `reglas.ts` (marcarHecha desde Asignada; constantes de 24, 24 y 48 horas), `fechas-bogota.ts` (`hoyEnCali`, `finDelDia`, `sumarHoras`, desfase fijo -5), `telefono.ts` (rechaza indicativo que empieza por 0), `tipos.ts` (motivos nuevos, campos finales de la tarea, `Recordatorio`, `AvisoPlazo`, `PreguntaPorEnviar`, `CierreInformado`, `GrupoDePlazos`), `errores.ts` (`ConfiguracionInvalida`).
- `tareas-operativas.test.ts`: pruebas de 001b; se quitó la fila "Asignada, marcarla Hecha" del esquema de transiciones.
- `tests/apoyo/escenas-de-plazos.ts` (nuevo): `cali()`, `escenaAsignada`, `asignarOtra`, `motivos`, `revisarGloria`, `grupoDe`.

**Desvío de proceso (dicho con franqueza).** Tras el primer bloque rojo de plazos (7 pruebas con `revisarPlazos` vacío), escribí la lógica de plazos completa de una vez (rojo, recordatorios, avisos, cierre, `hechaEn`) y después las pruebas de los demás escenarios, que pasaron de entrada. No es TDD vertical para esas filas. Compensación: a cada una la rompí a mano con mutaciones puntuales y quedó en rojo (columna "Rojo"). Así se demuestra que pueden fallar, pero no que el código se escribió para ellas.

**Rojo y verde.** "Rojo real" = falla antes del código. "Mutación" = pasó de entrada y la rompí a mano (script fuera del repo; mutación restaurada y suite verde después).

| Escenario | Rojo (mensaje) | Verde |
| --- | --- | --- |
| configuración inválida (10 casos) | `expected function to throw an error, but it didn't` (rojo real, los 10) | sí |
| copia de las listas | `expected [ …(2) ] to not include '<id de la tarea de pance>'` (rojo real) | sí |
| "Peña" = "Pena" (caracterización) | pasó de entrada; quitando `\p{Diacritic}` en `zona.ts`: `expected [ true, … ] to deeply equal [ false, … ]` | sí |
| teléfonos +0 (cambia 001a) | `expected function to throw an error, but it didn't` (rojo real) | sí |
| esquema de transiciones sin "Asignada, marcarla Hecha" (cambia 001a) | tras el cambio de código la fila vieja falló: `expected undefined to be an instance of TransicionInvalida`; la quité | sí |
| Hecha desde Asignada | `TransicionInvalida: No se puede marcar Hecha una tarea en estado Asignada` (rojo real) | sí |
| fecha pasada en Cali | `expected function to throw an error, but it didn't` (rojo real) | sí |
| forma final de la tarea (campos de 001c y 001d vacíos) | escrita después del código; quitando `noTrasElCierre`: `expected { …(12) } to match object { preguntasPendientes: false, …(4) }` | sí |
| 24 horas sin respuesta | `expected [] to deeply equal [ 'sin respuesta' ]` (rojo real) | sí |
| un minuto antes (borde) | pasó de entrada (con `revisarPlazos` vacío es lo esperable); con 23 horas: `expected [ 'sin respuesta' ] to deeply equal []` | sí |
| viernes a sábado | `expected [] to deeply equal [ 'sin respuesta' ]` (rojo real) | sí |
| revisar dos veces no duplica | `expected [] to have a length of 1 but got +0` (rojo real) | sí |
| el proveedor da fecha, sale del rojo | `expected [] to deeply equal [ 'sin respuesta' ]` (rojo real) | sí |
| no llega en la fecha | `expected [] to deeply equal [ 'no llegó' ]` (rojo real); con `finDelDia` sin las 24 horas: `expected [ 'no llegó' ] to deeply equal []` | sí |
| dos vencimientos seguidos | `expected [] to deeply equal [ 'sin respuesta' ]` (rojo real) | sí |
| cambiar la fecha saca del rojo por "no llegó" | `expected [] to deeply equal [ 'no llegó' ]` (rojo real) | sí |
| sin recordatorios tras un "no" | pasó de entrada; sin `plazo = undefined` en `marcarHecha`: `expected [ { administradorId: 'gloria', …(4) } ] to deeply equal []` | sí |
| reasignar tras un "no" | pasó de entrada; sin la rama de "no quedó bien" en `asignar`: mismo mensaje de arriba | sí |
| reasignar: plazo nuevo y cancela aviso anterior | pasó de entrada; con 23 horas: `expected [ 'sin respuesta' ] to deeply equal []` | sí |
| reasignar al mismo proveedor | pasó de entrada; mismas mutaciones de 24 horas lo ponen en rojo | sí |
| reasignar Programada en rojo "no llegó" | pasó de entrada; con 23 horas en rojo (misma mutación) | sí |
| cada motivo se quita por su cuenta | pasó de entrada; sin `motivosRojo = []` en `marcarHecha`: `expected [ 'no quedó bien' ] to deeply equal []` | sí |
| P7.1 proveedor fijo no cambia | pasó de entrada: ya lo cubre "asignar con un toque…" de 001a; no la rompí a mano (el fijo solo se lee, no se escribe) | sí |
| el plazo de 24 horas se cierra al pasar a Hecha | pasó de entrada; sin `plazo = undefined` en `marcarHecha`: `expected [ { administradorId: 'gloria', …(4) } ] to deeply equal []` | sí |
| aviso 24 horas después (sin respuesta) | pasó de entrada; con 23 y 25 horas: `expected [ {…} ] to deeply equal []` y `expected [] to have a length of 1 but got +0`; sin `avisoSalio = true`: aviso repetido | sí |
| las 24 horas del aviso cuentan desde que salió el recordatorio | pasó de entrada; con `recordatorioSalioEn = venceEn`: `expected [ { administradorId: 'gloria', …(4) } ] to deeply equal []` | sí |
| aviso por "no llegó" | pasó de entrada; mutaciones de 23 y 25 horas del aviso | sí |
| proveedor reacciona antes | pasó de entrada; sin cancelar el plazo: aviso sale | sí |
| fecha nueva después del aviso | pasó de entrada; `finDelDia` sin 24 horas: `expected [ 'no llegó' ] to deeply equal []` | sí |
| Hecha cancela por marca aunque un "no" devuelva la tarea | pasó de entrada; sin `plazo = undefined`: aviso sale | sí |
| agrupación por administrador | pasó de entrada; con 25 horas en rojo: `expected [] to deeply equal [ 'sin respuesta' ]` | sí |
| lo que devuelve `revisarPlazos` no cambia lo guardado | pasó de entrada; con 23 horas: `expected [ 'sin respuesta' ] to deeply equal []` | sí |
| cierre a 48 horas | pasó de entrada; con 49: `expected 'Hecha' to be 'Cerrada'` | sí |
| 47:59 sigue Hecha | pasó de entrada; con 47: `expected [ {…} ] to deeply equal []` | sí |
| un "no" detiene el cierre | pasó de entrada; sin `plazo = undefined` y con `if (false) continue`: falla | sí |
| cierre cuenta desde la última Hecha | pasó de entrada; con `hechaEn ??= …`: `expected 'Cerrada' to be 'Hecha'` | sí |
| "no" después de las 48 horas | pasó de entrada; sin `alDia()` en `responderArreglo`: `expected 'Asignada' to be 'Cerrada'` | sí |
| estado efectivo en todas las operaciones | pasó de entrada; sin `alDia()` en `recibirReporte`: `expected false to be true`; sin él en `tareasDe`: `expected 'Hecha' to be 'Cerrada'` | sí |

Nota: ninguna aserción de 001b habla de noche (eso es de 001c) ni toca `tambienPreguntaron` (001d).

**Salidas**
- `npm run typecheck`: sin errores.
- `npm test` (incluye el recorrido de 001a): 4 archivos, 122 pruebas en verde.
- `npm run mutation -- --mutate src/tareas-operativas/tareas-operativas.ts`: 92,25 %, 345 muertos, 29 sobrevivientes, 0 sin cobertura. Casi todos son textos de mensajes (StringLiteral); los de lógica son los condicionales de las líneas 47, 52, 110 y 117 (validación de configuración y de `buscar`/`paraOperar`). No corrí la mutación de los demás archivos.

**Lo que no alcancé**
- Revisión y prueba (otros agentes); recorrido de 001b en `tests/recorrido/` (lo escribe el probador).
- Revisar los 29 mutantes sobrevivientes uno por uno ni mutar `reglas.ts`, `fechas-bogota.ts` y `telefono.ts` completos.
- Avisar a Yeiner del +0 (ya está en `docs/memoria/estado.md`).

### 001b, corrección tras la revisión 1 (2026-12-10)

Corregí los tres bloqueantes y los menores de código y de pruebas. No toqué `reglas-de-negocio.md` ni `estado.md`, ni el texto "vendría el 2026-12-09". Ninguna rotura a mano quedó sin deshacer (comparé `tareas-operativas.ts` con su copia previa y las constantes de `reglas.ts`). Sin instalaciones. Las mutaciones las apliqué con un script fuera del repo y restauré el archivo después de cada una.

**Cambios**
- `tareas-operativas.ts`: los nombres de conjunto repetidos del mismo administrador se comparan con `normalizarZona` (sin mayúsculas ni tildes).
- `tipos.ts`: el comentario ahora dice "estos cinco campos".
- Pruebas nuevas o reforzadas en `tareas-operativas.test.ts`: caso de nombres con mayúsculas y tildes en la configuración; textos de recordatorio y aviso que no salgan cruzados entre "sin respuesta" y "no llegó"; id del recordatorio nuevo distinto del anterior y del aviso; a las 14:59 `asignar`, `programar`, `marcarHecha` y el "sí" de Marta ven la tarea Hecha; `revisarPlazos` como primera operación después de las 48 horas informa el cierre.
- Ficha: el conteo de archivos de prueba de mi subsección decía 5 y son 4.

**Rojo y verde de esta corrección**

| Escenario / hallazgo | Rojo (mutación o mensaje) | Verde |
| --- | --- | --- |
| P7.1 "asignar a otro proveedor no cambia el fijo" (bloqueante 1) | `asignar` con proveedor explícito sobrescribe `fijo.proveedor`: `expected 'Plomería Caicedo' to be 'Plomería Rengifo'`. La prueba sí puede fallar; la fila anterior decía que no la había roto | sí |
| agrupa por administrador (bloqueante 2) | todo en un solo grupo (`administradorId = 'gloria'`): `expected [ …(4) ] to deeply equal [ …(2) ]` | sí |
| lo que devuelve `revisarPlazos` no cambia lo guardado (bloqueante 3) | grupos compartidos entre revisiones (el mapa `grupos` fuera de `revisarPlazos`): en esa prueba `expected [ {…}, { id: 'x', …(4) }, …(1) ] to have a length of 1 but got 3`, y en la de agrupación `expected [ { …(5) }, { …(5) } ] to deeply equal []`. La aserción ya podía fallar; lo que faltaba era la mutación correcta. Las de 23 horas de la fila anterior no probaban la copia | sí |
| `revisarPlazos` como primera operación tras 48 horas | quitando `alDia()` de `revisarPlazos`: `expected undefined to deeply equal [ Array(1) ]` (prueba nueva; con el código completo pasó de entrada, y la mutación demuestra que puede fallar) | sí |
| estado efectivo en todas las operaciones, con `alDia()` quitado de `paraOperar` | `expected 'Hecha' to be 'Cerrada'` | sí |
| estado efectivo a las 14:59 (las mismas operaciones ven Hecha) | pasó de entrada; con `HORAS_PARA_CERRAR = 47` falla "estado efectivo en todas las operaciones", entre otras (3 pruebas en rojo) | sí |
| fecha nueva después del aviso: id distinto | pasó de entrada (el código genera ids nuevos); no la rompí con una mutación de ids (no probé, por tanto el id distinto queda cubierto solo por `randomUUID`) | sí |
| un "no" detiene el cierre | `alDia()` cierra sin mirar que siga Hecha (`t.hechaEn !== undefined && t.estado !== 'Cerrada'`): `expected [ { administradorId: 'gloria', …(4) } ] to deeply equal []` en 3 pruebas, entre ellas "un no quedó bien detiene el cierre automático" | sí |
| texto del recordatorio cruzado (líneas 110 y 117 de la versión anterior) | condición invertida: `expected 'Hola, Plomería Rengifo. Quedamos en q…' to contain 'necesitamos la fecha de visita'` y `expected 'Hola, Plomería Rengifo. Todavía neces…' to contain 'no llegó'` | sí |
| texto del aviso cruzado | condición invertida: `expected 'Plomería Rengifo no llegó en la fecha…' to contain 'no ha dado fecha de visita'` y la inversa | sí |
| nombres repetidos sin mayúsculas ni tildes | rojo real (antes del cambio): `expected function to throw an error, but it didn't`; con la comparación exacta otra vez, falla igual | sí |

**Salidas**
- `npm run typecheck`: sin errores.
- `npm test`: 4 archivos, 124 pruebas en verde.
- `npm run mutation -- --mutate src/tareas-operativas/tareas-operativas.ts`: 95,19 %, 356 muertos, 18 sobrevivientes, 0 sin cobertura. Los sobrevivientes están en las líneas 34, 36, 37, 39, 43, 45, 47, 52, 53, 62, 140 a 142, 183, 184, 200, 201 y 212: textos de mensajes y avisos, y los condicionales de las líneas 47 y 52. No los revisé uno por uno.

**Lo que no hice**
- Ver en rojo el "id distinto" del recordatorio nuevo con una mutación de ids.
- Corregir el texto "vendría el 2026-12-09" (el coordinador dijo que no).

### 001b, corrección tras la revisión 2 (2026-12-10)

Un solo cambio: ver en rojo la prueba "después del aviso, una fecha nueva empieza un ciclo normal" (id distinto). No cambié código ni pruebas; la aserción estaba bien y solo faltaba la mutación.

| Escenario | Rojo (mutación a mano) | Verde |
| --- | --- | --- |
| fecha nueva después del aviso: id del recordatorio distinto | `recordatorio()` arma el id con `tarea.id` en vez de `crypto.randomUUID()`: `expected '638a79a2-0b9f-4e78-b7b0-a1eb16bab9ae' not to be '638a79a2-0b9f-4e78-b7b0-a1eb16bab9ae'`. Fallan 5 pruebas en total (también las de dos vencimientos seguidos, cambiar la fecha y las dos reasignaciones, que comparan ids). Mutación deshecha | sí |

Salidas tras deshacerla: `npm run typecheck` sin errores; `npm test` 4 archivos, 124 pruebas en verde. Sin instalaciones ni commit.

### 001a (2026-12-10)

Solo la parte [001a]. La [001b] no se tocó: `revisarPlazos`, rojo por tiempo, cierre a 48 horas, "también preguntó", fecha pasada en Cali, validación y copia de la configuración. El `reloj` ya se recibe en `crearTareasOperativas`, pero 001a no lo usa.

**Archivos nuevos**
- Proyecto: `package.json`, `package-lock.json`, `tsconfig.json`, `vitest.config.ts` (fija `process.env.TZ = 'UTC'` dentro del archivo), `stryker.config.json` (runner vitest, `thresholds.break: 80`, `mutate` con los seis archivos de reglas del plan), `.nvmrc` (24).
- Dominio, en `src/tareas-operativas/`: `tareas-operativas.ts` (interfaz y lógica), `reglas.ts` (categorías, estados y la tabla `VALE_DESDE` de transiciones del administrador), `validar.ts` (una sola función `texto` para todos los campos, más `categoria` y `contacto`), `zona.ts`, `telefono.ts`, `fechas-bogota.ts` (en 001a solo `esFechaDeCalendario`, con métodos UTC), `tipos.ts`, `errores.ts` (`NoEncontrado`, `TransicionInvalida`, `DatoInvalido`).
- `src/reloj.ts` (interfaz `Reloj` y `relojDelSistema`).
- Pruebas: `src/tareas-operativas/tareas-operativas.test.ts`, `tests/apoyo/zona-horaria.test.ts`, `tests/apoyo/reloj-falso.ts` y `tests/apoyo/reloj-falso.test.ts`, `tests/apoyo/datos-de-prueba.ts` (Gloria, Hernán, los cuatro conjuntos, proveedores, Marta, Jairo, Pedro y `nuevoModulo()`).

**Archivos cambiados**
- `.gitignore`: `node_modules/`, `reports/` y `.stryker-tmp/`.
- `AGENTS.md`: Estado y "Tecnologías y comandos".
- `.claude/skills/pruebas-utiles/SKILL.md` y `.claude/skills/pruebas-extremo-a-extremo/SKILL.md`: comandos.
- No se tocaron `.env`, migraciones (no hay) ni `docs/producto/reglas-de-negocio.md`.

**Interfaz que quedó** (`crearTareasOperativas({ reloj, conjuntos, proveedoresFijos })`)
- `recibirReporte(reporte)` devuelve `{ tarea, esNueva, aviso? }`.
- `asignar(administradorId, tareaId, proveedor?)` devuelve `{ tarea, mensaje }`, con `mensaje = { para, texto }`.
- `programar(administradorId, tareaId, 'AAAA-MM-DD')` devuelve la tarea.
- `marcarHecha(administradorId, tareaId, foto)` devuelve `{ tarea, preguntas }`.
- `responderArreglo(conjuntoId, tareaId, telefono, quedoBien)` devuelve `{ aviso? }`, con `aviso = { administradorId, tareaId, telefono, texto }`; `telefono` es el de quien dijo que no.
- `tareasDe(administradorId, conjuntoId?)` devuelve copias profundas (`structuredClone`).

**Escenarios cubiertos (36 de 001a), con el nombre de su prueba**

Todos en `src/tareas-operativas/tareas-operativas.test.ts`, salvo los dos de configuración.
- Reporte y duplicados: "un reporte sin tarea abierta crea una tarea nueva", "reporte duplicado se suma a la tarea abierta", "misma zona pero otra categoría crea otra tarea", "misma categoría pero otra zona crea otra tarea", "la zona se compara sin mayúsculas, tildes ni espacios de más", "la categoría \"otro\" nunca se suma como duplicado", "un reporte igual en otro conjunto de la misma administradora no se suma", "un conjunto con el mismo nombre de otro administrador no mezcla tareas (debe bloquearse)", "un reporte después del cierre abre una tarea nueva", "un reporte de un conjunto que no existe se rechaza (debe fallar)", "los datos inválidos del reporte se rechazan (debe fallar)", "los teléfonos se normalizan o se rechazan".
- Asignación: "asignar con un toque usa el proveedor fijo y le pide fecha", "sin proveedor fijo el administrador tiene que escoger uno (debe fallar si no escoge)", "el administrador cambia de proveedor", "un proveedor con datos inválidos se rechaza (debe fallar)".
- Estados y respuestas: "la tarea recorre los estados en orden", "una sola pregunta por persona aunque haya reportado dos veces con otro formato de teléfono", "una transición que no vale se rechaza (debe fallar)" (`it.each` con los 9 ejemplos), "una respuesta sobre una tarea que no está Hecha se ignora", "Hecha sin foto se rechaza (debe fallar)", "una fecha de visita mal escrita o imposible se rechaza (debe fallar)", "un \"sí\" después del cierre no cambia nada", "un \"no\" después del cierre avisa al administrador", "\"no quedó bien\" devuelve la tarea al proveedor y al administrador", "un reporte del mismo daño sobre una tarea Hecha cuenta como \"no quedó bien\"", "se vuelve a preguntar en cada ronda de Hecha", "el administrador cambia la fecha de visita", "quien no reportó no cambia la tarea ni dispara avisos (debe bloquearse)".
- Separación: "una tarea que no existe da el mismo error que una ajena (debe fallar)", "un administrador no puede cambiar una tarea de un conjunto ajeno (debe bloquearse)", "una respuesta que llega por otro conjunto no toca la tarea (debe bloquearse)", "un administrador no ve tareas de un conjunto que no es suyo (debe bloquearse)", "lo que devuelven las operaciones no cambia las tareas".
- Configuración: "las pruebas corren en UTC" (`tests/apoyo/zona-horaria.test.ts`) y "el reloj falso no acepta horas sin desfase (debe fallar)" (`tests/apoyo/reloj-falso.test.ts`).

**Rojo y verde.** Cada escenario se escribió antes del código y se corrió en rojo, salvo estos, que pasaron de entrada porque el código de un escenario anterior ya los cubría: otra categoría, otra zona, otro conjunto de la misma administradora, mismo nombre de otro administrador, "sí" después del cierre, cambiar la fecha de visita y copias profundas. Para el de copias se comprobó a mano que sirve: con `copia = (t) => t` falla y al restaurar pasa. El rojo de la prueba testigo de UTC fue real: esta máquina está en -05 y, sin la línea `TZ` en `vitest.config.ts`, `getTimezoneOffset()` dio distinto de 0. Que los demás detecten fallas lo comprueba la mutación del probador.

**Salida de las pruebas** (Node v24.24.0)

```
$ npm test
 Test Files  3 passed (3)
      Tests  44 passed (44)

$ npm run typecheck
> tsc --noEmit
(exit 0)
```

44 pruebas = 33 escenarios con un `it` + el esquema de transiciones con 9 ejemplos + las 2 de configuración (33 + 9 + 2 = 44). Los 36 escenarios son esos 33 con un `it`, el esquema (1 escenario con 9 pruebas) y los 2 de configuración (33 + 1 + 2 = 36). No corrí `npm run mutation` ni la prueba de recorrido: le tocan al probador (`tests/recorrido/` queda vacía).

**Lo que se instaló.** Se hizo antes de que llegara la regla de no instalar nada, y no se instaló nada después:
- `npx -y -p node@24 node --version`: bajó Node 24.24.0 al caché de npx (`~/.npm/_npx/.../node_modules/node/bin`), porque la máquina solo tiene Node 18.19.1 y el plan pide Node 24 (Vitest 5 y Stryker 10 no corren en 18). No se instaló nada en el sistema. Las pruebas se corrieron con ese binario adelante en el `PATH`. **La persona necesita Node 24 instalado** (por ejemplo con nvm, que lee `.nvmrc`) para correr los comandos.
- `npm install --save-dev typescript vitest @stryker-mutator/core @stryker-mutator/vitest-runner @types/node@24`, un solo comando. Versiones que quedaron: typescript 7.0.2, vitest 5.1.2, @stryker-mutator/core 10.1.1, @stryker-mutator/vitest-runner 10.1.1, @types/node 24.19.4. `npm install` avisó de problemas en `npm audit`; no los revisé.

**Desvíos del plan y decisiones menores**
- `engines.node` quedó en `">=24"`.
- `tsconfig.json` agrega `target: ES2024`, `skipLibCheck` y `types: ["node"]`, además de lo que pide el plan, y no incluye `noUnusedParameters`: `reloj` y el `administradorId`/`conjuntoId` que no se usan en todas las ramas son parte de la interfaz.
- "Otro" no suma duplicados: está en `tareas-operativas.ts` y no en `reglas.ts`. Igual se muta, porque ese archivo está en `mutate`.
- La tarea guarda la zona y los textos sin espacios a los lados (`" Torre  2 "` se compara normalizada, pero la tarea conserva la zona del primer reporte).
- Un teléfono que no se puede normalizar en `responderArreglo` cuenta como "no es de nadie que reportó": sin efecto y sin error, igual que Pedro.
- El mensaje de transición inválida dice, por ejemplo, "No se puede marcar Hecha una tarea en estado Cerrada".
- `responderArreglo` no devuelve la tarea, solo `{ aviso? }`. El plan no pide que la devuelva.

**Textos para personas.** No hay pantallas. Los mensajes por enviar se escribieron con `pantallas-para-mayores` (palabras de la vida real, el daño nombrado como "Fuga en el baño comunal, Torre 2, Los Almendros"):
- al proveedor: "Hola, Plomería Rengifo. ¿Qué día puede venir a revisar este daño? … Por favor responda con la fecha de visita.";
- pregunta: "Hola, Marta. ¿Quedó bien el arreglo? … Responda sí o no.";
- aviso a la administradora: "Marta dice que no quedó bien el arreglo: …. Hable con Plomería Rengifo y registre una fecha nueva." (o "La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.").

**Skills aplicadas:** `tdd` (un escenario a la vez, rojo y luego verde, solo en los seams 1, 2 y 3 del plan), `pruebas-utiles` (nombres de los escenarios, bordes y reglas de separación), `ponytail` (el cambio mínimo: sin capa de repositorio ni clases), `codebase-design` (un módulo profundo detrás de `crearTareasOperativas`), `pantallas-para-mayores` (textos de los mensajes) y `verification-before-completion` (salida real arriba). `source-driven-development`: el `env`/`TZ` de Vitest se miró en los tipos de vitest 5.1.2 instalados, no en la documentación web.

Nota de la sesión principal (2026-12-10): las dos instalaciones de esta fase (`npx -y -p node@24 …` y `npm install --save-dev typescript vitest @stryker-mutator/core @stryker-mutator/vitest-runner @types/node@24`) se hicieron antes de que existiera la regla de instalaciones, con el aviso de permiso de Claude Code, que Maria aprobó sin revisarlo. La sesión principal revisó después lo instalado: 5 paquetes oficiales, 266 en total, todos de registry.npmjs.org y con integridad, sin scripts de instalación ejecutados. No se dejan como "Instalación aprobada" porque ya están instalados. Node 24 en la máquina lo instala Maria.

### 001a, corrección de las fallas de la prueba (2026-12-10)

Solo pruebas y datos de prueba. **No cambió ningún archivo de `src/` que no sea `.test.ts`**: el comportamiento del código es el mismo, incluido "Peña"/"Pena" (lo decide Maria). TypeScript ya estaba en 6.0.3; no instalé nada.

**Archivos cambiados**
- `src/tareas-operativas/tareas-operativas.test.ts`: pruebas nuevas y un esquema de transiciones más estricto.
- `tests/apoyo/datos-de-prueba.ts`: `nuevoModulo(hora, fijos)` acepta una lista de proveedores fijos distinta, para poder probar dos conjuntos con proveedor propio.

**Pruebas nuevas o cambiadas, con la regla que cuidan** (en el mismo archivo de pruebas)
- Proveedor fijo por conjunto (ADR 0001): "el proveedor fijo es del conjunto de la tarea y no de otro con la misma categoría (debe bloquearse)" (lili con Caicedo y almendros-gloria con Rengifo, cada uno con su mensaje) y "un conjunto sin proveedor fijo no usa el de otro conjunto con la misma categoría (debe bloquearse)".
- `tareasDe`: "un administrador sin conjuntos pide todas sus tareas y recibe una lista vacía" y "pedir un conjunto propio devuelve solo las tareas de ese conjunto". Aviso a la revisión del probador: el mutante vivo `conjuntoId !== undefined` no se trataba de "un administrador sin tareas" (Gloria tiene conjuntos), sino de un administrador **sin conjuntos**; la prueba se escribió para eso.
- Texto de los avisos: se agregó a "\"no quedó bien\" devuelve la tarea al proveedor y al administrador" la frase "Hable con Plomería Rengifo y registre una fecha nueva." y a "un \"no\" después del cierre avisa al administrador" la frase "La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.".
- Esquema de transiciones: ahora captura el error y comprueba que es `TransicionInvalida`, que su propiedad `estado` es el estado de la fila y que el mensaje trae "en estado <estado>". Antes `toThrow(estado)` buscaba "Hecha" en "marcar Hecha".
- Teléfono (bloque "Bordes del teléfono"): "el teléfono se normaliza" (guiones, puntos, paréntesis, +57 con espacios, internacional de 8 dígitos), "un internacional de 15 dígitos vale y uno de 16 no" y "un teléfono mal formado se rechaza" (7 dígitos, letra pegada, letra al principio o al final de un internacional, un dígito de más delante de celular y de fijo, basura detrás de un fijo, "57" sin ser colombiano).
- Fecha: "una fecha con basura delante o detrás se rechaza y el 29 de febrero solo vale en año bisiesto (debe fallar)".
- Zona: "la zona se compara por partes" con cinco filas (solo mayúsculas, espacios en los bordes, solo una tilde, espacios repetidos, "Torre2" distinta de "Torre 2").

**Una falla de la propia prueba, no del código.** En la primera corrida, "internacional de 7 dígitos" falló con `expected function to throw an error, but it didn't`: yo había escrito "+58 1234567", que son 9 dígitos con el 58, no 7. El rango de 8 a 15 cuenta todos los dígitos con el indicativo. Se corrigió la prueba (ahora `+1 234 567` y `+1 2345 678`), no el código.

**Rojo y verde de las pruebas nuevas.** Todas pasaron de entrada, porque el código ya estaba bien: lo que faltaba era la prueba. Por eso a cada una se le rompió a mano el código que debía proteger (con un script que reemplaza el texto, corre solo esa prueba y restaura el archivo, comprobando que quedó idéntico) y se vio fallar. "Verde" es la prueba pasando con el código restaurado, en la corrida completa (72 de 72).

| Prueba | Código roto a mano | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- | --- |
| proveedor fijo es del conjunto de la tarea | `tareas-operativas.ts:95` sin `p.conjuntoId === tarea.conjuntoId &&` | `expected 'Plomería Rengifo' to be 'Plomería Caicedo'` | sí |
| un conjunto sin proveedor fijo no usa el de otro | mismo cambio | `expected function to throw an error, but it didn't` | sí |
| (las dos) | `&&` cambiado por `\|\|` | 3 pruebas fallan, con los mismos mensajes | sí |
| administrador sin conjuntos recibe `[]` | `suyos.length === 0 && conjuntoId !== undefined` por `suyos.length === 0` | falla (lanza `NoEncontrado`) | sí |
| pedir un conjunto propio | filtro por conjunto cambiado por `true` | `expected [ …(2) ] to deeply equal [ Array(1) ]` | sí |
| aviso "no quedó bien" con la frase de qué hacer | texto `Hable con ${…} y registre una fecha nueva.` vaciado | `expected 'Marta dice que no quedó bien el arreg…' to contain 'Hable con Plomería Rengifo y registre…'` | sí |
| aviso después del cierre con su frase | texto `La tarea ya estaba cerrada; revise…` vaciado | `expected 'Jairo dice que no quedó bien el arreg…' to contain 'La tarea ya estaba cerrada; revise si…'` | sí |
| esquema de transiciones, estado correcto | `new TransicionInvalida('Reportada', operacion)` en vez de `tarea.estado` | 7 de 9 filas fallan: `expected 'Reportada' to be 'Asignada'` (y `'Hecha'`, `'Cerrada'`) | sí |
| fecha: basura delante | regex sin `^` | `expected function to throw an error, but it didn't` | sí |
| fecha: basura detrás | regex sin `$` | `expected function to throw an error, but it didn't` | sí |
| fecha: 29 de febrero bisiesto | `getUTCDate() === dia` cambiado por `false` | falla (la fecha válida se rechaza) | sí |
| zona: mayúsculas | sin `.toLowerCase()` | `expected true to be false` | sí |
| zona: tilde | sin quitar `\p{Diacritic}` | `expected true to be false` | sí |
| zona: "Torre2" distinta | espacios reducidos a nada (`''`) | `expected false to be true` | sí |
| zona: espacios repetidos | `\s+` por `\s` | `expected true to be false` | sí |
| zona: espacios en los bordes | sin `.trim()` en `zona.ts` | no falla: mutante equivalente (ver abajo). Corregido en "001a, evidencia de rojo y verde": rompiendo a la vez el recorte de `validar.ts` sí falla | sí |
| teléfono: mínimo de 8 dígitos | `>= 8` por `>= 7` y por `> 8` | `expected function to throw an error, but it didn't` (con `>= 7`); falla con `> 8` | sí |
| teléfono: máximo de 15 | `<= 15` por `<= 16` y por `< 15` | `expected function to throw an error, but it didn't` (con `<= 16`); falla con `< 15` | sí |
| teléfono: solo dígitos | `/^\d+$/` por `/\d+$/` y por `/^\d+/` | `expected function to throw an error, but it didn't` (las dos) | sí |
| teléfono: colombiano anclado | `^` quitado, y `$` quitado | 3 fallan sin `^`; sin `$` falla `expected function to throw an error, but it didn't` | sí |
| teléfono: separadores | `[\s\-.()]` sin guion, sin punto, sin paréntesis, sin espacio | falla en los cuatro | sí |
| teléfono: 57 con 12 dígitos | `(internacional \|\| digitos.length === 12)` por `(digitos.length === 12)` | `expected function to throw an error, but it didn't` | sí |

Mutantes que quedan vivos y no se pueden matar desde la interfaz:
- `zona.ts` sin `.trim()`: `validar.texto` ya quita los espacios de los bordes antes de normalizar, así que ese `trim` es redundante. Lo señalo para la revisión; no lo quité.
- `telefono.ts`, `(internacional || true)` en la condición del "57": con un número sin `+` y de otra longitud, el resultado es el mismo por los dos caminos. Equivalente.

**Los 7 escenarios originales que pasaron de entrada**, con el código roto a mano (cada uno se vio fallar; luego se restauró el código y se comprobó que el archivo quedó idéntico):

| Escenario | Código roto a mano | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- | --- |
| misma zona pero otra categoría crea otra tarea | `t.categoria === categoria &&` por `true &&` | `expected false to be true` | sí |
| misma categoría pero otra zona crea otra tarea | la comparación de zonas por `true` | `expected false to be true` | sí |
| un reporte igual en otro conjunto de la misma administradora no se suma | comparar el administrador del conjunto en vez del conjunto | `expected false to be true` | sí |
| un conjunto con el mismo nombre de otro administrador no mezcla tareas | comparar el nombre del conjunto en vez del conjunto | `expected false to be true` | sí |
| un "sí" después del cierre no cambia nada | `tarea.estado === 'Cerrada' && !quedoBien` por `tarea.estado === 'Cerrada'` | `expected { aviso: { …(4) } } to deeply equal {}` | sí |
| el administrador cambia la fecha de visita | quitar `'Programada'` de `'registrar la fecha de'` en `reglas.ts` | falla con `TransicionInvalida` (la tarea Programada rechaza la fecha) | sí |
| lo que devuelven las operaciones no cambia las tareas | `copia = (tarea) => tarea` en vez de `structuredClone` | `expected [ { …(9) } ] to deeply equal [ { …(9) } ]` | sí |

**Salida de las pruebas** (Node v24.24.0)

```
$ npm test
 Test Files  4 passed (4)
      Tests  72 passed (72)

$ npm run typecheck
> tsc --noEmit
(exit 0)
```

72 = las 46 de antes + 26 nuevas (5 de zona, 5 + 1 + 10 de teléfono, 2 de proveedor fijo, 2 de `tareasDe`, 1 de fecha). Los cambios en los textos de los avisos y en el esquema van dentro de pruebas que ya existían.

**Pendiente, no es de este implementador:** repetir `npm run mutation` con el comando oficial (la sesión principal ya dejó TypeScript 6.0.3) y confirmar que `telefono.ts`, `zona.ts` y `fechas-bogota.ts` pasan el 80 %. No lo corrí. "Peña" y "Pena" siguen siendo la misma zona hasta que Maria decida.

### 001a, evidencia de rojo y verde (2026-12-10, segunda vuelta de la revisión)

Corrige los bloqueantes de "Revisión de 001a, segunda vuelta". **No cambió ningún archivo de `src/` que no sea `.test.ts`**: comparé con `cmp` cada archivo de `src/`, `vitest.config.ts`, `tests/apoyo/reloj-falso.ts` y `tests/apoyo/datos-de-prueba.ts` contra una copia sacada antes de empezar, y todos quedan idénticos. No instalé nada, no toqué `.claude/` y no cambié lo de "Peña"/"Pena".

**Archivo cambiado:** `src/tareas-operativas/tareas-operativas.test.ts`, con dos pruebas nuevas (de menores de la revisión): "una respuesta de quien reportó sobre una tarea %s se ignora" (Reportada y Programada) y "un reporte duplicado sobre una tarea %s se suma a esa tarea" (Asignada y Programada).

**Cómo se hizo.** Los rojos originales no se anotaron. Para cada escenario, un script (`romper.mjs`, en la carpeta temporal de la sesión, no en el proyecto) copia el archivo, reemplaza **una sola coincidencia** del código (si no hay exactamente una, no aplica el cambio), corre solo esa prueba con `npm test -- <archivo> -t "<nombre>"`, guarda el mensaje de la falla y restaura el archivo. Al final comparé con `cmp` contra la copia previa: idénticos. Todas las filas de abajo fallaron por la razón correcta (la afirmación no se cumple); ninguna por un error de compilación. "Verde" es la prueba pasando con el código restaurado, en `npm test` completo (76 de 76, abajo).

**Los 36 escenarios de 001a** (el esquema de transiciones tiene una fila por cada ejemplo, abajo):

| Escenario | Código roto a mano | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- | --- |
| un reporte sin tarea abierta crea una tarea nueva | `esNueva: true` por `false` al crear la tarea | `expected false to be true` | sí |
| reporte duplicado se suma a la tarea abierta | `if (abierta) {` por `if (false) {` | `expected true to be false` | sí |
| misma zona pero otra categoría crea otra tarea | `t.categoria === categoria &&` por `true &&` | `expected false to be true` | sí (ver "Pasaron de entrada") |
| misma categoría pero otra zona crea otra tarea | comparación de zonas por `true` | `expected false to be true` | sí (ver "Pasaron de entrada") |
| la zona se compara sin mayúsculas, tildes ni espacios de más | sin `.toLowerCase()` en `zona.ts` | `expected [ true, …(1) ] to deeply equal [ false, …(1) ]` | sí |
| la categoría "otro" nunca se suma como duplicado | quitar `categoria !== 'otro' &&` | `expected false to be true` | sí |
| un reporte igual en otro conjunto de la misma administradora no se suma | comparar el administrador del conjunto en vez del conjunto | `expected false to be true` | sí (ver "Pasaron de entrada") |
| un conjunto con el mismo nombre de otro administrador no mezcla tareas (debe bloquearse) | comparar el nombre del conjunto en vez del conjunto | `expected false to be true` | sí (ver "Pasaron de entrada") |
| un reporte después del cierre abre una tarea nueva | quitar `t.estado !== 'Cerrada' &&` | `expected false to be true` | sí |
| un reporte de un conjunto que no existe se rechaza (debe fallar) | quitar el `throw new NoEncontrado()` de `recibirReporte` | `expected function to throw an error, but it didn't` | sí |
| los datos inválidos del reporte se rechazan (debe fallar) | `if (limpio === '') throw` por `if (false) throw` en `validar.ts` | `expected function to throw an error, but it didn't` | sí |
| los teléfonos se normalizan o se rechazan | sin el `+57` al normalizar un número colombiano | `expected '3001112233' to be '+573001112233'` | sí |
| asignar con un toque usa el proveedor fijo y le pide fecha | `proveedor ?? fijo?.proveedor` por `proveedor` | `DatoInvalido: Esta categoría no tiene proveedor fijo: escoja uno` | sí |
| sin proveedor fijo el administrador tiene que escoger uno (debe fallar si no escoge) | agregar un proveedor de relleno cuando no hay fijo | `expected function to throw an error, but it didn't` | sí |
| el administrador cambia de proveedor | quitar `delete tarea.fechaVisita` de `asignar` | `expected '2026-12-09' to be undefined` | sí |
| un proveedor con datos inválidos se rechaza (debe fallar) | quitar el `throw` del teléfono en `validar.contacto` | `expected function to throw an error, but it didn't` | sí |
| la tarea recorre los estados en orden | `tarea.estado = 'Programada'` por `'Asignada'` | `expected { …(10) } to match object { estado: 'Programada', …(1) }` | sí |
| una sola pregunta por persona aunque haya reportado dos veces con otro formato de teléfono | el filtro `=== i` por `>= 0` | `expected [ '+573001112233', …(2) ] to deeply equal [ '+573001112233', '+573004445566' ]` | sí |
| una transición que no vale se rechaza (debe fallar) | una fila por ejemplo, ver tabla del esquema | ver tabla del esquema | sí |
| una respuesta sobre una tarea que no está Hecha se ignora | quitar `if (tarea.estado !== 'Hecha') return {};` | `expected { administradorId: 'gloria', …(3) } to be undefined` | sí |
| Hecha sin foto se rechaza (debe fallar) | `validar.texto(foto, …)` por `foto` | `expected function to throw an error, but it didn't` | sí |
| una fecha de visita mal escrita o imposible se rechaza (debe fallar) | `esFechaDeCalendario` devuelve `true` siempre | `expected function to throw an error, but it didn't` | sí |
| un "sí" después del cierre no cambia nada | `tarea.estado === 'Cerrada' && !quedoBien` por `tarea.estado === 'Cerrada'` | `expected { aviso: { …(4) } } to deeply equal {}` | sí (ver "Pasaron de entrada") |
| un "no" después del cierre avisa al administrador | `&& !quedoBien` por `&& quedoBien` | `expected undefined to match object { administradorId: 'gloria', …(2) }` | sí |
| "no quedó bien" devuelve la tarea al proveedor y al administrador | `motivosRojo = ['no quedó bien']` por `[]` | `expected { …(10) } to match object { estado: 'Asignada', …(2) }` | sí |
| un reporte del mismo daño sobre una tarea Hecha cuenta como "no quedó bien" | `if (abierta.estado === 'Hecha')` por `if (false)` | `expected { …(11) } to match object { estado: 'Asignada', …(2) }` | sí |
| se vuelve a preguntar en cada ronda de Hecha | el `filter` que quita "no quedó bien" al programar por `filter(() => true)` | `expected { …(11) } to match object { estado: 'Programada', …(1) }` | sí |
| el administrador cambia la fecha de visita | quitar `'Programada'` de `'registrar la fecha de'` en `reglas.ts` | `TransicionInvalida: No se puede registrar la fecha de una tarea en estado Programada` | sí (ver "Pasaron de entrada") |
| quien no reportó no cambia la tarea ni dispara avisos (debe bloquearse) | quien no reportó se trata como el primer reportante | `expected { aviso: { …(4) } } to deeply equal {}` | sí |
| una tarea que no existe da el mismo error que una ajena (debe fallar) | tarea inexistente lanza `TypeError` en vez de `NoEncontrado` | `expected TypeError: tarea no existe to be an instance of NoEncontrado` | sí |
| un administrador no puede cambiar una tarea de un conjunto ajeno (debe bloquearse) | `buscar(tareaId, () => true)` en vez de comparar el administrador | `expected function to throw an error, but it didn't` | sí |
| una respuesta que llega por otro conjunto no toca la tarea (debe bloquearse) | `buscar(tareaId, () => true)` en vez de comparar el conjunto | `expected function to throw an error, but it didn't` | sí |
| un administrador no ve tareas de un conjunto que no es suyo (debe bloquearse) | quitar el `throw new NoEncontrado()` de `tareasDe` | `Error: no falló` (la propia prueba, que exige que el intento falle) | sí |
| lo que devuelven las operaciones no cambia las tareas | `structuredClone(tarea)` por `tarea` | `expected [ { …(9) } ] to deeply equal [ { …(9) } ]` | sí (ver "Pasaron de entrada") |
| las pruebas corren en UTC | quitar `process.env.TZ = 'UTC'` de `vitest.config.ts` | `expected 300 to be +0` (esta máquina está en UTC-5) | sí |
| el reloj falso no acepta horas sin desfase (debe fallar) | quitar el `throw` de hora sin desfase en `reloj-falso.ts` | `expected [Function] to throw an error` | sí |

**Esquema de transiciones, una fila por ejemplo.** Código roto: agregar el estado de la fila a la lista de `VALE_DESDE` de esa operación en `reglas.ts`.

| Estado | Operación | Código roto a mano | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- | --- | --- |
| Reportada | registrar una fecha | `'Reportada'` agregado a `'registrar la fecha de'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Reportada | marcarla Hecha | `'Reportada'` agregado a `'marcar Hecha'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Asignada | marcarla Hecha | `'Asignada'` agregado a `'marcar Hecha'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Hecha | marcarla Hecha | `'Hecha'` agregado a `'marcar Hecha'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Hecha | asignarla | `'Hecha'` agregado a `asignar` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Hecha | registrar una fecha | `'Hecha'` agregado a `'registrar la fecha de'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Cerrada | asignarla | `'Cerrada'` agregado a `asignar` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Cerrada | registrar una fecha | `'Cerrada'` agregado a `'registrar la fecha de'` | `expected undefined to be an instance of TransicionInvalida` | sí |
| Cerrada | marcarla Hecha | `'Cerrada'` agregado a `'marcar Hecha'` | `expected undefined to be an instance of TransicionInvalida` | sí |

**Pasaron de entrada: qué prueba ya los cubría.** El rojo original de estos siete no se anotó. La prueba que los cubre es la que obligó a escribir el código que ahora los hace pasar (lo leí del código y de las pruebas; no hay registro de la sesión original). Cada uno se rompió a mano y falló, como dicen las filas de arriba:
- "misma zona pero otra categoría crea otra tarea", "misma categoría pero otra zona crea otra tarea", "un reporte igual en otro conjunto de la misma administradora no se suma" y "un conjunto con el mismo nombre de otro administrador no mezcla tareas": los cubría "reporte duplicado se suma a la tarea abierta", cuyo `find` de la tarea abierta es el que ahora compara conjunto, categoría y zona.
- "un \"sí\" después del cierre no cambia nada": lo cubría "la tarea recorre los estados en orden", que obliga a que `responderArreglo` solo cambie una tarea Hecha. El caso Cerrada ya salía de ahí.
- "el administrador cambia la fecha de visita": lo cubría "una transición que no vale se rechaza (debe fallar)", que obliga a escribir la tabla `VALE_DESDE` con las filas de `registrar la fecha de`, incluida Programada.
- "lo que devuelven las operaciones no cambia las tareas": lo cubría "un reporte sin tarea abierta crea una tarea nueva", que obliga a devolver `copia(tarea)` y a leer con `tareasDe`.

**Pruebas nuevas (menores de la revisión).** Pasaron de entrada, porque el código ya estaba bien (`t.estado !== 'Cerrada'` y `if (tarea.estado !== 'Hecha') return {}`). Cada una se vio fallar al romper el código:

| Prueba nueva | Código roto a mano | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- | --- |
| un reporte duplicado sobre una tarea Asignada se suma a esa tarea | `t.estado !== 'Cerrada' &&` por `(t.estado === 'Reportada' \|\| t.estado === 'Hecha') &&` | `expected true to be false` | sí |
| un reporte duplicado sobre una tarea Programada se suma a esa tarea | el mismo cambio | `expected true to be false` | sí |
| una respuesta de quien reportó sobre una tarea Reportada se ignora | quitar `if (tarea.estado !== 'Hecha') return {};` | `expected { aviso: { …(4) } } to deeply equal {}` | sí |
| una respuesta de quien reportó sobre una tarea Programada se ignora | el mismo cambio | `expected { aviso: { …(4) } } to deeply equal {}` | sí |

**"La zona se compara por partes: espacios solo en los bordes".** Tres roturas, corriendo solo esa prueba:

| Código roto a mano | Rojo | Verde |
| --- | --- | --- |
| solo `.trim()` de `zona.ts` | no falla (la prueba pasa: `validar.texto` ya recorta) | sí |
| solo el recorte de `validar.ts` (`valor.trim()` por `valor`) | no falla (la prueba pasa: `zona.ts` aún recorta) | sí |
| **los dos a la vez** | `expected true to be false` | sí |

La prueba sí puede fallar, pero solo si se rompen los dos recortes juntos, porque los dos protegen lo mismo. No hay una prueba por la interfaz que mate el `.trim()` de `zona.ts` por sí solo: ese `trim` es redundante mientras `validar.texto` recorte antes (así lo señaló la revisión). Lo dejo dicho y no toqué `zona.ts`; si se quita el `.trim()` de `zona.ts` en una pasada de limpieza, la prueba sigue sirviendo.

**Cuenta de pruebas.** La línea "44 pruebas = 34 escenarios + 9 + 2" se corrigió arriba: 33 + 9 + 2 = 44. Ahora son 76 = 72 + 4 pruebas nuevas (2 + 2 de los `it.each` de arriba).

**Salida de las pruebas** (Node v24.24.0)

```
$ npm test
 Test Files  4 passed (4)
      Tests  76 passed (76)

$ npm run typecheck
> tsc --noEmit
(sin errores)
```

No corrí `npm run mutation` ni la prueba de recorrido: le tocan al probador.

### Corrección tras la repetición de la prueba (2026-12-10, implementador)

Archivos: `tests/apoyo/exigir-utc.ts` (nuevo), `vitest.config.ts` (`setupFiles`), `src/tareas-operativas/zona.ts` (sin `.trim()`). Se conserva `tests/apoyo/zona-horaria.test.ts`: es el escenario del plan con nombre en español; el setup lo respalda dentro de Stryker.

**1. Testigo de UTC dentro de Stryker.** `exigir-utc.ts` lanza un error si `new Date().getTimezoneOffset() !== 0`; Vitest lo corre antes de cada archivo de pruebas, también con `related`.

| Escenario | Rojo (sonda temporal) | Verde |
| --- | --- | --- |
| las pruebas corren en UTC dentro de Stryker | Sonda: `vitest.config.ts` con `process.env.TZ = 'America/Bogota'`. `npm test`: `Error: Las pruebas deben correr en UTC (TZ=UTC), pero la zona horaria no es UTC`, 4 archivos fallan, "no tests". `npm run mutation -- --mutate src/tareas-operativas/zona.ts`: `ERROR DryRunExecutor One or more tests resulted in an error: ... Las pruebas deben correr en UTC ...` y `Something went wrong in the initial test run` | sí, sin sonda: 76 de 76 y "Initial test run succeeded. Ran 74 tests" |

Nota: primero probé la sonda dentro del propio setup (`process.env.TZ = ...` en `exigir-utc.ts`): no sirve, porque Stryker usa hilos y cambiar `process.env.TZ` ahí no cambia la hora. Por eso la sonda válida fue la de `vitest.config.ts`, que es el fallo real que se quiere detectar. Sonda quitada: `grep -rn "SONDA\|America/Bogota'"` en `vitest.config.ts`, `tests` y `src` no da nada; `vitest.config.ts` vuelve a decir `process.env.TZ = 'UTC'`.

**2. `zona.ts`.** `.trim()` sobraba: `validar.texto` ya recorta la zona guardada y la entrante antes de compararlas (`tareas-operativas.ts`, `recibirReporte`). Evidencia de que sobraba: el mutante que lo quitaba sobrevivía a toda la suite; quitado el código, `npm test` sigue en 76 de 76. El otro sobreviviente (`toLowerCase` por `toUpperCase`) es equivalente y `toLowerCase` hace falta, así que se queda. `zona.ts` pasa de 77,78 % a 87,50 % (7 de 8), sin bajar el umbral ni anotar excepciones.

**Resultados**
```
$ npm run typecheck   exit 0
$ npm test            Test Files 4 passed (4) | Tests 76 passed (76)
$ npm run mutation    Initial test run succeeded. Ran 74 tests
All files             93.46
 fechas-bogota.ts     84.62
 tareas-operativas.ts 95.10
 telefono.ts          97.78
 validar.ts           82.61
 zona.ts              87.50
Final mutation score of 93.46 is greater than or equal to break threshold 80
```

### Corrección tras la cuarta revisión (2026-12-10, implementador)

Bloqueante: `normalizarZona` sin `.trim()` final dejaba "Torre 2 ´" como "torre 2 " y no se unía con "Torre 2".

| Escenario | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| "la zona se compara por partes: una tilde suelta en el borde, separada por un espacio" (`'Torre 2'` y `'Torre 2 ´'` son la misma zona) | `AssertionError: expected true to be false` (se creó una tarea nueva); 1 failed, 72 passed | sí, tras volver a poner `.trim()` al final: 73 de 73 en el módulo |

Cambios: `src/tareas-operativas/tareas-operativas.test.ts` (un caso nuevo en el `it.each` de zona, por la interfaz pública `recibirReporte`) y `src/tareas-operativas/zona.ts` (`.trim()` después de quitar diacríticos y comentario corregido: explica que el recorte va al final porque quitar diacríticos sueltos puede dejar espacios en los bordes).

Resultados:
- `npm run typecheck`: sin errores.
- `npm test`: 4 archivos, 77 de 77 en verde.
- `npm run mutation`: total 93,49 %. `fechas-bogota.ts` 84,62; `tareas-operativas.ts` 95,10; `telefono.ts` 97,78; `validar.ts` 82,61; `zona.ts` 88,89. Todos en 80 % o más.
- 001b no se tocó.
Todos los archivos en 80 % o más. 001b no se tocó.

## Revisión

### Revisión de 001a (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

**Revisión de 001a (texto listo para pegar en `## Revisión`)**

No pude correr las pruebas: este entorno tiene Node 18.19.1 y Vitest 5 no arranca ahí. Por eso la revisión se hizo leyendo el código y las pruebas contra el plan. El probador tiene que correr `npm test` y `npm run mutation` con Node 24 para confirmarla. `npm run typecheck` sí corrió y no dio errores. No edité la ficha.

```markdown
Resultado: aprobada

Bloqueantes
- Ninguno. Revisé los 36 escenarios de 001a, la tabla de transiciones, la separación por administrador y conjunto (ADR 0001) y las copias profundas, y no encontré un escenario roto ni un bug concreto. En todas las escrituras se revisa primero de quién es la tarea (`buscar`) y después el estado y los datos. Así, ni `TransicionInvalida` ni `DatoInvalido` revelan que existe una tarea ajena. Nada se valida después de haber cambiado la tarea.
- No pude verificarlo ejecutando: en esta sesión hay Node 18.19.1 y `npm test` falla al arrancar (`node:util` no exporta `styleText`, dentro de rolldown/Vitest 5). Solo corrió `npm run typecheck`, que terminó sin errores. Las 44 pruebas en verde y la prueba testigo de UTC dentro de Stryker solo constan en lo que dice el implementador. El probador tiene que confirmarlas con Node 24.

Menores
- [src/tareas-operativas/tareas-operativas.test.ts:278] En la fila `Hecha | marcarla Hecha` del esquema, `toThrow(estado)` busca "Hecha", y esa palabra ya está en el nombre de la operación ("No se puede marcar Hecha una tarea en estado …"). La prueba pasaría aunque el error mostrara otro estado. Además, ninguna prueba revisa la propiedad `TransicionInvalida.estado`.
- [src/tareas-operativas/telefono.ts:5,12] Faltan bordes que el plan sí define. Nadie prueba un internacional de 7, 8, 15 o 16 dígitos, así que el tope E.164 no queda cubierto. Tampoco se prueban guiones, puntos ni paréntesis: solo espacios. Además, `+0…` se acepta como internacional aunque ningún indicativo empieza por 0. Lo más probable es que Stryker deje vivos estos mutantes.
- [src/tareas-operativas/fechas-bogota.ts:3] Nadie prueba los anclas `^` y `$` de la expresión. Por ejemplo, "2026-12-09x" o "x2026-12-09" deberían rechazarse.
- [src/tareas-operativas/zona.ts:5] `\p{Diacritic}` también le quita la virgulilla a la ñ, así que "Peña" y "Pena" cuentan como la misma zona. Puede estar bien así, pero el plan solo habla de tildes. Conviene decidirlo con Maria o anotarlo.
- [src/tareas-operativas/tareas-operativas.ts:74 y 35] Cuando un reporte nuevo cae sobre una tarea Hecha, el aviso dice "Jairo dice que no quedó bien el arreglo", pero no incluye lo que Jairo reportó ("Otra vez sale agua"). Ese texto queda en la tarea, pero la administradora no lo ve en el aviso.
- [src/tareas-operativas/tareas-operativas.ts:137-139] Cada "no" sobre una tarea Cerrada genera un aviso nuevo, sin límite. El plan no lo prohíbe, pero cuando haya WhatsApp de verdad una persona insistente le llenaría el teléfono a la administradora.
- [src/tareas-operativas/reglas.ts:9] Las claves de `VALE_DESDE` sirven también como texto del mensaje de error ('registrar la fecha de'). Así, la regla queda amarrada a la redacción: cambiar el mensaje obliga a cambiar la tabla. Es un tema de diseño, no un bug.
- [package.json:7-9, 15-21] `engines.node >=24` no se hace cumplir (no hay `engine-strict`). Con Node 18, `npm test` falla con un error de rolldown que no explica la causa. Además, las dependencias quedaron con rango `^` en lugar de versión fija, y el aviso de `npm audit` que salió al instalar no se revisó.
- Proceso: las instalaciones (`npx -y -p node@24` y `npm install -D …`) no tienen la línea "Instalación aprobada" en la ficha. Según la propia ficha, se hicieron antes de que existiera esa regla. Hay que dejarlas aprobadas o anotadas para que el hook no estorbe después.
- Alcance: en el árbol de trabajo también hay cambios en `.claude/settings.json`, `.claude/hooks/instalaciones-aprobadas.mjs`, `.claude/skills/ciclo-de-desarrollo`, `.claude/skills/planear-tarea` y `.claude/agents/implementador.md`, que no están en la sección 5 del plan. No los revisé contra esta ficha. Conviene hacer un commit aparte para que no queden mezclados con 001a.
- Reglas 5 y 6: `asignar` le manda el mensaje al proveedor sin tope ni aprobación, y eso contradice el texto actual de la regla 6 ("todo gasto se trata como que necesita aprobación"). No es bloqueante, porque Maria lo aprobó en la cuarta ronda. Pero hasta que se ajusten las reglas, `reglas-de-negocio.md` y el código dicen cosas distintas.

Escenarios sin prueba
- "Las pruebas corren en UTC … también dentro de Stryker": la prueba testigo existe, pero nadie ha corrido Stryker. Le toca al probador.
- "Una respuesta sobre una tarea que no está Hecha se ignora": solo se prueba con la tarea Asignada. Las columnas Reportada y Programada de la tabla ("se ignora" para "sí" y para "no") no tienen prueba propia. No es exigible por el escenario, pero es un borde de la tabla.
- Prueba de recorrido en `tests/recorrido/`: no existe todavía. Le corresponde al probador.
```

### Revisión de 001a, segunda vuelta (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

Resultado: con bloqueantes

Revisión de 001a, segunda vuelta. Con Node v24.24.0, `npm test` pasa 72 de 72 y `npm run typecheck` no da errores. No corrí `npm run mutation` ni repetí las roturas a mano que cuenta la ficha. En el código no encontré bugs ni reglas de 001a rotas. Los bloqueantes son de la evidencia de rojo y verde.

Bloqueantes
- [docs/tareas/001-ciclo-de-vida-tarea-operativa.md:723] Falta la tabla de rojo y verde con una fila por escenario, que exige `pruebas-utiles` (punto 4 de "Ver fallar cada prueba"). De los 36 escenarios de 001a, solo 7 tienen fila propia (líneas 813-821). Otros tres ("no quedó bien", "no" después del cierre y el esquema de transiciones) tienen fila solo por las aserciones agregadas después (líneas 789-791). Para los 26 restantes no hay ningún mensaje de falla, solo la frase "se escribió antes del código y se corrió en rojo". La prueba de UTC dice que su rojo "fue real", pero tampoco copia el mensaje. Si los mensajes originales ya no existen, hay que romper a mano el código de cada escenario y anotar la falla.
- [docs/tareas/001-ciclo-de-vida-tarea-operativa.md:813-821] Los 7 escenarios que pasaron de entrada dicen cómo se rompieron, pero ninguno dice qué prueba lo cubría. La línea 723 solo dice "el código de un escenario anterior ya los cubría", sin nombrarlo.
- [src/tareas-operativas/tareas-operativas.test.ts:83; ficha:799] La prueba "la zona se compara por partes: espacios solo en los bordes" nunca se vio fallar. La tabla dice "no falla: mutante equivalente" y aun así la marca en verde. Quitar solo el `.trim()` de `zona.ts:7` no basta porque `validar.ts:8` ya recorta. Falta romper los dos a la vez, ver el rojo y anotarlo.

Menores
- [src/tareas-operativas/tareas-operativas.ts:68] Ninguna prueba manda un reporte duplicado sobre una tarea Asignada o Programada: solo sobre Reportada, Hecha y Cerrada. El código está bien (`t.estado !== 'Cerrada'`), pero si se cambiara para sumar solo en Reportada y Hecha, se crearían tareas repetidas y, según las pruebas que leí, ninguna fallaría. Es la regla 3 y la fila "reporte del mismo daño" de la tabla de transiciones.
- [ficha:837] Las fallas 1 y 2 de `## Prueba` no están cerradas del todo. Las pruebas que faltaban ya están, pero nadie ha corrido `npm run mutation` con el comando oficial, así que no se sabe si `telefono.ts`, `zona.ts` y `fechas-bogota.ts` pasan el 80 %. Tampoco consta que la prueba de UTC pase dentro de Stryker, como pide su escenario. La falla 3 (esquema de transiciones) sí quedó corregida.
- [src/tareas-operativas/zona.ts:5] "Peña" y "Pena" siguen contando como la misma zona. El plan solo habla de tildes. Falta la decisión de Maria (falla 4 de `## Prueba`).
- [src/tareas-operativas/zona.ts:7] El `.trim()` sobra, porque la zona ya llega recortada por `validar.texto` y la zona guardada también.
- [src/tareas-operativas/telefono.ts:12] Se acepta `+0…` como internacional, aunque ningún indicativo empieza por 0. El plan solo pide de 8 a 15 dígitos.
- [src/tareas-operativas/tareas-operativas.ts:137-139] Cada "no" sobre una tarea Cerrada genera otro aviso, sin límite. El plan no lo prohíbe, pero con WhatsApp real una persona podría llenarle el teléfono a la administradora.
- [src/tareas-operativas/tareas-operativas.ts:74] Cuando un reporte nuevo cae sobre una tarea Hecha, el aviso no incluye lo que dijo esa persona (por ejemplo, "Otra vez sale agua").
- [src/tareas-operativas/reglas.ts:7-11] Las claves de `VALE_DESDE` son también el texto del error, así que cambiar la redacción obliga a cambiar la tabla de reglas.
- [ficha:737] La cuenta "44 pruebas = 34 escenarios + 9 + 2" no cuadra (da 45). Son 33 escenarios con un `it`, 9 filas del esquema y 2 de configuración.
- Reglas 5 y 6: `asignar` deja listo el mensaje al proveedor sin tope ni aprobación, y la regla 6 todavía dice que todo gasto necesita aprobación. Maria lo decidió así (cuarta ronda), pero `reglas-de-negocio.md` y el glosario ("Proveedor fijo") siguen diciendo otra cosa.
- Alcance: el árbol de trabajo mezcla con 001a cambios en `.claude/settings.json`, `.claude/hooks/`, `.claude/agents/` y las skills `ciclo-de-desarrollo` y `planear-tarea`, que no están en la sección 5 del plan. No los revisé a fondo. Conviene un commit aparte.

Escenarios sin prueba
- Ninguno de los 36 de 001a se quedó sin prueba. La parte de "las pruebas corren en UTC" dentro de Stryker está sin verificar.
- Bordes de la tabla de transiciones sin prueba: reporte duplicado sobre Asignada y Programada, y respuesta "sí" o "no" sobre Reportada y Programada (solo se prueba sobre Asignada).
- Los escenarios [001b] no se revisaron porque no están implementados a propósito.

### Revisión de 001a, tercera vuelta (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

Resultado: aprobada

Revisión de 001a, tercera vuelta. `npm test` pasa 76 de 76 y `npm run typecheck` no da errores. No pude repetir las roturas a mano, porque copiar el proyecto a una carpeta temporal pedía una aprobación. Contrasté con el código y las pruebas una muestra de los mensajes de la tabla y son coherentes, pero eso es lectura, no ejecución. No corrí `npm run mutation`. Estado que corresponde: `revisada`.

Los tres bloqueantes de la segunda vuelta quedan resueltos:
- La tabla de rojo y verde tiene una fila para cada uno de los 36 escenarios de 001a, y una para cada uno de los 9 ejemplos del esquema de transiciones.
- Los 7 escenarios que pasaron de entrada dicen cómo se rompieron a mano y nombran una prueba que los cubría (ver el primer menor).
- "Espacios solo en los bordes" ya tiene su rojo, rompiendo a la vez los dos recortes.

Bloqueantes
- Ninguno.

Menores
- [docs/tareas/001-ciclo-de-vida-tarea-operativa.md:902-906] Las pruebas nombradas como cobertura de los 7 escenarios no fallarían con la rotura de cada fila, según su código:
  - "reporte duplicado se suma a la tarea abierta" tiene una sola tarea, así que sigue pasando si se deja de comparar categoría, zona o conjunto.
  - "la tarea recorre los estados en orden" nunca responde sobre una tarea Cerrada.
  - El esquema de transiciones no tiene ninguna fila que dependa de que Programada acepte una fecha.
  - "un reporte sin tarea abierta crea una tarea nueva" pasa igual si `copia` devuelve la tarea original.

  La ficha explica que nombró la prueba que obligó a escribir el código, y que lo dedujo sin registro de la sesión original. No lo dejo como bloqueante porque la prueba propia de cada escenario sí tiene su rojo anotado. Conviene no leer esa lista como cobertura redundante.
- [src/tareas-operativas/tareas-operativas.ts:75, 77, 115, 129] Las copias solo se prueban en lo que devuelven `recibirReporte` al crear una tarea, `asignar` y `tareasDe` (además de las preguntas y el aviso). Si `recibirReporte` devolviera `abierta` sin copiar al sumar un duplicado, o si `programar` o `marcarHecha` devolvieran la tarea original, ninguna prueba fallaría. El código actual sí copia en los cuatro puntos, y el escenario no exige probar `programar` ni la tarea de `marcarHecha`.

Escenarios sin prueba
- Ninguno de los 36 de 001a. Los bordes de la tabla de transiciones que faltaban en la segunda vuelta (duplicado sobre Asignada y Programada, respuesta sobre Reportada y Programada) ya tienen prueba.
- Sigue sin verificar que la prueba de UTC pase dentro de Stryker.
- Los escenarios [001b] no se revisaron porque no están implementados a propósito.

Revisión en sesión aparte (claude -p --agent revisor), pegada tal cual:

### Revisión de 001a, cuarta vuelta (solo "Corrección tras la repetición de la prueba")

Resultado: con bloqueantes

Bloqueantes
- [src/tareas-operativas/zona.ts:1-7] Quitar `.trim()` causa una regresión: no sobraba del todo. `validar.texto` recorta antes de quitar los diacríticos, y `\p{Diacritic}` también borra caracteres sueltos como `´`, `` ` ``, `^` y `¨`, que `trim()` no considera espacios. Caso: Marta reporta plomería en "Torre 2" y Jairo en "Torre 2 ´" (una tilde suelta al final). `validar.texto` deja la zona igual, `normalizarZona` borra el `´` y devuelve `"torre 2 "`, con un espacio al final, distinto de `"torre 2"`. Se crea una segunda tarea en vez de sumar el reporte. Con el `.trim()`, que iba después de quitar los diacríticos, las dos zonas coincidían. Rompe la regla 3 (duplicados) y el escenario "la zona se compara sin mayúsculas, tildes ni espacios de más". Es un caso de borde, pero es un bug. Por lo mismo, no son ciertos el comentario "Los bordes ya llegan recortados" ni que el mutante fuera equivalente: sobrevivía porque faltaba una prueba con este caso. Lo deduje leyendo el código; no lo ejecuté, porque el comando para probarlo pedía aprobación.

Menores
- Ninguno nuevo.

Escenarios sin prueba
- Una zona con un diacrítico suelto en un borde, separado por un espacio, debe sumar a la misma tarea.

Verificado
- `npm run typecheck` termina sin errores.
- `npm test`: 4 archivos y 76 de 76 pruebas en verde.
- `npm run mutation` (comando oficial): la corrida inicial pasa con 74 pruebas y el total es 93,46 %. Por archivo: `fechas-bogota.ts` 84,62; `tareas-operativas.ts` 95,10; `telefono.ts` 97,78; `validar.ts` 82,61; `zona.ts` 87,50. Coincide con lo que reporta la ficha.
- `vitest.config.ts` fija `process.env.TZ = 'UTC'` y carga `tests/apoyo/exigir-utc.ts` en `setupFiles`. No encontré restos de la sonda en `src`, `tests` ni en la configuración. No vi regresiones por este cambio.
- La tabla de rojo y verde de la corrección está, con la sonda usada para el rojo y el resultado en verde. El rojo no lo reproduje, porque exige editar `vitest.config.ts`.

Estado propuesto para la ficha: `con bloqueantes`.

Revisión en sesión aparte (claude -p --agent revisor), pegada tal cual:

### Revisión de 001a, quinta vuelta (solo "Corrección tras la cuarta revisión")

Resultado: aprobada

Bloqueantes
- Ninguno. El bloqueante de la cuarta vuelta quedó corregido: `src/tareas-operativas/zona.ts` recorta después de quitar los diacríticos y de reducir los espacios, así que "Torre 2 ´" y "Torre 2" son la misma zona (regla 3, duplicados). La prueba nueva (`src/tareas-operativas/tareas-operativas.test.ts:87`) lo comprueba por la interfaz pública `recibirReporte`, y verifica que no se cree otra tarea y que el id sea el de la primera. No vi regresiones.

Menores
- [src/tareas-operativas/zona.ts:2-8] Una zona formada solo por diacríticos sueltos (`´`, `^`) pasa `validar.texto` y se normaliza a `""`, así que dos reportes de la misma categoría con esas zonas se juntarían. Es una entrada muy improbable y no la causa esta corrección. Lo deduje leyendo el código.
- [ficha, "Corrección tras la cuarta revisión"] Las dos últimas líneas repiten lo mismo: "001b no se tocó" y "Todos los archivos en 80 % o más".

Escenarios sin prueba
- Ninguno dentro del alcance de esta vuelta. El caso que faltaba, un diacrítico suelto en un borde separado por un espacio, ya tiene prueba (al final de la zona; al principio no se prueba aparte, pero lo cubre el mismo `.trim()`).

Verificado
- `npm run typecheck` termina sin errores.
- `npm test`: 4 archivos y 77 de 77 pruebas en verde.
- `npm run mutation` (comando oficial): total 93,49 %. Por archivo: `fechas-bogota.ts` 84,62; `tareas-operativas.ts` 95,10; `telefono.ts` 97,78; `validar.ts` 82,61; `zona.ts` 88,89. Coincide con lo que reporta la ficha.
- En `zona.ts` el único mutante que sobrevive es `toLowerCase` por `toUpperCase`, que es equivalente. El que quita `.trim()` ya no sobrevive.
- La tabla de rojo y verde de la corrección está, con el mensaje de la falla y el verde. No reproduje el rojo a mano porque exige editar `zona.ts`; la mutación respalda que sin `.trim()` la suite falla.

Estado propuesto para la ficha: `revisada`.

### Revisión de 001b (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

Resultado: con bloqueantes

No encontré bugs en el código ni reglas rotas dentro del alcance de la 001b. Los bloqueantes son de la evidencia de rojo y verde. `npm test` da 122 pruebas en verde en 4 archivos y `npm run typecheck` pasa. No corrí Stryker. Intenté romper el código en una copia temporal y no tuve permiso, así que lo que digo sobre qué pruebas fallarían o no sale de leerlas.

Bloqueantes
- [ficha:1242, tareas-operativas.test.ts:1044] **P7.1, "asignar a otro proveedor no cambia el proveedor fijo": pasó de entrada y no se rompió a mano.** La fila lo dice así. Además, la prueba que cita como cobertura, "asignar con un toque…" (test:218), nunca asigna un proveedor explícito, así que no puede detectar que escoger otro cambie el fijo. Falta romperlo (por ejemplo, haciendo que `asignar` con proveedor explícito sobrescriba `fijo.proveedor`) y anotar el rojo.
- [ficha:1250, test:1182] **"Revisar plazos agrupa por administrador": la evidencia no corresponde a la prueba.** La mutación anotada (25 horas) no toca la agrupación, y el mensaje `expected [] to deeply equal [ 'sin respuesta' ]` no puede salir de esta prueba, que no compara motivos. Con 25 horas `revisarPlazos` devuelve `[]` y fallaría al leer `gloria.recordatorios` de `undefined`. La separación por administrador (ADR 0001, permisos) queda sin haberse visto en rojo. Falta romper `grupoDe` (`tareas-operativas.ts:247-251`), por ejemplo metiendo todo en un solo grupo.
- [ficha:1251, test:1208] **"Lo que devuelve `revisarPlazos` no cambia lo guardado": mismo problema.** Cambiar a 23 horas no rompe la copia. Con 23 horas la prueba fallaría antes, en la lista de recordatorios (saldrían las dos tareas), no con el mensaje anotado. Falta una mutación que haga que lo devuelto comparta referencia con lo guardado. Si ninguna puede ponerla en rojo, hay que decirlo y reescribir la aserción: era el hallazgo 9 del ciclo 2 de la duda adversaria (aserciones que no pueden fallar).

Sobre el desvío de TDD declarado: está contado con franqueza y por sí solo no lo marco como bloqueante, porque casi todas las filas que pasaron de entrada traen su mutación. Las tres de arriba no cumplen.

Menores
- [tareas-operativas.ts:245] Ninguna prueba llama a `revisarPlazos` como primera operación después de las 48 horas: "se cierra sola" (test:1240) consulta antes con `deGloria`, que ya aplica el cierre. Si se borra ese `alDia()`, no veo prueba que falle, y en producción el programador no informaría un cierre hasta que alguien consultara. La fila de "estado efectivo" (ficha:1257) solo rompió `recibirReporte` y `tareasDe`.
- [test:1297] "El estado efectivo se aplica en todas las operaciones": el escenario pide que a las 14:59 **las mismas operaciones** sigan viendo la tarea Hecha. Solo se prueba el reporte nuevo; faltan `asignar`, `programar`, `marcarHecha` y el "sí" de Marta.
- [test:1148] "Después del aviso, una fecha nueva…": el escenario pide un recordatorio "con un id distinto de los anteriores" y no se compara ningún id.
- [ficha:1254] "Un 'no' detiene el cierre": las mutaciones anotadas tocan el plazo del proveedor, no el cierre a 48 horas. La mutación que corresponde es que `alDia()` cierre sin mirar que la tarea siga Hecha.
- [tareas-operativas.ts:110 y 117] El informe dice que los mutantes sobrevivientes de las líneas 110 y 117 son de `buscar` y `paraOperar` (ficha:1264). Son los condicionales que escogen el texto del recordatorio y del aviso según el tipo. Ninguna prueba nota si salen cruzados, por ejemplo "no llegó" a un proveedor que nunca dio fecha.
- [ficha:1263] Dice 5 archivos de prueba; la suite corre 4.
- [tareas-operativas.ts:112] El recordatorio al proveedor dice "vendría el 2026-12-09". Mostrar fechas en palabras está fuera de alcance, pero hay que resolverlo antes de que ese texto salga por WhatsApp.
- [tareas-operativas.ts:38] Los nombres repetidos se comparan exactos: "Los Almendros" y "los almendros" del mismo administrador se aceptan, aunque los mensajes casi no los distinguirían.
- [tipos.ts:50] El comentario dice "estos cuatro campos y los dos siguientes"; son cinco campos.
- [docs/producto/reglas-de-negocio.md, reglas 8 y 11] No recogen la sexta ronda: el aviso de "no quedó bien" sale de noche, el mensaje al proveedor al asignar también, las preguntas esperan a las 7:00 y las 48 horas cuentan desde que salen. Conviene ponerlo antes de la 001c, porque ese archivo es la fuente de verdad.
- [docs/memoria/estado.md] "Siguiente paso: ajustar el plan de la 001b" ya está desactualizado.

Escenarios sin prueba
- Ninguno: los 34 escenarios [001b] tienen al menos una prueba. Dos quedan con aserciones incompletas (estado efectivo a las 14:59 e id distinto después del aviso, ver Menores).
- Los [001c] y [001d] no se revisaron porque no están implementados a propósito. Las diferencias que eso deja frente a las reglas 8, 10 y 11 están declaradas en el plan.
- El recorrido de 001b en `tests/recorrido/` todavía no existe; le toca al probador.

### Revisión de 001b, segunda vuelta (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

Resultado: con bloqueantes

Los tres bloqueantes de la primera vuelta están resueltos y no encontré regresiones en el código ni en las pruebas. Queda un bloqueante, solo de evidencia. `npm test` da 124 pruebas en verde en 4 archivos y `npm run typecheck` pasa. No pude reproducir las mutaciones porque la sesión no me dejó preparar una copia temporal: las contrasté leyendo código y pruebas. Tampoco corrí Stryker, así que el 95,19 % y la lista de sobrevivientes quedan sin verificar.

Bloqueantes
- [ficha:1291, tareas-operativas.test.ts:1177-1178] **"Fecha nueva después del aviso: id distinto" pasó de entrada y no se rompió a mano.** La fila y "Lo que no hice" (ficha:1303) lo dicen así. Las aserciones nuevas resuelven el menor sobre la prueba, pero nunca se vieron en rojo, y la regla de rojo y verde lo exige. La mutación anterior del escenario (ficha:1248, `finDelDia`) no toca los ids. Falta, por ejemplo, hacer que `recordatorio()` (`tareas-operativas.ts:113`) arme el id solo a partir de `tarea.id`, comprobar que falla en test:1177 y anotar el mensaje.

Bloqueantes de la primera vuelta
- **P7.1, proveedor fijo:** resuelto (ficha:1285). Sobrescribir `fijo.proveedor` haría que la segunda asignación saliera a Caicedo, que es justo el mensaje anotado.
- **Agrupación por administrador:** resuelto (ficha:1286). Con un solo grupo, Gloria recibiría 4 recordatorios en vez de 2 (test:1209).
- **Lo que devuelve `revisarPlazos` no cambia lo guardado:** resuelto (ficha:1287). Con el mapa `grupos` compartido, la revisión siguiente arrastra el elemento agregado desde fuera y da 3 en vez de 1 (test:1238).

Menores de la primera vuelta
- Resueltos: `revisarPlazos` como primera operación tras 48 horas (test:1363); las cuatro operaciones a las 14:59 (test:1341-1360); la mutación correcta para "un no detiene el cierre" (ficha:1292); textos cruzados de recordatorio y aviso (test:839-840, 894-895, 1105-1106, 1141-1142); conteo de archivos de prueba; nombres repetidos sin mayúsculas ni tildes (`tareas-operativas.ts:38`, test:708-710); comentario de `tipos.ts`; "Siguiente paso" de `estado.md`.
- Resuelto a medias: id distinto después del aviso (ver el bloqueante).

Menores que siguen abiertos
- [tareas-operativas.ts:112] El recordatorio sigue diciendo "vendría el 2026-12-09". Se dejó así por decisión del coordinador (ficha:1304). Hay que resolverlo antes de que ese texto salga por WhatsApp; el pendiente anotado en `estado.md` lo manda a la ficha de pantallas y no menciona este mensaje.
- [docs/producto/reglas-de-negocio.md, reglas 8 y 11] Siguen sin recoger la sexta ronda: el aviso de "no quedó bien" sale de noche, el mensaje al proveedor al asignar también, las preguntas esperan a las 7:00 y las 48 horas cuentan desde que salen. Conviene ponerlo antes de la 001c.

Regresiones
- Ninguna encontrada. El único cambio de comportamiento es la comparación de nombres de conjunto, que sigue permitiendo el mismo nombre en administradores distintos.

Escenarios sin prueba
- Ninguno de los hallazgos de la primera vuelta quedó sin prueba. El recorrido de 001b en `tests/recorrido/` sigue pendiente del probador.

### Revisión de 001b, tercera vuelta (2026-12-10, sesión aparte con `claude -p --agent revisor`, respuesta pegada tal cual)

Resultado: revisada

El bloqueante de la segunda vuelta está resuelto y no encontré regresiones. `npm test` da 124 pruebas en verde en 4 archivos y `npm run typecheck` pasa. No reproduje la mutación: un hook del proyecto bloqueó el comando con el que iba a preparar la copia temporal, así que la contrasté leyendo código y pruebas. No corrí Stryker.

Bloqueantes
- Ninguno.

Bloqueante de la segunda vuelta
- **"Fecha nueva después del aviso: id del recordatorio distinto":** resuelto (subsección "001b, corrección tras la revisión 2"). Si `recordatorio()` (`tareas-operativas.ts:113`) arma el id con `tarea.id`, los dos recordatorios de la misma tarea salen con el mismo id y falla `tareas-operativas.test.ts:1177`, con un mensaje de la forma anotada. El total de 5 pruebas en rojo también cuadra: las comparaciones de id entre recordatorios están en las líneas 910, 932, 992, 1011 y 1177, una por cada prueba que nombra la ficha.

Regresiones
- Ninguna encontrada. La mutación está deshecha: la línea 113 usa otra vez `crypto.randomUUID()`. El archivo de pruebas no tiene cambios posteriores a las 12:37, antes de esta corrección, según su fecha de modificación.

Menores que siguen abiertos (vienen de la segunda vuelta y esta corrección no los toca)
- [tareas-operativas.ts:112] El recordatorio al proveedor sigue diciendo la fecha como "2026-12-09". Hay que resolverlo antes de que ese texto salga por WhatsApp.
- [docs/producto/reglas-de-negocio.md, reglas 8 y 11] Falta recoger la sexta ronda; conviene hacerlo antes de la 001c.

Escenarios sin prueba
- Ninguno nuevo. El recorrido de 001b en `tests/recorrido/` sigue pendiente del probador.

## Prueba

### Prueba de 001a (2026-12-10, probador, Node v24.24.0)

Resultado: con fallas

Suite: 46 pruebas, 46 pasan, 0 fallan (4 archivos: las 44 del implementador + 2 de recorrido). `npm run typecheck`: sin errores.
Extremo a extremo: recorrido 001a en `tests/recorrido/ciclo-tarea-operativa.test.ts` (Vitest, sin servidor ni pantallas; ver abajo). Camino principal pasa; caso que se bloquea pasa.
Mutación: 87,62 % de mutantes eliminados en total (269 de 307, 38 vivos), pero NO es la corrida oficial (ver "Herramienta"). Por archivo: `tareas-operativas.ts` 93,14 %; `validar.ts` 82,61 %; `fechas-bogota.ts` 76,92 %; `telefono.ts` 75,56 %; `zona.ts` 66,67 %. `reglas.ts` no aparece en el reporte (0 mutantes). Tres archivos quedan bajo el 80 % que el plan manda revisar por archivo.
Piso de calidad: sin `.skip`, `.todo`, `ts-ignore`, `Stryker disable` ni `istanbul ignore` en `src/`, `tests/` ni en la configuración; el umbral `break: 80` sigue en 80; no hay pruebas borradas (todo el código es nuevo).
Accesibilidad: no aplica, 001a no tiene pantallas.

**Suite**
```
$ npm test
 Test Files  4 passed (4)
      Tests  46 passed (46)
$ npm run typecheck   -> tsc --noEmit, exit 0
```

**Prueba de recorrido** (`npm test -- tests/recorrido`: 2 pasan, tipos en verde)
- Principal: Marta y Jairo reportan la misma fuga (una tarea, dos reportes); Gloria asigna con un toque y sale el mensaje a "+573157778899" con "Fuga en el baño comunal, Torre 2, Los Almendros"; registra la fecha; marca Hecha con foto; salen dos preguntas (Marta y Jairo); Marta responde que sí con otro formato de teléfono ("300 111 2233") y la tarea queda Cerrada.
- Caso que se bloquea: Gloria no puede asignar la tarea de ascensor de pance (mismo `NoEncontrado` que una tarea inventada) y la tarea sigue Reportada y sin proveedor; el reporte igual en `almendros-hernan` no se suma a la tarea Hecha de Gloria y ella no ve ese conjunto; Pedro dice "no quedó bien" y la tarea sigue Hecha, sin aviso y sin motivos de rojo.
- Playwright: no aplica todavía (sin framework web, ADR 0002). Queda pendiente para la tarea que lo elija; no se da por hecha.
- Mejora pendiente para 001b: ampliar el recorrido con 24 y 48 horas (plan, sección 4).

**Herramienta de mutación: `npm run mutation` falla antes de empezar**
```
$ npm run mutation
ERROR Stryker Unexpected error occurred while running Stryker TypeError: ts.parseConfigFileTextToJson is not a function
```
Causa: `typescript` quedó en 7.0.2 (compilador nativo) y StrykerJS 10.1.1 usa la API de JavaScript de TypeScript (`ts-config-preprocessor.js`), que 7.x ya no trae. Sin eso no se puede correr la mutación con el comando oficial. Para tener una medida corrí `npm run mutation -- --inPlace` (el modo que no lee el tsconfig; muta los archivos en su sitio y los restaura; comprobé con `diff -r` que `src/` quedó idéntico). Esa cifra sirve de indicio, no de aprobación: a mano comprobé que el mutante de `fechas-bogota.ts:7` (`&&` por `||` en el primer operador) que Stryker dejó vivo sí lo mata la prueba "una fecha de visita mal escrita o imposible se rechaza" (falló al aplicarlo a mano y quedó restaurado). Es decir, el modo in-place da mutantes vivos de más y los porcentajes de arriba son un piso, no el número real.

**Instalación propuesta** (no instalé nada; la decide la sesión principal)
- `typescript` en una versión con API de JavaScript (5.9.x o 6.x, la última de esas líneas), como dependencia de desarrollo en lugar de 7.0.2. Razón: Stryker 10.1.1 no corre con TypeScript 7. `tsc --noEmit` debe seguir en verde con esa versión (el implementador la eligió por ser la última, no por una razón del plan). Después hay que repetir `npm run mutation` sin `--inPlace` y revisar los vivos de abajo.
- Alternativa sin instalar: agregar `"inPlace": true` a `stryker.config.json`. No lo hice porque no arregla la falta de confianza en los vivos ni es el modo que el plan aprobó.

Propuesta formal y evaluación de la sesión principal (2026-12-10):

- Instalación propuesta: `npm install -D --save-exact typescript@6.0.3`. Razón: Stryker 10.1.1 necesita la API de JavaScript de TypeScript para leer el tsconfig, y TypeScript 7 (compilador nativo) ya no la trae; sin ella `npm run mutation` no corre.

Evaluación:
1. Nombre oficial (`typescript`, el mismo paquete de Microsoft que ya está). Versión fija con `--save-exact`.
2. Mantenido: 6.0.3 es la última de la línea 6, publicada el 2026-04-16, y la línea 6 es la última con API de JavaScript.
3. Licencia Apache-2.0, la misma de hoy. No agrega dependencias: reemplaza 7.0.2.
4. No hay alternativa sin instalar que sirva: `inPlace` da mutantes vivos falsos, como mostró el probador.
5. No contradice el ADR 0002, que pide TypeScript sin fijar versión. Hay que confirmar que `npm run typecheck` sigue en verde con 6.0.3.

Recomendación: aprobarla.

- Instalación aprobada (2026-12-10): `npm install -D --save-exact typescript@6.0.3`

Hecho por la sesión principal (2026-12-10): queda `typescript` 6.0.3; `npm run typecheck` sin errores y `npm test` 46 de 46. `npm audit`: 5 vulnerabilidades moderadas, todas en herramientas de desarrollo. Son negación de servicio en `minimatch`, dentro de Stryker, sin arreglo disponible, y en `qs`, dentro de `typed-rest-client`. Ninguna llega al producto ni procesa datos de afuera. Se aceptan por ahora y se revisan cuando haya servidor.

**Mutantes vivos (modo in-place, a confirmar con la corrida oficial)**
- Falta una prueba (devolver al implementador):
  - `tareas-operativas.ts:95`: `p.conjuntoId === tarea.conjuntoId` cambiado por `true`. Si otro conjunto tuviera proveedor fijo para la misma categoría, `asignar` usaría el de otro conjunto y ninguna prueba lo nota. Escenario: `lili` con proveedor fijo de plomería distinto del de `almendros-gloria`, y asignar con un toque en cada uno. Es separación entre conjuntos (ADR 0001).
  - `tareas-operativas.ts:152`: `conjuntoId !== undefined` cambiado por `true`. Un administrador sin tareas que pide "todas sus tareas" recibiría "no encontrado" en vez de lista vacía. Escenario: Gloria sin tareas pide `tareasDe(GLORIA)` y recibe `[]`.
  - `tareas-operativas.ts:138` y `:44`: el texto del aviso al administrador ("La tarea ya estaba cerrada; revise…" y "Hable con <proveedor> y registre una fecha nueva.") puede quedar vacío sin que nada falle. Es lo que la administradora lee; probar que el aviso contiene esas frases (o al menos que no está vacío).
  - `telefono.ts:12` (cinco mutantes) y `:8` (tres): el rango de 8 a 15 dígitos de números internacionales y que solo haya dígitos. Escenarios: "+58 12345678" (8 dígitos, vale), "+58 1234567" (7, no), 15 dígitos (vale), 16 (no), "300-111-2233" y "(602) 555 1234" (separadores que sí se quitan), "300x1112233" (letra pegada, no). También `telefono.ts:1` y `:9`: números colombianos con basura delante o detrás.
  - `fechas-bogota.ts:3` (anclas `^` y `$`): "x2026-12-09" y "2026-12-09x" deben rechazarse (lo anticipó la revisión).
  - `zona.ts:3` (`.trim()` y `.toLowerCase()` quitados) y `:8` (espacios reducidos a nada): el escenario de la zona sólo prueba `" Torre  2 "` con la normalización completa; falta una zona con espacios solo en los bordes y otra donde "Torre 2" y "Torre2" sean distintas.
  - `validar.ts:15` y `:21`: los mensajes de error vacíos no fallan; ver abajo.
- Mutante equivalente o de bajo valor:
  - `tareas-operativas.ts:17` (`tareas` con un texto de relleno): la lista solo se recorre filtrando por propiedades; no cambia el comportamiento visible.
  - `tareas-operativas.ts:114` (`filter` del motivo "no quedó bien"): en 001a es el único motivo, así que quitar todos o ninguno da lo mismo. En 001b, con "sin respuesta" y "no llegó", deja de ser equivalente y hay que cubrirlo.
  - `fechas-bogota.ts:7` (tres `true` sobre año, mes y día): cada comparación es redundante con las otras para fechas de 4 dígitos con año mayor a 99. Solo el año importa para años 0000 a 0099. Se puede dejar así o probar "0050-01-01".
  - Mensajes de error de `DatoInvalido` (`tareas-operativas.ts:59-61, 97, 98, 110, 120`, `validar.ts:9, 22`): son texto para quien depura; las pruebas revisan el tipo del error, que es lo que pide el plan. No agrego pruebas solo para matarlos.
- Código sobrante: ninguno detectado.

**Fallas para el implementador**
1. Cubrir con pruebas de reglas del negocio los escenarios de "falta una prueba" de arriba (proveedor fijo por conjunto, `tareasDe` sin tareas, texto de los avisos, bordes de teléfono, anclas de fecha, normalización de zona), hasta que `telefono.ts`, `zona.ts` y `fechas-bogota.ts` pasen el 80 % por archivo.
2. Resolver la herramienta (ver "Instalación propuesta") y repetir `npm run mutation` con el comando oficial; mientras tanto la cifra de mutación no cuenta como aprobada.
3. Revisión menor ya anotada y confirmada por la mutación: la fila `Hecha | marcarla Hecha` del esquema de transiciones busca "Hecha" en el mensaje, que ya trae la palabra de la operación.
4. Decidir con Maria si "Peña" y "Pena" son la misma zona (la mutación no lo cubre; está en la revisión).

### Prueba de 001a, repetición con mutación oficial (2026-12-10, probador, Node v24, TypeScript 6.0.3)

Resultado: con fallas (una sola, de configuración: la prueba testigo de UTC no corre dentro de Stryker)

Suite: 76 pruebas, 76 pasan, 0 fallan (4 archivos). `npm run typecheck`: sin errores.
Extremo a extremo: el recorrido `tests/recorrido/ciclo-tarea-operativa.test.ts` pasa (2 de 2: camino principal y caso que se bloquea). Playwright no aplica (sin framework web).
Mutación (comando oficial `npm run mutation`, sin `--inPlace`, exit 0): 93,16 % total (286 de 307 eliminados, 21 vivos, 0 sin cobertura, 0 timeouts), por encima del `break: 80`.
Piso de calidad: en `src/`, `tests/` y `stryker.config.json` no hay `.skip`, `.todo`, `ts-ignore` ni `Stryker disable`; `break` sigue en 80. Accesibilidad: no aplica, 001a no tiene pantallas.

```
$ npm test            Test Files 4 passed (4) | Tests 76 passed (76)
$ npm run typecheck   tsc --noEmit, exit 0
$ npm run mutation
File                  | % total | # killed | # survived
All files             |  93.16  |   286    |   21
 fechas-bogota.ts     |  84.62  |    22    |    4
 tareas-operativas.ts |  95.10  |   194    |   10
 telefono.ts          |  97.78  |    44    |    1
 validar.ts           |  82.61  |    19    |    4
 zona.ts              |  77.78  |     7    |    2
Final mutation score of 93.16 is greater than or equal to break threshold 80
```
`reglas.ts` no genera mutantes. Cuatro de cinco archivos pasan el 80 % por archivo; `zona.ts` queda en 77,78 % solo por mutantes equivalentes (abajo). Corrida sola, `npm run mutation -- --mutate src/tareas-operativas/zona.ts` termina con exit 1 por esa cifra; la corrida completa pasa.

**Prueba testigo de UTC dentro de Stryker: NO corre**
- La corrida de Stryker ejecuta 74 pruebas (72 de `src/` más las 2 del recorrido). Las de `tests/apoyo/` (la testigo de UTC y la del reloj falso) no están.
- Prueba directa: puse un archivo temporal `tests/apoyo/sonda-temporal.test.ts` que exige `getTimezoneOffset() === 300` (siempre falla). `npm run mutation -- --mutate src/tareas-operativas/zona.ts` igual dijo "Initial test run succeeded. Ran 74 tests" y no la corrió. Borré la sonda (`ls tests/apoyo` queda con los 4 archivos de antes).
- Causa: el ejecutor de Stryker para Vitest solo corre las pruebas relacionadas con los archivos mutados (`vitest.related`, activo por omisión) y la testigo no importa nada de `src/`. Por eso el escenario "las pruebas corren en UTC [001a]... también dentro de Stryker" no está comprobado.
- Lo que sí se vio: `vitest.config.ts` fija `process.env.TZ = 'UTC'` y `npm test` pasa la testigo. Que Stryker use esa misma configuración es probable, pero no está demostrado por la testigo.
- No toqué `stryker.config.json` (no es una prueba). Pasarle `--vitest.related=false` por la línea de comandos no funciona ("unknown option").

**Mutantes vivos (21)**
- Falta una prueba: ninguno que rompa una regla de negocio.
- Equivalentes o de bajo valor:
  - `zona.ts:3` (2): quitar `.trim()` y cambiar `.toLowerCase()` por `.toUpperCase()`. `validar.texto` ya recorta la zona antes de guardarla y compararla, y mayúsculas contra minúsculas se aplica a los dos lados de la comparación. Equivalentes.
  - `tareas-operativas.ts:17` (relleno en la lista `tareas`): equivalente, solo se recorre filtrando por propiedades.
  - `tareas-operativas.ts:114` (2, el `filter` de "no quedó bien"): en 001a es el único motivo posible. Dejan de ser equivalentes en 001b, que tendrá "sin respuesta" y "no llegó": hay que cubrirlos entonces.
  - `telefono.ts:9` (`internacional || digitos.length === 12` por `true`): los casos que lo distinguen ya los atrapan los rechazos de longitud siguientes; equivalente en la práctica.
  - 12 mutantes de texto del mensaje de `DatoInvalido` (`tareas-operativas.ts:59, 60, 61, 97, 98, 110, 120` y `validar.ts:9, 15, 21, 22`): las pruebas revisan el tipo del error, que es lo que pide el plan. No agrego pruebas solo para matarlos.
  - `fechas-bogota.ts:7` (4: año `true`, `&&` por `||`, mes `true`, día `true`): año, mes y día se cubren entre sí para fechas reales; solo el año importa en 0000 a 0099, sin valor de negocio. Con una salvedad: el de `&&` por `||` lo mata la suite a mano. Lo apliqué a mano y fallaron "una fecha de visita mal escrita o imposible se rechaza" y "una fecha con basura delante o detrás se rechaza...". Stryker lo da por vivo igual, también con `--coverageAnalysis off`. La hipótesis de la corrida anterior (que era un efecto del modo in-place) no se confirma: pasa con el comando oficial. No encontré la causa; lo anoto como falso sobreviviente de la herramienta, sin tocar nada. Restauré `fechas-bogota.ts` y comprobé con `diff` que quedó idéntico.
- Código sobrante: ninguno detectado.

**Fallas para el implementador**
1. Hacer que la testigo de UTC corra dentro de Stryker. Propuesta: en `stryker.config.json` agregar `"vitest": { "related": false }` (que corra todas las pruebas en cada mutante; es más lento), o hacer que la testigo importe algo de `src/`, o mover la comprobación a un `setupFiles` que falle si el desfase no es 0. Después demostrarlo con la misma sonda (una prueba temporal que falle debe tumbar la corrida inicial) y borrarla.
2. Revisión menor, no bloquea: decidir con la sesión principal si el 77,78 % de `zona.ts` (solo equivalentes) cuenta como cumplido; la corrida oficial con el `break: 80` pasa.

Instalación propuesta: ninguna; no instalé nada.

### Prueba de 001a, tercera vez (2026-12-10, probador, Node v24, TypeScript 6.0.3)

Resultado: en verde

Comandos y resultados (corridos de nuevo en esta sesión, sin instalar nada):
```
$ npm run typecheck   tsc --noEmit, exit 0, sin errores
$ npm test            Test Files 4 passed (4) | Tests 77 passed (77), 0 fallan
$ npm run mutation    exit 0, Final mutation score of 93.49 >= break threshold 80
File                  | % total | # killed | # survived | # no cov | # timeout
All files             |  93.49  |   287    |    20      |    0     |    0
 fechas-bogota.ts     |  84.62  |    22    |     4      |    0     |    0
 tareas-operativas.ts |  95.10  |   194    |    10      |    0     |    0
 telefono.ts          |  97.78  |    44    |     1      |    0     |    0
 validar.ts           |  82.61  |    19    |     4      |    0     |    0
 zona.ts              |  88.89  |     8    |     1      |    0     |    0
```
`reglas.ts` no genera mutantes (11 líneas de constantes).

Comprobaciones pedidas:
- Mutación por archivo: los cinco archivos con mutantes están en 80 % o más (el más bajo es `validar.ts` con 82,61 %). Cumple.
- Testigo de UTC dentro de Stryker: `vitest.config.ts` fija `process.env.TZ = 'UTC'` y carga `setupFiles: ['tests/apoyo/exigir-utc.ts']`, que lanza error si `getTimezoneOffset() !== 0`. Un setup se corre antes de cada archivo de pruebas aunque Stryker use `related`. La evidencia está en la ficha ("Corrección tras la repetición de la prueba"): con la sonda `TZ = 'America/Bogota'` en `vitest.config.ts`, `npm test` falló en los 4 archivos y `npm run mutation` abortó con `DryRunExecutor ... Las pruebas deben correr en UTC` y `Something went wrong in the initial test run`; sin la sonda, "Initial test run succeeded. Ran 74 tests". Hoy la configuración es la misma (leída, no editada) y la corrida oficial de esta sesión terminó bien. No repetí la sonda: no se me permite editar la configuración. Cumple.
- Sondas temporales: `grep` de `sonda`, `.only`, `.skip`, `.todo`, `ts-ignore`, `Stryker disable` y `console.log` en `src/`, `tests/`, `stryker.config.json` y `vitest.config.ts` no da nada. `vitest.config.ts` dice `TZ = 'UTC'`; `tests/apoyo/` tiene solo los 5 archivos esperados. Queda `.stryker-tmp/` y `reports/`, ambos ignorados por git (artefactos normales de Stryker). El umbral `break` sigue en 80.
- Escenarios [001a] contra pruebas (nombres verificados con `npm test -- --reporter=verbose`): los 35 escenarios y esquemas de [001a] tienen una prueba con el mismo nombre en `src/tareas-operativas/tareas-operativas.test.ts` (reporte y duplicados, teléfonos, asignación, estados, las 9 filas del esquema de transiciones, separación por administrador, copias profundas) o en `tests/apoyo/` (las pruebas corren en UTC; el reloj falso no acepta horas sin desfase). Hay además pruebas de borde extra (teléfono, zona, `tareasDe` vacío, proveedor fijo por conjunto).
- Recorrido `tests/recorrido/ciclo-tarea-operativa.test.ts`: 2 de 2 pasan. Camino principal (Marta y Jairo reportan, Gloria asigna con un toque, fecha, Hecha con foto, dos preguntas, Marta responde que sí con otro formato de teléfono y queda Cerrada) y caso que se bloquea (administrador ajeno, conjunto homónimo y Pedro sin reportar no alteran la tarea). Playwright no aplica: sin framework web (ADR 0002).
- Piso de calidad: sin pruebas saltadas ni borradas, sin supresiones, umbral intacto. Accesibilidad: no aplica, 001a no tiene pantallas.

Sobrevivientes (20), todos equivalentes o de bajo valor; ninguno rompe una regla de negocio:
- `zona.ts` (1): `toLowerCase` por `toUpperCase`, equivalente (se aplica a los dos lados de la comparación).
- `tareas-operativas.ts:17` (relleno en la lista `tareas`) y `:114` (2, filtro de "no quedó bien"): equivalentes en 001a. Los de `:114` dejan de serlo en 001b y habrá que cubrirlos entonces.
- `telefono.ts:9` (1): equivalente en la práctica, los rechazos de longitud posteriores lo cubren.
- `fechas-bogota.ts:7` (4): año, mes y día se cubren entre sí; el de `&&` por `||` lo mata la suite a mano (anotado antes como falso sobreviviente de la herramienta).
- Textos de mensajes de `DatoInvalido` (`tareas-operativas.ts`, `validar.ts:22` y otros): las pruebas revisan el tipo del error, como pide el plan. No se agregan pruebas solo para matarlos.
- Código sobrante: ninguno.

Fallas para el implementador: ninguna.

Veredicto: verde para 001a. 001b sigue sin empezar; allí hay que cubrir los motivos de rojo y ampliar el recorrido con 24 y 48 horas.

### Prueba de 001b (2026-12-10, probador)

Resultado: en verde

Comandos (Node 24, TypeScript 6.0.3):
- `npm run typecheck`: sin errores.
- `npm test`: 4 archivos, 126 pruebas, 126 pasan, 0 fallan (124 antes de agregar los 2 recorridos de 001b).
- `npm run mutation` (oficial, los 6 archivos de `mutate`): 94,31 % total (464 eliminados, 28 sobrevivientes, 0 sin cubrir), supera el `break` de 80.

| Archivo | % | Sobrevivientes |
| --- | --- | --- |
| tareas-operativas.ts | 95,19 | 18 |
| telefono.ts | 98,00 | 1 |
| fechas-bogota.ts | 88,89 | 4 |
| zona.ts | 88,89 | 1 |
| validar.ts | 82,61 | 4 |
| reglas.ts | no aparece en la tabla de Stryker (sin mutantes reportados: solo constantes y tablas) | n/a |

Todos los archivos que reporta Stryker pasan el 80 % por archivo; `validar.ts` es el más justo (82,61 %, solo mensajes de texto). No se bajó el umbral ni se anotó ninguna excepción.

Sobrevivientes de `tareas-operativas.ts` (18):
- Textos de error vacíos (13): líneas 36, 37, 39, 43, 53 (mensajes de `ConfiguracionInvalida`), 140-142, 184, 212 (nombre del campo en `validar.*`), 183 (`'Esta categoría no tiene proveedor fijo: escoja uno'`), 200 y 201 (mensajes de fecha). Son textos; ninguna prueba compara el mensaje, solo el tipo de error. No rompen regla de negocio.
- Línea 47, `if (error instanceof DatoInvalido)` a `if (true)`: equivalente, la única cosa que lanzan esas funciones es `DatoInvalido`.
- Línea 62, `tareas = ["Stryker was here"]`: equivalente en la práctica, un elemento que no es tarea queda fuera de todo filtro por conjunto.
- Línea 34, quitar `.trim()` a `administradorId`: falta una prueba, baja gravedad. Un administrador de solo espacios en la configuración pasaría la validación. No toca una regla de producto (la configuración la carga el sistema, no un residente).
- Línea 52, quitar `otro.categoria === p.categoria` del chequeo de proveedor fijo duplicado: falta una prueba, **toca una regla de configuración (un proveedor fijo por categoría y conjunto)**. Con el mutante, dos proveedores fijos de categorías distintas en el mismo conjunto se rechazarían como duplicados y ninguna prueba lo nota (ningún caso de configuración válida tiene dos categorías en un conjunto). No rompe un tope, un permiso ni un plazo; es riesgo menor. Recomendación: una prueba de configuración válida con plomería y ascensor en el mismo conjunto.
- Ningún sobreviviente rompe una regla de plazos, cierre, permisos o duplicados.

Otros archivos: `telefono.ts` (`internacional` a `true` en la línea 9, equivalente: un teléfono con 57 y 12 dígitos sin `+` ya entra por la otra rama), `zona.ts` (`toLowerCase` a `toUpperCase`, equivalente: se compara contra el mismo normalizador), `validar.ts` (4 textos), `fechas-bogota.ts` (4 en `esFechaDeCalendario`).
- Nota sobre `fechas-bogota.ts`: tres de los cuatro (`true &&` en año, mes o día) son equivalentes, porque cada desborde cambia a la vez al menos dos de las tres partes. El cuarto (`&&` a `||` tras el año) Stryker lo da por sobreviviente, pero al replicarlo a mano la suite completa falla en "una fecha con basura delante o detrás… 29 de febrero" (`2027-02-29`). La suite lo detecta; la discrepancia parece de cómo Stryker asigna pruebas a ese mutante. Se repitió `npm run mutation -- --mutate src/tareas-operativas/fechas-bogota.ts` con el mismo resultado (88,89 %). No es falla de prueba, pero queda anotado.

Recorrido de 001b: agregado en `tests/recorrido/ciclo-tarea-operativa.test.ts` (2 pruebas nuevas; las 2 de 001a quedan como estaban), con la interfaz pública y el reloj falso, apoyado en `tests/apoyo/escenas-de-plazos.ts`. Sin aserciones de noche.
- Camino principal: Gloria asigna el lunes 7 a las 10:00; el martes 8 a las 10:00 la tarea está en rojo "sin respuesta" y sale un solo recordatorio para Rengifo; el miércoles 9 a las 09:59 no hay aviso y a las 10:00 sale "Puede llamarlo o cambiar de proveedor"; reasigna a Caicedo (mensaje con la fecha por pedir), programa, el proveedor anterior no recibe nada; marca Hecha (dos preguntas); a las 47 h 59 min sigue Hecha y a las 48 h queda Cerrada con un solo `cierres`.
- Caso que falla: el grupo de Gloria no trae lo vencido de pance (Hernán); la fecha dada antes de las 24 h evita el aviso; Marta dice "no": aviso en el acto, a los 3 días la tarea sigue Asignada con "no quedó bien", sin cierre y sin recordatorio para Rengifo.
- Visto fallar (rotura a mano y deshecha, `git diff` de `reglas.ts` solo trae los cambios del implementador):
  - `HORAS_SIN_RESPUESTA` 24 a 25: fallan las 2 (`expected { …(14) } to match object { estado: 'Asignada', … }` y `expected undefined to deeply equal [ Array(1) ]`).
  - `HORAS_PARA_CERRAR` 48 a 72: falla la 1 (`expected 'Hecha' to be 'Cerrada'`).
  - `HORAS_AVISO_AL_ADMINISTRADOR` 24 a 1: **pasaba de entrada**; se agregó el borde de las 09:59 del miércoles y volvió a fallar (`expected [ { …(4) } ] to deeply equal []`).
  - Después de cada rotura se restauró el archivo y la suite quedó en 126 de 126.

Comprobaciones:
- Los 31 escenarios `[001b]` del plan tienen una prueba con su nombre en `src/tareas-operativas/tareas-operativas.test.ts` (el de "(P7.1)" lleva el nombre sin ese sufijo).
- Sin `.only`, `.skip`, `todo`, `console.log`, supresiones (`ts-ignore`, `eslint-disable`, `Stryker disable`, `istanbul`) ni sondas; no hay pruebas ni aserciones borradas en el diff.
- `src/obras/` no existe; `tests/apoyo/reloj-falso.ts` y `tests/apoyo/datos-de-prueba.ts` sin cambios (`git diff` vacío); `stryker.config.json` sin cambios.
- Playwright: sigue pendiente hasta que una tarea elija framework web (no hay pantallas ni servidor). Accesibilidad: no aplica, la 001b no tiene pantallas.

Fallas para el implementador: ninguna. Sugerencias menores (no bloquean): una prueba de configuración válida con dos categorías en el mismo conjunto (línea 52) y otra con administrador de solo espacios (línea 34).

Veredicto: 001b probada, en verde.

## Cierre

001a cerrada el 2026-12-10. La revisión independiente en sesión aparte la aprobó en la quinta vuelta, y el probador la dejó en verde en la tercera prueba: `npm run typecheck` sin errores; `npm test` con 77 de 77 en 4 archivos, incluido el recorrido de punta a punta; `npm run mutation` con 93,49 % (287 eliminados, 20 vivos equivalentes o de bajo valor) y todos los archivos en 80 % o más. El testigo de UTC corre también dentro de Stryker.

Queda la 001b (22 escenarios: plazos de 24 y 48 h, "también preguntó", fechas pasadas, validación de configuración y reasignación tras un "no"). Al empezarla, hay que cubrir los dos mutantes de `tareas-operativas.ts:114` (filtro del motivo "no quedó bien"), que dejan de ser equivalentes cuando existan "sin respuesta" y "no llegó".

001b cerrada el 2026-12-10. Plan con dos ciclos de duda adversaria y la sexta ronda de David. La revisión aparte la aprobó en la tercera vuelta; las dos primeras tuvieron bloqueantes, todos de evidencia de rojo y verde, ninguno de código. El probador la dejó en verde a la primera:
- `npm run typecheck` sin errores;
- `npm test` con 126 de 126, incluidos los recorridos de 001a y 001b;
- `npm run mutation` con 94,31 % y todos los archivos en 80 % o más (`tareas-operativas.ts` 95,19).

Quedan dos pruebas de configuración menores sugeridas por el probador (dos categorías en un mismo conjunto y un administrador de solo espacios), la fecha "2026-12-09" en números en el recordatorio al proveedor, y las reglas 8 y 11 por actualizar con la sexta ronda. Siguen 001c (horario silencioso y preguntas de la mañana) y 001d (residentes).

