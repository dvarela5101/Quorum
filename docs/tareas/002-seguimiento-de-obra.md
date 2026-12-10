# 002. Seguimiento de una obra aprobada

Issue: sin issue
Toca plata o permisos: sí (plata: valor aprobado, lo cobrado y cobros adicionales; permisos: solo el administrador o su asistente marca hitos y aprueba cobros, y cada conjunto es de un solo administrador, ADR 0001)
Estado: probada (002a, 002b, 002c y unión)

## Pedido

De `docs/equipo.md`, fila de Yeiner: "Seguimiento de una obra ya aprobada: registrar proveedor elegido, valor aprobado, fecha de entrega y quién aprobó; hitos con nombre libre que solo el administrador o su asistente marca como listos; colores (amarillo si un hito se atrasa, rojo si pasa la entrega); valor aprobado frente a lo cobrado, y todo cobro adicional queda pendiente de nueva aprobación."

Spec: sección "Obras (trabajos que necesitan aprobación del consejo)" de `docs/producto/reglas-de-negocio.md`, reglas 2, 3 (solo la parte de hitos con nombre libre confirmados por el administrador), 4 (solo quién marca el hito como listo), 5 y 6. Términos de `GLOSSARY.md`.

Igual que la 001a, es un módulo en memoria con reloj inyectado, en `src/obras/`: sin WhatsApp, sin IA, sin base de datos y sin pantallas.

Fuera de alcance en esta ficha (según `docs/equipo.md`):
- Cotizaciones y cuadro comparativo (regla 1).
- Fotos por etapa (regla 7) y el reporte de avance del proveedor por WhatsApp con foto (regla 4, salvo quién marca el hito).
- La IA que propone hitos o detecta avances (reglas 3 y 4).
- Convertir una tarea operativa en obra.
- El tope, que sigue [Pendiente]: la obra existe porque el consejo ya la aprobó.

### Respuestas de la persona (Yeiner, 2026-12-10)

Preguntas que la sesión principal hizo antes de planear, con la respuesta de Yeiner tal cual y la lectura de la sesión principal:

1. **¿Cada hito tiene una fecha meta? ¿Y si no tiene?** "si, y si este no tiene una fecha, que le vayan llegando recordatorios cada cierto tiempo razonable, cada semana." Lectura: el hito puede tener fecha meta. Si no la tiene, Quorum genera un recordatorio semanal al administrador (mensaje por enviar, como en la 001) para que le ponga fecha, mientras el hito no esté listo.
2. **¿Desde cuándo cuenta un hito como atrasado?** "Desde que pasa un día despues". Lectura: un hito sin marcar se atrasa cuando termina el día de su fecha meta en hora de Cali, es decir, desde las 00:00 en Cali del día siguiente. Lo mismo para la fecha de entrega y el rojo. Sin respuesta todavía: si el rojo le gana al amarillo cuando pasan las dos cosas (supuesto del plan: sí, se muestra rojo).
3. **¿Cómo termina una obra?** "La marca el administrador, y si no tiene hitos, tambien la marca el admin." Lectura: la obra termina solo cuando el administrador (o su asistente) la marca terminada, con o sin hitos. No se cierra sola al marcar el último hito.
4. **¿Un cobro se registra con monto en pesos enteros y fecha?** "si".
5. **¿Qué es un cobro adicional?** "Un cobro adicional es un imprevisto en el desarrollo del trabajo, si aceptan sube y si lo rechazan, se marca rechazado." Lectura: el cobro adicional es un monto por un imprevisto, distinto de los cobros contra el valor aprobado. Queda pendiente de aprobación. Si se aprueba, el valor aprobado sube en ese monto. Si se rechaza, queda marcado rechazado y no cambia el valor aprobado.
6. **"Quién aprobó", ¿texto libre o lista del consejo?** "no es necesario." Lectura de la sesión principal: no hace falta una lista de miembros del consejo; "quién aprobó" es texto libre. (Si Yeiner quiso decir que no hace falta registrar quién aprobó, hay que corregirlo antes de aprobar el plan.)
7. **¿Se puede cambiar la fecha de entrega o el valor aprobado?** "Se puede cambiar y lo hace el admin". Lectura: el administrador (o su asistente) los cambia directamente, sin nueva aprobación en Quorum.
8. **¿Se pueden agregar, renombrar, quitar o desmarcar hitos?** "si".

Segunda ronda (Yeiner, 2026-12-10), sobre las preguntas del plan:
1. **Quién aprobó, ¿obligatorio?** "no, ten en cuenta que el unico que tiene acceso es el admin". Lectura: "quién aprobó" es opcional (texto libre que puede quedar vacío). Solo el administrador usa Quorum; el consejo no tiene cuenta.
2. **Cobro que pasa el valor aprobado y cobro mal digitado:** "se rechaza, se anula, sigue visible como anulado y se registra el correcto". Lectura: un cobro normal que pase el valor aprobado se rechaza; un cobro mal digitado se anula, sigue visible como anulado y se registra el correcto.
3. **Terminar con hitos sin marcar o adicionales pendientes; terminada acepta cobros y resolver adicionales pendientes:** "si, si".
Las preguntas 4 a 8 se le presentaron como opciones. Tercera ronda (Yeiner, 2026-12-10):
4. **Al aprobar un adicional, qué se anota:** "A". Solo la fecha y la hora en que el administrador lo aprobó o rechazó; no se anota quién del consejo.
5. **Atrasado:** "A". Un hito se atrasa desde las 00:00 en Cali del día siguiente a su fecha meta; si además pasó la entrega, la obra se ve en rojo (el rojo gana al amarillo).
6. **Recordatorio de hitos sin fecha:** "No pasa nada, no hay recordatorio. Si el admin decide que no tiene fechas de igual forma las puede marcar." Esto reemplaza la respuesta 1 de la primera ronda: no hay recordatorios. Un hito sin fecha meta nunca se atrasa y se puede marcar igual.
7. **Adicional aprobado:** "A". Solo sube el valor aprobado; lo cobrado sube con los cobros reales.
8. **Corte:** "A". Tres partes: 002a obra e hitos, 002b colores, 002c plata.
Además: "quiero un flujo con varios agentes trabajando" y "Al terminar, haz un commit con las decisiones que tome", en la rama propia (002-seguimiento-de-obra).

## Plan

(Reescrito el 2026-12-10 para aplicar la segunda y la tercera ronda de respuestas de Yeiner, que mandan sobre todo lo demás, y ajustado el mismo día con la duda adversaria del ciclo 2. Ya no hay recordatorios, ni "quién del consejo", ni preguntas abiertas: lo que quedaba pasó a supuestos que Yeiner puede cambiar al aprobar.)

### 1. Qué hace y qué no hace

Hace: crea el módulo `obras` en memoria, con el reloj inyectado y todo en `src/obras/`. El administrador, que es el dueño del conjunto (`administradorId`; los asistentes van en su propia ficha y el consejo no tiene cuenta):
- [002a] Registra una obra ya aprobada por el consejo: nombre libre, proveedor elegido (nombre y teléfono), valor aprobado en pesos enteros, fecha de entrega y, si quiere, quién aprobó (texto libre opcional, puede quedar vacío; si viene, se guarda sin espacios sobrantes). El valor que se registra es la **base**; el **valor aprobado es la base más los cobros adicionales aprobados** (en 002a es igual a la base). Puede cambiar la fecha de entrega y la base directamente; cada cambio deja historial (antes, después, cuándo).
- [002a] Lleva hitos con nombre libre (único dentro de la obra) y fecha meta opcional: los agrega, renombra, quita, marca listos y desmarca. Un hito sin fecha meta se marca igual que los demás.
- [002a] Marca la obra terminada, con o sin hitos, con hitos sin marcar o con adicionales pendientes. Nunca se cierra sola. Una obra Terminada no acepta cambios de hitos, fechas ni valores.
- [002b] Ve el color de la obra, calculado con el reloj al consultar: amarillo si un hito sin marcar y con fecha meta se atrasó, rojo si pasó la fecha de entrega, y el rojo gana al amarillo. Algo se atrasa desde las 00:00 en Cali del día siguiente a su fecha. Un hito sin fecha meta nunca se atrasa.
- [002c] Registra cobros (monto en pesos enteros y fecha) y ve el valor aprobado frente a lo cobrado. Un cobro normal que pase el valor aprobado se rechaza. Un cobro mal digitado se anula: sigue visible como Anulado, con fecha y hora, no cuenta en lo cobrado y se registra el correcto.
- [002c] Registra cobros adicionales (imprevistos), que quedan Pendientes. Al resolverlos solo se guarda la fecha y hora (no quién del consejo): si se aprueba, el valor aprobado sube en ese monto (no cuenta como cobrado; lo cobrado sube con los cobros reales); si se rechaza, queda Rechazado y nada cambia. Una obra Terminada todavía acepta cobros y resolver adicionales pendientes, pero no adicionales nuevos.

No hace: recordatorios de ningún tipo (se quitó todo lo semanal), cotizaciones y cuadro comparativo, fotos por etapa, reporte de avance del proveedor por WhatsApp, IA, convertir una tarea operativa en obra, el tope (sigue [Pendiente]), asistentes ni registro de quién hizo cada acción (las operaciones reciben el `administradorId` del dueño del conjunto, sin `actorId`), registro de quién del consejo aprobó un adicional, base de datos ni pantallas.

Modelo que 002a deja listo para 002b y 002c (para que no reescriban 002a): la obra trae `creadaEn`, `terminadaEn`, `valorBase`, `valorAprobado` (en 002a igual a la base) e `historial` de condiciones; cada hito trae `fechaMeta` (opcional), `listo` y `listoEn`. 002a prueba `creadaEn`, `terminadaEn` y `listoEn`. Los cobros, adicionales y colores no existen en 002a.

Corte en tres partes (respuesta 8, opción A), cada una con su ciclo completo (plan aprobado, implementación, revisión en sesión aparte porque la ficha toca plata y permisos, y prueba): **002a** obra e hitos, 28 escenarios; **002b** colores, 10; **002c** plata, 24. Total 62. El orden de los agentes está en "Flujo de agentes".

### Orden y dependencias del corte

- 002a va primero. 002b y 002c dependen de 002a y de nada más; **no dependen una de la otra** (el color no usa plata y la plata no usa el color).
- 002b y 002c **pueden ir en paralelo** sin pisarse si cada una trabaja en su propia rama o árbol de trabajo y en archivos propios (lista en la sección 5). El único traslape real son unas pocas líneas aditivas en `src/obras/obras.ts` (exportar las operaciones nuevas y sumar campos a lo que devuelve `obrasDe`) y en `src/obras/tipos.ts` (tipos nuevos); el resto va en archivos nuevos de cada parte. Quien termine segundo resuelve ese choque al unir las ramas. Si se trabaja todo en una sola carpeta de trabajo, no ir en paralelo: ir 002b y luego 002c.
- 002c además toca dos puntos de código de 002a: el cambio de valor base (que no puede dejar el valor aprobado por debajo de lo cobrado) y la regla "Terminada" (que ahora deja pasar cobros y resolver adicionales). Por eso 002a debe dejar esas reglas en `reglas.ts` en forma de tabla, no repartidas por las funciones.

### 2. Escenarios de aceptación

Datos comunes:
- Hoy es el jueves 10 de diciembre de 2026, 9:00 en Cali (`2026-12-10T09:00-05:00`). Las horas se escriben con desfase y las pruebas corren con `TZ=UTC`. **Cada escenario fija el reloj que usa**, sobre todo los de colores y plata.
- Los conjuntos y administradores son los de `tests/apoyo/datos-de-prueba.ts`: `almendros-gloria` y `lili` de Gloria; `pance` y `almendros-hernan` (mismo nombre "Los Almendros") de Hernán.
- Obra de ejemplo en almendros-gloria: "Pintura de fachada Torre 2", proveedor "Fachadas Cali" (3205556677, guardado como `+573205556677`), valor aprobado 48.000.000, entrega `2026-12-30`, aprobó "Consejo, acta del 5 de diciembre".
- Hitos de ejemplo: "Remover fachada actual" (sin fecha meta), "Preparar fachada" (meta `2026-12-18`) y "Fachada terminada" (meta `2026-12-28`).
- Reglas de errores, en todos los escenarios: "no encontrado" gana a "transición inválida" y esta gana a "dato inválido". Los errores se comparan completos (`toEqual`), el mensaje no trae ids ni el dueño. **La obra nunca se compara entera con `toEqual`**: se usa `toMatchObject` o campo por campo, para que 002b y 002c puedan agregar campos sin romper las pruebas de 002a. Los montos se validan siempre con el mismo validador (registrar, cambiar, cobrar, adicional): entero positivo, no `NaN`, `Infinity`, `-0`, `null`, texto ni número mayor que `Number.MAX_SAFE_INTEGER`; las sumas no pueden pasar ese límite. Los textos se guardan sin espacios sobrantes y miden hasta 200 caracteres.
- Cada escenario lleva su parte: [002a], [002b] o [002c]. Los esquemas cuentan como un escenario.

#### 002a. Obra e hitos (28)

Obra y condiciones (8):

