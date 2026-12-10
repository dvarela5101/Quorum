# 001. Ciclo de vida de una tarea operativa

Issue: sin issue
Toca plata o permisos: sí (no toca plata: Maria quitó montos y tope de la 001; sí toca permisos, porque duplicados, escrituras y consultas deben separar conjuntos y administradores, ADR 0001)
Estado: 001a cerrada; 001b sin empezar

## Pedido

Primera ficha del ciclo, tal como la dejó `docs/memoria/estado.md` (2026-12-10): "el ciclo de vida de una tarea operativa (reporte simulado, duplicados, estados, seguimiento a 24 h y cierre a 48 h), sin WhatsApp ni IA. Envío al proveedor fijo fuera de alcance mientras el tope esté pendiente."

Spec: sección "Tareas operativas (daños)" de `docs/producto/reglas-de-negocio.md`, reglas 1, 3, 7 y 8 y los estados Reportada → Asignada → Programada → Hecha → Cerrada. Términos de `GLOSSARY.md`.

Fuera de alcance en esta ficha:
- WhatsApp real y la IA: el reporte llega simulado, con conjunto, zona y categoría ya puestos.
- La clasificación automática y la bandeja Revisar (regla 2).
- El aviso de crítico (regla 4), el envío al proveedor fijo y el tope (reglas 5 y 6, tope [Pendiente]).
- Mantenimientos programados (regla 9) y la conversión en obra.
- Pantallas: todavía no hay framework web (ADR 0002).

## Plan

### 1. Qué hace y qué no hace

Hace: deja listo el proyecto mínimo (package.json, TypeScript, Vitest, StrykerJS y comandos) y crea el módulo `tareas-operativas`. Todo vive en memoria y el tiempo lo da un reloj que se inyecta. El módulo:
- Recibe un reporte simulado: conjunto por id, zona, categoría, descripción corta, y nombre y teléfono de quien reporta. Rechaza textos vacíos, categorías fuera de la lista, teléfonos que no se pueden normalizar y conjuntos que no existen. Suma el reporte a la tarea abierta de la misma categoría y zona normalizada del mismo conjunto, o crea una tarea nueva con un id no predecible que genera el módulo. La categoría "otro" nunca suma.
- Tiene, por conjunto, la tabla categoría → proveedor fijo (cuarta ronda de Maria). Asignar es un solo toque del administrador: si la categoría tiene proveedor fijo, se usa ese; si no, el administrador escoge uno. Al asignar o reasignar sale un mensaje por enviar al proveedor pidiendo fecha de visita. No hay montos, tope ni aprobación de gasto. Esto cambia lo que decía el Pedido sobre el envío al proveedor fijo.
- Lleva la tarea por Reportada → Asignada → Programada → Hecha → Cerrada, con una tabla de transiciones cerrada (sección 3). El administrador asigna y reasigna, registra y cambia la fecha de visita (válida y, en 001b, no anterior a hoy en Cali) y marca Hecha con la foto del proveedor.
- En cada ronda de Hecha le pregunta "¿Quedó bien?" una vez a cada persona que reportó. El primer "sí" cierra la tarea.
- Un "no" de quien reportó, o un reporte nuevo del mismo daño cuando la tarea está Hecha, devuelve la tarea a Asignada con el mismo proveedor y sin fecha. La tarea queda en rojo con el motivo "no quedó bien" y sale un aviso al administrador. El caso lo lleva el administrador: no hay recordatorios automáticos hasta que registre una fecha nueva, y reasignar no quita ese motivo. Un "no" de quien reportó sobre una tarea Cerrada la deja Cerrada y avisa al administrador.
- La respuesta de alguien que no reportó nunca cambia el estado ni dispara avisos. En 001b queda anotada en la tarea como "también preguntó".
- En 001b: el rojo (con uno o varios motivos) y el cierre a las 48 horas se calculan con el reloj al consultar o al responder. `revisarPlazos` genera los recordatorios al proveedor (24 horas sin fecha, no llegó en la fecha) e informa los cierres, agrupados por administrador y sin repetir.
- Recibe quién pide cada escritura y cada consulta, y la respuesta del residente llega con el conjunto por donde entró. Si el conjunto o la tarea no existen o son de otro administrador, responde siempre con el mismo error. Lo que devuelve son copias profundas.

