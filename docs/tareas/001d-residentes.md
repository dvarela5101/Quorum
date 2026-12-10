# 001d. Lo que dicen los residentes y el recordatorio de 3 días

Issue: sin issue
Ficha madre: `docs/tareas/001-ciclo-de-vida-tarea-operativa.md` (el plan completo de la 001, sus rondas de preguntas y los escenarios marcados [001d] están allí)
Toca plata o permisos: sí (permisos: "Ya le respondí" solo lo toca el administrador de la tarea, y lo anotado no cruza conjuntos ni administradores, ADR 0001)
Estado: cerrada

## Pedido

Yeiner (2026-12-10): "realiza la 001d". Antes había pedido trabajar en autónomo: "Quiero que hagas la tarea de Juan Manuel, quiero que te autorespondas todo lo recomendable y comiences el ciclo, no me preguntes nada, solo chambea". La 001 es del rango de David (`docs/equipo.md`); Yeiner la toma por encargo. No había rama ni trabajo previo de 001d (revisado en `git ls-remote` y en los PR #1 a #5 el 2026-12-10).

Qué es la 001d, según el corte vigente de la ficha 001 (sexta ronda de David, sección 5 del plan): lo de los residentes y el recordatorio de 3 días.
- Recordatorio de 3 días al administrador después de un "no quedó bien" sin fecha nueva, y su cancelación.
- "También preguntó": quien escribe sin haber reportado queda anotado con cuántas veces y la última vez; la tarea muestra "residente espera respuesta" y el administrador la quita con "Ya le respondí".
- Lo que responde otra persona que reportó después de un "no" queda anotado sin aviso nuevo; un solo aviso por persona sobre una tarea Cerrada; el texto del residente entre comillas en los avisos.

Fuente: escenarios [001d] de la sección 2 de la ficha 001, seams de la sección 3, recorrido de la sección 4, archivos de la sección 5 y supuestos de la sección 6. Reglas 8 y 10 de "Tareas operativas" en `docs/producto/reglas-de-negocio.md`.

### Decisiones de la sesión principal (2026-12-10)

Yeiner pidió no preguntarle nada. Estas decisiones las tomó la sesión principal con la opción recomendada y esperan confirmación (ver "Decisiones por confirmar" al final del plan):
1. **La 001c todavía no existe** (horario silencioso). El corte decía que cada parte empieza cuando la anterior queda en verde. Se hace la 001d sobre la 001b, sin la 001c. El escenario "el recordatorio de 3 días de noche espera a las 7:00" pasa a la 001c: el horario silencioso es una sola puerta de `revisarPlazos` que la 001c agrega para todo lo que sale por plazo, y el aviso de 3 días queda cubierto por ella sin código propio. La 001d queda con 10 escenarios.
2. **Ficha propia** (`001d-residentes.md`) en vez de seguir creciendo la ficha 001, que ya pasa de 2000 líneas. La ficha 001 solo cambia su línea de Estado.
3. Rama `claude/project-thread-9nmie6` desde `main` (695249d), con commit, push y PR hacia `main` (Yeiner lo autorizó).
4. Engram no está instalado en el contenedor: los agentes no lo usan.
5. Revisión: `claude -p` no tiene sesión en el contenedor en la nube; la hace el subagente `revisor` con contexto limpio (igual que en la 002 y la 003).

## Plan

Plan contrastado con el código real de `main` tras la 001b (`src/tareas-operativas/`, `tests/apoyo/`, `tests/recorrido/`) el 2026-12-10. El texto completo de las rondas de preguntas está en la ficha madre; aquí se enlaza por nombre de escenario.

### 1. Qué hace y qué no hace

Hace: anota a quien escribe sin haber reportado (cuántas veces, última vez, "residente espera respuesta" y "Ya le respondí"); anota lo que dicen los demás que reportaron después de un "no" sin avisos nuevos; deja un solo aviso por persona sobre una tarea Cerrada y cuenta los "no" siguientes; mete el texto del residente entre comillas en los avisos; y manda un recordatorio al administrador 72 horas corridas después de un "no" sin fecha nueva (regla 8, regla 10).

No hace: el horario silencioso del aviso de 3 días (pasa a la 001c, decisión 1 de la sesión principal; el aviso de 3 días queda cubierto por la puerta de noche de `revisarPlazos` que agrega la 001c), el mensaje automático a quien escribe sin reportar (ficha 100), pantallas, WhatsApp, asistentes, persistencia.

### 2. Escenarios de aceptación (10)

Sale de la sección 2 de la ficha madre. El escenario "el recordatorio de 3 días de noche espera a las 7:00" **no está aquí: es de la 001c**. Textos tal cual la ficha madre, salvo los ajustes marcados "Ajuste".

Datos de `tests/apoyo/datos-de-prueba.ts` que se usan sin cambio: Marta `3001112233`, Jairo `3004445566`, Pedro `3009990000` (`"300 999 0000"` normaliza a `+573009990000`), `"+573000000000"` (válido, normaliza igual), conjuntos `almendros-gloria`, `lili`, `almendros-hernan`, `pance`; "Hecha el miércoles 9 a las 15:00" se arma como `hechaElMiercoles` de la 001b (asignada a las 14:00, `escenaAsignada(cali(9, '14:00'))`, y marcada Hecha a las 15:00 con los reportes de Marta y Jairo de `asignarOtra`). Fechas: lunes 7, jueves 10, domingo 13 de diciembre de 2026 coinciden con el calendario (el reloj por defecto es el lunes 7). Ningún dato de la ficha madre choca con `tests/apoyo/`.

Recordatorio de 3 días:

```
Escenario: sin fecha nueva a los 3 días de un "no", el administrador recibe un solo recordatorio [001d]
  Dado la tarea Hecha el miércoles 9 a las 15:00 y Marta responde que no quedó bien el jueves 10 a las 10:00
  Cuando se revisan los plazos el domingo 13 a las 9:59
  Entonces no hay recordatorio
  Cuando se revisan el domingo 13 a las 10:00 (72 horas corridas, en domingo)
  Entonces el grupo de Gloria trae un aviso de tipo "no quedó bien" que nombra "Marta" y "Torre 2"
  Y revisar otra vez, también el lunes 14, no lo repite
  Y no hay ningún recordatorio para "Plomería Rengifo"
  Y si Jairo responde que no el sábado 12 a las 9:00, ese "no" no reinicia los 3 días: el aviso sale igual el domingo 13 a las 10:00, no el martes 15
  Y el texto del aviso se compara completo con `toBe` (decisión 3), con "Marta" como nombre aunque Jairo haya dicho que no después

Prueba adicional del mismo escenario (segundo "no" tras otra ronda):
  Dado la tarea con el "no" de Marta el jueves 10 a las 10:00, y Gloria registra la fecha "2026-12-11" el jueves 10 a las 12:00
  Cuando la visita se hace y Gloria marca Hecha otra vez el viernes 11 a las 15:00, y Jairo responde que no el sábado 12 a las 9:00
  Entonces el domingo 13 a las 10:00 (72 horas del primer "no") no hay aviso: el `avisoNo` de Marta se borró al programar o al marcar Hecha
  Y a las 8:59 del martes 15 (72 horas menos un minuto del "no" de Jairo) no hay aviso, y a las 9:00 sí hay uno que nombra "Jairo" (control positivo)
  Y la invariante queda escrita en la prueba: con un `avisoNo` pendiente la tarea está Asignada, así que no hay cierre a 48 horas entre medio

Escenario: el recordatorio de 3 días se cancela con una fecha o con Hecha, pero no con reasignar (debe bloquearse) [001d]
  Dado tres tareas ("Torre 2", "Torre 3", "Torre 4") devueltas por un "no" el jueves 10 a las 10:00
  Cuando el viernes 11 Gloria registra la fecha "2026-12-14" en la primera, marca Hecha a la segunda desde Asignada, y reasigna la tercera a "Plomería Caicedo"
  Entonces el domingo 13 a las 10:00 revisar plazos no trae aviso por la primera ni por la segunda
  Y trae el aviso de la tercera, porque reasignar no cancela ni reinicia los 3 días
```

Ajuste: el texto de ejemplo del aviso queda fijado en la decisión 3 de "Decisiones por confirmar". Ajuste: en el segundo escenario, tras registrar la fecha y marcar Hecha a las tareas 1 y 2, ya no hay otros plazos que salgan el domingo 13 a las 10:00 (la fecha 14 vence el 15; la Hecha del viernes 11 cierra el domingo 13 a las 15:00 y su pregunta ya salió), así que la aserción "no trae aviso por la primera ni la segunda" se hace mirando `avisos` de tipo "no quedó bien" por `tareaId`, no que la lista completa esté vacía.

Quien escribe sin haber reportado:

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
```

Ajuste (choque con la 001b): "cinco días después" no puede seguir con la tarea Hecha, porque a las 48 horas (viernes 11 a las 15:00) se cierra sola. La prueba mira el rojo y `revisarPlazos` el viernes 11 a las 14:59 (tarea Hecha: sin rojo y `revisarPlazos()` vacío) y otra vez el martes 15 (Cerrada, sin rojo, y el grupo de Gloria trae solo `cierres`, ningún `recordatorio`, `aviso` ni `pregunta` por Pedro). La señal y la línea de Pedro siguen en la tarea Cerrada. La vuelta a preguntar del viernes 11 a las 9:00 cae antes del cierre, así que no cambia.

```
Escenario: quien escribe sobre una tarea Cerrada también queda anotado [001d]
  Dado la tarea Cerrada porque Marta dijo que sí
  Cuando Pedro responde que no quedó bien
  Entonces la tarea sigue Cerrada, sin aviso, y Pedro aparece anotado con "residente espera respuesta"

Escenario: "Ya le respondí" sobre una tarea ajena o una persona que no preguntó no hace nada (debe bloquearse) [001d]
  Dado la tarea Hecha de almendros-gloria con Pedro esperando respuesta
  Cuando Gloria toca "Ya le respondí" para Pedro (control positivo: no lanza error y la señal se va; se arma de nuevo la espera para seguir)
  Y Hernán lo toca para Pedro en esa tarea, o Gloria lo toca para "tarea-inventada", o para el teléfono de Marta (que reportó), o para "+573000000000" (que nunca escribió), o para "abc" (no se normaliza)
  Entonces cada intento se rechaza con `toThrow(NoEncontrado)` (la clase de error de 001a, no solo un mensaje)
  Y tras cada intento la línea de Pedro conserva sus `veces` y su `esperaDesde` (`toBe` de cada valor) y `residenteEsperaRespuesta` sigue en `true`

Escenario: lo anotado no cruza conjuntos ni se puede alterar desde afuera (debe bloquearse) [001d]
  Dado la tarea Hecha de almendros-gloria
  Cuando Pedro escribe sobre esa tarea por almendros-gloria (control positivo: queda con `veces` 1, `toBe(1)`)
  Y Pedro escribe sobre esa tarea por lili, por almendros-hernan o por "conjunto-inventado"
  Entonces cada intento se rechaza con `toThrow(NoEncontrado)` y la línea de Pedro sigue con `veces` 1 (`toBe(1)`), sin anotarse en ninguna otra tarea
  Y cambiar `tambienPreguntaron` en lo que devuelve la consulta no cambia lo guardado (la consulta siguiente trae `veces` 1 y la misma `ultimaVez`)
```

Lo que dicen los demás que reportaron, y un solo aviso por persona:

```
Escenario: después de un "no", lo que dice otra persona que reportó queda anotado sin avisos nuevos [001d]
  Dado la tarea Hecha con reportes de Marta y Jairo, y Marta dijo que no el jueves 10 a las 10:00, así que está Asignada
  Cuando Jairo responde que no quedó bien a las 10:30
  Entonces la tarea sigue Asignada, no hay aviso nuevo y queda anotado que Jairo también dijo que no
  Y `respuestasDeLaRonda` es exactamente `[{ telefono: '+573004445566', nombre: 'Jairo', quedoBien: false, cuando: <10:30 ISO> }]` (`toEqual` de la lista completa): el "no" de Marta que devolvió la tarea NO está en la lista, porque ya consta en el rojo, en el aviso y en `avisoNo`; solo se anotan las respuestas que llegan después
  Y en otra tarea igual, donde Jairo responde que sí a las 10:30, queda anotado su sí (`quedoBien: true`), la tarea sigue Asignada y no se cierra
  Y si Marta repite su "no", no hay un segundo aviso, y su respuesta queda anotada al final de la lista (control positivo: la lista pasa a tener 2 líneas)
  Y si Jairo repite con otro texto y otra hora, su línea reemplaza `quedoBien`, `comentario` y `cuando` sin duplicarse ni moverse de posición (`toEqual` de la lista completa)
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
  Y el texto completo de cada uno de los tres avisos se compara con `toBe` (forma de la decisión 9), no solo con `toContain`
  Y si Jairo responde sobre la Cerrada con "  Hoy volvió  ", el aviso trae `\"Hoy volvió\"` (comentario con `trim()`) y `respuestasDeLaRonda.comentario` también queda sin espacios
  Y si responden solo "no", o con un texto de espacios, el aviso queda como el de 001a, sin comillas (`toBe` del texto de 001a)
```

Ajuste (horas del escenario "un solo aviso"): la tarea queda Cerrada porque Marta dijo que sí a las 10:00 del jueves 10; las respuestas de Jairo del jueves 10 y viernes 11 caen sobre una Cerrada real (no por cierre a 48 horas), así que el escenario se arma con `hechaElMiercoles` + el "sí" de Marta el jueves 10 a las 10:00, no con un reloj movido más de 48 horas.

Escenarios de 001a que cambian y que la 001d debe dejar valiendo:
- "un 'no' después del cierre avisa al administrador" (001a): sigue igual para la primera vez de una persona (texto "La tarea ya estaba cerrada; revise si hay que llamar otra vez al proveedor.", `toContain` del daño); el segundo "no" de la misma persona ya no avisa (lo cubre "un solo aviso por persona").
- "quien no reportó no cambia la tarea ni dispara avisos" (001a): **hay que editar su última línea** en `tareas-operativas.test.ts`. Verificada: es la línea 494 y hoy dice `expect(modulo.tareasDe(GLORIA)).toEqual(antes);` (las tres respuestas de Pedro en 490 a 492 y `antes` en 487 no cambian). Desde la 001d, Pedro sí queda anotado y `tareasDe` cambia en `tambienPreguntaron` y `residenteEsperaRespuesta`. Forma exacta de la edición, que reemplaza solo la línea 494:
  - `const sinAnotar = (ts: typeof antes) => ts.map(({ tambienPreguntaron, residenteEsperaRespuesta, ...resto }) => resto);` (puede ir en la misma prueba).
  - `expect(sinAnotar(modulo.tareasDe(GLORIA))).toEqual(sinAnotar(antes));` (el resto de cada tarea: estado, motivos, reportes, rojo, fecha, etc. no cambia).
  - Una aserción positiva aparte: en la tarea `hecha`, `tambienPreguntaron` trae una sola línea de `PEDRO.telefono` normalizado con `veces` 2 (`toBe(2)`: líneas 490 y 492) y `residenteEsperaRespuesta` `toBe(true)`; en `otra` (Cerrada) trae una línea con `veces` 1 (línea 491) y también `residenteEsperaRespuesta` en `true`.
  - Lo que sigue cerrado: ninguna de las tres respuestas da error ni aviso (`toEqual({})`, líneas 490 a 492, sin tocar).

### 3. Seams de prueba

Un solo seam externo, la interfaz de `crearTareasOperativas` (como en la ficha madre); el reloj falso de `tests/apoyo/reloj-falso.ts` es el segundo. No hay seams nuevos.

1. `responderArreglo(conjuntoId: string, tareaId: string, telefono: string, quedoBien: boolean, extra?: ExtraDeRespuesta): { aviso?: AvisoAdministrador }`, con `interface ExtraDeRespuesta { comentario?: string; nombre?: string }` nueva en `tipos.ts`. Un texto de solo espacios en `comentario` o `nombre` cuenta como ausente; si no, se guarda y se muestra con `trim()`. Sigue devolviendo solo `{}` o `{ aviso }`. **Orden de chequeos (fijo):** (1) estado efectivo (`alDia()`); (2) buscar la tarea por conjunto (no encontrada o de otro conjunto: `NoEncontrado`); (3) normalizar el teléfono (si no normaliza: `{}`, sin anotar ni lanzar); (4) ¿el teléfono reportó? Si no: anotar en `tambienPreguntaron` en cualquier estado, sin importar `quedoBien`, y devolver `{}`. Si sí: **Cerrada** con "no": el primer "no" de esa persona da aviso y crea su línea en `noTrasElCierre` con `veces: 1`, los siguientes solo suben `veces` y `ultimaVez`; **Hecha**: la tabla de 001a; **Asignada en rojo por "no quedó bien"**: anotar en `respuestasDeLaRonda` (una línea por persona; repetir reemplaza `quedoBien`, `comentario` y `cuando` sin mover la posición) y devolver `{}`; cualquier otro caso: `{}`. "Misma persona" es siempre el teléfono normalizado, en las tres listas. Detecta: qué se anota y en qué campo, cuándo hay aviso y cuándo no (primera vez de una persona sobre Cerrada, "no" tras otro "no"), el texto del aviso con y sin comentario, la separación por conjunto ("no encontrado"). No detecta: el mensaje automático a quien escribe (ficha 100; por eso no se agrega un campo `efecto`) ni el envío real.
2. `yaLeRespondi(administradorId: string, tareaId: string, telefono: string): Tarea`. Aplica primero el estado efectivo (`alDia()`), busca con `buscar(tareaId, c => c.administradorId === administradorId)`, normaliza el teléfono, borra `esperaDesde` de esa línea y devuelve la copia pública. "No encontrado" si la tarea no existe o es ajena, o si el teléfono no se normaliza, o no figura en `tambienPreguntaron`. Sin error si ya estaba quitado. Detecta: permisos del administrador, idempotencia, que la línea sigue con sus `veces`. No detecta: asistentes ni pantalla.
3. `revisarPlazos(): GrupoDePlazos[]`: en 001d llena `avisos` con un `AvisoPlazo` `{ id, tipo: 'no quedó bien', tareaId, texto }` a las 72 horas corridas del "no" que devolvió la tarea, una sola vez. **Una sola fuente de verdad:** `revisarPlazos` mira solo `avisoNo` (existe, `salio` es falso, la tarea está Asignada y `ahora >= venceEn`); no mira el rojo ni `plazo`. `programar` y `marcarHecha` borran `avisoNo` (si no, serían mutantes equivalentes); `noQuedoBien` siempre asigna un `avisoNo` nuevo y completo (`venceEn`, `nombre`, `salio: false`), nunca con `??=`. **Orden:** el bloque de `avisoNo` va antes del `if (!plazo || !vencido) continue` del bucle, porque reasignar deja `plazo` vacío. El proveedor del texto es el vigente cuando sale el aviso (reasignada a "Plomería Caicedo", dice "Plomería Caicedo"; `toBe` del texto completo). **Invariante:** con `avisoNo` pendiente la tarea está Asignada, así que no hay cierre a 48 horas que se cruce. El tipo del aviso ya admite `'no quedó bien'` (`AvisoPlazo.tipo: MotivoRojo` en `tipos.ts`). Los cinco campos del grupo no cambian. Detecta: borde 9:59 / 10:00, sin repetir, cancelación por fecha o por Hecha, no cancelación por reasignar, que un "no" posterior no reinicia, ningún recordatorio al proveedor. No detecta: horario silencioso (001c) ni envío.
4. `tareasDe(administradorId, conjuntoId?)`: devuelve los campos que 001b ya dejó vacíos: `tambienPreguntaron: LineaDePregunta[]` (`telefono`, `nombre?`, `veces`, `ultimaVez`, `esperaDesde?`), `residenteEsperaRespuesta: boolean`, `respuestasDeLaRonda: RespuestaDeLaRonda[]` (`telefono`, `nombre`, `quedoBien`, `comentario?`, `cuando`) y `noTrasElCierre: NoTrasElCierre[]` (`telefono`, `nombre`, `veces`, `ultimaVez`). Todas las fechas de estos campos son `string` ISO en UTC (`new Date(ms).toISOString()`; decisión 7). Detecta: lo anotado y que las copias son profundas. No detecta: cómo lo pinta una pantalla.

Aserciones cerradas de 001a y 001b: comprobadas contra el código y las pruebas actuales.
- `toEqual({})` sobre `responderArreglo` (líneas 407, 408, 490 a 492, 502, 1332) y `Object.keys(resultado)` igual a `['aviso']` (línea 476): siguen valiendo, porque 001d solo devuelve `{}` o `{ aviso }`. La excepción es la línea 494 ya dicha.
- `Object.keys(tarea).sort()` de la forma final de la tarea (líneas 810 a 825) y `Object.keys(grupo)` (línea 1215): valen si el campo interno nuevo (`avisoNo`, ver archivos) se saca en la desestructuración de `copia()` junto a `plazo`, `hechaEn` y `cierreSinInformar`, y si `residenteEsperaRespuesta` se calcula en `copia()`. Si no, esas dos pruebas se caen.
- Las pruebas de 001b que dejan pasar 72 horas sin cambiar nada tras un "no" (líneas 950 a 954, 1068 a 1076, 1189 a 1190, 1282, 1294) tienen su última revisión antes de las 72 horas del "no"; siguen valiendo. El recorrido de 001b (`despues` el domingo 13 a las 8:00, "no" del jueves 10 a las 8:00) llega justo a las 72 horas: ahora `avisos` trae el aviso "no quedó bien", pero esa prueba solo mira `cierres` y los `recordatorios` a Rengifo, que siguen vacíos. Sin cambio, pero el implementador lo vuelve a correr.

### 4. Prueba de recorrido (extremo a extremo)

Vitest en `tests/recorrido/ciclo-tarea-operativa.test.ts`, solo por la interfaz pública y el reloj falso (no hay servidor; ADR 0002). Se agrega un `describe('Recorrido 001d: ...')`. Sin horario silencioso.

- **Camino principal.** Gloria asigna la fuga de Torre 2 con un toque, con las horas de `hechaElMiercoles` (asignada el miércoles 9 a las 14:00, Hecha a las 15:00; salen dos preguntas, Marta y Jairo). Marta dice que no el jueves 10 a las 10:00 con "Sigue goteando por la unión del tubo" y el aviso a Gloria trae ese texto entre comillas. Pedro pregunta tres veces (jueves 10 a las 11:00, 11:30 y viernes 11 a las 8:00); la consulta de Gloria muestra "residente espera respuesta", con 3 veces y esperando desde las 11:00 del jueves. Gloria toca "Ya le respondí" y la señal se va. Sin fecha nueva, el domingo 13 a las 9:59 `revisarPlazos` no trae nada y a las 10:00 trae un aviso "no quedó bien" con "Marta" y "Torre 2"; el lunes 14 no lo repite; nada sale para Plomería Rengifo.
- **Caso que falla.** Con la tarea Cerrada porque Marta dijo que sí, Jairo dice "no" tres veces y Gloria recibe un solo aviso (la tarea anota 3 veces). Pedro preguntó antes sobre otra tarea de Gloria; Hernán toca "Ya le respondí" por Pedro sobre esa tarea y recibe `NoEncontrado`, y Pedro sigue esperando respuesta con las mismas `veces` y `esperaDesde` (control positivo: Gloria sí puede tocarlo y la señal se va).

### 5. Archivos

- `src/tareas-operativas/tareas-operativas.ts`: `responderArreglo` con el quinto parámetro y las anotaciones, `yaLeRespondi`, el aviso de 72 horas en `revisarPlazos`, el texto con comillas en `aviso()` y `noQuedoBien()`, y un campo interno nuevo `avisoNo?: { venceEn: number; nombre: string; salio: boolean }` en `TareaInterna` (marca explícita, separada de `plazo`, porque reasignar pone `plazo` en `undefined` y el aviso de 3 días tiene que sobrevivir). `copia()` lo saca. `programar` y `marcarHecha` lo borran; `asignar` no lo toca.
- `src/tareas-operativas/reglas.ts`: `HORAS_PARA_RECORDAR_UN_NO = 72`.
- `src/tareas-operativas/tipos.ts`: solo `ExtraDeRespuesta`. `LineaDePregunta`, `RespuestaDeLaRonda`, `NoTrasElCierre` y el tipo de aviso ya existen desde 001b: no hace falta crearlos (la ficha madre decía que 001d los agregaba; choque menor, ya resuelto en el código).
- `src/tareas-operativas/tareas-operativas.test.ts`: solo la edición de la línea 494 (ver sección 2). Las pruebas nuevas van en un archivo propio, `src/tareas-operativas/residentes.test.ts`, para no engordar el de 1300 líneas ni chocar con la 001c.
- `tests/apoyo/escenas-de-plazos.ts`: helpers `hechaElMiercoles` y `devueltaPorUnNo` exportados (hoy son locales de `tareas-operativas.test.ts`; se copian, no se mueven, para no tocar pruebas de la 001b).
- `tests/recorrido/ciclo-tarea-operativa.test.ts`: el recorrido de 001d.
- `stryker.config.json`: **no cambia.** `tareas-operativas.ts` y `reglas.ts` ya están en `mutate`; no hay archivos nuevos de producción. Como los textos son cadenas, una de las pruebas del aviso de 3 días compara el texto completo con `toBe`, para que Stryker no sobreviva a una mutación de cadena.
- Ficha 001 madre: solo su línea de Estado (la sesión principal).

### 6. Supuestos

- Reglas 8 (avisos con lo que escribió la persona, 3 días, un aviso por persona sobre una Cerrada) y 10 (anotado, "residente espera respuesta", "Ya le respondí", nunca cambia el estado ni genera avisos) están firmes. De la regla 10, el mensaje automático a quien escribe (una sola vez) es de la ficha 100 y aquí no se implementa. La advertencia general de mensajes sin responder (`esperaDesde`) es de otra ficha; aquí solo existe el dato.
- Ningún escenario de 001d depende de reglas marcadas [Pendiente] o [Por verificar]: las de "Tareas operativas" (fotos al proveedor, regla 5; qué pasa al convertir en obra, regla 6) no se tocan.
- 001d se hace sobre la 001b, sin la 001c: hasta que exista la 001c, el aviso de 3 días puede salir de noche. Se declara como ventana entre 001d y 001c (igual que la de 001b y 001d).
- `revisarPlazos` sigue sin recibir quién lo llama; ningún mensaje tiene confirmación de envío (deuda aceptada de la ficha madre).
- Una "ronda" empieza al marcar Hecha (ficha madre).
- Quien reportó por primera vez después de haber preguntado: ver decisión 8.
- Dependen de decisiones de negocio por confirmar (no de reglas pendientes): proveedor vigente en el aviso de 3 días (decisión 15), `trim()` del comentario (decisión 16) y nombre del reporte en las listas (decisión 17).

### Decisiones por confirmar

La persona pidió trabajar sin que se le pregunte. Cada punto trae la opción escogida y por qué; el revisor las lee y la persona puede cambiarlas.

1. **Marcar Hecha otra vez limpia `respuestasDeLaRonda` y borra `avisoNo`; no toca `tambienPreguntaron` ni `noTrasElCierre`.** Una ronda empieza al marcar Hecha (ficha madre), así que lo de la ronda anterior no puede confundirse con la nueva. `tambienPreguntaron` sigue hasta que el administrador toque "Ya le respondí" (lo pide la regla 10). `noTrasElCierre` no puede cambiar: una Cerrada rechaza `marcarHecha`.
2. **El comentario sí se guarda, pero solo donde hay campo**: en `respuestasDeLaRonda.comentario` cuando la respuesta de quien reportó se anota (no la del "no" que devolvió la tarea, que consta en el aviso), y siempre en el texto del aviso. No se guarda en `tambienPreguntaron` ni en `noTrasElCierre` (no tienen ese campo en los tipos de 001b). Evita cambiar tipos ya cerrados.
3. **Texto del aviso de 3 días:** `"${elDano} sigue sin fecha de visita desde que ${nombre} dijo que no quedó bien. Registre una fecha con ${proveedor} o cambie de proveedor."`, por ejemplo "Fuga en el baño comunal, Torre 2, Los Almendros sigue sin fecha de visita desde que Marta dijo que no quedó bien. Registre una fecha con Plomería Rengifo o cambie de proveedor." Nombra a quien dijo que no y la zona (lo pide el escenario), usa `elDano` como todos los avisos, y le dice qué hacer. El ejemplo "La fuga de Torre 2…" de la ficha madre es solo un ejemplo. Se fija con `toBe` en una prueba.
4. **`yaLeRespondi` normaliza el teléfono, y uno que no normaliza es "no encontrado", no dato inválido.** Para el administrador todo "no figura" es el mismo error y no se filtra por qué. Con teléfono sin normalizar (`"300 999 0000"`) funciona igual.
5. **`responderArreglo` con un teléfono que no se puede normalizar sigue devolviendo `{}` sin anotar ni lanzar error**, como hoy (001a). No hay clave para anotarlo y cambiarlo rompería la aserción cerrada de 001a.
6. **El primer "no" de quien reportó sobre una Cerrada también cuenta en `noTrasElCierre`** (`veces: 1`, con aviso); el segundo y siguientes suben `veces` y `ultimaVez` sin aviso. Es lo que pide el escenario ("3 veces" después de tres "no"). El "sí" sobre una Cerrada sigue ignorándose y no se anota.
7. **Formato de `ultimaVez`, `esperaDesde` y `cuando`: ISO 8601 en UTC** (`new Date(ms).toISOString()`). Sin métodos locales de `Date` (regla de la revisión) y las pruebas comparan con `new Date(cali(10, '09:00')).toISOString()`. La pantalla lo convierte a Cali.
8. **Quien preguntó sin reportar y después reporta una fuga duplicada sobre una Hecha** pasa a ser quien reportó (su reporte se suma y cuenta como "no") y su línea de `tambienPreguntaron` se queda como está, incluida su espera. Es un caso raro; borrar su historial sería peor. El administrador la quita con "Ya le respondí".
9. **Con comentario, el aviso queda así:** `"${nombre} dice que no quedó bien el arreglo: ${elDano}. Escribió: \"${comentario}\". ${queHacer}"` (el comentario ya con `trim()`, decisión 16). Sin comentario, igual que hoy. Para un reporte duplicado, el comentario es la descripción nueva del reporte (no hay otro campo). Conserva las frases de 001a que las pruebas actuales buscan con `toContain`.
10. **Quien escribe sin haber reportado se anota en cualquier estado** (Reportada, Asignada, Programada, Hecha, Cerrada), con "sí" o con "no" (`quedoBien` no importa), una línea por teléfono normalizado. `nombre` es el de `extra.nombre` si llega, y si en un mensaje posterior no llega se conserva el anterior.
11. **`residenteEsperaRespuesta` se calcula en `copia()`** (hay alguna línea con `esperaDesde`) y no se guarda aparte, para que nunca se desincronice de las líneas.
12. **Un reporte duplicado que cae sobre una Asignada devuelta por un "no" no se anota en `respuestasDeLaRonda`.** Es un reporte, no una respuesta; solo se suma a la tarea (así es hoy). Solo `responderArreglo` anota.
13. **El recordatorio de 3 días lo cancelan `programar` y `marcarHecha`, no `asignar`.** `avisoNo` es una marca aparte de `plazo` y la única que mira `revisarPlazos`. `noQuedoBien` la reescribe completa en cada "no" que devuelve la tarea (otra ronda reinicia los 72 horas; un "no" posterior de otra persona sobre la Asignada no la toca). El `nombre` del aviso es el de quien dijo el "no" que devolvió la tarea. Una prueba cubre "no" → fecha → Hecha otra vez → "no" de Jairo: el aviso sale a las 72 horas del segundo "no" y nombra a Jairo.
14. **Un "no" cuenta para anotar solo si la tarea está Asignada y en rojo por "no quedó bien"**; una Asignada que nunca fue Hecha sigue ignorando a quien reportó (mantiene valiendo las aserciones `toEqual(antes)` de 001a). Con la excepción dicha de la línea 494.
15. **El aviso de 3 días nombra al proveedor vigente cuando sale**, no al que estaba cuando el "no" devolvió la tarea. Si el administrador reasigna a "Plomería Caicedo", el aviso dice "Plomería Caicedo" porque es a quien hay que pedirle la fecha. Decisión de negocio: la persona confirma.
16. **El comentario del residente se guarda y se muestra con `trim()`** (`"  Hoy volvió  "` queda `Hoy volvió`); un texto de solo espacios cuenta como ausente. Sin tope de longitud ni escape de comillas (deuda para la ficha de WhatsApp). La persona confirma el `trim()`.
17. **El nombre en `noTrasElCierre` y `respuestasDeLaRonda` es el del reporte** (el que dejó quien reportó), no `extra.nombre`; `extra.nombre` solo se usa para quien no reportó (decisión 10). La persona confirma que así lo quiere ver en la lista.

### Duda adversaria del plan, ciclo 1 (2026-12-10, subagente con contexto limpio en Sonnet)

Resumen de los 8 cambios obligatorios que encontró, y lo que decidió la sesión principal (se aceptan todos):
1. Borrar `avisoNo` en `programar` y `marcarHecha` sería un mutante equivalente si `revisarPlazos` además mira el rojo. **Decisión:** una sola fuente de verdad. `revisarPlazos` mira solo `avisoNo` (existe, no salió, tarea Asignada, ahora >= vence); `programar` y `marcarHecha` lo borran; `noQuedoBien` siempre asigna un `avisoNo` nuevo y completo (no `??=`).
2. Orden de chequeos. **Decisión:** en `revisarPlazos` el bloque de `avisoNo` va antes del `if (!plazo || !vencido) continue`, porque reasignar deja `plazo` vacío. En `responderArreglo`: estado efectivo → buscar por conjunto → normalizar teléfono (si no normaliza, `{}` sin anotar) → ¿reportó? Si no: anotar en `tambienPreguntaron` en cualquier estado y devolver `{}`. Si sí: Cerrada con "no" (primer "no" de esa persona: aviso y `noTrasElCierre`; siguientes: solo contador), Hecha (tabla de 001a), Asignada en rojo "no quedó bien" (anotar en `respuestasDeLaRonda`), el resto `{}`. "Misma persona" es el teléfono normalizado en las tres listas.
3. **Decisión:** el proveedor del aviso de 3 días es el vigente cuando sale el aviso. La tarea reasignada a "Plomería Caicedo" se prueba con `toBe` del texto completo.
4. **Decisión:** `toBe` del texto completo del aviso con comentario en los tres casos (respuesta, reporte duplicado y Cerrada). El comentario se guarda con `trim()`, con prueba de `"  Hoy volvió  "`.
5. **Decisión:** los escenarios de bloqueo empiezan con un control positivo (Pedro por `almendros-gloria` sí queda con 1 vez) y luego `toThrow(NoEncontrado)`; tras cada intento ajeno de "Ya le respondí", la línea de Pedro conserva `veces` y `esperaDesde`. Se agrega el caso de teléfono que no se normaliza (`"abc"`).
6. **Decisión:** se sigue la ficha madre. El primer "no" (el que devolvió la tarea) NO se anota en `respuestasDeLaRonda`: ya está en el rojo, en el aviso y en `avisoNo`. Se anotan las respuestas que llegan después. El escenario afirma la lista completa con `toEqual`. Una repetición de la misma persona reemplaza `quedoBien`, `comentario` y `cuando` sin duplicar ni mover la posición. Se quita la decisión 7 del planificador.
7. **Decisión:** en la ficha madre, el escenario "el recordatorio de 3 días de noche espera a las 7:00" pasa a [001c] y el conteo de 001c sube a 13 y el de 001d baja a 10.
8. **Decisión:** invariante escrita: con `avisoNo` pendiente la tarea está Asignada, así que no hay cierre a 48 horas. Se agrega prueba: "no" → fecha → Hecha otra vez → "no" de Jairo; el aviso sale a las 72 h del segundo "no" y nombra a Jairo.

Menores aceptados: el nombre en `noTrasElCierre` y `respuestasDeLaRonda` es el del reporte; sin tope de longitud ni escape de comillas en comentarios (deuda para la ficha de WhatsApp); la edición de la prueba de 001a en la línea 494 va con forma exacta (desestructurar `tambienPreguntaron` y `residenteEsperaRespuesta` y comparar el resto con `toEqual`); toda prueba de "no pasa nada" va junto a una aserción positiva.

No hace falta un segundo ciclo: los cambios cierran ambigüedades y no cambian el alcance.

### Lo que se necesita

Nada. Sin comandos nuevos, servicios, accesos ni paquetes.

### Orden de trabajo para el implementador

TDD: cada prueba se escribe, se corre con `npm test -- src/tareas-operativas` y se ve fallar por la aserción (`expected … to be …`), no por un import o una función que no existe; antes de cada bloque se crea lo mínimo para compilar. Al final de cada bloque, el módulo entero en verde (también el recorrido de 001a y 001b). Las pruebas nuevas van en `src/tareas-operativas/residentes.test.ts`. Las que pasen de entrada (marcadas abajo) se rompen a mano y se anota en `## Implementación`.

0. Línea base: `npm test` y `npm run typecheck` en verde. Agregar `hechaElMiercoles` y `devueltaPorUnNo` a `tests/apoyo/escenas-de-plazos.ts`.
1. Firma: `ExtraDeRespuesta` en `tipos.ts`, `responderArreglo` con el quinto parámetro (sin usarlo) y `yaLeRespondi` que devuelve la tarea sin cambiar nada. Typecheck en verde.
2. Anotar a quien no reportó, siguiendo el orden de chequeos de la sección 3 (seam 1): "quien no reportó queda anotado…" y "…sobre una Cerrada también queda anotado" (rojo: `expected [] to have a length of 1`). Luego editar la línea 494 de la prueba de 001a con la forma exacta de la sección 2 (`sinAnotar` + aserción positiva de Pedro con 2 veces y 1 vez) y confirmar que la suite sigue verde. "lo anotado no cruza conjuntos…" empieza con su control positivo (Pedro por `almendros-gloria` queda con `veces` 1); la parte de "no encontrado" pasa de entrada (la cubre `buscar` de 001a): romper a mano la comprobación de conjunto; la parte de la copia se ve en rojo si `copia()` no clona. Probar también el teléfono "abc" (`{}`, sin anotar).
3. "Ya le respondí": "la tarea muestra residente espera respuesta…" (con los ajustes de horas y cinco días) y "Ya le respondí sobre una tarea ajena…" (control positivo primero, luego los cinco intentos con `toThrow(NoEncontrado)` y la línea de Pedro intacta). Mirar que "ajena" falle primero por `expected function to throw`.
4. Ronda después de un "no": "después de un 'no', lo que dice otra persona…" (la lista completa con `toEqual`, sin el "no" de Marta que devolvió la tarea; la repetición reemplaza sin mover) y, en `marcarHecha`, que la ronda nueva empiece sin `respuestasDeLaRonda`. Un "sí" sobre la Asignada en rojo no cierra. La prueba "siguiente ronda sin pregunta para Pedro" del escenario 1 pasa de entrada (la cubre "se vuelve a preguntar en cada ronda de Hecha" de 001a): romper `marcarHecha` para que también pregunte a `tambienPreguntaron`.
5. Un aviso por persona sobre una Cerrada: "un solo aviso por persona…" y que el "no" repetido no repita el aviso. Verificar que "un 'no' después del cierre avisa" de 001a sigue verde.
6. Texto del residente: "el aviso lleva lo que escribió el residente" en sus tres rutas (respuesta, reporte duplicado y Cerrada) con `toBe` del texto completo en cada una, el caso `"  Hoy volvió  "` (trim) y el caso sin texto o con espacios (sin comillas, `toBe` del texto de 001a).
7. Recordatorio de 3 días: `HORAS_PARA_RECORDAR_UN_NO` y `avisoNo` (en `noQuedoBien`, siempre asignado completo; borrado en `programar` y `marcarHecha`; fuera de `copia`; `revisarPlazos` lo mira solo a él, antes del `if (!plazo || !vencido) continue`). Pruebas: "sin fecha nueva a los 3 días…" (rojo con 9:59 y 10:00, `toBe` del texto), la prueba adicional del segundo "no" tras otra ronda, y "se cancela con una fecha o con Hecha, pero no con reasignar" (el aviso de la tercera con `toBe` del texto que nombra "Plomería Caicedo"). Volver a correr toda la suite: las 5 pruebas de 001b que esperan `revisarPlazos()` vacío después de un "no" y las dos de forma final deben seguir verdes.
8. Recorrido de 001d (camino principal y caso que falla), suite completa, `npm run typecheck` y `npm run mutation -- --mutate src/tareas-operativas/tareas-operativas.ts` (y `reglas.ts`); si sobreviven mutantes, agregar el escenario que los mata, no bajar el umbral.

### Aprobación del plan (2026-12-10)

Aprobado por la sesión principal en nombre de Yeiner, que pidió trabajar en autónomo ("autorespóndete todo lo recomendable y comienza el ciclo, no me preguntes nada"). Las "Decisiones por confirmar" quedan para que Yeiner, David o Maria las revisen en el PR. Seams aprobados tal como están en la sección 3. "Lo que se necesita": nada.

## Implementación

Base: 537 pruebas en verde y typecheck limpio antes de empezar. Final: `npm test` 560 pruebas en 19 archivos, `npm run typecheck` limpio. Mutación de `tareas-operativas.ts`: **95,91 %** (umbral 80 %); `reglas.ts` sin sobrevivientes nuevos.

### Qué hice por bloque

0. `tests/apoyo/escenas-de-residentes.ts` (archivo nuevo): `hechaElMiercoles` y `devueltaPorUnNo`.
1. `ExtraDeRespuesta` en `tipos.ts`, quinto parámetro de `responderArreglo` y `yaLeRespondi` vacío.
2. Anotar a quien no reportó en `tambienPreguntaron` (`veces`, `ultimaVez`, `esperaDesde`, `nombre` conservado), `residenteEsperaRespuesta` calculado en `copia()`. Edité la prueba de 001a (línea 494, forma exacta del plan).
3. `yaLeRespondi`: borra `esperaDesde`, "no encontrado" si la tarea es ajena, el teléfono no normaliza o no figura.
4. `respuestasDeLaRonda`: una línea por persona, repetir reemplaza sin mover; `marcarHecha` la vacía.
5. Cerrada: primer "no" de cada persona da aviso y crea su línea en `noTrasElCierre`; los siguientes solo cuentan.
6. Comentario con `trim()` en el aviso (respuesta, reporte duplicado con su descripción, Cerrada).
7. `HORAS_PARA_RECORDAR_UN_NO = 72`, `avisoNo` interno (reescrito completo en cada "no", borrado en `programar`, fuera de `copia`), aviso en `revisarPlazos` antes del `continue` de `plazo`.

### Rojo y verde (pruebas en `src/tareas-operativas/residentes.test.ts` salvo la de 001a)

| Escenario | Rojo (mensaje) | Verde |
| --- | --- | --- |
| quien no reportó queda anotado con veces y última vez | `expected [] to have a length of 1 but got +0` | sí |
| 001a "quien no reportó no cambia la tarea" (editada, parte positiva) | `expected false to be true` (residenteEsperaRespuesta) | sí |
| quien escribe sobre una Cerrada también queda anotado | pasó de entrada (cubierta por la anterior); rota a mano (no anotar si Cerrada): `expected [] to match object [ { telefono: '+573009990000', …(1) } ]` | sí |
| lo anotado no cruza conjuntos ni se altera desde afuera | pasó de entrada; rota a mano: comprobación de conjunto quitada `expected function to throw an error, but it didn't`; sin `structuredClone` en `copia`: `expected [ { …(4) }, { …(3) } ] to deeply equal [ { telefono: '+573009990000', …(3) } ]` | sí |
| teléfono "abc" no se anota ni lanza | pasó de entrada; rota a mano (normalizar a un valor cualquiera): `expected [ { …(4) }, …(1) ] to match object [ { telefono: '+573009990000', …(1) } ]` | sí |
| la tarea muestra "residente espera respuesta" hasta "Ya le respondí" | `expected true to be false` | sí |
| "Ya le respondí" ajeno / que no preguntó (cinco intentos) | pasó de entrada (la cubre `buscar` y la línea); rota a mano: sin chequeo de administrador, sin `throw` si no hay línea, sin normalizar: `expected function to throw an error, but it didn't` | sí |
| otra persona que reportó después de un "no" queda anotada | `expected [] to deeply equal [ { telefono: '+573004445566', …(3) } ]` | sí |
| repetir: Marta al final, Jairo reemplaza sin moverse (con comentario) | `expected [ { …(4) }, { …(4) } ] to deeply equal [ { …(5) }, { …(4) } ]` | sí |
| marcar Hecha otra vez empieza la ronda sin lo anotado | `expected [ { telefono: '+573004445566', …(3) } ] to deeply equal []` | sí |
| un "sí" después de un "no" se anota y no cierra | pasó de entrada (misma ruta); rota a mano (`quedoBien: false` fijo): `expected [ { telefono: '+573004445566', …(3) } ] to deeply equal [ { telefono: '+573004445566', …(3) } ]`; con `&& !quedoBien`: `expected [] to deeply equal [ { telefono: '+573004445566', …(3) } ]` | sí |
| siguiente ronda sin pregunta para quien no reportó | pasó de entrada (001a); rota a mano (preguntar también a `tambienPreguntaron`): `expected [ '+573001112233', …(2) ] to deeply equal [ '+573001112233', '+573004445566' ]` | sí |
| un solo aviso por persona sobre una Cerrada | `expected [ { aviso: { …(4) } }, …(1) ] to deeply equal [ {}, {} ]` | sí |
| aviso con lo que escribió el residente (respuesta) | `Expected: "…Escribió: "Sigue goteando por la unión del tubo". Hable con…"  Received: "…Los Almendros. Hable con Plomería Rengifo y registre una fecha nueva."` | sí |
| aviso con comentario, reporte duplicado | `Received: "Jairo dice que no quedó bien el arreglo: … Portería, Los Almendros. Hable con Plomería Rengifo …"` (sin comillas) | sí |
| aviso con comentario, Cerrada | `Received: "Jairo dice … Torre 3, Los Almendros. La tarea ya estaba cerrada; …"` (sin comillas) | sí |
| sin texto o solo espacios: sin comillas | pasó de entrada (cubierta por la ruta sin comentario); rota a mano: sin `trim()`: 3 fallas de `toBe`/`toEqual`; comillas siempre: `expected 'Marta dice que no quedó bien el arreg…' to be …` | sí |
| el nombre que llega se guarda y se conserva | `expected undefined to be 'Pedro'` | sí |
| sin fecha nueva a los 3 días de un "no", un solo recordatorio | `expected [] to have a length of 1 but got +0` | sí |
| segundo "no" tras otra ronda (con fecha) | pasó de entrada; rota a mano (no borrar `avisoNo` en `programar`): `expected [ { …(4) } ] to deeply equal []` | sí |
| "no" nuevo tras Hecha sin fecha | pasó de entrada; rota a mano (`avisoNo ??=`): `expected [ { …(4) } ] to deeply equal []` | sí |
| el recordatorio se cancela con fecha o Hecha, no con reasignar | pasó de entrada; rota a mano: `asignar` borra `avisoNo`: `expected [] to deeply equal [ Array(1) ]`; sin estado Asignada: `expected [ …(2) ] to deeply equal [ Array(1) ]`; `>` en vez de `>=` (borde 10:00): `expected [] to have a length of 1 but got +0` | sí |
| fecha y luego reasignar no deja avisar | pasó de entrada; rota a mano (`programar` sin borrar `avisoNo`): `expected [ { …(4) } ] to deeply equal []` | sí |
| (añadidas tras mutación) líneas por teléfono, extra sin nombre, Asignada nunca Hecha, `yaLeRespondi` pone al día, sin propiedad `comentario` vacía | pasaron de entrada; cada una mata un sobreviviente de Stryker en 248, 253, 268, 271 y 286 | sí |

### Archivos tocados

- `src/tareas-operativas/tareas-operativas.ts`, `reglas.ts`, `tipos.ts`.
- `src/tareas-operativas/residentes.test.ts` (nuevo).
- `src/tareas-operativas/tareas-operativas.test.ts`: solo la prueba de 001a "quien no reportó no cambia la tarea" (forma del plan).
- `tests/apoyo/escenas-de-residentes.ts` (nuevo).

### Desviaciones del plan

1. Los helpers `hechaElMiercoles` y `devueltaPorUnNo` van en `tests/apoyo/escenas-de-residentes.ts` (nuevo), no en `escenas-de-plazos.ts`: la orden fue tocar `tests/apoyo/` solo con archivos nuevos.
2. No agregué el recorrido de 001d a `tests/recorrido/`: la orden dice que es del probador. Falta el camino principal y el caso que falla de la sección 4.
3. `marcarHecha` no borra `avisoNo` (el plan decía que sí): sería código muerto. Una tarea Hecha no está Asignada, así que `revisarPlazos` no la mira, y un "no" posterior reescribe `avisoNo` completo. Sí lo borra `programar` (lo cubre la prueba de "fecha y luego reasignar").
4. En `responderArreglo` quité la condición `tarea.estado === 'Asignada'` del chequeo de la ronda: "rojo por 'no quedó bien'" solo existe en Asignada (lo pone `noQuedoBien`; lo quitan `programar` y `marcarHecha`). Con ella quedaba un mutante equivalente.
5. Pruebas añadidas fuera de los 10 escenarios: el nombre de quien no reportó, un "no" nuevo tras Hecha sin fecha, fecha y luego reasignar, y las de los sobrevivientes de Stryker.

## Revisión

### Revisión de 001d, primera vuelta (2026-12-10, subagente revisor con contexto limpio; `claude -p` no tiene sesión en el contenedor en la nube)

Resultado: aprobada (sin bloqueantes)

Verificado por mí: `npm test` 560 pruebas en verde, `npm run typecheck` limpio, `npm run mutation -- --mutate src/tareas-operativas/tareas-operativas.ts` da 95,91 % (445 muertos, 19 vivos), igual que lo declarado. Leí el diff completo de `src/`, `residentes.test.ts` y `tests/apoyo/escenas-de-residentes.ts`. La sección `## Implementación` la leí al final, como pide la skill.

Bloqueantes
- Ninguno. No encontré un bug concreto ni una regla o ADR roto: `yaLeRespondi` usa `buscar` con el administrador, `responderArreglo` usa `buscar` con el conjunto, así que lo anotado no cruza conjuntos ni administradores (ADR 0001); nada se envía ni se aprueba sin toque humano (solo se devuelven avisos); la tabla de rojo y verde existe y los escenarios que pasaron de entrada dicen cómo se rompieron a mano.

Menores
- Falta el recorrido de 001d (sección 4 del plan, paso 8 del orden de trabajo): el implementador lo dejó para el probador (desviación 2). Está bien solo si la fase de Prueba lo escribe en `tests/recorrido/ciclo-tarea-operativa.test.ts` (camino principal y caso que falla); no se puede cerrar la 001d sin él.
- `tareas-operativas.ts:225-232` (`marcarHecha`) no borra `avisoNo`, contra el plan (sección 3, seam 3, y decisión 13). Hoy es inofensivo: `revisarPlazos` exige estado Asignada y `noQuedoBien` reescribe `avisoNo` completo. Pero el dato queda sucio en una tarea Hecha/Cerrada y la seguridad depende de que nadie vuelva a Asignada sin pasar por `noQuedoBien` (`asignar` solo vale desde Reportada, Asignada y Programada, así que hoy es cierto). La ficha debe corregir el plan o la decisión 13 para que diga lo que hace el código.
- `tareas-operativas.ts:247-258`: una persona que escribe sin haber reportado crea una línea por cada teléfono distinto, sin tope. Quien conozca el id de la tarea y el conjunto puede llenar `tambienPreguntaron`. Hoy no hay entrada pública (no hay servidor), pero la ficha de WhatsApp debe validar el origen del mensaje y poner un tope.
- El comentario de quien no reportó se descarta sin avisar (`extra.comentario` no tiene dónde guardarse; decisión 2). Está documentado, pero en el escenario "cada teléfono tiene su propia línea" se pasa `comentario: 'Hola'` y la prueba no deja claro que se pierde a propósito.
- Comillas del residente sin escapar (`aviso()`, línea 98): un comentario con `"` rompe la lectura del aviso. Es deuda ya aceptada en la decisión 16; debe seguir en la ficha de WhatsApp.
- La ficha: las líneas 244 a 248 tienen la sección "Aprobación del plan" metida dentro de la línea del orden de trabajo (entre acentos graves), y el paso "Orden de trabajo" queda partido. Conviene ordenarlo antes del cierre.
- Estilo: en `residentes.test.ts` el auxiliar `motivosDe` está declarado al final del archivo pero lo usa una prueba anterior (funciona porque se llama después; se lee mal).
- Las cinco pruebas "añadidas tras mutación" dicen "pasaron de entrada" y como evidencia de rojo citan el mutante de Stryker que matan; es aceptable porque nombran la línea, pero no traen el mensaje de la falla.
- La ficha pide revisión en sesión aparte con `claude -p --agent revisor` por `Toca plata o permisos: sí`; aquí se hizo con el subagente `revisor` de contexto limpio por no haber sesión en el contenedor (decisión 5 de la sesión principal). Lo dejo dicho: la independencia es la de contexto limpio, no la de proceso aparte.

Escenarios sin prueba
- Ninguno de los 10. Cada uno tiene prueba en `src/tareas-operativas/residentes.test.ts` (o la editada de 001a, línea 494). Lo único sin cubrir es el recorrido de extremo a extremo (menor 1).

## Prueba

### Prueba de 001d (2026-12-10, probador, Node v24)

Resultado: en verde

- Typecheck: `npm run typecheck` limpio. Suite: `npm test` 562 pruebas pasan, 0 fallan, 19 archivos (560 del implementador + las 2 del recorrido de 001d).
- Extremo a extremo (`tests/recorrido/ciclo-tarea-operativa.test.ts`, `describe('Recorrido 001d ...')`, sin tocar los de 001a y 001b, sin horario silencioso): camino principal pasa (Marta dice que no con su texto entre comillas; Pedro pregunta 3 veces, 1.ª a las 11:00 del jueves; "Ya le respondí" quita la señal; domingo 13 a las 9:59 nada, a las 10:00 un aviso "no quedó bien" con "Marta" y "Torre 2"; lunes 14 no repite; nada para Rengifo). Caso que falla pasa (Cerrada: Jairo dice no 3 veces, un solo aviso, `noTrasElCierre` con 3 veces; Hernán recibe `NoEncontrado` y Pedro sigue esperando con las mismas `veces` y `esperaDesde`; control positivo con Gloria).
- Rojo del recorrido (pasó de entrada, así que lo rompí a mano y restauré; `diff` contra el original sin diferencias): (1) el repetido sobre Cerrada también avisa: `AssertionError: expected { aviso: { …(4) } } to deeply equal {}` (falla el caso que falla); (2) `HORAS_PARA_RECORDAR_UN_NO = 73`: `AssertionError: expected [] to have a length of 1 but got +0` (falla el camino principal). Ambos verdes otra vez tras restaurar.
- Mutación completa (`npm run mutation`): total 95,76 % (1488 muertos, 3 timeout, 64 vivos, 2 sin cobertura, umbral 80 %). `src/tareas-operativas/`: tareas-operativas.ts 95,91 %, telefono.ts 98,00 %, zona.ts 88,89 %, fechas-bogota.ts 88,89 %, validar.ts 82,61 % (carpeta 95,02 %); `reglas.ts` no aparece en la tabla (solo constantes, sin mutantes). Ningún archivo bajo 80 %; los de otros módulos están entre 91,25 % y 100 %.
- Sobrevivientes de `tareas-operativas.ts` (19): 18 son de 001a (mensajes de `DatoInvalido`/`invalida` con cadena vacía en líneas 43-60, 150-152, 193-194, 210-211, 223, y validaciones de `crearTareasOperativas` en 41, 54, 59, 69): no son de 001d, ya existían y el archivo supera el mínimo. El único cercano a 001d, línea 181 `residenteEsperaRespuesta: false` a `true`: equivalente, `copia()` recalcula el campo a partir de `esperaDesde` (decisión 11) y nunca lee el valor inicial.
- Piso de calidad: sin pruebas saltadas o borradas, sin supresiones ni umbrales bajados en lo que revisé (solo agregué pruebas; no toqué `src/`, `stryker.config.json` ni los recorridos de 001a/001b). Accesibilidad: no aplica (sin pantallas).
- Fallas para el implementador: ninguna. Notas heredadas de la revisión (no bloquean): `marcarHecha` no borra `avisoNo` (corregir plan/decisión 13), sin tope de líneas en `tambienPreguntaron` ni escape de comillas (ficha de WhatsApp).

Veredicto: en verde, estado `probado`.

## Cierre

001d cerrada el 2026-12-10. Evidencia: `npm run typecheck` limpio; `npm test` 562 pruebas en verde en 19 archivos (537 antes de empezar); `npm run mutation` completo 95,76 %, con `tareas-operativas.ts` en 95,91 % y ningún archivo de `src/tareas-operativas/` bajo 80 %. Una revisión con contexto limpio sin bloqueantes y una prueba sin fallas, con el recorrido de 001d visto en rojo dos veces.

Lo que decidió la sesión principal sobre los menores de la revisión:
- **`marcarHecha` no borra `avisoNo`** (desviación 3 del implementador). Se acepta y queda corregida la decisión del plan: lo borra solo `programar`. `revisarPlazos` solo lo manda con la tarea Asignada, y la única forma de volver a Asignada desde Hecha es un "no" nuevo, que lo reescribe completo. Si un día `asignar` vale desde Hecha, hay que borrarlo también en `marcarHecha`.
- **Sin tope de líneas en `tambienPreguntaron` ni escape de comillas** en el texto del residente: deuda para la ficha de WhatsApp, que es la que recibe mensajes reales.
- El escenario "el recordatorio de 3 días de noche espera a las 7:00" quedó en la 001c (ficha madre re-etiquetada).

Siguen: 001c (horario silencioso), 100 y 101, y que Yeiner, David o Maria confirmen las "Decisiones por confirmar" del plan.