```
Escenario: el administrador registra la obra aprobada por el consejo [002a]
  Dado "Los Almendros" de Gloria sin obras
  Cuando Gloria registra la obra de ejemplo
  Entonces la obra queda En curso en almendros-gloria con el proveedor "Fachadas Cali" y teléfono "+573205556677"
  Y con valor base 48000000, valor aprobado 48000000, entrega "2026-12-30", aprobada por "Consejo, acta del 5 de diciembre"
  Y con creadaEn `2026-12-10T09:00-05:00`, sin terminadaEn, sin hitos y con el historial vacío
  Y cuando Gloria registra una segunda obra, su id es distinto del de la primera

Esquema del escenario: los datos inválidos de la obra se rechazan (debe fallar) [002a]
  Dado "Los Almendros" de Gloria sin obras
  Cuando Gloria registra la obra con <dato inválido>
  Entonces se rechaza como dato inválido y no se crea ninguna obra

  Ejemplos:
    | dato inválido                                 |
    | nombre de obra "   "                          |
    | nombre de obra de 201 caracteres              |
    | proveedor con nombre "  "                     |
    | proveedor con teléfono "123"                  |
    | quién aprobó de 201 caracteres                |
    | valor aprobado 0                              |
    | valor aprobado -0                             |
    | valor aprobado -5000000                       |
    | valor aprobado 1500000.5 (no es entero)       |
    | valor aprobado NaN                            |
    | valor aprobado Infinity                       |
    | valor aprobado null                           |
    | valor aprobado "48000000" (texto)             |
    | valor aprobado 9007199254740992 (pasa el máximo seguro) |
    | fecha de entrega "30/12/2026"                 |
    | fecha de entrega "2026-02-30"                 |

Escenario: quién aprobó es opcional y se guarda sin espacios sobrantes [002a]
  Dado "Los Almendros" de Gloria sin obras
  Cuando Gloria registra la obra sin decir quién aprobó, otra con aprobadoPor "" , otra con "   " y otra con "  Consejo, acta del 5 de diciembre  "
  Entonces las tres primeras se aceptan y quedan con quién aprobó vacío
  Y la cuarta queda con "Consejo, acta del 5 de diciembre", sin espacios al inicio ni al final

Escenario: los textos se guardan sin espacios sobrantes [002a]
  Dado "Los Almendros" de Gloria sin obras
  Cuando Gloria registra una obra con nombre "  Pintura de fachada Torre 2  " y proveedor "  Fachadas Cali  " con teléfono "320 555 6677"
  Entonces la obra guarda cada texto sin espacios al inicio ni al final y el teléfono como "+573205556677"

Escenario: una fecha de entrega anterior a hoy en Cali se rechaza (debe fallar) [002a]
  Dado el reloj en el jueves 10 a las 23:00 en Cali (`2026-12-10T23:00-05:00`, ya viernes 11 en UTC)
  Cuando Gloria registra la obra con entrega "2026-12-09"
  Entonces se rechaza como dato inválido y no se crea la obra
  Y cuando la registra con entrega "2026-12-10", se acepta porque en Cali todavía es hoy

Escenario: cambiar lo que se pasó después de registrar no cambia el módulo [002a]
  Dado el objeto de proveedor y la lista de conjuntos con los que se creó el módulo y se registró la obra
  Cuando una prueba cambia el nombre del proveedor del objeto original y agrega un conjunto a la lista original
  Entonces la obra sigue con el proveedor "Fachadas Cali" y el módulo no conoce el conjunto agregado

Escenario: el administrador cambia la fecha de entrega y el valor base, y queda historial [002a]
  Dado la obra de ejemplo En curso, y el reloj el viernes 11 a las 10:00
  Cuando Gloria cambia la entrega a "2027-01-15" y el valor base a 50000000
  Entonces la obra muestra entrega "2027-01-15", valor base 50000000 y valor aprobado 50000000
  Y el historial trae dos cambios: entrega de "2026-12-30" a "2027-01-15" y valor base de 48000000 a 50000000, cada uno con `2026-12-11T10:00-05:00`
  Y no hace falta ninguna otra aprobación

Esquema del escenario: un cambio inválido de entrega o valor se rechaza y no cambia nada (debe fallar) [002a]
  Dado la obra de ejemplo En curso, y el reloj el jueves 10 a las 23:00 en Cali
  Cuando Gloria intenta cambiar <cambio>
  Entonces se rechaza como dato inválido, la obra sigue igual y el historial no cambia

  Ejemplos:
    | cambio                                   |
    | la entrega a "2026-12-09" (ayer en Cali) |
    | la entrega a "15/01/2027"                |
    | el valor base a 0                        |
    | el valor base a -0                       |
    | el valor base a 1500000.5                |
    | el valor base a NaN                      |
    | el valor base a Infinity                 |
    | el valor base a "50000000"               |
```

Hitos y quién los marca (reglas 3 y 4, parte del Pedido) (8):

```
Escenario: los hitos tienen nombre libre y fecha meta opcional, y se agregan en orden [002a]
  Dado la obra de ejemplo En curso, y el reloj el jueves 10 a las 9:00
  Cuando Gloria agrega "Remover fachada actual" sin fecha, "Preparar fachada" con meta "2026-12-18", "Fachada terminada" con meta "2026-12-28" y "Revisión inicial" con meta "2026-12-01" (ya pasada)
  Entonces la obra tiene los cuatro hitos, en ese orden, sin marcar, con ids distintos entre sí y distintos de los de otra obra
  Y el primero no tiene fecha meta y el último se acepta aunque su meta ya pasó

Esquema del escenario: un hito con datos inválidos se rechaza (debe fallar) [002a]
  Dado la obra de ejemplo En curso con el hito "Preparar fachada"
  Cuando Gloria agrega un hito con <dato inválido>
  Entonces se rechaza como dato inválido y la obra sigue con sus hitos

  Ejemplos:
    | dato inválido                                     |
    | nombre "  "                                       |
    | nombre de 201 caracteres                          |
    | nombre "preparar fachada " (repetido en la misma obra, como la zona de la 001) |
    | meta "18/12/2026"                                 |
    | meta "2026-02-30"                                 |

Escenario: el administrador marca como listo un hito sin fecha meta y otro con fecha [002a]
  Dado la obra con los tres hitos, y el reloj el viernes 11 a las 15:00
  Cuando Gloria marca "Remover fachada actual" (sin fecha meta) como listo
  Entonces el hito queda listo, con la fecha y hora en que se marcó (`2026-12-11T15:00-05:00`)
  Y los otros dos siguen sin marcar
  Y marcar "Preparar fachada" (con meta) funciona igual

Escenario: marcar otra vez un hito listo no cambia nada [002a]
  Dado "Remover fachada actual" marcado el viernes 11 a las 15:00
  Cuando Gloria lo marca otra vez el sábado 12 a las 10:00
  Entonces sigue listo, sin error, con la fecha del viernes 11 a las 15:00

Escenario: el administrador desmarca un hito [002a]
  Dado "Remover fachada actual" listo
  Cuando Gloria lo desmarca
  Entonces el hito vuelve a estar sin marcar y sin fecha de marcado, y conserva su nombre y su posición

Escenario: el administrador renombra un hito y le cambia la fecha meta [002a]
  Dado el hito "Preparar fachada" con meta "2026-12-18" y otro hito "Fachada terminada"
  Cuando Gloria lo renombra a "Preparar y lijar fachada" y le pone meta "2026-12-20"
  Entonces el hito tiene el nombre y la meta nuevos y conserva su id y su posición
  Y un nombre "  ", un nombre de 201 caracteres, el nombre "fachada terminada" (ya existe) o una meta "20/12/2026" se rechazan como dato inválido sin cambiar nada

Escenario: el administrador quita un hito [002a]
  Dado la obra con los tres hitos
  Cuando Gloria quita "Fachada terminada"
  Entonces la obra queda con dos hitos y ese ya no aparece

Esquema del escenario: un hito que no existe o es de otra obra se rechaza (debe fallar) [002a]
  Dado la obra de ejemplo con hitos y otra obra de Gloria en lili con sus propios hitos
  Cuando Gloria intenta <operación> con el id "hito-inventado", o con el id de un hito de la obra de lili usando la obra de almendros-gloria
  Entonces se rechaza con el error "no encontrado" y nada cambia

  Ejemplos:
    | operación                         |
    | marcar el hito                    |
    | desmarcar el hito                 |
    | renombrar el hito                 |
    | ponerle fecha meta al hito        |
    | quitar el hito                    |
```

Terminación (respuestas 3 de la primera ronda y 3 de la segunda) (5):

```
Escenario: marcar el último hito no termina la obra [002a]
  Dado la obra con los tres hitos y dos ya listos
  Cuando Gloria marca el tercero como listo
  Entonces los tres están listos y la obra sigue En curso

Escenario: el administrador termina una obra con todos los hitos listos [002a]
  Dado la obra con los tres hitos listos, y el reloj el miércoles 30 a las 17:00
  Cuando Gloria la marca terminada
  Entonces la obra queda Terminada, con terminadaEn `2026-12-30T17:00-05:00`

Escenario: el administrador termina una obra sin hitos [002a]
  Dado la obra de ejemplo sin hitos
  Cuando Gloria la marca terminada
  Entonces la obra queda Terminada

Escenario: se puede terminar con hitos sin marcar [002a]
  Dado la obra con tres hitos y solo uno listo
  Cuando Gloria la marca terminada
  Entonces la obra queda Terminada y los hitos siguen como estaban

Esquema del escenario: una obra Terminada no acepta cambios de hitos, fechas ni valores (debe fallar) [002a]
  Dado la obra de ejemplo Terminada, con un hito sin marcar y otro listo
  Cuando Gloria intenta <operación>
  Entonces se rechaza con un error de transición inválida que dice "Terminada"
  Y la obra sigue igual

  Ejemplos:
    | operación                                 |
    | marcarla terminada otra vez               |
    | agregar un hito                           |
    | marcar el hito sin marcar como listo      |
    | desmarcar el hito listo                   |
    | renombrar un hito                         |
    | ponerle o cambiarle la fecha meta a un hito |
    | quitar un hito                            |
    | cambiar la fecha de entrega               |
    | cambiar el valor base                     |
```

Separación por administrador, ADR 0001 (7):

```
Escenario: un administrador no registra obras en un conjunto ajeno (debe bloquearse) [002a]
  Dado "Torres de Pance", de Hernán
  Cuando Gloria registra una obra en pance
  Entonces se rechaza con el error "no encontrado" y no se crea ninguna obra
  Y cuando registra en "conjunto-inventado" recibe exactamente el mismo error (`toEqual`)

Esquema del escenario: un administrador no cambia una obra de otro (debe bloquearse) [002a]
  Dado una obra de Hernán en pance con un hito sin marcar
  Cuando Gloria intenta <operación> sobre ella
  Entonces se rechaza con el error "no encontrado" y la obra sigue igual

  Ejemplos:
    | operación                                          |
    | cambiar la entrega o el valor base                 |
    | agregar, renombrar, ponerle fecha meta o quitar un hito |
    | marcar un hito                                     |
    | desmarcar un hito                                  |
    | marcarla terminada                                 |

Escenario: una obra o un administrador que no existen dan el mismo error que una obra ajena (debe fallar) [002a]
  Dado que no hay ninguna obra con id "obra-inventada" y que "admin-inventado" y "" no son administradores
  Cuando Gloria intenta cambiar condiciones, agregar o marcar un hito, o terminar "obra-inventada"; y "admin-inventado" o "" intentan lo mismo con la obra de almendros-gloria
  Entonces cada operación se rechaza con el error "no encontrado"
  Y es igual (`toEqual`) al que recibe Gloria con la obra de pance

Esquema del escenario: "no encontrado" gana sobre los otros errores (debe bloquearse) [002a]
  Dado la obra de Hernán en pance, Terminada
  Cuando Gloria intenta <intento> sobre ella
  Entonces recibe "no encontrado", igual al de una obra que no existe, y no un error de transición inválida ni de dato inválido

  Ejemplos:
    | intento                                      |
    | cambiar la entrega a "30/12/2026" (dato inválido) |
    | agregar un hito con nombre "  " (dato inválido)   |
    | marcarla terminada otra vez (transición inválida) |

Escenario: un administrador no ve obras de un conjunto que no es suyo (debe bloquearse) [002a]
  Dado una obra en almendros-gloria, otra en lili y una en pance
  Cuando Gloria pide las obras de pance
  Entonces se rechaza con el error "no encontrado"
  Y cuando pide las de "conjunto-inventado" recibe el mismo error
  Y cuando pide todas sus obras ve las dos suyas y ninguna de pance

Escenario: un conjunto con el mismo nombre de otro administrador no mezcla obras [002a]
  Dado la obra de ejemplo en almendros-gloria y otra, igual, en almendros-hernan
  Cuando cada administrador pide sus obras
  Entonces Gloria ve solo la de almendros-gloria y Hernán solo la suya

Escenario: lo que devuelven las operaciones no cambia las obras [002a]
  Dado la obra de ejemplo con un hito
  Cuando una prueba cambia, en lo que devolvieron `registrarObra`, `agregarHito` y `obrasDe`, el estado, el nombre del proveedor, el valor aprobado, el historial, el nombre del hito, y agrega un hito a la lista
  Entonces la siguiente consulta sigue mostrando la obra como estaba
```

#### 002b. Colores (10)

Regla 5 y respuesta 5 de la tercera ronda. Algo está atrasado cuando el "hoy" de Cali es posterior a su fecha, es decir, desde las 00:00 en Cali del día siguiente. Un hito sin fecha meta nunca se atrasa. Obra sin color significa que no hay nada atrasado.