No hace: WhatsApp, IA, urgencia, crítico, bandeja Revisar, montos, tope, aprobación del consejo, conversión en obra, mantenimientos programados, asistentes, registro de quién hizo cada acción, adjuntos del reporte ni fotos en el mensaje al proveedor, validar el proveedor contra los contactos, base de datos ni pantallas. Tampoco el mensaje de respuesta a quien escribe sin haber reportado, que está [Pendiente]. Los mensajes al proveedor, recordatorios, preguntas y avisos se devuelven como mensajes por enviar; nadie los envía todavía.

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
- Cada escenario lleva su parte del corte aprobado (sección 5): [001a] o [001b].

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

Escenario: los teléfonos se normalizan o se rechazan [001a]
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

Esquema del escenario: una transición que no vale se rechaza (debe fallar) [001a]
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

Escenario: un "no" después del cierre avisa al administrador [001a]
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

Escenario: quien no reportó no cambia la tarea ni dispara avisos (debe bloquearse) [001a]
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
  Cuando se crea el módulo con dos conjuntos con el mismo id, con un proveedor fijo de un conjunto que no existe, con un proveedor fijo de categoría "jardinería", con dos proveedores fijos para plomería en almendros-gloria o con un proveedor fijo de teléfono "123"
  Entonces cada intento se rechaza con un error de configuración inválida

Escenario: cambiar la lista de conjuntos después de crear el módulo no lo afecta [001b]
  Dado el módulo creado con la lista de conjuntos y proveedores fijos
  Cuando una prueba cambia el administrador de pance a Gloria en la lista original y borra el proveedor fijo de plomería
  Entonces Gloria sigue sin ver pance y asignar con un toque sigue usando "Plomería Rengifo"
```

Quien escribe sin haber reportado (tercera y cuarta ronda de Maria):

```
Escenario: quien no reportó queda anotado como "también preguntó" [001b]
  Dado la tarea Hecha con reportes de Marta y Jairo
  Cuando Pedro responde que no quedó bien, y después otra vez que no
  Entonces la tarea sigue Hecha, sin aviso
  Y la consulta de Gloria muestra a "+573009990000" una sola vez en "también preguntó"
  Y en la siguiente ronda de Hecha no hay pregunta para Pedro

Escenario: quien escribe sobre una tarea Cerrada también queda anotado [001b]
  Dado la tarea Cerrada porque Marta dijo que sí
  Cuando Pedro responde que no quedó bien
  Entonces la tarea sigue Cerrada, sin aviso, y Pedro aparece en "también preguntó"