```
Escenario: un hito sin marcar pasa su fecha meta y la obra se pone amarilla [002b]
  Dado la obra con "Preparar fachada" (meta "2026-12-18") sin marcar
  Cuando el reloj marca el viernes 18 a las 23:59 en Cali
  Entonces la obra no tiene color
  Cuando el reloj marca el sábado 19 a las 0:00 en Cali (`2026-12-19T00:00-05:00`)
  Entonces la consulta de Gloria muestra la obra en amarillo con el motivo "hito atrasado: Preparar fachada" (texto de una constante exportada), sin que nadie haya revisado nada

Escenario: un hito sin fecha meta o ya listo nunca atrasa la obra, y una obra sin hitos nunca es amarilla [002b]
  Dado "Remover fachada actual" sin fecha meta y "Preparar fachada" (meta "2026-12-18") ya listo, y aparte una obra sin hitos
  Cuando el reloj marca el lunes 21 a las 9:00 y otra vez el 31 de enero de 2027 (con entrega cambiada a "2027-02-28")
  Entonces ninguna de las dos obras tiene color en ninguna de las dos fechas

Escenario: marcar el hito atrasado quita el amarillo [002b]
  Dado la obra en amarillo por "Preparar fachada"
  Cuando Gloria marca "Preparar fachada" como listo
  Entonces la obra ya no tiene color

Escenario: la obra pasa la fecha de entrega y se pone roja [002b]
  Dado la obra de ejemplo En curso, entrega "2026-12-30"
  Cuando el reloj marca el miércoles 30 a las 23:59 en Cali
  Entonces la obra no tiene color
  Cuando el reloj marca el jueves 31 a las 0:00 en Cali (`2026-12-31T00:00-05:00`)
  Entonces la obra está en rojo con el motivo "pasó la fecha de entrega"

Escenario: una obra sin hitos también se pone roja al pasar la entrega [002b]
  Dado la obra de ejemplo sin hitos
  Cuando el reloj marca el jueves 31 a las 0:00 en Cali
  Entonces la obra está en rojo

Escenario: el rojo gana al amarillo [002b]
  Dado la obra con "Preparar fachada" sin marcar y vencido, y entrega "2026-12-30"
  Cuando el reloj marca el jueves 31 a las 9:00
  Entonces la obra se muestra en rojo, con los dos motivos en la lista

Escenario: cambiar las fechas saca la obra del color [002b]
  Dado la obra en rojo por entrega vencida el jueves 31 a las 9:00 y "Preparar fachada" atrasado
  Cuando Gloria cambia la entrega a "2027-01-15"
  Entonces la obra pasa a amarillo
  Y cuando Gloria le pone al hito meta "2027-01-05", la obra ya no tiene color

Escenario: una obra Terminada no tiene color aunque haya pasado la entrega [002b]
  Dado la obra con un hito atrasado y la entrega vencida
  Cuando Gloria la marca terminada
  Entonces la obra no tiene color

Escenario: un hito que nace atrasado pone la obra amarilla en la misma consulta [002b]
  Dado el reloj el jueves 10 a las 9:00 y la obra de ejemplo En curso
  Cuando Gloria agrega "Revisión inicial" con meta "2026-12-01" (ya pasada)
  Entonces la consulta siguiente muestra la obra en amarillo con el motivo "hito atrasado: Revisión inicial", sin esperar a que pase el tiempo

Escenario: desmarcar un hito vencido devuelve el amarillo [002b]
  Dado "Preparar fachada" (meta "2026-12-18") marcado listo el jueves 17 y el reloj el sábado 19 a las 9:00, con la obra sin color
  Cuando Gloria lo desmarca
  Entonces la obra vuelve a amarillo con el motivo "hito atrasado: Preparar fachada"
```

#### 002c. Plata (24)

Regla 6, respuestas 4 y 5 de la primera ronda y 2, 3, 4 y 7 de las siguientes. Todos fijan el reloj en el día del cobro.

Cobros (8):

```
Escenario: los cobros suman y se compara con el valor aprobado [002c]
  Dado la obra de ejemplo con valor aprobado 48000000
  Cuando Gloria registra un cobro de 15000000 con el reloj el viernes 11 y fecha "2026-12-11", y otro de 20000000 con el reloj el viernes 18 y fecha "2026-12-18"
  Entonces lo cobrado es 35000000 y quedan por cobrar 13000000
  Y los dos cobros aparecen con su monto y fecha

Escenario: un cobro normal que pasa el valor aprobado se rechaza (debe fallar) [002c]
  Dado la obra con 35000000 cobrados de 48000000, y el reloj el viernes 18
  Cuando Gloria registra un cobro de 13000001
  Entonces se rechaza como dato inválido y lo cobrado sigue en 35000000
  Y cuando registra 13000000, se acepta y quedan por cobrar 0

Esquema del escenario: un cobro con datos inválidos se rechaza (debe fallar) [002c]
  Dado la obra de ejemplo sin cobros, y el reloj el jueves 10 a las 9:00
  Cuando Gloria registra un cobro con <dato inválido>
  Entonces se rechaza como dato inválido y no se registra

  Ejemplos:
    | dato inválido                          |
    | monto 0                                |
    | monto -0                               |
    | monto -1000000                         |
    | monto 2500000.5                        |
    | monto NaN                              |
    | monto Infinity                         |
    | monto null                             |
    | monto "2500000" (texto)                |
    | monto 9007199254740992                 |
    | fecha "11/12/2026"                     |
    | fecha "2026-02-30"                     |

Escenario: la fecha de un cobro no puede ser posterior a hoy en Cali [002c]
  Dado el reloj en el jueves 10 a las 23:00 en Cali (ya viernes 11 en UTC)
  Cuando Gloria registra un cobro con fecha "2026-12-11"
  Entonces se rechaza como dato inválido
  Y con fecha "2026-12-10" o una fecha anterior se acepta

Escenario: un cobro mal digitado se anula, queda visible como anulado y se registra el correcto [002c]
  Dado la obra con un cobro de 15000000 mal digitado (debía ser 1500000), y el reloj el viernes 11 a las 10:00
  Cuando Gloria anula ese cobro y registra uno de 1500000
  Entonces el cobro de 15000000 queda Anulado, con la fecha y hora en que se anuló (`2026-12-11T10:00-05:00`), sigue visible en la obra y no cuenta en lo cobrado
  Y lo cobrado es 1500000
```

```
Escenario: anular dos veces conserva la fecha original y un cobro ajeno da "no encontrado" [002c]
  Dado el cobro de 15000000 anulado el viernes 11 a las 10:00, otra obra de Gloria en lili con un cobro, y el reloj el sábado 12 a las 9:00
  Cuando Gloria lo anula otra vez
  Entonces se rechaza con transición inválida que dice "Anulado" y el cobro conserva `anuladoEn` `2026-12-11T10:00-05:00`
  Y anular un cobro que no existe, o el de la obra de lili usando la obra de almendros-gloria, se rechaza con "no encontrado"
  Y anular con "admin-inventado" o "" el cobro de almendros-gloria da el mismo "no encontrado" (`toEqual`)

Escenario: un cobro anulado no cuenta al cobrar de nuevo ni al bajar la base [002c]
  Dado la obra con valor base 48000000, un cobro de 40000000 anulado y uno de 10000000 vigente
  Cuando Gloria registra un cobro de 38000000
  Entonces se acepta (lo cobrado es 48000000) porque el anulado no cuenta, y uno de 1 peso más se rechaza
  Y cuando Gloria baja el valor base a 48000000 se acepta y a 47999999 se rechaza como dato inválido, midiendo contra lo vigente y no contra la suma con los anulados

Escenario: en una obra Terminada todavía se anula un cobro mal digitado [002c]
  Dado la obra Terminada con un cobro de 15000000 mal digitado, y el reloj el lunes 21 a las 9:00
  Cuando Gloria anula el cobro y registra uno de 1500000
  Entonces el cobro queda Anulado con `2026-12-21T09:00-05:00`, no cuenta en lo cobrado y el correcto se acepta
```

Cobros adicionales (9):

```
Escenario: un cobro adicional queda pendiente y no cambia la plata [002c]
  Dado la obra con valor aprobado 48000000 y 35000000 cobrados, y el reloj el sábado 19
  Cuando Gloria registra un cobro adicional de 6500000 con fecha "2026-12-19" por "Humedad en el muro de Torre 2"
  Entonces el cobro adicional aparece Pendiente y la obra muestra una lista de adicionales pendientes con ese cobro
  Y el valor aprobado sigue en 48000000 y lo cobrado en 35000000

Escenario: aprobar el cobro adicional sube el valor aprobado y solo guarda fecha y hora [002c]
  Dado el cobro adicional pendiente de 6500000, y el reloj el domingo 20 a las 10:00
  Cuando Gloria lo aprueba
  Entonces queda Aprobado con resueltoEn `2026-12-20T10:00-05:00` y sin ningún dato de quién del consejo lo aprobó
  Y el valor base sigue en 48000000, el valor aprobado es 54500000 y lo cobrado sigue en 35000000 (no cuenta como cobrado)

Escenario: después de aprobar el adicional se puede cobrar hasta el valor nuevo [002c]
  Dado el adicional aprobado, valor aprobado 54500000 y 35000000 cobrados, y el reloj el lunes 21
  Cuando Gloria registra un cobro de 19500000
  Entonces se acepta, lo cobrado es 54500000 y quedan por cobrar 0
  Y un cobro de 1 peso más se rechaza

Escenario: rechazar el cobro adicional no cambia el valor aprobado [002c]
  Dado el cobro adicional pendiente de 6500000, y el reloj el domingo 20 a las 10:00
  Cuando Gloria lo rechaza
  Entonces queda Rechazado, con resueltoEn `2026-12-20T10:00-05:00`, y el valor aprobado sigue en 48000000
  Y el cobro rechazado sigue visible en la obra

Esquema del escenario: un cobro adicional ya resuelto o una respuesta que no es sí o no no se aceptan (debe fallar) [002c]
  Dado un cobro adicional Aprobado, otro Rechazado y otro Pendiente
  Cuando Gloria intenta <intento>
  Entonces se rechaza con <error>, el cobro queda como estaba y el valor aprobado no cambia

  Ejemplos:
    | intento                                            | error                                         |
    | aprobar el Aprobado o rechazar el Rechazado        | transición inválida que dice el estado actual |
    | aprobar el Rechazado o rechazar el Aprobado        | transición inválida que dice el estado actual |
    | resolver el Pendiente con "si", 1, 0 o null        | dato inválido, y sigue Pendiente              |

Escenario: un cobro adicional que no existe o es de otra obra se rechaza (debe fallar) [002c]
  Dado la obra de ejemplo y otra obra de Gloria en lili con un adicional pendiente
  Cuando Gloria aprueba o rechaza "adicional-inventado", o el adicional de lili usando la obra de almendros-gloria
  Entonces cada intento se rechaza con el error "no encontrado" y nada cambia

Escenario: dos adicionales aprobados suman, y aprobar uno tras rechazar otro funciona [002c]
  Dado la obra con valor base 48000000 y tres adicionales pendientes: 6500000, 2000000 y 1000000
  Cuando Gloria aprueba el primero, rechaza el segundo y aprueba el tercero
  Entonces el valor aprobado es 55500000 (base más 6500000 y 1000000) y el rechazado no suma

Esquema del escenario: un cobro adicional con datos inválidos se rechaza (debe fallar) [002c]
  Dado la obra de ejemplo, y el reloj el sábado 19
  Cuando Gloria registra un cobro adicional con <dato inválido>
  Entonces se rechaza como dato inválido y no queda registrado

  Ejemplos:
    | dato inválido                                  |
    | monto 0                                        |
    | monto -0                                       |
    | monto 6500000.5                                |
    | monto NaN                                      |
    | monto Infinity                                 |
    | monto null                                     |
    | monto "6500000" (texto)                        |
    | monto que, sumado al valor aprobado, pasa 9007199254740991 |
    | motivo "  "                                    |
    | motivo de 201 caracteres (el límite sigue en 200) |
    | fecha "19/12/2026"                             |
    | fecha posterior a hoy en Cali                  |

Escenario: aprobar un adicional que haría pasar el máximo seguro se rechaza (debe fallar) [002c]
  Dado la obra con valor base 9007199254740000 y dos adicionales pendientes, de 900 y de 100 (cada uno cabía al registrarse)
  Cuando Gloria aprueba el de 900 y luego el de 100
  Entonces el de 900 se acepta (valor aprobado 9007199254740900) y el de 100 se rechaza como dato inválido, sigue Pendiente y el valor aprobado no cambia
  Y rechazar el de 100 se acepta
```

Condiciones, terminación y permisos sobre la plata (7):

```
Escenario: cambiar el valor base conserva los adicionales aprobados y no baja de lo cobrado (debe fallar) [002c]
  Dado la obra con valor base 48000000, un adicional aprobado de 6500000 y 35000000 cobrados
  Cuando Gloria cambia el valor base a 50000000
  Entonces el valor aprobado es 56500000 y el adicional aprobado sigue aprobado
  Y cuando intenta bajar el valor base a 28499999 (valor aprobado 34999999, menos de lo cobrado) se rechaza como dato inválido y el valor sigue igual
  Y con 28500000 (valor aprobado igual a lo cobrado) se acepta

Escenario: se puede terminar con hitos sin marcar y con un adicional pendiente [002c]
  Dado la obra con tres hitos y solo uno listo, 35000000 cobrados y un cobro adicional pendiente de 6500000
  Cuando Gloria la marca terminada
  Entonces la obra queda Terminada, los hitos y el adicional siguen como estaban (Pendiente)

Escenario: en una obra Terminada todavía se registran cobros y se resuelven adicionales, pero no se abren adicionales nuevos [002c]
  Dado la obra Terminada con 35000000 cobrados y un cobro adicional pendiente
  Cuando Gloria registra un cobro de 5000000 y aprueba el adicional de 6500000
  Entonces se aceptan los dos y el valor aprobado sube en 6500000 (resolver un adicional en una Terminada sí cambia el valor aprobado)
  Y cuando intenta registrar un cobro adicional nuevo se rechaza con un error de transición inválida que dice "Terminada"
  Y cuando intenta cambiar el valor base se rechaza igual (regla de 002a)

Esquema del escenario: nadie toca la plata de una obra ajena (debe bloquearse) [002c]
  Dado una obra de Hernán en pance con un cobro y un cobro adicional pendiente
  Cuando Gloria intenta <operación> sobre ella
  Entonces se rechaza con el error "no encontrado" (también si el dato fuera inválido) y la plata no cambia

  Ejemplos:
    | operación                          |
    | registrar un cobro                 |
    | anular un cobro                    |
    | registrar un cobro adicional       |
    | aprobar un cobro adicional         |
    | rechazar un cobro adicional        |

Escenario: administrador inexistente o vacío en las operaciones de plata (debe fallar) [002c]
  Dado la obra de ejemplo con un cobro y un adicional pendiente
  Cuando "admin-inventado" o "" intentan registrar o anular un cobro, registrar un adicional, o aprobarlo o rechazarlo
  Entonces cada operación se rechaza con "no encontrado", igual (`toEqual`) al que recibe Gloria con una obra de pance, y la plata no cambia

Escenario: "no encontrado" gana a "transición inválida" en la plata de una obra ajena Terminada (debe bloquearse) [002c]
  Dado la obra de Hernán en pance, Terminada, con un adicional ya Aprobado y un cobro ya Anulado
  Cuando Gloria intenta registrar un adicional nuevo, aprobar otra vez el adicional o anular otra vez el cobro
  Entonces recibe "no encontrado", igual al de una obra que no existe, y no un error de transición inválida

Escenario: cambiar el valor base no puede pasar el máximo seguro con los adicionales aprobados (debe fallar) [002c]
  Dado la obra con valor base 1000000, un adicional aprobado de 5000000 y el reloj el lunes 21
  Cuando Gloria cambia el valor base a 9007199254740000 (base más adicional pasa 9007199254740991)
  Entonces se rechaza como dato inválido y el valor base y el valor aprobado siguen iguales
  Y con 9007199249740991 (suma exactamente el máximo) se acepta y con 9007199249740992 se rechaza
```

Conteo: 002a = 28 (obra y condiciones 8, hitos 8, terminación 5, separación 7). 002b = 10 (colores). 002c = 24 (cobros 8, adicionales 9, condiciones, terminación y permisos 7). Total 62.

### 3. Seams de prueba (la persona los aprueba antes de implementar)

1. **Interfaz del módulo `obras`**, seam externo. Es el único lugar donde se prueban los escenarios, con Vitest. El implementador puede ajustar nombres, pero no la cantidad de operaciones ni lo que exige cada una. Cada parte agrega sus operaciones sin cambiar las de la parte anterior:
   - [002a] `crearObras({ reloj, conjuntos })`. `conjuntos` es `[{ id, nombre, administradorId }]`, cada conjunto con un solo administrador (`administradorId` es el dueño del conjunto; no hay `actorId`). El módulo copia la lista.
   - [002a] `registrarObra(administradorId, conjuntoId, { nombre, proveedor: { nombre, telefono }, valorAprobado, fechaEntrega, aprobadoPor? })` devuelve una copia de la obra; el `valorAprobado` que se recibe se guarda como `valorBase`. `aprobadoPor` es opcional: ausente, vacío o solo espacios queda vacío; si trae texto se guarda sin espacios sobrantes (máximo 200). Copia también el proveedor recibido. Los ids (obra, hito, cobro, adicional) los genera el módulo con `crypto.randomUUID()`.
   - [002a] `cambiarCondiciones(administradorId, obraId, { fechaEntrega?, valorBase? })`: cambia solo la base, nunca toca los adicionales aprobados, y agrega al `historial` una entrada por campo cambiado (campo, antes, después, cuándo).
   - [002a] `agregarHito`, `renombrarHito`, `ponerFechaMeta`, `quitarHito`, `marcarHito`, `desmarcarHito`: reciben `administradorId`, `obraId` (y `hitoId`). Solo el administrador dueño del conjunto puede llamarlas. Un hito sin fecha meta se marca igual.
   - [002a] `marcarTerminada(administradorId, obraId)`: funciona con hitos sin marcar y con adicionales pendientes.
   - [002a] `obrasDe(administradorId, conjuntoId?)` devuelve copias profundas con `estado` (En curso o Terminada), `creadaEn`, `terminadaEn`, `valorBase`, `valorAprobado`, `aprobadoPor`, `historial` y los hitos (con `fechaMeta`, `listo` y `listoEn`).
   - [002b] `obrasDe` suma `color` (sin color, Amarillo, Rojo) y `motivosColor` (textos de una constante exportada), calculados con el reloj en ese momento. No hay operación nueva.
   - [002c] `registrarCobro(administradorId, obraId, { monto, fecha })`, `anularCobro(administradorId, obraId, cobroId)`, `registrarCobroAdicional(administradorId, obraId, { monto, fecha, motivo })` y `resolverCobroAdicional(administradorId, obraId, cobroAdicionalId, aprobado)`. `aprobado` debe ser exactamente `true` o `false`; cualquier otra cosa es dato inválido y el adicional sigue Pendiente. Aprobar valida que base más adicionales aprobados no pase `Number.MAX_SAFE_INTEGER`; `cambiarCondiciones` valida lo mismo, y que el valor aprobado nuevo no quede por debajo de lo cobrado vigente (los cobros Anulados no cuentan, ni al cobrar ni al bajar la base). `anularCobro` guarda `anuladoEn` solo la primera vez; anular otra vez da transición inválida y no lo cambia. Solo se guarda `resueltoEn` (del reloj); no se guarda quién del consejo. `obrasDe` suma los cobros (con estado Registrado o Anulado y `anuladoEn`), los cobros adicionales (con estado y `resueltoEn`), `adicionalesPendientes`, `cobrado` y `porCobrar`.
   - Errores con tipo, comparados completos con `toEqual`, sin ids ni dueño en el mensaje. Orden: "no encontrado" (administrador, conjunto, obra, hito, cobro o adicional inexistente, de otro administrador o de otra obra; mismo error en todos los casos y antes que cualquier otro) gana a transición inválida (dice el estado actual) y esta gana a dato inválido (texto vacío o de más de 200 caracteres, hito repetido, monto que no es entero positivo seguro, teléfono que no se normaliza, fecha mal escrita, imposible o pasada según el caso, fecha de cobro posterior a hoy, cobro que pasa el valor aprobado, valor aprobado menor a lo cobrado, respuesta que no es `true` o `false`).

   Detecta: todas las reglas del Pedido (valores, hitos, quién marca, terminación manual, colores, plata, adicionales), separación entre conjuntos y administradores, precedencia de errores y copias profundas de entrada y salida. No detecta: persistencia, envío por WhatsApp, concurrencia ni doble toque, asistentes (permiso del asistente = permiso del administrador, ficha aparte), registro de quién hizo cada acción ni pantallas.
2. **Reloj** (`Reloj` con `ahora(): Date`), dos adapters ya existentes: el del sistema en `src/reloj.ts` y el falso de `tests/apoyo/reloj-falso.ts`, que exige el desfase escrito. Detecta: los bordes 23:59 y 0:00 en Cali y el "hoy" de Cali (incluido el 23:00 en Cali, ya día siguiente en UTC), sin esperar. No detecta: un error del reloj del sistema.
3. **Conjuntos**, datos fijos que se pasan al crear el módulo, con un solo adapter (lista en memoria; no es una interfaz nueva). Detecta: escrituras y consultas que cruzan conjuntos o administradores, incluidos dos conjuntos con el mismo nombre, y que cambiar la lista original después no afecta al módulo. No detecta: cómo se cargan de verdad.

Seams internos permitidos, sin que las pruebas de aceptación los llamen: la tabla de estados de la obra, de los cobros y de los cobros adicionales, la validación de texto y de montos enteros seguros (un solo validador de montos para registrar, cambiar, cobrar y adicional), y el cálculo del "hoy" de Cali en `fechas.ts`, sin métodos locales de `Date`. Algo está atrasado cuando el "hoy" de Cali es posterior a su fecha (comparación de textos `AAAA-MM-DD`), lo que equivale a las 00:00 en Cali del día siguiente; no hace falta otra función de fechas. Las copias se hacen con copia profunda, no con `Object.freeze`.

### 4. Prueba de extremo a extremo

No hay servidor ni pantallas (ADR 0002 deja abierto el framework web), así que el probador escribe pruebas de recorrido con Vitest en `tests/recorrido/`, solo con la interfaz pública y el reloj falso, **fijando el reloj en cada paso**. Un archivo por parte para no pisarse. Se corre con `npm test -- tests/recorrido`. Playwright queda pendiente hasta la tarea que elija framework web; el probador lo dice en `## Prueba`.

- **002a** (`seguimiento-obra.test.ts`). Camino principal: Gloria registra la obra "Pintura de fachada Torre 2" con Fachadas Cali, 48.000.000 y entrega el 30 de diciembre, sin decir quién aprobó. Agrega los tres hitos, marca "Remover fachada actual" (sin fecha) y los otros dos; la obra sigue En curso hasta que Gloria la marca terminada. Caso que falla: Gloria intenta marcar un hito y terminar la obra de pance, que es de Hernán: "no encontrado" y nada cambia; la obra igual en almendros-hernan no aparece en su lista.
- **002b** (`seguimiento-obra-colores.test.ts`). Camino principal: el 19 de diciembre a las 0:00 la obra sale amarilla por "Preparar fachada"; Gloria lo marca y se quita; el 31 de diciembre a las 0:00 sale roja. Caso que falla: un hito sin fecha meta no atrasa la obra aunque pasen semanas (la obra no se pone amarilla).
- **002c** (`seguimiento-obra-plata.test.ts`). Camino principal: Gloria registra cobros por 35.000.000 (cada uno con el reloj en su día); llega un imprevisto de 6.500.000, queda pendiente y al aprobarlo el valor aprobado pasa a 54.500.000 sin que suba lo cobrado; termina la obra y todavía cobra el saldo. Caso que falla: un cobro que pasa el valor aprobado se rechaza; el adicional rechazado no sube el valor aprobado; el cobro de una obra ajena se rechaza con "no encontrado"; un cobro anulado no cuenta en lo cobrado.

### 5. Archivos por parte

Todo el código va en `src/obras/`. Se **copian** en `src/obras/validar.ts` `normalizarTelefono` y `esFechaDeCalendario` de `src/tareas-operativas/`, sin importar ni editar esa carpeta (es de David). Si la 001 cambia esas funciones, hay que revisar la copia. Se reutiliza `src/reloj.ts`. Cada archivo debe dar 80 % o más en mutación; el probador revisa el porcentaje por archivo.

**002a (obra e hitos)**
- `src/obras/obras.ts` (interfaz y lógica), `reglas.ts` (una **tabla estado por operación**, con filas ya escritas para registrar y anular cobros, registrar adicionales y resolverlos, aunque esas operaciones lleguen en 002c: así 002c solo cambia filas), `validar.ts` (texto hasta 200 caracteres, montos enteros seguros, fechas, teléfono), `fechas.ts` (hoy en Cali en America/Bogota), `tipos.ts`, `errores.ts` (los tres errores con tipo de la 001, propios del módulo), `obras.test.ts` (un `it` por escenario, `it.each` para los esquemas, con el mismo nombre en español).
- `tests/apoyo/datos-de-obras.ts` (la obra de ejemplo, los hitos y el proveedor "Fachadas Cali"), que usa los conjuntos y administradores de `tests/apoyo/datos-de-prueba.ts` sin editarlo.
- `tests/recorrido/seguimiento-obra.test.ts`.
- `stryker.config.json`: un único glob `src/obras/*.ts` en `mutate` (excluyendo `*.test.ts`), que ya cubre las tres partes. Es el único cambio fuera de `src/obras/` y `tests/`; David también toca ese archivo en 001b, así que el cambio debe ser de una línea.

**002b (colores)**
- Nuevos: `src/obras/colores.ts` (color y motivos a partir de la obra y el "hoy" de Cali), `src/obras/colores.test.ts`, `tests/recorrido/seguimiento-obra-colores.test.ts`.
- Se editan unas pocas líneas aditivas: `src/obras/obras.ts` (`obrasDe` agrega `color` y `motivosColor`) y `src/obras/tipos.ts` (tipo del color y constante exportada de motivos).

**002c (plata)**
- Nuevos: `src/obras/plata.ts` (cobros, adicionales, sumas y estados de cobro y de adicional), `src/obras/plata.test.ts`, `tests/apoyo/datos-de-plata.ts` (cobros y adicional de ejemplo), `tests/recorrido/seguimiento-obra-plata.test.ts`.
- Se editan: `src/obras/obras.ts` (las cuatro operaciones nuevas, los campos nuevos de `obrasDe`, el tope contra lo cobrado en `cambiarCondiciones`), `src/obras/tipos.ts` y `src/obras/reglas.ts` (qué se permite en una obra Terminada: cobros y resolver adicionales sí, adicional nuevo no).

Traslape entre 002b y 002c: solo `obras.ts` y `tipos.ts`, con líneas aditivas; `reglas.ts` lo toca solo 002c. No se toca `GLOSSARY.md` en esta ficha: los términos nuevos (valor base, historial de condiciones, cobro anulado) se proponen en el Cierre.

### 6. Supuestos

De las respuestas de Yeiner (2026-12-10), que mandan sobre todo lo demás:
- Un día pasa a las 00:00 en Cali del día siguiente, para la fecha meta del hito y para la entrega. El rojo gana al amarillo.
- No hay recordatorios. Un hito sin fecha meta nunca se atrasa y se marca igual.
- La obra termina solo cuando el administrador la marca, con o sin hitos, con hitos sin marcar o con adicionales pendientes. Una obra Terminada acepta cobros y resolver adicionales pendientes, pero no cambios de hitos, fechas ni valores ni adicionales nuevos.
- "Quién aprobó" es texto libre opcional; si viene se guarda sin espacios sobrantes.
- Cobro normal que pasa el valor aprobado: se rechaza. Cobro mal digitado: se anula, queda visible como anulado con fecha y hora, y se registra el correcto.
- El cobro adicional es un imprevisto aparte, pendiente; al resolverlo solo se guarda la fecha y hora. Aprobado, solo sube el valor aprobado (no cuenta como cobrado); rechazado, queda Rechazado.
- Fecha de entrega y valor aprobado los cambia el administrador sin nueva aprobación en Quorum. Los hitos se agregan, renombran, quitan y desmarcan.
- Corte en 002a, 002b y 002c.

Decisiones de la sesión principal (duda adversaria, ciclo 1), todavía vigentes:
- El valor aprobado es la base más los adicionales aprobados; `cambiarCondiciones` cambia solo la base y deja historial.
- Hitos con nombre repetido en la misma obra: no se permiten. Largo máximo de textos: 200 caracteres. Textos sin espacios sobrantes.
- Una fecha meta de hito puede ser pasada (el hito nace atrasado). La fecha de entrega o de un cambio anterior a hoy en Cali se rechaza; "hoy" se acepta. La fecha de un cobro no puede ser posterior a hoy en Cali. La fecha meta no se compara con la entrega.
- `administradorId` es el dueño del conjunto. El permiso del asistente (regla Cliente 2) y el registro de quién hizo cada acción van en la ficha de asistentes; no se inventa `actorId`.

Decisiones de la sesión principal (duda adversaria, ciclo 2), supuestos que Yeiner puede cambiar al aprobar el plan:
- Un adicional aprobado no se revierte; si fue un error, se corrige con otro movimiento en una ficha futura.
- Un cobro puede tener fecha anterior a la creación de la obra (cobros viejos).
- Al anular un cobro solo se guarda la fecha y la hora, no quién (solo el administrador entra).
- El valor aprobado no puede bajar de lo cobrado vigente (los cobros Anulados no cuentan); se rechaza como dato inválido.
- Anular un cobro mal digitado se permite también en una obra Terminada.
- El máximo seguro (`Number.MAX_SAFE_INTEGER`) se valida al registrar, al aprobar un adicional y al cambiar la base.