```

Seguimiento (regla 7):

```
Escenario: el proveedor no responde en 24 horas [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, sin fecha de visita
  Cuando el reloj marca el martes 8 a las 10:00
  Entonces la consulta de Gloria muestra la tarea en rojo sin que nadie haya revisado plazos
  Y al revisar plazos hay un recordatorio para "Plomería Rengifo" con "Fuga en el baño comunal, Torre 2, Los Almendros"

Escenario: un minuto antes de las 24 horas no pasa nada (borde) [001b]
  Dado la misma tarea asignada el lunes 7 a las 10:00
  Cuando el reloj marca el martes 8 a las 9:59
  Entonces la tarea no está en rojo y revisar plazos no da recordatorios

Escenario: revisar dos veces no duplica el recordatorio [001b]
  Dado la tarea en rojo y con el recordatorio ya generado el martes 8 a las 10:00
  Cuando se revisan los plazos otra vez a las 11:00
  Entonces no hay recordatorios nuevos

Escenario: cuando el proveedor da fecha la tarea sale del rojo [001b]
  Dado la tarea en rojo por falta de respuesta
  Cuando Gloria registra la fecha "2026-12-09"
  Entonces la tarea queda Programada y no está en rojo

Escenario: una fecha de visita pasada en Cali se rechaza (debe fallar) [001b]
  Dado la tarea Asignada y el reloj en el lunes 7 a las 23:00 en Cali (`2026-12-07T23:00-05:00`, ya martes 8 en UTC)
  Cuando Gloria registra la fecha "2026-12-06"
  Entonces se rechaza como dato inválido y la tarea sigue Asignada
  Y cuando registra "2026-12-07", la fecha se acepta porque en Cali todavía es hoy

Escenario: el proveedor no llega en la fecha [001b]
  Dado la tarea Programada para "2026-12-09"
  Cuando el reloj marca el miércoles 9 a las 23:59 en Cali (jueves 10, 04:59 UTC)
  Entonces la tarea no está en rojo
  Cuando el reloj marca el jueves 10 a las 0:00 en Cali (05:00 UTC), con la tarea sin Hecha
  Entonces la tarea está en rojo y revisar plazos da un recordatorio para "Plomería Rengifo"

Escenario: dos vencimientos seguidos dan dos recordatorios [001b]
  Dado la tarea asignada el lunes 7 a las 10:00 que vence sin respuesta y recibe su recordatorio el martes 8 a las 10:00
  Cuando Gloria registra la fecha "2026-12-09" y el proveedor tampoco llega
  Entonces al revisar plazos el jueves 10 a las 0:00 hay un segundo recordatorio, distinto del primero

Escenario: cambiar la fecha saca la tarea del rojo por "no llegó" [001b]
  Dado la tarea en rojo porque no llegó el "2026-12-09"
  Cuando Gloria registra la fecha nueva "2026-12-11" el jueves 10 a las 9:00
  Entonces la tarea no está en rojo
  Y el viernes 11 a las 23:59 (`2026-12-11T23:59-05:00`) sigue sin rojo
  Y el sábado 12 a las 0:00 (`2026-12-12T00:00-05:00`) vuelve a estar en rojo con un recordatorio nuevo

Escenario: después de un "no quedó bien" no salen recordatorios automáticos (debe bloquearse) [001b]
  Dado la tarea Hecha el miércoles 9 a las 15:00 y Marta responde que no quedó bien el jueves 10 a las 10:00
  Cuando el reloj marca el viernes 11 a las 10:00 y luego el lunes 14 a las 10:00, y se revisan los plazos
  Entonces no hay ningún recordatorio para "Plomería Rengifo"
  Y la tarea sigue Asignada en rojo solo con el motivo "no quedó bien"
  Y cuando Gloria registra la fecha "2026-12-15", la tarea queda Programada y sin rojo

Escenario: reasignar después de un "no" no quita el motivo ni abre recordatorios [001b]
  Dado la tarea Asignada en rojo por "no quedó bien" desde el jueves 10 a las 10:00
  Cuando Gloria la reasigna a "Plomería Caicedo" el jueves 10 a las 11:00
  Entonces hay un mensaje por enviar a Caicedo pidiendo fecha
  Y la tarea sigue en rojo con el motivo "no quedó bien"
  Y el viernes 11 a las 11:00 revisar plazos no da recordatorios
  Y cuando Gloria registra una fecha, el motivo se quita

Escenario: reasignar abre un plazo nuevo de 24 horas para el nuevo proveedor [001b]
  Dado la tarea asignada a "Plomería Rengifo" el lunes 7 a las 10:00, con su recordatorio del martes 8 a las 10:00
  Cuando Gloria la reasigna a "Plomería Caicedo" el martes 8 a las 11:00
  Entonces la tarea no está en rojo
  Y el miércoles 9 a las 10:59 revisar plazos no da recordatorios
  Y el miércoles 9 a las 11:00 la tarea está en rojo y hay un recordatorio para "Plomería Caicedo", distinto del de Rengifo

Escenario: cada motivo de rojo se quita por su cuenta [001b]
  Dado la tarea Programada para "2026-12-09" y en rojo con el motivo "no llegó" el jueves 10 a las 8:00
  Cuando Gloria la marca Hecha con foto
  Entonces la tarea no tiene el motivo "no llegó" ni ningún otro
  Y los motivos "sin respuesta" y "no quedó bien" se quitan al registrar una fecha (escenarios anteriores)
```

Cierre a 48 horas (regla 8):

```
Escenario: sin respuesta en 48 horas la tarea se cierra sola [001b]
  Dado la tarea marcada Hecha el miércoles 9 a las 15:00 y nadie ha respondido
  Cuando el reloj marca el viernes 11 a las 15:00
  Entonces la consulta de Gloria ya muestra la tarea Cerrada, sin que nadie haya revisado plazos
  Y al revisar plazos el grupo de Gloria informa que se cerró sola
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

Escenario: revisar plazos agrupa por administrador [001b]
  Dado una tarea vencida sin respuesta en almendros-gloria y otra en pance
  Cuando se revisan los plazos
  Entonces el grupo de Gloria trae solo el recordatorio de almendros-gloria
  Y el grupo de Hernán trae solo el de pance, dirigido a "+576023334455"
  Y cambiar el resultado devuelto no cambia las tareas ni lo que devuelve la siguiente revisión
```

### 3. Seams de prueba (aprobados con el plan)

1. **Interfaz del módulo `tareas-operativas`**, seam externo. Es el único lugar donde se prueban los escenarios, con Vitest. El implementador puede ajustar nombres, pero no la cantidad de operaciones ni lo que exige cada una:
   - `crearTareasOperativas({ reloj, conjuntos, proveedoresFijos })`. `conjuntos` es `[{ id, nombre, administradorId }]` y `proveedoresFijos` es `[{ conjuntoId, categoria, proveedor: { nombre, telefono } }]`. El módulo copia las dos listas. En 001b además valida la configuración.
   - `recibirReporte({ conjuntoId, zona, categoria, descripcion, reportante: { nombre, telefono } })` devuelve una copia de la tarea, si es nueva y, si el reporte contó como "no quedó bien", el aviso al administrador. El `tareaId` lo genera el módulo con `crypto.randomUUID()`: es único en todo el almacén y no se puede adivinar.
   - `asignar(administradorId, tareaId, proveedor?)`. Sin proveedor usa el proveedor fijo de la categoría en ese conjunto; sin proveedor fijo, rechaza como dato inválido. Con proveedor explícito usa ese. Devuelve la tarea y el mensaje por enviar al proveedor pidiendo fecha (descripción, zona y conjunto). Al reasignar se borra la fecha.
   - `programar(administradorId, tareaId, fechaVisita: "AAAA-MM-DD")` registra o cambia la fecha. Rechaza una fecha mal escrita o imposible (001a) y una anterior a hoy en Cali (001b). Quita los motivos "sin respuesta" y "no quedó bien".
   - `marcarHecha(administradorId, tareaId, foto)` devuelve las preguntas "¿Quedó bien?" por enviar, una por teléfono normalizado de quien reportó, en cada ronda.
   - `responderArreglo(conjuntoId, tareaId, telefono, quedoBien)`. `conjuntoId` es el conjunto por donde llegó la respuesta. Revisa en este orden:
     1. Si la tarea no existe o no es de ese conjunto, responde "no encontrado".
     2. (001b) Si la tarea cumplió 48 horas en Hecha, la cierra primero.
     3. Si el teléfono no es de nadie que reportó, no hay efecto: sin error, sin cambio y sin aviso. En 001b queda anotado una vez en "también preguntó".
     4. Si sí reportó, aplica la tabla de transiciones.

     Devuelve el aviso al administrador cuando hay uno.
   - `revisarPlazos()` (001b) devuelve, por administrador, los recordatorios por enviar y las tareas que se cerraron solas desde la revisión anterior. No cierra nada que la consulta no muestre ya Cerrado. Cada recordatorio se identifica por tarea, tipo y momento en que empezó el plazo, y sale una sola vez.
   - `tareasDe(administradorId, conjuntoId?)` devuelve copias profundas con el estado, la lista `motivosRojo` ("no quedó bien" en 001a; "sin respuesta" y "no llegó" en 001b, calculados con el reloj en ese momento) y, en 001b, `tambienPreguntaron`.
   - Errores con tipo:
     - "no encontrado", el mismo para conjunto o tarea inexistente, de otro administrador o de otro conjunto;
     - transición inválida, que dice el estado actual;
     - dato inválido: un texto que queda vacío después de quitar espacios, una categoría fuera de la lista, un teléfono que no se puede normalizar, falta de proveedor sin proveedor fijo, o una fecha mal escrita, imposible o pasada;
     - configuración inválida (001b).

   Tabla de transiciones. Lo que no aparece se rechaza con transición inválida:

   | Operación | Reportada | Asignada | Programada | Hecha | Cerrada |
   | --- | --- | --- | --- | --- | --- |
   | asignar | Asignada + mensaje | Asignada, borra fecha, + mensaje | Asignada, borra fecha, + mensaje | rechaza | rechaza |
   | programar | rechaza | Programada | Programada (cambia fecha) | rechaza | rechaza |
   | marcarHecha | rechaza | rechaza | Hecha + preguntas | rechaza | rechaza |
   | "sí" de quien reportó | se ignora | se ignora | se ignora | Cerrada | se ignora |
   | "no" de quien reportó | se ignora | se ignora | se ignora | Asignada, borra fecha, rojo "no quedó bien", aviso | sigue Cerrada, aviso |
   | respuesta de quien no reportó | sin efecto (001b: se anota) | igual | igual | igual | igual |
   | reporte del mismo daño | se suma | se suma | se suma | se suma y cuenta como "no" | tarea nueva |
   | 48 horas (001b) | | | | Cerrada | |

   Detecta: duplicados, zona y teléfono normalizados, validación de datos, proveedor fijo y asignación con un toque, mensajes al proveedor, toda la tabla de transiciones, preguntas por ronda, respuestas de quien reportó y de quien no, rojo con sus motivos, recordatorios sin repetir, cierre automático, agrupación por administrador, copias profundas y separación entre conjuntos y administradores. No detecta: persistencia real, envío por WhatsApp, concurrencia, asistentes ni pantallas.
2. **Reloj** (`Reloj` con `ahora(): Date`), dos adapters:
   - el reloj del sistema, en `src/reloj.ts`, fuera de `mutate`;
   - un reloj falso que la prueba mueve, en `tests/apoyo/reloj-falso.ts`. Solo acepta horas con el desfase escrito (`2026-12-10T00:00-05:00`) y rechaza las que no lo traen.

   Detecta: bordes de 24 y 48 horas, el fin del día de la visita y el "hoy" de Cali, sin esperar. `TZ=UTC` queda fijado en `vitest.config.ts` y lo comprueba la prueba testigo. Como estos cálculos se hacen en America/Bogota sin métodos locales de `Date`, un cálculo que dependa de la zona del servidor falla, también con `npx vitest` y con Stryker. No detecta: un error del reloj del sistema mismo.
3. **Conjuntos y proveedores fijos**, datos fijos que se pasan al crear el módulo. Detecta: consultas, escrituras, respuestas y duplicados que cruzan conjuntos o administradores, incluidos dos conjuntos con el mismo nombre, y qué proveedor se usa con un toque. No detecta: cómo se cargan de verdad (no hay base de datos ni módulo de contactos). Tiene un solo adapter, así que es una lista en memoria y no una interfaz nueva.

Seams internos permitidos, sin que las pruebas de aceptación los llamen:
- la tabla de transiciones y la lista de categorías, en `reglas.ts`;
- la validación de texto, una sola función para todos los campos (quita espacios y mira si queda vacío);
- la normalización de zona y la de teléfono;
- los cálculos de fecha en Bogotá.

Si el implementador les pone pruebas propias, son pruebas de apoyo y no reemplazan a las de la interfaz. Las copias se hacen con copia profunda, no con `Object.freeze`.

### 4. Prueba de extremo a extremo

No hay servidor, pantallas ni webhook (ADR 0002 deja abierto el framework web), así que no se puede escribir una prueba de Playwright honesta. En su lugar, el probador escribe una **prueba de recorrido** con Vitest en `tests/recorrido/`, que usa solo la interfaz pública y el reloj falso:

- **001a, camino principal:** Marta reporta "Fuga en el baño comunal" en Torre 2 de almendros-gloria y Jairo reporta lo mismo, que se suma. Gloria asigna con un toque y sale el mensaje a Plomería Rengifo pidiendo fecha. Gloria registra la fecha y marca Hecha con la foto; salen dos preguntas (Marta y Jairo). Marta dice que sí y la tarea queda Cerrada.
- **001a, caso que falla:** Gloria intenta asignar la tarea de ascensor de pance, de Hernán, y se rechaza sin mensaje a Ascensores Andinos. El reporte igual en almendros-hernan (mismo nombre "Los Almendros") no se suma a la tarea de Gloria. Pedro dice "no quedó bien" y la tarea no cambia.
- **001b, camino principal:** amplía el recorrido con el reloj falso. Pasan 24 horas sin fecha, la tarea sale en rojo y Gloria recibe en su grupo el recordatorio para Rengifo. Gloria registra la fecha y marca Hecha. Sin respuesta, a las 48 horas la consulta ya la muestra Cerrada y `revisarPlazos` informa el cierre una sola vez.
- **001b, caso que falla:** Marta responde "no quedó bien". La tarea vuelve a Asignada en rojo con aviso a Gloria, no sale ningún recordatorio automático para Rengifo y a las 48 horas no se cierra.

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
- No se tocan las reglas 5 y 6 de `docs/producto/reglas-de-negocio.md`: ajustarlas queda para la revisión de Maria de mañana.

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
- **001b. Plazos y lo que se movió.** Depende de 001a.
  - Configuración inválida y copia de las listas al crear el módulo.
  - "También preguntó".
  - Fecha pasada en Cali.
  - Rojo calculado al consultar, 24 horas, no llegó en la fecha, dos vencimientos, cambio de fecha y reasignación con plazo nuevo.
  - Sin recordatorios después de un "no", aunque se reasigne, y cada motivo de rojo que se quita por su cuenta.
  - Cierre a 48 horas calculado al consultar o al responder, contado desde la última Hecha, y "no" después de las 48 horas.
  - `revisarPlazos` agrupado por administrador, sin repetir y con copias profundas.

Orden sugerido dentro de 001a: proyecto y prueba testigo → reporte y duplicados → asignación → transiciones → respuestas → separación y copias.

### 6. Supuestos

De las reglas y de Maria:
- **Sin plata en la 001 (cuarta ronda).** No hay montos, tope ni aprobación de gasto. Asignar con un toque al proveedor fijo no aprueba nada. Las reglas 5 y 6 todavía hablan de tope; ajustarlas queda [Pendiente] para mañana y no cambia esta ficha.
- **Asistentes y registro de quién hizo cada acción (Cliente 2).** Deuda aceptada por Maria; van en la ficha de asistentes. Las operaciones reciben el `administradorId`.
- **Mensaje a quien escribe sin haber reportado.** Está [Pendiente] y no se implementa: solo se anota "también preguntó" (001b).
- El administrador marca Hecha con la foto del proveedor. El residente no participa en ese paso.
- "No quedó bien" devuelve la tarea a Asignada con el mismo proveedor, sin fecha, en rojo con ese motivo y con aviso al administrador. No se cierra sola. No salen recordatorios automáticos hasta que el administrador registre una fecha nueva, que es lo único que quita el motivo. Reasignar no tiene trato especial: manda el mensaje al proveedor nuevo, pero no quita el motivo ni abre el plazo de 24 horas. Esto reemplaza el cambio 3 del ciclo 2 (en lo que toca al "no") y el cambio 5 del ciclo 3.
- Un reporte del mismo daño sobre una tarea Hecha se suma y cuenta como "no quedó bien".
- Un "no" de quien reportó sobre una tarea Cerrada la deja Cerrada y avisa al administrador.
- Quien escribe sin haber reportado nunca cambia el estado ni dispara avisos, no recibe la pregunta "¿Quedó bien?" y queda anotado una sola vez por teléfono (001b).

Lecturas del plan, sin objeción de la persona:
- Con un proveedor explícito, `asignar` usa ese aunque la categoría tenga proveedor fijo: es la forma de reasignar. Sin proveedor explícito ni fijo, se rechaza.
- El mensaje al proveedor lleva descripción, zona y conjunto, sin fotos (el reporte no trae adjuntos).
- Cada recordatorio se identifica por tarea, tipo y momento en que empezó el plazo. Asignar y reasignar abren un plazo nuevo de 24 horas, salvo cuando la tarea está en rojo por "no quedó bien".
- Teléfonos, según el cambio 6 del ciclo 3:
  - se quitan espacios, guiones, puntos y paréntesis;
  - 10 dígitos que empiezan por 3 (celular) o por 60 (fijo) se guardan con `+57` adelante;
  - 12 dígitos que empiezan por 57 y siguen así se guardan con `+` adelante;
  - un número que empieza con `+` y otro indicativo se acepta si tiene de 8 a 15 dígitos (E.164); con `+57`, tiene que cumplir la regla colombiana;
  - todo lo demás es dato inválido.
- Rojo con varios motivos. Registrar una fecha quita "sin respuesta" y "no quedó bien"; marcar Hecha quita "no llegó". Con las reglas de hoy ningún flujo produce dos motivos a la vez; la lista se mantiene por el cambio 12 del ciclo 2.
- "Hoy en Cali" se calcula con el reloj en America/Bogota. La fecha de hoy se acepta; la de ayer se rechaza.
- Categorías tal cual la regla 2. "Otro" nunca suma duplicados.
- Zona: se compara sin mayúsculas, sin tildes y con los espacios reducidos. "Torre 2, piso 3" y "Torre 2" son zonas distintas.
- Tarea abierta: cualquier estado distinto de Cerrada, incluida Hecha.
- Horas corridas, no hábiles, para 24 y 48 horas. El borde exacto (24:00 y 48:00) ya cuenta como vencido.
- "No llega en la fecha" vence a la medianoche en America/Bogota del día de la visita.
- La pregunta "¿Quedó bien?" va una vez a cada persona que reportó, en cada ronda de Hecha. El primer "sí" cierra la tarea.
- Proyecto con npm, Node 24 y sin linter. Pruebas unitarias junto al código y la de recorrido en `tests/recorrido/`.

Deuda aceptada en la duda adversarial: el reporte no trae adjuntos y `asignar` no valida el proveedor contra los contactos (no existe el módulo de contactos; los proveedores fijos llegan como datos al crear el módulo).

### Preguntas para la persona

1. **Categoría "otro".** Se aplica por defecto que nunca suma duplicados. Confírmalo cuando puedas; no bloquea la tarea.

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

## Implementación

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

## Cierre

001a cerrada el 2026-12-10. La revisión independiente en sesión aparte la aprobó en la quinta vuelta, y el probador la dejó en verde en la tercera prueba: `npm run typecheck` sin errores; `npm test` con 77 de 77 en 4 archivos, incluido el recorrido de punta a punta; `npm run mutation` con 93,49 % (287 eliminados, 20 vivos equivalentes o de bajo valor) y todos los archivos en 80 % o más. El testigo de UTC corre también dentro de Stryker.

Queda la 001b (22 escenarios: plazos de 24 y 48 h, "también preguntó", fechas pasadas, validación de configuración y reasignación tras un "no"). Al empezarla, hay que cubrir los dos mutantes de `tareas-operativas.ts:114` (filtro del motivo "no quedó bien"), que dejan de ser equivalentes cuando existan "sin respuesta" y "no llegó".