Lecturas del plan que Yeiner no dijo con esas palabras:
- Marcar un hito ya listo se ignora sin error y conserva la fecha original. No hay forma de quitar una fecha meta, solo cambiarla.
- Se quitó `agregadoEn` del hito: solo servía para contar semanas de recordatorio. Si se prefiere conservar cuándo se agregó cada hito, es un campo más sin cambiar los escenarios.
- No se depende de reglas [Pendiente]: el tope no entra.

### Flujo de agentes

1. **002a** va primero y sola: plan aprobado, implementador, revisor en sesión aparte (toca plata y permisos) y probador. Escribe solo en sus subsecciones `### 002a`.
2. **002b y 002c en paralelo**, cada una en su rama o árbol de trabajo creado desde 002a ya cerrada, con su propio implementador, su revisor en sesión aparte y su probador. Cada una escribe solo en sus subsecciones `### 002b` o `### 002c` de Implementación, Revisión, Prueba y Cierre.
3. **Unión** al final: se juntan 002b y 002c (el choque esperado es `obras.ts` y `tipos.ts`), se corre `npm test`, `npm run typecheck` y la mutación de `src/obras/*.ts` (80 % o más por archivo), y la unión se revisa en una sesión aparte, porque toca plata.

### Lo que se necesita

Nada que instalar: Vitest, TypeScript y StrykerJS ya están. Comandos: `npm test -- src/obras`, `npm test -- tests/recorrido`, `npm run typecheck` y `npm run mutation -- --mutate src/obras/obras.ts` (y el archivo de cada parte); tras la unión, `npm run mutation -- --mutate "src/obras/*.ts"`. Sin servicios ni accesos externos. Un cambio fuera de `src/obras/` y `tests/`: el glob único `src/obras/*.ts` en `stryker.config.json`, que se hace en 002a.

Preparar la máquina (no agrega paquetes: instala las dependencias que ya fija `package-lock.json`, con Node 24 de `.nvmrc`). Razón: el contenedor en la nube trae Node 22 y no tiene `node_modules`.
- Instalación propuesta: `PATH=/opt/nvm/versions/node/v24.24.0/bin:$PATH npm ci`. Razón: instalar las dependencias ya fijadas para poder correr typecheck, pruebas y mutación.
- Instalación aprobada (2026-12-10): `PATH=/opt/nvm/versions/node/v24.24.0/bin:$PATH npm ci`

### Aprobación del plan

2026-12-10: Yeiner delegó la revisión y aprobación del plan en el coordinador ("necesito que el coordinador revise y apruebe y hace push de todos los cambios, y si necesito dependencias, hazlo tu, todo eso que falte pa que funcione"). El coordinador aprobó el plan con los supuestos tal como están. Estado: plan aprobado.

### Preguntas para la persona

Resueltas (una línea cada una; la fuente es la segunda y tercera ronda de Yeiner, 2026-12-10, y la 9 y la 10 las decisiones del ciclo 2):

1. **Quién aprobó la obra.** Resuelta: es opcional, texto libre que puede quedar vacío; solo el administrador usa Quorum.
2. **Cobro que pasa el valor aprobado y cobro mal digitado.** Resuelta: el cobro normal que pasa se rechaza; el mal digitado se anula, queda visible como anulado con fecha y hora, y se registra el correcto.
3. **Terminar la obra.** Resuelta: se puede terminar con hitos sin marcar o adicionales pendientes; una Terminada acepta cobros y resolver adicionales, pero no cambios de hitos, fechas, valores ni adicionales nuevos.
4. **Aprobar un cobro adicional.** Resuelta: solo se guarda la fecha y hora de la resolución; no se anota quién del consejo.
5. **Atrasos y colores.** Resuelta: atrasado desde las 00:00 en Cali del día siguiente; si hay algo atrasado y también pasó la entrega, se muestra rojo.
6. **Recordatorio semanal de un hito sin fecha.** Resuelta: no hay recordatorio; un hito sin fecha nunca se atrasa y se marca igual.
7. **Cobro adicional aprobado.** Resuelta: solo sube el valor aprobado; lo cobrado sube con los cobros reales.
8. **Partir la tarea.** Resuelta: tres partes, 002a obra e hitos (28), 002b colores (10) y 002c plata (24).

9. **Bajar el valor base por debajo de lo cobrado.** Pasó a supuesto: se rechaza (si no, quedaría cobrado más de lo aprobado). Afecta solo a 002c.
10. **Anular un cobro en una obra Terminada.** Pasó a supuesto: se permite, porque corregirlo es registrar el correcto, que ya se permite. Afecta solo a 002c.

Abiertas: ninguna.

### Duda adversaria del plan, ciclo 2 (2026-12-10)

Revisor adversario con contexto limpio (Sonnet), sobre el plan ya ajustado a las tres rondas de Yeiner. No encontró restos de recordatorios ni de "quién del consejo". Cambios obligatorios:
1. Las pruebas de 002a no comparan la obra entera con `toEqual` (se romperían cuando 002b y 002c agreguen campos): `toMatchObject` o campo por campo. `toEqual` solo para errores.
2. Cada parte escribe en su propia subsección (`### 002a`, `### 002b`, `### 002c`) de Implementación, Revisión, Prueba y Cierre, para que 002b y 002c en paralelo no choquen en la ficha.
3. Tras unir 002b y 002c: `npm test`, typecheck y mutación sobre todo `src/obras/*.ts`, y revisión de la unión en sesión aparte (toca plata).
4. Escenario de anulados: un cobro anulado no cuenta al validar un cobro nuevo ni al bajar la base.
5. Desborde: el tope de `Number.MAX_SAFE_INTEGER` se valida también al aprobar un adicional y en `cambiarCondiciones` (base más adicionales aprobados), con escenarios.
6. Anulación: la doble anulación conserva el `anuladoEn` original; anular un cobro de otra obra del mismo administrador o con un administrador inventado da "no encontrado".
7. Permisos de plata: administrador inexistente o vacío en las operaciones de plata; "no encontrado" gana a "transición inválida" en obra ajena Terminada.
8. Colores: un hito nacido atrasado pone la obra amarilla en la misma consulta; desmarcar un hito vencido devuelve el amarillo.
9. 002a deja en `reglas.ts` una tabla estado por operación con filas para cobros y adicionales, para que 002c solo cambie filas.

Menores: escenario de anular un cobro en una Terminada; resolver un adicional en una Terminada sí sube el valor aprobado; separar -0, NaN e Infinity en casos propios; mantener el límite de 200 caracteres del motivo del adicional.

Decisiones de la sesión principal (2026-12-10): se aplican los 9 cambios y los menores. Las tres preguntas del revisor se resuelven con su respuesta por defecto, de acuerdo con las respuestas de Yeiner, y quedan como supuestos que Yeiner puede cambiar al aprobar el plan:
- Un adicional aprobado no se revierte; si fue un error, se corrige con otro movimiento en una ficha futura.
- Un cobro puede tener fecha anterior a la creación de la obra (cobros viejos).
- Al anular un cobro solo se guarda la fecha y la hora, no quién (solo el administrador entra, respuesta 1 de la segunda ronda).
- Las dos preguntas abiertas del plan quedan con su respuesta por defecto: bajar la base por debajo de lo cobrado se rechaza; anular un cobro en una obra Terminada se permite.

## Implementación

### 002a

Implementador (2026-12-10). Solo 002a: obra e hitos. Sin colores (002b) ni plata (002c).

**Archivos**
- Nuevos: `src/obras/obras.ts`, `reglas.ts` (tabla `VALE_EN` estado por operación, con las filas de cobros y adicionales ya escritas), `validar.ts` (texto hasta 200, un solo validador de montos, fechas, teléfono; copia de `normalizarTelefono` y `esFechaDeCalendario` sin tocar `src/tareas-operativas/`), `fechas.ts` (`hoyEnCali`), `tipos.ts`, `errores.ts`, `obras.test.ts`.
- Apoyo y recorrido: `tests/apoyo/datos-de-obras.ts`, `tests/recorrido/seguimiento-obra.test.ts` (2 pruebas de recorrido: camino principal y caso que falla).
- Editado: `stryker.config.json` (glob `src/obras/*.ts` y exclusión `!src/obras/*.test.ts`, dos líneas en `mutate`).
- Modelo listo para 002b y 002c: la obra trae `creadaEn`, `terminadaEn`, `valorBase`, `valorAprobado` (= base), `historial`; el hito trae `fechaMeta`, `listo`, `listoEn`.

**Cómo se hizo el rojo.** Con un esqueleto de `obras.ts` que compila pero devuelve valores vacíos y no lanza nada. Se escribió y corrió cada grupo de escenarios (obra y condiciones, hitos, terminación, separación) antes de su código. Las pruebas de los esquemas son un `it.each`/`describe.each` con el nombre del escenario. Los errores se comparan con `toEqual`/`toBeInstanceOf`; la obra nunca se compara entera con `toEqual` contra un literal (se usa `toMatchObject` o campos; `toEqual` solo contra una copia previa de la misma obra para "no cambió nada").

| Escenario (prueba en `obras.test.ts`) | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| el administrador registra la obra aprobada por el consejo | `expected {} to match object { …(11) }` | sí |
| los datos inválidos de la obra se rechazan (16 filas) | `expected function to throw an error, but it didn't` | sí |
| quién aprobó es opcional y se guarda sin espacios sobrantes | `expected [ undefined, undefined, undefined ] to deeply equal [ '', '', '' ]` | sí |
| los textos se guardan sin espacios sobrantes | `expected undefined to be 'Pintura de fachada Torre 2'` | sí |
| una fecha de entrega anterior a hoy en Cali se rechaza | `expected function to throw an error, but it didn't` | sí |
| cambiar lo que se pasó después de registrar no cambia el módulo | `TypeError: Cannot read properties of undefined (reading 'proveedor')` (el esqueleto no guardaba nada) | sí |
| el administrador cambia la fecha de entrega y el valor base, y queda historial | `expected {} to match object { fechaEntrega: '2027-01-15', …(2) }` | sí |
| un cambio inválido de entrega o valor se rechaza y no cambia nada (8 filas) | `expected function to throw an error, but it didn't` | sí |
| los hitos tienen nombre libre y fecha meta opcional, y se agregan en orden | `expected [] to deeply equal [ 'Remover fachada actual', …(3) ]` | sí |
| un hito con datos inválidos se rechaza (5 filas) | `expected function to throw an error, but it didn't` | sí |
| el administrador marca como listo un hito sin fecha meta y otro con fecha | `expected [] to deeply equal [ true, false, false ]` | sí |
| marcar otra vez un hito listo no cambia nada | `expected undefined to match object { listo: true, …(1) }` | sí |
| el administrador desmarca un hito | `expected undefined to match object { id: undefined, …(2) }` | sí |
| el administrador renombra un hito y le cambia la fecha meta | `expected undefined to match object { id: undefined, …(2) }` | sí |
| el administrador quita un hito | `expected [] to deeply equal [ 'Remover fachada actual', …(1) ]` | sí |
| un hito que no existe o es de otra obra se rechaza (5 operaciones x 2 ids) | `expected function to throw an error, but it didn't` | sí |
| el administrador termina una obra con todos los hitos listos | `expected undefined to be 'Terminada'` | sí |
| el administrador termina una obra sin hitos | `expected undefined to be 'Terminada'` | sí |
| se puede terminar con hitos sin marcar | `expected undefined to be 'Terminada'` | sí |
| una obra Terminada no acepta cambios de hitos, fechas ni valores (9 filas) | `expected function to throw an error, but it didn't` | sí |
| marcar el último hito no termina la obra | pasó de entrada (ninguna operación cierra la obra sola); rota a mano: en `marcarHito`, cerrar la obra si todos los hitos están listos, dio `expected 'Terminada' to be 'En curso'`; restaurado | sí |
| un administrador no registra obras en un conjunto ajeno | pasó de entrada (la validez del dueño se escribió al registrar); rota a mano: quitar `c.administradorId === administradorId` en `registrarObra`, falló 1 prueba; restaurado | sí |
| un administrador no cambia una obra de otro (9 filas) | pasó de entrada (la prueba de la obra propia ya exigía el dueño en `buscar`); rota a mano: quitar la comprobación del dueño en `buscar`, fallaron 13 pruebas; restaurado | sí |
| una obra o un administrador que no existen dan el mismo error que una obra ajena | pasó de entrada; cubierta por `buscar`, rota a mano igual que la anterior (13 fallas) | sí |
| "no encontrado" gana sobre los otros errores (3 filas) | pasó de entrada; rota a mano: revisar el estado antes del dueño en `paraHito`, falló 1 prueba; y con la rotura de `buscar` | sí |
| un administrador no ve obras de un conjunto que no es suyo | pasó de entrada; rota a mano: quitar el `throw new NoEncontrado()` de `obrasDe` falló 1; quitar el filtro por administrador falló 2 | sí |
| un conjunto con el mismo nombre de otro administrador no mezcla obras | pasó de entrada; cubierta por la rotura del filtro de `obrasDe` (2 fallas) | sí |
| lo que devuelven las operaciones no cambia las obras | pasó de entrada (`copia` ya usa `structuredClone`); rota a mano: `copia` devuelve el mismo objeto, `expected [ { …(14) } ] to deeply equal …`, falló 1; restaurado | sí |
| cambiar lo que se pasó en la lista de conjuntos (parte de "cambiar lo que se pasó…") | rota a mano: usar `recibidos` sin copiar, falló 1 | sí |

Los dos recorridos de `tests/recorrido/seguimiento-obra.test.ts` se escribieron al final con el módulo ya hecho y pasaron de entrada; reproducen lo que ya cubren las pruebas de arriba, a través de la interfaz pública.

**Escenarios cubiertos:** los 28 de 002a (el conteo del plan cuenta los esquemas como uno: obra y condiciones 8, hitos 8, terminación 5, separación 7). En `obras.test.ts` hay 81 pruebas contando cada fila de los esquemas.

**Resultados (Node 24)**
- `npm test -- src/obras`: 81 pruebas pasan.
- `npm test -- tests/recorrido`: 4 pasan (2 de la 001 y 2 de la 002a).
- `npm run typecheck`: sin errores.
- `npm test` (suite completa): 6 archivos, 160 pruebas pasan, 0 fallan.
- Mutación: no la corrí (es del probador).

**Desvíos del plan**
- El rojo se hizo por grupos de escenarios (cuatro rondas) y no una prueba por vez; en cada ronda las pruebas se vieron fallar por afirmación contra un esqueleto antes de escribir el código.
- Las 14 pruebas de separación pasaron de entrada porque el dueño del conjunto es parte de `buscar` y `registrarObra`, que se necesitaban desde la primera ronda; se demostró a mano que pueden fallar (tabla).
- `cambiarCondiciones` guarda una entrada de historial por cada campo recibido, aunque el valor no cambie (el plan decía "campo cambiado" sin cubrir el caso de valor igual). Si se prefiere saltar los iguales, es un cambio chico más una prueba.
- `agregarHito`, `renombrarHito`, etc. devuelven la obra completa (copia), no solo el hito.
- Sin cambios fuera de `src/obras/`, `tests/apoyo/datos-de-obras.ts`, `tests/recorrido/seguimiento-obra.test.ts` y el glob de `stryker.config.json`.
- Atención 002c: `cambiarCondiciones` ya calcula `valorAprobado = nuevaBase + (valorAprobado - valorBase)` para conservar los adicionales; en 002a esa suma da siempre la base y no tiene prueba que la distinga (002c la cubre con su escenario de adicionales). Las filas de cobros y adicionales de `VALE_EN` no se usan hasta 002c.

#### Corrección tras la primera revisión (2026-12-10)

Corregido el bloqueante (umbral de mutación por archivo) y los menores que eran pruebas faltantes. Solo se tocó `src/obras/obras.ts` (una línea), `src/obras/obras.test.ts` y la ficha; los dos recorridos no cambiaron.

**Cambio de código (TDD, rojo primero):** `registrarObra` con `null`, `undefined`, un texto o un número como datos lanza `DatoInvalido('Faltan los datos de la obra')`. La comprobación va después de la del conjunto, para que un conjunto ajeno siga dando "no encontrado".

| Escenario (prueba en `obras.test.ts`) | Rojo | Verde |
| --- | --- | --- |
| registrar la obra con null / undefined / un texto / un número como datos (4 filas) | `expected TypeError: Cannot read properties of null… to be an instance of DatoInvalido`; con texto y número: `expected 'el valor aprobado debe ser un número …' to be 'Faltan los datos de la obra'` | sí |
| un conjunto ajeno sigue dando "no encontrado" aunque los datos sean null | pasó de entrada (la validación del dueño va primero); rota a mano: poner la comprobación de datos antes de la del conjunto, `expected DatoInvalido: Faltan los datos de la obra to deeply equal NoEncontrado: no encontrado`; restaurado | sí |
| renombrar un hito a su mismo nombre / con otras mayúsculas (2 filas) | pasó de entrada; rota a mano: quitar `h.id !== hitoId &&` en `nombreDeHito`, fallaron 2 | sí |
| cambiar solo la fecha de entrega: una entrada de historial, el valor no cambia | pasó de entrada; rota a mano: validar el valor base aunque no venga, falló 1; y `if (nuevaBase !== undefined)` a `if (true)`, falló 1 | sí |
| cambiar solo el valor base: una entrada de historial, la entrega no cambia | pasó de entrada; rota a mano: validar la entrega aunque no venga, fallaron 2; y `if (nuevaEntrega !== undefined)` a `if (true)`, falló 1 | sí |
| `obrasDe` de un administrador sin conjuntos da `[]` | pasó de entrada; rota a mano: quitar `&& conjuntoId !== undefined` del `throw`, falló 1 | sí |
| `obrasDe` de un conjunto propio sin obras da `[]` | pasó de entrada; rota a mano: lanzar `NoEncontrado` también sin `suyos.length === 0` (solo con `conjuntoId`), fallaron 8 | sí |
| una obra sin identificar da "no encontrado" | pasó de entrada; rota a mano: la lista de obras empieza con un elemento falso, falló 1 | sí |
| los tres errores tienen su nombre y su mensaje | pasó de entrada; rota a mano: mensaje de `NoEncontrado` vacío, falló 1; nombre de `TransicionInvalida` vacío, falló 1 | sí |
| registrar con X dice "mensaje" (12 filas: obra, proveedor, quién aprobó, valor, entrega) | pasó de entrada; rota a mano: nombre del campo vacío en `registrarObra`, fallaron 4; texto que no es texto aceptado, fallaron 2 | sí |
| los cambios y los hitos inválidos dicen qué campo falló | pasó de entrada; cubierta por la rotura anterior del nombre del campo y por la mutación (todas las cadenas de `obras.ts` y `validar.ts` mueren) | sí |
| teléfono del proveedor: 10 válidos con su forma guardada | pasó de entrada; rota a mano: buscar `+` al final en vez de al principio, fallaron 6 | sí |
| teléfono del proveedor: 17 rechazados (letras, largos, 57 sin ser colombiano, internacional de 7 y 16 dígitos) | pasó de entrada; rotas a mano: regex sin `^` de `COLOMBIANO`, falló 1; regex de dígitos sin `^`, falló 1; rango internacional 7 a 16, fallaron 2 | sí |
| la fecha no es de calendario (9 filas) y 29 de febrero bisiesto sí | pasó de entrada; rotas a mano: regex de fecha sin `^`, falló 1; `\|\|` en vez de `&&` entre mes y día, falló 1 | sí |
| un nombre de obra de exactamente 200 letras se acepta | pasó de entrada; rota a mano: `>=` en vez de `>`, falló 1 | sí |
| recorrido 1 (camino principal) | pasó de entrada; rota a mano: `marcarHito` termina la obra cuando todos los hitos están listos, `expected 'Terminada' to be 'En curso'`; restaurado | sí |
| recorrido 2 (caso que falla) | pasó de entrada; rota a mano: quitar la comprobación del dueño en `buscar`, `expected function to throw an error, but it didn't`; restaurado | sí |

**Mutación por archivo** (`npm run mutation -- --mutate "src/obras/*.ts,!src/obras/*.test.ts"`, antes y después)

| Archivo | Antes | Después |
| --- | --- | --- |
| `errores.ts` | 42,86 % | 100 % |
| `fechas.ts` | 100 % | 100 % |
| `obras.ts` | 88,75 % | 99,41 % |
| `validar.ts` | 63,01 % | 95,21 % |
| Total | 76,18 % | 97,56 % |

Sobreviven 8 mutantes, todos sin forma de matarlos desde la interfaz: `obras.ts` `nuevaBase - (…)` (la diferencia de adicionales vale siempre 0 hasta 002c); `validar.ts` en `esFechaDeCalendario` las comprobaciones de año y de día son redundantes con la del mes (4 mutantes y la variante `||` del año); `startsWith('57') && (true)` (un número con 57 y 12 dígitos sin `+` da el mismo resultado por las dos ramas); y el `typeof` previo de `monto` y de `fecha` (la función siguiente ya rechaza lo que no es número o texto).

**Resultados (Node 24)**
- `npm test -- src/obras`: 145 pruebas pasan (81 antes).
- `npm test` (suite completa): 6 archivos, 224 pruebas pasan, 0 fallan.
- `npm run typecheck`: sin errores.

### 002b

Implementador (2026-12-10). Solo 002b: colores. Nada de plata.

**Archivos**
- Nuevos: `src/obras/colores.ts` (`colorDe(obra, hoy)`: color y motivos), `src/obras/colores.test.ts` (10 pruebas, una por escenario, por la interfaz pública `obrasDe`), `tests/recorrido/seguimiento-obra-colores.test.ts` (2 recorridos).
- Editados, solo líneas aditivas: `src/obras/tipos.ts` (tipo `Color`, constantes `MOTIVO_ENTREGA` y `motivoHitoAtrasado`, tipo `ObraConColor`) y `src/obras/obras.ts` (`obrasDe` suma `color`, solo si hay, y `motivosColor`, con el "hoy" de Cali del reloj).
- Editado fuera del plan: 5 afirmaciones de `src/obras/obras.test.ts` (líneas 142, 175, 228, 357 y 376) pasaron de `toEqual([obra])` a `toMatchObject([obra])`, porque `obrasDe` ahora trae `motivosColor` y la obra devuelta por las operaciones no.

**Rojo.** Con un esqueleto de `colorDe` que devuelve siempre "sin color" y `obrasDe` ya cableado: 9 de 10 pruebas fallaron por afirmación.

| Escenario (prueba en `colores.test.ts`) | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| un hito sin marcar pasa su fecha meta y la obra se pone amarilla | `expected undefined to be 'Amarillo'` | sí |
| un hito sin fecha meta o ya listo nunca atrasa la obra, y una obra sin hitos nunca es amarilla | pasó de entrada (el esqueleto nunca da color); rota a mano: quitar `!h.listo &&`, `expected 'Amarillo' to be undefined`; y forzar siempre amarillo, `expected 'Amarillo' to be undefined`; restaurado | sí |
| marcar el hito atrasado quita el amarillo | `expected undefined to be 'Amarillo'` | sí |
| la obra pasa la fecha de entrega y se pone roja | `expected undefined to be 'Rojo'` | sí |
| una obra sin hitos también se pone roja al pasar la entrega | `expected undefined to be 'Rojo'` | sí |
| el rojo gana al amarillo | `expected undefined to be 'Rojo'` | sí |
| cambiar las fechas saca la obra del color | `expected undefined to be 'Rojo'` | sí |
| una obra Terminada no tiene color aunque haya pasado la entrega | `expected undefined to be 'Rojo'` | sí |
| un hito que nace atrasado pone la obra amarilla en la misma consulta | `expected undefined to be 'Amarillo'` | sí |
| desmarcar un hito vencido devuelve el amarillo | `expected undefined to be 'Amarillo'` | sí |
| recorrido 1 (amarilla el 19, se quita, roja el 31) | pasó de entrada (se escribió con el módulo hecho); rota a mano: quitar `!h.listo &&`, `expected 'Amarillo' to be undefined`; restaurado (cambiar `>` por `>=` no lo rompe: ese borde lo cubren las pruebas de `colores.test.ts`) | sí |
| recorrido 2 (hito sin fecha no atrasa) | pasó de entrada; rota a mano: `hoy > (h.fechaMeta ?? "0")`, `expected 'Amarillo' to be undefined`; restaurado | sí |

El borde 23:59 y 0:00 en Cali lo cubren las dos primeras filas con amarillo y rojo. La prueba de "Terminada sin color" se vio fallar solo contra el esqueleto; no se rompió a mano la línea de `Terminada`, pero la mutación la cubre (no sobrevive).

**Escenarios cubiertos:** los 10 de 002b.

**Resultados (Node 24)**
- `npm run typecheck`: sin errores.
- `npm test`: 8 archivos, 236 pruebas pasan, 0 fallan.
- Mutación (`npm run mutation -- --mutate "src/obras/*.ts,!src/obras/*.test.ts"`, total 97,61 %, supera el 80 %): `colores.ts` 97,44 %, `errores.ts` 100 %, `fechas.ts` 100 %, `obras.ts` 99,43 %, `tipos.ts` 100 %, `validar.ts` 95,21 %.
- Sobrevivientes de 002b: 1 en `colores.ts:11` (`h.fechaMeta !== undefined` cambiado por `true`): equivalente, porque `hoy > undefined` ya da falso. Los demás son los de 002a, sin cambios.

**Desvíos del plan**
- El rojo se hizo por grupo (esqueleto y las 10 pruebas a la vez), no una prueba por vez.
- Orden de motivos: primero la entrega, luego un motivo por cada hito atrasado, en el orden de los hitos.
- Sin color: `color` no existe en el objeto (queda `undefined`) y `motivosColor` es `[]`.
- `obrasDe` devuelve `ObraConColor[]`; las demás operaciones siguen devolviendo `Obra`, sin color.

### 002c

Implementador (2026-12-10). Solo 002c: plata. Más los dos menores de 002a (fecha con año 0000-0099 y fecha dada como arreglo). Sin colores.

**Archivos**
- Nuevos: `src/obras/plata.ts` (`recalcular`: cobrado sin contar anulados, por cobrar y adicionales pendientes), `src/obras/plata.test.ts`, `tests/apoyo/datos-de-plata.ts`, `tests/recorrido/seguimiento-obra-plata.test.ts`.
- Editados: `src/obras/obras.ts` (`registrarCobro`, `anularCobro`, `registrarCobroAdicional`, `resolverCobroAdicional`; campos nuevos en la obra; `cambiarCondiciones` valida el máximo seguro y lo cobrado), `src/obras/tipos.ts` (`Cobro`, `CobroAdicional`, campos de plata en `Obra`), `src/obras/validar.ts` (`fechaHastaHoy`), `src/obras/errores.ts` (`TransicionInvalida` con un tercer parámetro opcional: "No se puede anular un cobro en estado Anulado"). `reglas.ts` no cambió: las filas de cobros ya estaban escritas en 002a y alcanzaron.

**Cómo se hizo el rojo.** Primero un esqueleto que compila (operaciones que no validan ni guardan), luego cada grupo de escenarios se escribió y se vio fallar por afirmación antes de su código. Cuando una prueba fallaba por una preparación que aún no existía (`TypeError ... 'id'`) se implementó primero esa operación y se volvió a correr para ver el rojo de la afirmación.

| Escenario (prueba en `plata.test.ts`) | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| los cobros suman y se compara con el valor aprobado | `expected +0 to be 35000000` | sí |
| un cobro normal que pasa el valor aprobado se rechaza | `expected function to throw an error, but it didn't` | sí |
| un cobro con datos inválidos se rechaza (15 filas: monto 0, -0, negativo, decimal, NaN, Infinity, null, texto, 9007199254740992; fecha "11/12/2026", "2026-02-30", 0050-06-15, 0000-01-01, 0099-12-31, arreglo `["2026-12-10"]`) | `expected function to throw an error, but it didn't` | sí |
| la fecha de un cobro no puede ser posterior a hoy en Cali | `expected function to throw an error, but it didn't` | sí |
| un cobro mal digitado se anula, queda visible como anulado y se registra el correcto | `expected { …(4) } to match object { monto: 15000000, …(2) }` | sí |
| anular dos veces conserva la fecha original y un cobro ajeno da "no encontrado" | `expected function to throw an error, but it didn't` | sí |
| un cobro anulado no cuenta al cobrar de nuevo ni al bajar la base | la primera corrida falló por la prueba (preparación: 40.000.000 y 10.000.000 vigentes pasaban de 48.000.000, `DatoInvalido: El cobro pasa el valor aprobado`); se corrigió la prueba. Rotas a mano: `c.estado === 'Registrado'` por `true` en `recalcular`, `DatoInvalido: El cobro pasa el valor aprobado de la obra`; quitar el tope de lo cobrado en `cambiarCondiciones` (`< obra.cobrado` por `< 0`), `expected function to throw an error, but it didn't` | sí |
| en una obra Terminada todavía se anula un cobro mal digitado | pasó de entrada (la tabla `VALE_EN` de 002a ya lo permitía); rota a mano: quitar `'Terminada'` de `anular un cobro de`, falló 1 | sí |
| un cobro adicional queda pendiente y no cambia la plata | `expected [] to have a length of 1 but got +0` | sí |
| aprobar el cobro adicional sube el valor aprobado y solo guarda fecha y hora | `expected { …(5) } to deeply equal { …(6) }` (antes `TypeError … reading 'id'` por la preparación; se implementó el registro y se repitió) | sí |
| después de aprobar el adicional se puede cobrar hasta el valor nuevo | `DatoInvalido: El cobro pasa el valor aprobado de la obra` | sí |
| rechazar el cobro adicional no cambia el valor aprobado | `expected { …(5) } to match object { estado: 'Rechazado', …(1) }` | sí |
| un cobro adicional ya resuelto no se resuelve otra vez (4 filas) | `expected function to throw an error, but it didn't` | sí |
| resolver el Pendiente con "si", 1, 0, null o undefined (5 filas) | `expected function to throw an error, but it didn't` | sí |
| un cobro adicional que no existe o es de otra obra se rechaza | `expected function to throw an error, but it didn't` | sí |
| dos adicionales aprobados suman, y aprobar uno tras rechazar otro funciona | `expected 48000000 to be 55500000` | sí |
| un cobro adicional con datos inválidos se rechaza (13 filas) | `expected function to throw an error, but it didn't`; al implementar el registro, las 13 pasaron | sí |
| el monto que justo cabe en el máximo seguro y un motivo de 200 letras se aceptan | pasó de entrada (el borde exacto lo cumple la comparación `>` escrita junto con la prueba de datos inválidos); no la rompí a mano, la mutación la cubre (sin sobrevivientes en la línea del tope) | sí |
| aprobar un adicional que haría pasar el máximo seguro se rechaza | `expected 9007199254740000 to be 9007199254740900` | sí |
| cambiar el valor base conserva los adicionales aprobados y no baja de lo cobrado | pasó de entrada (la suma de 002a ya conservaba la diferencia); rotas a mano: ignorar los adicionales (`0`), falló 2; restar en vez de sumar, falló 2 | sí |
| se puede terminar con hitos sin marcar y con un adicional pendiente | pasó de entrada; rota a mano: `marcarTerminada` exige hitos listos y sin adicionales pendientes, falló 1 | sí |
| en una obra Terminada todavía se registran cobros y se resuelven adicionales, pero no se abren adicionales nuevos | pasó de entrada; rotas a mano: quitar `'Terminada'` de `registrar un cobro de`, de `resolver un cobro adicional de`, o agregarlo a `registrar un cobro adicional de`, falló 1 o 2 cada una | sí |
| nadie toca la plata de una obra ajena, ni con datos inválidos (6 operaciones, obra En curso y Terminada) | pasó de entrada (el dueño es parte de `buscar`); rotas a mano: quitar la comprobación del dueño, fallaron 14; registrar el cobro sin dueño, falló 2 | sí |
| administrador inexistente o vacío recibe el mismo "no encontrado" (6 operaciones) | pasó de entrada; cubierta por las roturas anteriores del dueño | sí |
| "no encontrado" gana a "transición inválida" en una obra ajena Terminada | pasó de entrada; cubierta por la prueba de obra ajena con `terminada = true`; rota a mano: adicional inexistente da `DatoInvalido`, falló 1 | sí |
| cambiar el valor base no puede pasar el máximo seguro con los adicionales aprobados | `expected function to throw an error, but it didn't` | sí |

Menores de 002a, pedidos por la revisión y la prueba:

| Escenario | Rojo | Verde |
| --- | --- | --- |
| fecha de cobro con año 0050, 0000 o 0099 se rechaza (y el adicional con 0050) | rojo con el esqueleto (`expected function to throw an error, but it didn't`); al implementar, pasaron sin tocar `esFechaDeCalendario` (ya rechaza esos años). Rota a mano: quitar `enUtc.getUTCFullYear() === anio &&`, fallaron 4 (los 3 años del cobro y el 0050 del adicional); restaurado | sí |
| fecha de cobro dada como arreglo `["2026-12-10"]` da dato inválido | rojo con el esqueleto; después pasó sin cambiar `validar.fecha`. Rota a mano: quitar `typeof valor !== 'string' \|\|`, falló 1; restaurado | sí |

Recorrido (`tests/recorrido/seguimiento-obra-plata.test.ts`, 2 pruebas): pasaron de entrada al escribirse con el módulo ya hecho; rotas a mano: quitar el tope de cobro (falló el caso que falla) y que aprobar no sume (falló el camino principal); restauradas.

**Escenarios cubiertos:** los 24 de 002c (cobros 8, adicionales 9, condiciones, terminación y permisos 7), con los esquemas en `it.each`. `plata.test.ts` tiene 68 pruebas contando cada fila.

**Resultados (Node 24)**
- `npm test -- src/obras`: 213 pruebas pasan (145 de 002a y 68 nuevas).
- `npm run typecheck`: sin errores.
- `npm test` (suite completa): 8 archivos, 294 pruebas pasan, 0 fallan.
- Mutación (`npm run mutation -- --mutate "src/obras/*.ts,!src/obras/*.test.ts"`): total de `src/obras` 93,45 %. Por archivo: `errores.ts` 100 %, `fechas.ts` 100 %, `plata.ts` 100 %, `obras.ts` 91,07 %, `validar.ts` 96,71 %. Todos sobre 80 %. Sobreviven 29 mutantes + 2 sin cobertura: en su mayoría los textos de los mensajes de error nuevos de `obras.ts` (líneas 154-157, 177-181, 193-195, que las pruebas no comparan por su texto, solo por el tipo de error), `[]` de `adicionalesPendientes` inicial (línea 73) y las guardas `typeof datos !== 'object'` de `registrarCobro` y `registrarCobroAdicional`; en `validar.ts` los equivalentes de 002a (comprobaciones de día y mes redundantes, `typeof` previo de `monto` y teléfono) y el mensaje de `fechaHastaHoy`.

**Desvíos del plan**
- `reglas.ts` no se tocó: las filas de 002a ya decían lo que 002c necesitaba.
- `plata.ts` solo trae `recalcular`; el resto de la lógica de plata quedó en `obras.ts` junto a las otras operaciones (una función más, no un módulo aparte).
- Las pruebas de plata se escribieron por grupos de escenarios y no una a una; cada grupo se vio fallar por afirmación antes del código.
- Los cuatro campos que `obrasDe` suma son `cobros`, `cobrosAdicionales`, `cobrado`, `porCobrar` y `adicionalesPendientes` (cinco, con la lista).
- No se tocó nada de colores ni `reglas.ts`; el traslape con 002b es `obras.ts` y `tipos.ts` (líneas aditivas).

### Unión de 002b y 002c (2026-12-10)

Implementador. Merge de 002b (colores) y 002c (plata) sobre 002a; el conflicto de `src/obras/obras.ts` ya estaba resuelto (`obrasDe` devuelve `ObraConColor[]` y trae las operaciones de plata). Esta parte corrige las pruebas que la unión dejó frágiles y fija que ambos juegos de campos llegan juntos.

**Archivos**
- Editado: `src/obras/plata.test.ts` (línea 199).
- Nuevo: `tests/recorrido/seguimiento-obra-plata-y-colores.test.ts` (1 prueba de recorrido que mezcla plata y colores).
- Sin cambios de código de producción.

**Afirmaciones frágiles.** Se revisaron todas las `toEqual` de `plata.test.ts`, `obras.test.ts` y `tests/recorrido`. Solo una comparaba `obrasDe(...)[0]` contra lo que devuelve una operación (que no trae `motivosColor`): la de "un cobro adicional ya resuelto no se resuelve otra vez", ahora con `toMatchObject(resuelto)`. Las demás quedan igual y no se vuelven frágiles: comparan `obrasDe` contra `obrasDe` (líneas 353 y 365, con `antes`), o contra `[]`, o campos sueltos (`cobros`, `anuladoEn`, `cobrosAdicionales`), o un elemento de `cobrosAdicionales` que `obrasDe` no decora. Las de `obras.test.ts` comparan `obrasDe` contra `obrasDe` o `[]`.

| Escenario | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| un cobro adicional ya resuelto no se resuelve otra vez (4 filas) | rojo con la unión tal como llegó: `AssertionError: expected { …(18) } to deeply equal { …(17) }` en las 4 filas (`obrasDe` agrega `motivosColor`) | sí, 68 de 68 en `plata.test.ts` tras pasar a `toMatchObject` |
| recorrido: la lista de obras trae a la vez plata (`cobrado`, `porCobrar`, `adicionalesPendientes`) y color (`color`, `motivosColor`) | pasó de entrada (la unión ya devolvía los dos juegos y ninguna prueba lo fijaba). Rotas a mano en `obrasDe` y `recalcular`, cada una falló 1 con `expected { …(19) } to match object { cobrado: 15000000, …(4) }` o similar: (A) `motivosColor: []`; (B) quitar `...(color && { color })`; (C) `adicionalesPendientes = []` en `plata.ts`; (D) `porCobrar = valorAprobado`. Restauradas y verificadas con `diff` | sí |

**Resultados (Node 24)**
- `npm run typecheck`: sin errores.
- `npm test`: 11 archivos, 307 pruebas pasan, 0 fallan.
- Mutación (`npm run mutation -- --mutate "src/obras/*.ts,!src/obras/*.test.ts"`): total 93,86 %; 489 muertos, 30 sobrevivientes, 2 sin cobertura. Por archivo: `colores.ts` 97,44 %, `errores.ts` 100 %, `fechas.ts` 100 %, `obras.ts` 91,25 %, `plata.ts` 100 %, `tipos.ts` 100 %, `validar.ts` 96,71 %. Todos sobre 80 %.

**Desvíos del plan:** ninguno. La ficha no tenía marcas de conflicto.

## Revisión

### 002a

#### Primera vuelta (2026-12-10, agente `revisor` en Sonnet con contexto limpio, respuesta pegada tal cual)

Nota de la sesión principal: la revisión en sesión aparte (`claude -p --agent revisor`) no pudo correr en este contenedor porque Claude Code no tiene sesión iniciada dentro de él ("Authentication error"). Se usó el subagente `revisor`, que arranca con contexto limpio y solo recibió la ruta de la ficha y el commit.

Resultado: con bloqueantes

Bloqueantes
- [stryker.config.json con src/obras/validar.ts y src/obras/errores.ts] `npm run mutation` con el glob `src/obras/*.ts` da 76,18 % en total y sale con error (`break` 80). Por archivo: `validar.ts` 63,01 %, `errores.ts` 42,86 %, `obras.ts` 88,75 %, `fechas.ts` 100 %. Faltan pruebas:
  - `COLOMBIANO` en `validar.ts:6` (sin `^`, sin `$`, `60\d` en vez de `60\d{8}`): falta un fijo `60…`, un número con `+57` o `57` al inicio, uno con letras o de más dígitos y uno internacional.
  - Mensajes y `name` de los tres errores de `errores.ts`: comparar el mensaje o `toEqual` contra el error completo.
  - Textos de campo en `validar.texto`, `validar.monto` y `validar.fecha` (`obras.ts:43,53,57,61,62,75,76,95,108`, `validar.ts:34,47,53,60,66`): comprobar que el mensaje nombra el campo.

Menores
- [obras.ts:44] Falta probar renombrar un hito a su mismo nombre o cambiándole solo mayúsculas (debe aceptarse).
- [obras.ts:75-82] Falta probar que cambiar solo la entrega o solo la base deja una sola entrada de historial y no toca el otro campo.
- [obras.ts:85] `nuevaBase + (valorAprobado - valorBase)` queda para 002c.
- [obras.ts:14, 145] Falta probar que `obrasDe` de un administrador sin conjuntos devuelve `[]`, y con un conjunto propio sin obras también.
- [validar.ts:8,21] Copias de `src/tareas-operativas/`, como pide el plan.
- [obras.ts:51-70] `registrarObra(…, null)` lanza `TypeError`, no `DatoInvalido`.
- [tests/recorrido/seguimiento-obra.test.ts] Los dos recorridos pasaron de entrada sin rotura a mano.
- Tabla rojo/verde completa para los 28 escenarios.

Escenarios sin prueba: ninguno.

Veredicto: comportamiento correcto; el bloqueante es solo el umbral de mutación por archivo.

#### Segunda vuelta (2026-12-10, agente `revisor` en Sonnet con contexto limpio; solo la corrección y regresiones)

Resultado: aprobada

Verificado por el revisor (Node 24): `npm test` 224 pruebas pasan; typecheck sin errores; mutación de `src/obras`: `errores.ts` 100 %, `fechas.ts` 100 %, `obras.ts` 99,41 %, `validar.ts` 95,21 %, total 97,56 % (8 sobrevivientes). El cambio de código es una línea en `obras.ts:53` (datos que no son objeto dan `DatoInvalido`, después de la comprobación del dueño). Los menores de pruebas faltantes de la primera vuelta quedan cubiertos y la tabla rojo/verde está completa.

Bloqueantes: ninguno.

Menores:
- [validar.ts:25-29] La comprobación del año en `esFechaDeCalendario` no es redundante para años 0000 a 0099 (`Date.UTC` los lleva a 1900+). Sumar una fila con `0050-01-01` o corregir el texto de la ficha.
- [validar.ts:22-24] Las comprobaciones del día sí son redundantes.
- [obras.ts:85] `nuevaBase - (…)` sigue equivalente hasta 002c.

### 002b

#### Primera vuelta (2026-12-10, agente `revisor` en Sonnet con contexto limpio, resumen fiel)

Resultado: aprobada. Commit e4d0b30. 236 pruebas pasan, typecheck limpio, mutación de `src/obras` 97,61 % (`colores.ts` 97,44 %, `obras.ts` 99,43 %); solo sobrevive el mutante equivalente de `colores.ts:11`.

Bloqueantes: ninguno. Los 10 escenarios están implementados; el "hoy" de Cali no depende de la zona del servidor; el rojo gana al amarillo con la entrega primero; Terminada no tiene color; un hito sin fecha o listo no atrasa.

Menores: la línea de Terminada en `colorDe` solo se vio fallar contra el esqueleto; cinco afirmaciones de `obras.test.ts` pasaron a `toMatchObject` (coherente con el plan); `color` queda ausente cuando no hay atraso; no hay prueba directa del borde 23:00 en Cali para colores (sí 23:59 y 00:00).

### 002c

#### Primera vuelta (2026-12-10, agente `revisor` en Sonnet con contexto limpio, resumen fiel)

Resultado: aprobada. Commit 60894a5. 294 pruebas pasan, typecheck limpio, mutación de `src/obras` 93,45 % (`plata.ts` 100 %, `validar.ts` 96,71 %, `obras.ts` 91,07 %).

Bloqueantes: ninguno. Verificados: tope exacto de cobro se acepta y un peso más se rechaza; máximo seguro validado al registrar y al aprobar adicionales y en `cambiarCondiciones`; los anulados no cuentan; bajar la base por debajo de lo cobrado se rechaza; aprobar un adicional solo sube el valor aprobado y guarda `resueltoEn`; `aprobado` exige booleano; Terminada acepta cobros, anulaciones y resolver adicionales, no adicionales nuevos ni cambios de condiciones; "no encontrado" > "transición inválida" > "dato inválido"; todas las operaciones pasan por el dueño del conjunto; borde 23:00 en Cali probado; doble anulación conserva `anuladoEn`; copias con `structuredClone`.

Menores: cobro con fecha anterior a la creación de la obra se acepta (supuesto ya decidido en el ciclo 2); un doble toque registra dos cobros idénticos (se corrige anulando; tema de la interfaz futura); 29 mutantes sobrevivientes, la mayoría textos de mensajes de error, revisar que el `EqualityOperator` sobreviviente no sea un borde de monto; el borde exacto del adicional en el máximo seguro solo lo respalda la mutación.

### Unión de 002b y 002c

#### Revisión de la unión (2026-12-10, agente `revisor` en Sonnet con contexto limpio, resumen fiel)

Resultado: aprobada. Commit bf03ac0. 307 pruebas pasan, typecheck limpio, mutación de `src/obras` 93,86 % (`obras.ts` 91,25 %, `plata.ts` 100 %, todos los archivos sobre 80 %).

Bloqueantes: ninguno. `obrasDe` trae plata y colores sin pisarse; la tabla `VALE_EN` conserva las reglas de Terminada de las dos partes; todas las operaciones de plata pasan por el dueño del conjunto y "no encontrado" va antes que el estado; las reglas de plata siguen intactas; el único cambio en pruebas viejas es `plata.test.ts:199` a `toMatchObject`.

Menores: falta una prueba de obra Terminada con plata vista por `obrasDe` (debe traer `cobrado` y `porCobrar` sin `color`; el código ya lo hace); 24 sobrevivientes en `obras.ts` y 5 en `validar.ts`, la mayoría mensajes de error; `adicionalesPendientes` y `porCobrar` se guardan y se recalculan en cada operación, calcularlos al leer evitaría desincronizarlos.

## Prueba

### 002a

Resultado: en verde (2026-12-10, probador, Node 24.24.0; sin instalar nada ni hacer commit; solo se editó esta ficha)

Suite: 224 pruebas, 224 pasan, 0 fallan (6 archivos). `npm run typecheck`: sin errores.
Extremo a extremo: `npm test -- tests/recorrido`: 2 archivos, 4 pruebas, 4 pasan. `seguimiento-obra.test.ts` cubre el camino principal (registrar, tres hitos, marcar, la obra sigue En curso hasta terminarla) y el caso que falla (marcar hito y terminar la obra de pance de Hernán: "no encontrado", nada cambia, no aparece en la lista de almendros-hernan). Sin servidor ni pantallas: Playwright no aplica todavía y no hay auditoría de accesibilidad (la tarea no tiene pantallas).
Piso de calidad: sin `.skip`, `.only`, `.todo`, `ts-ignore`, `Stryker disable`, `istanbul` ni `eslint-disable` en `src/obras` ni `tests`; `stryker.config.json` y `vitest.config.ts` sin cambios frente a HEAD (el umbral `break` sigue en 80). Sin pruebas borradas (el único cambio sin confirmar es esta ficha).
Mutación: `npm run mutation` oficial: total 95,59 % (607 muertos, 28 sobrevivientes), exit 0, umbral 80 superado. Por archivo de `src/obras` (el glob oficial ya los incluye; repetida solo sobre `src/obras/*.ts` con el mismo resultado): `errores.ts` 100,00 %, `fechas.ts` 100,00 %, `obras.ts` 99,41 %, `validar.ts` 95,21 %; total de `src/obras` 97,56 % (320 muertos, 8 sobrevivientes). Todos los archivos pasan 80 %. De paso, `tareas-operativas` (no es de esta tarea): `fechas-bogota.ts` 84,62 %, `tareas-operativas.ts` 95,10 %, `telefono.ts` 97,78 %, `validar.ts` 82,61 %, `zona.ts` 88,89 %.
Sobrevivientes (8, ninguno bloquea):
- `obras.ts:86` `+` por `-` en `nuevaBase + (valorAprobado - valorBase)`: equivalente en 002a (valor aprobado = base siempre, la diferencia es 0). Se vuelve falta de prueba en 002c, cuando haya adicionales aprobados; ahí la prueba "cambiar el valor base conserva los adicionales aprobados" lo mata.
- `validar.ts:14` condición `internacional || digitos.length === 12` reemplazada por `true`: equivalente, un número que empieza con 57, no es internacional y no mide 12 dígitos no cumple `COLOMBIANO` ni con ni sin la rama.
- `validar.ts:27` (cuatro mutantes, comprobación del año en `esFechaDeCalendario`): falta una prueba, ver el menor de abajo.
- `validar.ts:46` y `validar.ts:53`, `typeof valor !== ...` quitado: la guarda es redundante para número y casi para fecha. Falta prueba para una fecha que sea un arreglo con una fecha válida (`['2026-12-30']`, que `RegExp.exec` convierte a texto y acepta). Menor.
Menor de la revisión sobre años 0000 a 0099 en `esFechaDeCalendario`: comprobado a mano con la misma lógica (`node`): `0000-01-01`, `0050-06-15` y `0099-12-31` dan `false` (se rechazan) y `0100-01-01` da `true`. No cambia el comportamiento: la comprobación del año sí es necesaria y hoy funciona (el código no tiene falla). Lo que falta es la prueba, y por eso sobreviven los mutantes de `validar.ts:27`. No se corrigió nada. Importa en 002c: una fecha de cobro `0050-01-01` no es "posterior a hoy", así que solo esta comprobación la rechazaría.
Fallas para el implementador: ninguna. Sugerido (no bloquea): sumar a `obras.test.ts` filas con `0050-06-15` y un arreglo como fecha, y mantener esta nota para 002c.

Estado de la ficha: 002a probada.

### 002b

Resultado: en verde (2026-12-10, probador, Node 24.24.0, sobre la rama 002-seguimiento-de-obra ya unida; sin instalar nada ni hacer commit). La corrida de la suite y de mutación es una sola para 002b y 002c, ver "Unión".

Suite (completa): 307 pruebas, 307 pasan, 0 fallan (11 archivos). `npm run typecheck`: sin errores.
Extremo a extremo: `tests/recorrido/seguimiento-obra-colores.test.ts` (parte de las 9 pruebas de los 5 archivos de recorrido, todas pasan). Sin pantallas ni servidor: sin auditoría de accesibilidad ni Playwright.
Mutación de `colores.ts`: 97,44 % (38 muertos, 1 sobreviviente). Sobreviviente `colores.ts:11:21`, en la condición `h.fechaMeta !== undefined` del hito atrasado: equivalente, sin fecha meta `hoy > undefined` da falso de todos modos.
Fallas para el implementador: ninguna.

Estado: 002b probada.

### 002c

Resultado: en verde (misma corrida que 002b, ver "Unión").

Suite: 307 pruebas, 307 pasan, 0 fallan. Typecheck limpio.
Extremo a extremo: `seguimiento-obra-plata.test.ts` pasa (en las 9 pruebas de recorrido).
Mutación: `plata.ts` 100,00 % (16 muertos, 0 sobrevivientes); `obras.ts` 91,25 % (271 muertos, 24 sobrevivientes, 2 sin cobertura), donde vive la lógica de cobros y adicionales; `validar.ts` 96,71 % (147 muertos, 5 sobrevivientes); `tipos.ts` 100 %. Ya no sobrevive `obras.ts:86` de la 002a ni los de `validar.ts:27` (el año 0050 y la fecha como arreglo ahora están en `plata.test.ts:47-50` y `:253`). Los 24 de `obras.ts` están en las líneas 75, 86-88, 156-159, 179-183, 195-197, casi todos mensajes de error y comparaciones de los dos bloques gemelos de 156 y 179; los de la revisión ya los habían anotado como menores. No bajan ningún archivo de 80 %.
Fallas para el implementador: ninguna. Sugerido (no bloquea): la prueba de obra Terminada con plata en `obrasDe`, y probar los mensajes de error de `obras.ts:156-183`.

Estado: 002c probada.

### Unión

Resultado: en verde (una sola corrida cubre 002b y 002c juntas, sobre HEAD bf03ac0 con solo esta ficha modificada).

Suite: 307 pruebas, 307 pasan, 0 fallan (11 archivos). `npm run typecheck`: sin errores.
Recorridos: `npm test -- tests/recorrido`: 5 archivos, 9 pruebas, 9 pasan (`ciclo-tarea-operativa`, `seguimiento-obra`, `seguimiento-obra-colores`, `seguimiento-obra-plata`, `seguimiento-obra-plata-y-colores`). El último cubre los dos módulos unidos.
Mutación oficial `npm run mutation`: total 93,72 % (776 muertos, 50 sobrevivientes, 2 sin cobertura), exit 0, umbral 80 superado. Repetida con `--mutate 'src/obras/*.ts,!src/obras/*.test.ts'` (ya estaba en la configuración): mismos números. Por archivo de `src/obras`: `colores.ts` 97,44 %, `errores.ts` 100 %, `fechas.ts` 100 %, `obras.ts` 91,25 %, `plata.ts` 100 %, `tipos.ts` 100 %, `validar.ts` 96,71 %. Todos sobre 80 %. De paso (no son de la tarea): `fechas-bogota.ts` 84,62 %, `tareas-operativas.ts` 95,10 %, `telefono.ts` 97,78 %, `validar.ts` de tareas-operativas 82,61 %, `zona.ts` 88,89 %.
Piso de calidad (diff de la 002a cerrada, 736fe70, a HEAD, en `src`, `tests` y configuración): sin `.skip`, `.only`, `.todo`, `xit`, `ts-ignore`, `ts-expect-error`, `eslint-disable`, `istanbul`, `Stryker disable` ni `as any` agregados; `stryker.config.json`, `vitest.config.ts` y `package.json` sin cambios (`break` sigue en 80). Ninguna prueba borrada. Cinco asserts de `obras.test.ts` pasaron de `toEqual` a `toMatchObject` sobre `obrasDe`: es lo que exige el plan (la obra nunca se compara entera para que 002b y 002c agreguen campos); cada uno sigue comparando todo lo que antes comparaba.
Accesibilidad: no aplica, la tarea no tiene pantallas.
Fallas para el implementador: ninguna.

Estado de la ficha: 002a, 002b, 002c y unión probadas.

## Cierre

### 002a

2026-12-10: 002a cerrada. Dos revisiones (la primera con un bloqueante de mutación, corregido) y una prueba en verde: 224 pruebas, typecheck limpio, mutación de `src/obras` 97,56 % (todos los archivos sobre 80 %; el más bajo `validar.ts` con 95,21 %) y mutación oficial 95,59 %. Pendiente para 002c: probar una fecha con año 0000-0099 y una fecha dada como arreglo (menores de la revisión y la prueba).

### 002b

2026-12-10: 002b cerrada. Revisión aprobada en la primera vuelta; probada junto con la unión.

### 002c

2026-12-10: 002c cerrada. Revisión aprobada en la primera vuelta; probada junto con la unión. Cubre también los dos menores pendientes de 002a (año 0000-0099 y fecha como arreglo).

### Ficha 002 completa

2026-12-10: la ficha 002 queda cerrada. Suite completa 307 pruebas en verde, typecheck limpio, 9 recorridos en verde, mutación oficial 93,72 % y mutación de `src/obras` 93,86 %, con todos los archivos sobre 80 % (el más bajo `obras.ts`, 91,25 %). 002b y 002c se implementaron en paralelo en árboles de trabajo separados y se unieron con un solo choque, en `obrasDe`.

Desvío del ciclo: la revisión en sesión aparte (`claude -p --agent revisor`) no pudo correr en el contenedor en la nube porque Claude Code no tiene sesión iniciada dentro de él. Todas las revisiones las hizo el subagente `revisor`, con contexto limpio. Si se quiere la revisión aparte, hay que correrla en una máquina con Claude Code con la sesión iniciada.

Pendientes que no bloquean: probar una obra Terminada con plata vista por `obrasDe`; probar los mensajes de error de los cobros y adicionales en `obras.ts`; considerar calcular `porCobrar` y `adicionalesPendientes` al leer; evitar cobros duplicados por doble toque cuando haya interfaz. Términos para `GLOSSARY.md`: Valor aprobado, Cobrado, Cobro adicional, Cobro anulado.
