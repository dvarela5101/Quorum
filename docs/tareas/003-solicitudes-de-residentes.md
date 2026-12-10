# 003. Solicitudes de residentes

Issue: sin issue
Toca plata o permisos: sí (permisos: quién ve y pone la marca de residente prioritario, que nunca se le muestra al residente ni al consejo; cada conjunto es de un solo administrador, ADR 0001)
Estado: cerrada

## Pedido

De `docs/equipo.md`, fila de Juan Manuel: "Solicitudes de residentes: registrar una solicitud con su tipo, acuse con número de seguimiento y fecha de respuesta, plazos, estados, y residentes prioritarios (salen primero, plazo más corto, recordatorio a las 24 h, y la marca nunca se muestra al residente ni al consejo)."

Spec: sección "Solicitudes de residentes" de `docs/producto/reglas-de-negocio.md`, reglas 1, 2 y 5, y la tabla de tipos. Términos de `GLOSSARY.md`.

Igual que la 001a y la 002, es un módulo en memoria con reloj inyectado, en `src/solicitudes/`: sin WhatsApp, sin IA, sin base de datos y sin pantallas. Los mensajes al residente y al administrador son textos "por enviar", como en la 001.

Fuera de alcance en esta ficha (según `docs/equipo.md`):
- El borrador de respuesta con IA (regla 3).
- El registro de convivencia con fechas, partes y llamados de atención (regla 4).
- El informe mensual al consejo (regla 6).
- Convertir una solicitud de reparación en tarea operativa.
- Asistentes: igual que la 002, las operaciones reciben el `administradorId` del dueño del conjunto.

Quién trabaja: la tarea es de Juan Manuel, pero la lleva Yeiner con Claude por encargo ("Quiero que hagas la tarea de Juan Manuel, quiero que te autorespondas todo lo recomendable y comiences el ciclo, no me preguntes nada, solo chambea", Yeiner, 2026-12-10). Rama `claude/project-thread-ncdsfs`, creada desde `main` (que ya trae el ciclo y la 002).

### Respuestas de la persona (supuestos de la sesión principal, 2026-12-10)

Yeiner pidió que la sesión principal respondiera sola las preguntas de negocio con la opción recomendada. Ninguna es respuesta de Maria: son supuestos que Maria o Juan Manuel pueden cambiar. Las que dependen de una regla [Pendiente] quedan configurables y no como regla firme.

1. **¿Qué tipos hay?** Los cinco de la tabla: Reparación, Petición, Queja o reclamo, Convivencia y Sugerencia. El tipo lo pone quien registra la solicitud (en la v1 lo propondrá la IA; aquí llega ya puesto). No hay tipo "otro".
2. **¿Qué tipos tienen plazo?** Todos. "Ninguna se queda sin contestar." PQRS (petición, queja o reclamo, sugerencia) y convivencia son los que nombra la regla 2; reparación también recibe acuse, número y fecha de respuesta, porque la conversión a tarea operativa queda para otra ficha.
3. **¿Cuánto es el plazo?** Regla 2 está [Pendiente]: el plazo es configurable por conjunto, en días hábiles, con 3 por defecto. Entero de 1 a 30.
4. **¿Cómo se cuentan los días hábiles?** Lunes a viernes que no sean festivos de Colombia. Sábado y domingo no son hábiles. Los festivos se calculan con la ley colombiana (Ley 51 de 1983, "ley Emiliani"), sin paquete externo: fijos (1 de enero, 1 de mayo, 20 de julio, 7 de agosto, 8 de diciembre, 25 de diciembre), los que se corren al lunes siguiente (6 de enero, 19 de marzo, 29 de junio, 15 de agosto, 12 de octubre, 1 de noviembre, 11 de noviembre) y los que dependen de la Pascua (Jueves y Viernes Santo; Ascensión, Corpus Christi y Sagrado Corazón, corridos al lunes). Las fechas son de Cali (UTC-5). **[Por verificar]** si la Ley 1755 de 2015 aplica: no cambia este cálculo.
5. **¿Desde cuándo corre el plazo?** (ajustada tras la duda 1) El día en que se tiene por recibida la solicitud no cuenta (como el derecho de petición). La fecha de respuesta es el último día hábil del plazo. Si llega en día hábil, ese es el día de recibo: llega el jueves 10 de diciembre de 2026 con plazo 3, cuentan viernes 11, lunes 14 y martes 15, y vence el martes 15. Si llega en sábado, domingo o festivo, se tiene por recibida el siguiente día hábil y ese día tampoco cuenta: llega el sábado 12 de diciembre de 2026 con plazo 3, se tiene por recibida el lunes 14, cuentan martes 15, miércoles 16 y jueves 17, y vence el jueves 17. La hora real de llegada (`llegoEn`) no cambia; solo cambia desde qué día se cuenta. La fecha de llegada es la de Cali. La solicitud está vencida desde las 00:00 en Cali del día siguiente a la fecha de respuesta, si no se ha respondido. El recordatorio de 24 horas (respuesta 12) sigue contando horas corridas desde la llegada real, sea o no día hábil.
6. **Número de seguimiento.** Consecutivo por conjunto, empezando en 1, con el año: `2026-001`, `2026-002`… Se reinicia cada año (año de Cali). Lo ve el residente, así que no tiene ids internos ni la marca.
7. **Acuse.** Mensaje por enviar al residente, de inmediato al registrar: "Recibimos su solicitud. Su número de seguimiento es 2026-001. Le responderemos a más tardar el martes 15 de diciembre." Palabras de la vida real (skill `pantallas-para-mayores`), sin el tipo interno ni la marca.
8. **Estados.** Recibida → En trámite → Respondida. Recibida al registrar; el administrador la pasa a En trámite cuando empieza a atenderla (opcional: puede responder directo desde Recibida); Respondida cuando el administrador registra la respuesta (texto), que queda como mensaje por enviar al residente. Respondida es final. "Vencida" no es un estado: es una señal que se calcula con el reloj al consultar.
9. **¿Quién marca a un residente prioritario?** Solo el administrador dueño del conjunto (y sus asistentes, cuando existan). La marca es por residente (teléfono) y por conjunto. Se pone y se quita. Otro administrador recibe "no encontrado", sin pistas.
10. **¿Cuánto más corto es el plazo de un prioritario?** Configurable por conjunto, en días hábiles, con 2 por defecto, y siempre menor que el plazo normal (mínimo 1). Si el plazo normal es 1, el prioritario también es 1.
11. **¿Cuándo aplica la marca a una solicitud?** El plazo y el recordatorio se fijan al registrar la solicitud, según la marca de ese momento, porque el acuse ya le prometió una fecha al residente. Poner o quitar la marca después no cambia la fecha de solicitudes ya registradas. El orden ("salen primero") sí usa la marca de ese momento al registrar también, para que sea estable.
12. **Recordatorio a las 24 h.** Solo para solicitudes de residentes prioritarios: si a las 24 horas corridas de llegar no está Respondida, Quorum genera un mensaje por enviar al administrador (no al residente). Uno solo por solicitud. Se genera cuando el reloj pasa las 24 h y se consulta (igual que los plazos de la 001b). Si se respondió después de las 24 h, el recordatorio sigue existiendo con otro texto (supuesto 7 del plan).
13. **Orden de la lista del administrador.** Primero las de residentes prioritarios; dentro de cada grupo, por fecha de respuesta más cercana y luego por hora de llegada. Las Respondidas van al final.
14. **¿Dónde nunca aparece la marca?** En nada que vea el residente (acuse, respuesta, número) ni en lo que se prepare para el consejo. Como el informe al consejo es de otra ficha, este módulo expone una vista "para el consejo" con solo número, tipo, estado, fecha de llegada y fecha en que se respondió: sin la marca, sin la fecha límite (que delataría el plazo más corto), sin recordatorios y en orden de llegada, para que la próxima ficha no pueda filtrar la marca por accidente.
15. **Quién escribe.** El residente se identifica por teléfono (normalizado como en la 001, `+57…`) y nombre; la torre y el apartamento son opcionales. Un número que no está en la base se registra igual: los contactos son de otra ficha.

### Decisiones por confirmar (2026-12-10)

Resumen de todo lo que decidió la sesión principal (Claude, por encargo de Yeiner) sin que lo respondiera Maria ni Juan Manuel. Cada punto dice dónde está el detalle. Para cambiar uno, basta con anotarlo aquí con fecha y abrir una ficha 3NN con el cambio.

**Reglas de negocio (para Maria)**
1. **Plazo normal:** 3 días hábiles por defecto, configurable por conjunto de 1 a 30, porque la regla 2 sigue [Pendiente]. Respuesta 3.
2. **Todos los tipos tienen plazo**, también Reparación y Sugerencia ("ninguna se queda sin contestar"). Reparación no se convierte en tarea operativa en esta ficha. Respuesta 2 y supuesto 13.
3. **Días hábiles:** lunes a viernes sin festivos de Colombia (Ley 51 de 1983 y Pascua, calculados en código). No cubre puentes ni festivos extraordinarios decretados. Respuesta 4 y supuesto 11.
4. **Desde cuándo corre el plazo:** el día de llegada no cuenta. Si llega en sábado, domingo o festivo, se tiene por recibida el siguiente día hábil y ese día tampoco cuenta (sábado 12 de diciembre de 2026 con plazo 3 vence el jueves 17). Respuesta 5 y supuesto 1.
5. **Vencida** desde las 00:00 en Cali del día siguiente a la fecha de respuesta, si no se ha respondido. Respuesta 5.
6. **Número de seguimiento:** `2026-001`, consecutivo por conjunto, se reinicia cada año de Cali; pasando de 999 sigue `2026-1000`. Respuesta 6 y supuesto 4.
7. **Estados:** Recibida → En trámite (opcional) → Respondida, que es final. "Vencida" se calcula, no es un estado. Respuesta 8.
8. **Plazo de un prioritario:** 2 días hábiles por defecto, configurable y siempre menor que el normal (mínimo 1). Si luego se baja el normal, se usa el menor entre el corto y el normal menos 1. Respuesta 10 y supuesto 2.
9. **La marca se toma al registrar:** poner o quitar la marca después no cambia la fecha ni el orden de solicitudes ya registradas. Respuesta 11 y supuesto 16. Pregunta abierta: ¿deberían subir en la lista las solicitudes ya registradas de un residente recién marcado?
10. **Recordatorio a las 24 h:** solo para prioritarios, al administrador, 24 horas corridas desde la llegada real, uno por solicitud. Si se respondió después de las 24 h, el recordatorio queda con otro texto. No hay recordatorio de vencimiento. Respuesta 12 y supuesto 7.
11. **Orden de la lista:** prioritarios primero; luego fecha de respuesta más cercana; luego hora de llegada; las Respondidas al final. Respuesta 13 y supuesto 6.
12. **Riesgo aceptado:** el acuse de un prioritario promete una fecha más corta, y eso puede dejar ver la marca. La regla pide plazo más corto y el acuse debe dar la fecha. Supuesto 15.
13. **Vista para el consejo:** solo número, tipo, estado, fecha de llegada y fecha en que se respondió; sin la marca, sin la fecha límite, sin datos del residente, en orden de llegada. Respuesta 14 y supuesto 9.
14. **Marca por teléfono y conjunto:** se puede marcar un teléfono que nunca ha escrito; marcar dos veces o quitar a quien no está marcado no da error. Supuesto 8.

**Textos que ve la gente (para Maria, con la skill `pantallas-para-mayores`)**
15. Acuse: "Recibimos su solicitud. Su número de seguimiento es 2026-001. Le responderemos a más tardar el martes 15 de diciembre." El año solo aparece si cambia. Respuesta 7 y supuesto 3.
16. Recordatorio sin responder: "Han pasado 24 horas y la solicitud 2026-003 de Marta Ruiz en Los Almendros sigue sin respuesta. Debe responderse a más tardar el lunes 14 de diciembre."
17. Recordatorio respondido tarde: "Pasaron 24 horas sin respuesta a la solicitud 2026-003 de Marta Ruiz en Los Almendros. Ya se respondió."
18. Mensajes de error que verá el administrador: "Falta …", "Escriba menos en …: hasta N letras", "Escriba … como texto", "El tipo de solicitud no es válido", "El teléfono del residente no es válido", "El plazo debe ser un número entero de días hábiles, de 1 a 30", "El plazo corto debe ser …", "Faltan los datos de la solicitud", "No se puede <acción> una solicitud en estado <estado>". Están en `src/solicitudes/validar.ts` y `errores.ts`.

**Decisiones de equipo (para Juan Manuel, David y Yeiner)**
19. Glosario: se agregaron "Acuse", "Número de seguimiento", "Día hábil" y "Plazo prioritario" a `GLOSSARY.md`.
20. Archivos compartidos tocados: `stryker.config.json` (dos líneas en `mutate`), `GLOSSARY.md` y una línea en `docs/memoria/estado.md`.
21. `src/solicitudes` importa sin cambiar `hoyEnCali` (de `src/obras/fechas.ts`) y `normalizarTelefono` (de `src/tareas-operativas/telefono.ts`). Si esos módulos los mueven, hay que actualizar el import. Supuesto 14.
22. Asistentes, como en la 002: las operaciones reciben el `administradorId` del dueño; el permiso del asistente va en otra ficha. Supuesto 12.
23. Proceso: las revisiones las hizo el subagente `revisor` con contexto limpio y no una sesión aparte con `claude -p`, que no tiene sesión en el contenedor en la nube. La rama es `claude/project-thread-ncdsfs` y no `003-…`, porque esta sesión solo puede subir a esa rama. En la 003b las pruebas se escribieron juntas contra esqueletos antes del código (la revisión lo dejó como menor; 33 de 34 cayeron por afirmación).
24. Riesgo para la ficha del informe mensual: `Solicitud` trae `prioritaria` junto a `acuse` y `respuesta`. Lo que se mande al residente o al consejo debe tomar solo esos campos o la vista para el consejo, nunca el objeto entero.

## Plan

(Escrito el 2026-12-10 a partir de las 15 respuestas de arriba, que no se reabren, y reescrito el mismo día para aplicar la duda adversaria del ciclo 1 y las decisiones de la sesión principal, que mandan sobre la versión anterior. Lo dudoso quedó como supuesto explícito en la sección 6. No hay preguntas abiertas para la persona.)

### 1. Qué hace y qué no hace

Hace: crea el módulo `solicitudes` en memoria, con reloj inyectado y todo en `src/solicitudes/`. El administrador, dueño del conjunto (`administradorId`), puede:
- [003a] Registrar una solicitud de un residente (uno de los cinco tipos, residente por teléfono y nombre, descripción). Quorum le da número de seguimiento (`2026-001`, consecutivo por conjunto y por año de Cali), calcula la fecha de respuesta en días hábiles de Colombia (sin contar el día de recibo; si llega en sábado, domingo o festivo se tiene por recibida el siguiente día hábil; festivos calculados con código propio) y deja el acuse como mensaje por enviar al residente.
- [003a] Configurar por conjunto el plazo normal (1 a 30 días hábiles, 3 por defecto), pasar la solicitud Recibida a En trámite, responderla (la respuesta queda como mensaje por enviar) y ver la lista ordenada con la señal `vencida`, calculada con el reloj.
- [003b] Marcar y quitar la marca de residente prioritario (por teléfono y por conjunto). Las solicitudes de un prioritario, registradas mientras la marca está puesta, salen primero, tienen el plazo corto (2 por defecto, configurable) y generan un recordatorio al administrador a las 24 horas si siguen sin respuesta. Una vista "para el consejo" que no puede mostrar la marca.

No hace: borrador de respuesta con IA, registro de convivencia, informe mensual al consejo, convertir una reparación en tarea operativa, asistentes (ni `actorId`), WhatsApp real, IA, base de datos, pantallas, recordatorio de vencimiento (solo existe el de 24 h de prioritarios), cambiar el tipo o el residente de una solicitud ya registrada, ni reabrir una Respondida.

Modelo que 003a deja listo para 003b (para que 003b no reescriba 003a): cada solicitud trae `prioritaria` (siempre `false` en 003a), `llegoEn`, `fechaRespuesta`, `respondidaEn`, `acuse` y `respuesta`; la lista se ordena con un comparador por criterios en `reglas.ts`; el plazo se toma de una sola función en `reglas.ts`. 003b agrega archivos nuevos y unas líneas aditivas en `solicitudes.ts`, `tipos.ts` y `reglas.ts` (un criterio al comparador y el plazo corto). Las pruebas de 003a usan `toMatchObject` o campo por campo, nunca `toEqual` sobre la solicitud entera, para que 003b agregue campos sin romperlas.

Corte (la tarea pasa de 30 escenarios, así que se parte): **003a** registro, acuse, días hábiles y festivos, plazos, estados y permisos, **38 escenarios**; **003b** residentes prioritarios, **21 escenarios**. Total 59. 003a es larga, pero 7 son pruebas puras del calendario, varias son esquemas de una tabla y casi todo comparte los mismos datos de prueba; se acepta que pase de ~32 mientras quepa en una sesión. Si el implementador ve que no cabe, el corte natural es calendario y `textos.ts` primero (9 escenarios, sin módulo), y el resto después, sin cambiar el contenido. Cada parte con su ciclo completo (plan aprobado, implementación, revisión en sesión aparte porque la ficha toca permisos, prueba). 003b depende de 003a y se hace después, no en paralelo.

### 2. Escenarios de aceptación

Datos comunes:
- Hoy es el jueves 10 de diciembre de 2026, 9:00 en Cali (`2026-12-10T09:00-05:00`). Las horas se escriben con desfase y las pruebas corren con `TZ=UTC`. **Cada escenario fija el reloj que usa.**
- Los conjuntos y administradores son los de `tests/apoyo/datos-de-prueba.ts` (`almendros-gloria` y `lili` de Gloria; `pance` y `almendros-hernan`, de Hernán). Los datos propios van en `tests/apoyo/datos-de-solicitudes.ts`: residentes "Marta Ruiz" (`300 111 2233`, guardado `+573001112233`, Torre 2, apto 301) y "Jairo López" (`300 444 5566`), y una función que arma una Petición de ejemplo ("Necesito el paz y salvo para vender el apartamento").
- Orden de errores en todos los escenarios: "no encontrado" gana a "transición inválida" y esta gana a "dato inválido". Los errores se comparan completos (`toEqual`) y el mensaje no trae ids, dueño ni la marca.
- Los textos se guardan sin espacios sobrantes. Nombre, torre y apartamento miden hasta 200 caracteres; descripción y respuesta, hasta 2000.
- Los festivos de 2026 son: 1 ene, 12 ene, 23 mar, 2 abr, 3 abr, 1 may, 18 may, 8 jun, 15 jun, 29 jun, 20 jul, 7 ago, 17 ago, 12 oct, 2 nov, 16 nov, 8 dic y 25 dic. Los de 2027: 1 ene, 11 ene, 22 mar, 25 mar, 26 mar, 1 may, 10 may, 31 may, 7 jun, 5 jul, 20 jul, 7 ago, 16 ago, 18 oct, 1 nov, 15 nov, 8 dic y 25 dic.
- Cada escenario lleva su parte: [003a] o [003b]. Los esquemas cuentan como un escenario.

#### 003a. Registro, acuse, días hábiles, plazos, estados y permisos (38)

Calendario de Colombia, función pura con fechas en texto `AAAA-MM-DD`, en `calendario.test.ts` (7):

```
Escenario: los festivos de 2026 son los de la ley colombiana [003a]
  Cuando se piden los festivos de 2026
  Entonces son exactamente los 18 de arriba, en orden
  Y el 12 de octubre (lunes) no se corre, el 1 de noviembre (domingo) pasa al 2 y el 15 de agosto (sábado) pasa al 17

Escenario: los festivos de 2027 son los de la ley colombiana, con Reyes corrido al lunes 11 de enero y Semana Santa [003a]
  Cuando se piden los festivos de 2027
  Entonces son exactamente los 18 de arriba
  Y el 6 de enero (miércoles) no es festivo y el 11 sí; el Jueves y Viernes Santo son el 25 y el 26 de marzo; Ascensión, Corpus Christi y Sagrado Corazón caen el 10 de mayo, el 31 de mayo y el 7 de junio

Escenario: dos festivos que caen el mismo día cuentan una sola vez [003a]
  Cuando se piden los festivos de 2025 y de 2038
  Entonces en 2025 son 17 fechas, únicas y en orden (el 30 de junio de 2025 es San Pedro y Sagrado Corazón a la vez y sale una sola vez)
  Y Ascensión, Corpus Christi y Sagrado Corazón caen el 2 de junio, el 23 de junio y el 30 de junio
  Y en 2038 también son 17 fechas únicas, y Ascensión, Corpus Christi y Sagrado Corazón caen el 7 de junio, el 28 de junio y el 5 de julio

Escenario: la Pascua se calcula bien en otros años [003a]
  Cuando se piden los festivos de 2025, 2028, 2038, 2049 y 2076
  Entonces el Jueves y Viernes Santo son el 17 y 18 de abril de 2025, el 13 y 14 de abril de 2028, el 22 y 23 de abril de 2038, el 15 y 16 de abril de 2049 (Pascua el 18) y el 16 y 17 de abril de 2076 (Pascua el 19)

Esquema del escenario: qué días son hábiles [003a]
  Cuando se pregunta si <fecha> es día hábil
  Entonces la respuesta es <hábil>
  Ejemplos:
    | fecha      | hábil | motivo                                    |
    | 2026-12-14 | sí    | lunes normal                              |
    | 2026-12-12 | no    | sábado                                    |
    | 2026-12-13 | no    | domingo                                   |
    | 2026-12-08 | no    | Inmaculada (martes)                       |
    | 2026-12-24 | sí    | víspera de Navidad, no es festivo         |
    | 2026-12-25 | no    | Navidad                                   |
    | 2026-10-12 | no    | festivo que cae en lunes, no se corre     |
    | 2027-01-06 | sí    | Reyes ya no cae el 6                      |
    | 2027-01-11 | no    | Reyes corrido al lunes                    |
    | 2027-03-19 | sí    | San José se corre al lunes 22             |
    | 2027-03-22 | no    | San José corrido                          |
    | 2027-03-26 | no    | Viernes Santo                             |
    | 2027-03-25 | no    | Jueves Santo                              |

Esquema del escenario: se suman días hábiles sin contar la fecha de partida [003a]
  Cuando se suman <días> días hábiles a <partida> (un día hábil)
  Entonces la fecha es <vence>
  Ejemplos:
    | partida                          | días | vence      | por qué                                          |
    | 2026-12-10 jueves                | 3    | 2026-12-15 | viernes 11, lunes 14, martes 15                  |
    | 2026-12-07 lunes                 | 3    | 2026-12-11 | salta la Inmaculada del martes 8: miércoles 9, jueves 10, viernes 11 |
    | 2026-12-23 miércoles             | 3    | 2026-12-29 | jueves 24, salta Navidad y el fin de semana, lunes 28, martes 29 |
    | 2026-12-31 jueves                | 3    | 2027-01-06 | salta 1 de enero y el fin de semana: lunes 4, martes 5, miércoles 6 |
    | 2027-01-07 jueves                | 3    | 2027-01-13 | viernes 8, salta Reyes (lunes 11), martes 12, miércoles 13 |
    | 2027-03-23 martes                | 3    | 2027-03-30 | Semana Santa: miércoles 24, salta jueves 25 y viernes 26 y el fin de semana, lunes 29, martes 30 |
    | 2027-03-19 viernes               | 1    | 2027-03-23 | el lunes 22 es festivo                           |
    | 2026-12-11 viernes               | 1    | 2026-12-14 | salta el fin de semana                           |

Esquema del escenario: una solicitud que llega en día no hábil se tiene por recibida el siguiente día hábil [003a]
  Cuando se pide la fecha de recibo de <llegada>
  Entonces es <recibo>
  Y sumar 3 días hábiles a esa fecha da <vence>
  Ejemplos:
    | llegada                          | recibo     | vence      | por qué                                          |
    | 2026-12-10 jueves                | 2026-12-10 | 2026-12-15 | día hábil: es su propio día de recibo            |
    | 2026-12-12 sábado                | 2026-12-14 | 2026-12-17 | recibida el lunes; cuentan martes 15, miércoles 16, jueves 17 |
    | 2026-12-13 domingo               | 2026-12-14 | 2026-12-17 | igual que el sábado                              |
    | 2026-12-08 martes (Inmaculada)   | 2026-12-09 | 2026-12-14 | cuentan jueves 10, viernes 11, lunes 14          |
    | 2026-12-25 viernes (Navidad)     | 2026-12-28 | 2026-12-31 | recibida el lunes; cuentan 29, 30 y 31           |
    | 2027-01-01 viernes (Año Nuevo)   | 2027-01-04 | 2027-01-07 | recibida el lunes; cuentan 5, 6 y 7              |
    | 2027-01-09 sábado                | 2027-01-12 | 2027-01-15 | el lunes 11 es festivo (Reyes): recibida el martes 12; cuentan 13, 14 y 15 |
    | 2027-03-25 jueves (Jueves Santo) | 2027-03-29 | 2027-04-01 | salta viernes 26 y el fin de semana; cuentan 30, 31 y 1 de abril |
```

Registro y acuse, por la interfaz del módulo y, donde se dice, por `textos.ts` (13):

```
Escenario: el administrador registra una solicitud y recibe número y fecha de respuesta [003a]
  Dado "Los Almendros" de Gloria sin solicitudes
  Cuando Gloria registra una Petición de Marta Ruiz (Torre 2, apto 301) sobre el paz y salvo
  Entonces la solicitud queda Recibida en almendros-gloria con número "2026-001", llegoEn `2026-12-10T09:00-05:00` y fechaRespuesta "2026-12-15"
  Y el residente queda con teléfono "+573001112233", nombre, torre y apartamento, y vencida es falso
  Y la solicitud siguiente tiene otro id y número "2026-002"

Esquema del escenario: los cinco tipos se aceptan y todos reciben número, acuse y plazo [003a]
  Cuando Gloria registra una solicitud de tipo <tipo>
  Entonces queda Recibida con fechaRespuesta "2026-12-15" y con acuse
  Ejemplos: Reparación, Petición, Queja o reclamo, Convivencia, Sugerencia

Esquema del escenario: los datos inválidos se rechazan y no consumen número (debe fallar) [003a]
  Dado "Los Almendros" de Gloria sin solicitudes
  Cuando Gloria registra una solicitud con <dato inválido>
  Entonces se rechaza como dato inválido y no se crea ninguna solicitud
  Y el mensaje del error es el de su validador (uno por validador: tipo, nombre, teléfono, descripción, torre, apartamento y residente), comparado con `toThrow(new DatoInvalido(...))` o con captura y `toEqual`
  Y la siguiente solicitud válida recibe el número "2026-001"
  Ejemplos:
    | tipo "Otro" | tipo "petición" (minúscula) | tipo ausente | tipo "" |
    | nombre "  " | nombre de 201 caracteres | teléfono "123" | teléfono "" | teléfono ausente |
    | teléfono como número (3001112233) | teléfono como objeto |
    | descripción "  " | descripción de 2001 caracteres | torre de 201 caracteres | apartamento de 201 caracteres |
    | residente ausente (null) |

Escenario: los límites de longitud se aceptan justo en 200 y en 2000 caracteres [003a]
  Cuando Gloria registra con nombre, torre y apartamento de exactamente 200 caracteres y descripción de exactamente 2000, y responde otra solicitud con un texto de exactamente 2000
  Entonces se aceptan y se guardan completos
  Y con 201 y 2001 (escenario anterior) se rechazan

Escenario: los textos se guardan limpios y la torre y el apartamento son opcionales [003a]
  Cuando Gloria registra con nombre "  Marta Ruiz  ", teléfono "300-111-2233" y descripción "  Necesito el paz y salvo  " sin torre ni apartamento, y otra con torre "  " y apartamento ""
  Entonces los textos quedan sin espacios sobrantes, el teléfono como "+573001112233" y torre y apartamento quedan vacíos en las dos

Escenario: cambiar lo que se pasó o lo que se recibió no cambia el módulo [003a]
  Dado el objeto de residente y la lista de conjuntos con los que se registró la solicitud
  Cuando una prueba cambia el nombre en el objeto original, agrega un conjunto a la lista y cambia estado, fechaRespuesta, residente y acuse en lo que devolvieron `registrarSolicitud` y `solicitudesDe`
  Entonces la siguiente consulta muestra la solicitud como estaba y el módulo no conoce el conjunto agregado

Escenario: el número es consecutivo por conjunto y no se mezcla entre conjuntos [003a]
  Dado dos solicitudes en almendros-gloria
  Cuando Gloria registra una en lili, una en almendros-gloria, y Hernán registra una en almendros-hernan
  Entonces lili da "2026-001", almendros-gloria da "2026-003" y almendros-hernan da "2026-001"

Escenario: el número se reinicia con el año de Cali [003a]
  Dado una solicitud el 10 de diciembre con "2026-001"
  Cuando Gloria registra otra el 31 de diciembre a las 23:00 en Cali (`2026-12-31T23:00-05:00`, ya 1 de enero en UTC), otra el 1 de enero de 2027 a las 0:00 en Cali (`2027-01-01T00:00-05:00`) y otra el lunes 4 de enero de 2027
  Entonces los números son "2026-002", "2027-001" y "2027-002"
  Y la del 31 de diciembre vence "2027-01-06"
  Y la del 1 de enero (festivo, se tiene por recibida el lunes 4) vence "2027-01-07", y la del lunes 4 también vence "2027-01-07"

Escenario: el acuse sale de inmediato, con el número y la fecha, en palabras de la vida real [003a]
  Cuando Gloria registra la Petición de Marta Ruiz
  Entonces el acuse es para "+573001112233" con el texto exacto "Recibimos su solicitud. Su número de seguimiento es 2026-001. Le responderemos a más tardar el martes 15 de diciembre."
  Y el acuse solo tiene los campos `para` y `texto`, y el texto no trae el tipo, el id, el nombre del conjunto ni la descripción

Esquema del escenario: el acuse dice el día de la semana y el mes en palabras, y el año solo si cambia [003a]
  Cuando Gloria registra una solicitud en <llegada>
  Entonces el acuse termina con "<fecha>."
  Ejemplos:
    | llegada                      | fecha                                    |
    | jueves 10 dic 2026 9:00      | el martes 15 de diciembre                |
    | lunes 7 dic 2026 9:00        | el viernes 11 de diciembre               |
    | jueves 31 dic 2026 23:00     | el miércoles 6 de enero de 2027          |
    | martes 23 mar 2027 9:00      | el martes 30 de marzo                    |

Esquema del escenario: la fecha en palabras dice bien los siete días de la semana (se prueba `textos.ts` directo con datos primitivos, porque sábado y domingo nunca son fecha de respuesta) [003a]
  Cuando se escribe la fecha <fecha> con el mismo año de llegada
  Entonces el texto es "<texto>"
  Ejemplos:
    | 2026-12-14 | el lunes 14 de diciembre      |
    | 2026-12-15 | el martes 15 de diciembre     |
    | 2026-12-16 | el miércoles 16 de diciembre  |
    | 2026-12-17 | el jueves 17 de diciembre     |
    | 2026-12-18 | el viernes 18 de diciembre    |
    | 2026-12-19 | el sábado 19 de diciembre     |
    | 2026-12-20 | el domingo 20 de diciembre    |

Esquema del escenario: la fecha en palabras dice bien los doce meses (`textos.ts` directo) [003a]
  Cuando se escribe el día 15 de cada mes de 2026 con el mismo año de llegada
  Entonces el mes sale como "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre" y "diciembre", cada uno con su día de la semana: ene jueves, feb domingo, mar domingo, abr miércoles, may viernes, jun lunes, jul miércoles, ago sábado, sep martes, oct jueves, nov domingo, dic martes

Escenario: la fecha de llegada es la de Cali, no la de UTC [003a]
  Cuando Gloria registra una solicitud el jueves 10 de diciembre de 2026 a las 23:30 en Cali (`2026-12-10T23:30-05:00`, ya viernes 11 en UTC)
  Entonces vence "2026-12-15" (con la fecha UTC habría dado el 16) y el acuse dice "...a más tardar el martes 15 de diciembre."
  Y el número es "2026-001" y llegoEn conserva la hora real
```

Plazos configurables (5):

```
Escenario: la fecha de respuesta salta festivos y fines de semana al registrar [003a]
  Cuando Gloria registra una solicitud el lunes 7 de diciembre de 2026, otra el miércoles 23 de diciembre, otra el jueves 7 de enero de 2027 y otra el martes 23 de marzo de 2027 (todos días hábiles, a las 9:00)
  Entonces vencen "2026-12-11" (Inmaculada), "2026-12-29" (Navidad), "2027-01-13" (Reyes corrido) y "2027-03-30" (Semana Santa)

Esquema del escenario: una solicitud que llega en sábado, domingo o festivo se tiene por recibida el siguiente día hábil y ese día no cuenta [003a]
  Cuando Gloria registra una solicitud <llegada> con el plazo <plazo>
  Entonces vence <vence>, llegoEn conserva la hora real de llegada y el acuse promete esa fecha en palabras
  Ejemplos:
    | llegada                                   | plazo | vence      | acuse dice                          |
    | sábado 12 dic 2026 10:00                  | 3     | 2026-12-17 | "el jueves 17 de diciembre"         |
    | domingo 13 dic 2026 10:00                 | 3     | 2026-12-17 | "el jueves 17 de diciembre"         |
    | sábado 12 dic 2026 10:00                  | 1     | 2026-12-15 | "el martes 15 de diciembre"         |
    | martes 8 dic 2026 9:00 (Inmaculada)       | 3     | 2026-12-14 | "el lunes 14 de diciembre"          |
    | viernes 25 dic 2026 9:00 (Navidad)        | 3     | 2026-12-31 | "el jueves 31 de diciembre"         |
    | viernes 1 ene 2027 9:00 (Año Nuevo)       | 3     | 2027-01-07 | "el jueves 7 de enero" (mismo año de llegada, sin año) |
    | jueves 25 mar 2027 9:00 (Jueves Santo)    | 3     | 2027-04-01 | "el jueves 1 de abril"              |

Escenario: el plazo se configura por conjunto, de 1 a 30 días hábiles, con 3 por defecto [003a]
  Dado ninguna configuración
  Cuando se consulta el plazo de almendros-gloria
  Entonces es 3
  Cuando Gloria lo configura en 5 en almendros-gloria y registra una solicitud el jueves 10
  Entonces vence "2026-12-17" y el plazo de lili sigue en 3
  Y los plazos 1 y 30 se aceptan

Esquema del escenario: un plazo inválido se rechaza y no cambia nada (debe fallar) [003a]
  Cuando Gloria configura el plazo con <plazo>
  Entonces se rechaza como dato inválido y el plazo sigue en 3
  Ejemplos: 0, -1, 31, 2.5, NaN, Infinity, "3" (texto), null

Escenario: cambiar el plazo no mueve las fechas ya prometidas [003a]
  Dado una solicitud registrada el jueves 10 con plazo 3 (vence "2026-12-15")
  Cuando Gloria cambia el plazo a 5 y registra otra el mismo día
  Entonces la primera sigue vencida el "2026-12-15", su acuse no cambia y la segunda vence el "2026-12-17"
```

Estados y vencimiento (8):

```
Escenario: la solicitud pasa de Recibida a En trámite y a Respondida, y la respuesta queda por enviar [003a]
  Dado la solicitud de Marta Recibida el jueves 10
  Cuando Gloria la pone En trámite el viernes 11 y la responde el lunes 14 a las 10:00 con "  Su paz y salvo está listo, puede recogerlo en la oficina.  "
  Entonces queda Respondida con respondidaEn `2026-12-14T10:00-05:00`
  Y la respuesta es un mensaje por enviar para "+573001112233" con el texto sin espacios sobrantes, solo con los campos `para` y `texto`

Escenario: el administrador puede responder directo desde Recibida [003a]
  Dado una solicitud Recibida
  Cuando Gloria la responde sin ponerla En trámite
  Entonces queda Respondida con su respuesta por enviar

Esquema del escenario: las transiciones que no existen se rechazan (debe fallar) [003a]
  Dado una solicitud <estado>
  Cuando Gloria intenta <operación>
  Entonces se rechaza con un error de transición inválida que dice "<estado>", y la solicitud, su respuesta y su respondidaEn siguen igual
  Ejemplos:
    | estado     | operación                    |
    | En trámite | ponerla En trámite otra vez  |
    | Respondida | ponerla En trámite           |
    | Respondida | responderla otra vez         |

Esquema del escenario: una respuesta vacía o demasiado larga se rechaza (debe fallar) [003a]
  Dado una solicitud En trámite
  Cuando Gloria la responde con <texto>
  Entonces se rechaza como dato inválido y la solicitud sigue En trámite sin respuesta
  Ejemplos: "   ", "" y un texto de 2001 caracteres (el mensaje del error es el del validador de respuesta)

Escenario: la transición inválida gana al dato inválido (debe fallar) [003a]
  Dado una solicitud Respondida
  Cuando Gloria intenta responderla otra vez con "  "
  Entonces se rechaza con un error de transición inválida que dice "Respondida", no con dato inválido
  Y la solicitud, su respuesta y su respondidaEn siguen igual

Escenario: la solicitud sin responder se vence a las 00:00 en Cali del día siguiente a la fecha de respuesta [003a]
  Dado la solicitud de Marta que vence "2026-12-15"
  Cuando el reloj marca el martes 15 a las 23:59 en Cali
  Entonces vencida es falso
  Cuando el reloj marca el miércoles 16 a las 0:00 en Cali (`2026-12-16T00:00-05:00`)
  Entonces vencida es verdadero, sin que nadie haya revisado nada
  Y si Gloria la responde ese miércoles, vencida pasa a falso aunque llegó tarde, y respondidaEn conserva la hora real

Escenario: la lista del administrador va por fecha de respuesta, luego por hora de llegada, y las Respondidas al final [003a]
  Dado el plazo 5 y una solicitud S1 el jueves 10 a las 9:00 (vence el 17), el plazo 1 y una solicitud S4 a las 9:30 respondida a las 9:40, y dos solicitudes S2 a las 10:00 y S3 a las 11:00 (vencen el 11)
  Cuando Gloria pide sus solicitudes
  Entonces el orden es S2, S3, S1, S4

Escenario: con la misma fecha de respuesta y la misma hora de llegada, va primero la que se registró primero [003a]
  Dado dos solicitudes de Gloria registradas con el reloj fijo en la misma hora (jueves 10 a las 9:00), con la misma fecha de respuesta
  Cuando Gloria pide sus solicitudes varias veces
  Entonces siempre sale primero la que se registró primero ("2026-001" y luego "2026-002")
```

Permisos, ADR 0001 (5):

```
Esquema del escenario: un administrador no opera en un conjunto ajeno ni inventado (debe bloquearse) [003a]
  Dado "Torres de Pance", de Hernán
  Cuando Gloria intenta <operación> en pance
  Entonces se rechaza con el error "no encontrado"
  Y lo mismo en "conjunto-inventado" y con "admin-inventado" o "" en almendros-gloria da exactamente el mismo error (`toEqual`)
  Ejemplos: registrar una solicitud, configurar el plazo, consultar el plazo, pedir sus solicitudes

Esquema del escenario: un administrador no cambia la solicitud de otro (debe bloquearse) [003a]
  Dado una solicitud Recibida de Hernán en pance
  Cuando Gloria intenta <operación> sobre ella, o sobre "solicitud-inventada"
  Entonces se rechaza con el error "no encontrado" y la solicitud de Hernán sigue igual
  Ejemplos: ponerla En trámite, responderla

Esquema del escenario: un administrador inexistente no opera sobre una solicitud real ni lista nada (debe bloquearse) [003a]
  Dado una solicitud Recibida de Gloria en almendros-gloria
  Cuando "admin-inventado" o "" intenta <operación>
  Entonces se rechaza con el mismo "no encontrado" (`toEqual`) y la solicitud sigue igual
  Ejemplos: ponerla En trámite, responderla, pedir sus solicitudes sin conjunto (lanza `NoEncontrado`, no devuelve una lista vacía)

Escenario: "no encontrado" gana a transición inválida y a dato inválido (debe bloquearse) [003a]
  Dado una solicitud Respondida de Hernán en pance
  Cuando Gloria intenta responderla otra vez (transición inválida), responderla con "  " (dato inválido), registrar en pance con tipo "Otro" (dato inválido) o configurar el plazo de pance en 0 (dato inválido)
  Entonces cada intento recibe "no encontrado", igual al de una solicitud que no existe

Escenario: cada administrador ve solo lo suyo, aunque los conjuntos se llamen igual [003a]
  Dado una solicitud en almendros-gloria, otra en lili y otra en almendros-hernan (mismo nombre "Los Almendros")
  Cuando cada uno pide sus solicitudes
  Entonces Gloria ve las dos suyas (o la de un solo conjunto si lo pide) y ninguna de Hernán, y Hernán solo la suya
```

(Conteo 003a: calendario 7, registro y acuse 13, plazos 5, estados 8, permisos 5 = 38.)

#### 003b. Residentes prioritarios (21)

Cada escenario fija la marca antes de registrar, porque el plazo y el recordatorio se fijan al registrar.

```
Escenario: el administrador marca y quita la marca de residente prioritario [003b]
  Dado "Los Almendros" de Gloria, sin marcas
  Cuando Gloria marca el teléfono "300 111 2233" (de Marta), y otra vez "+57 300 111 2233"
  Entonces la lista de prioritarios de almendros-gloria es ["+573001112233"], sin repetir
  Y cuando Gloria lo quita, la lista queda vacía, y quitar a quien no está marcado no da error

Esquema del escenario: un teléfono inválido no se marca (debe fallar) [003b]
  Cuando Gloria marca o quita <teléfono>
  Entonces se rechaza como dato inválido y la lista no cambia
  Ejemplos: "123", "", "abc", null, 3001112233 (número), un objeto

Escenario: la marca es por conjunto [003b]
  Dado a Marta marcada en almendros-gloria
  Cuando Gloria registra una solicitud de Marta en lili el jueves 10
  Entonces esa solicitud no es prioritaria, vence "2026-12-15" y la lista de prioritarios de lili está vacía

Escenario: la solicitud de un prioritario tiene el plazo corto y su acuse promete esa fecha [003b]
  Dado a Marta marcada y el reloj el jueves 10 a las 9:00
  Cuando Gloria registra su solicitud
  Entonces es prioritaria y vence "2026-12-14" (viernes 11 y lunes 14), y el acuse dice "...a más tardar el lunes 14 de diciembre."
  Y el acuse tiene el mismo formato y el mismo número consecutivo que el de un residente sin marca

Escenario: el plazo corto se configura y siempre queda por debajo del normal [003b]
  Dado el plazo normal 3 y el corto 2 (por defecto)
  Cuando Gloria configura el corto en 1
  Entonces la consulta de plazos de almendros-gloria dice normal 3 y `plazoPrioritario` 1, y una solicitud de Marta marcada vence el viernes 11
  Y si pone el corto en 3 o más se rechaza, y si el normal es 1 el corto solo puede ser 1
  Y si baja el normal a 2 (con el corto en 2), `plazoPrioritario` pasa a 1 (el efectivo, el mismo que usa el registro) y la solicitud de un prioritario vence al día hábil siguiente

Esquema del escenario: un plazo corto inválido se rechaza y no cambia nada (debe fallar) [003b]
  Dado el plazo normal 3 y el corto 2
  Cuando Gloria configura el plazo corto con <plazo>
  Entonces se rechaza como dato inválido y el corto sigue en 2
  Ejemplos: 0, -1, 31, 3, 2.5, NaN, Infinity, "2" (texto), null

Escenario: una prioritaria que llega en día no hábil se tiene por recibida el siguiente día hábil, y el recordatorio cuenta horas corridas [003b]
  Dado a Marta marcada y el plazo corto 2
  Cuando Gloria registra su solicitud el sábado 12 de diciembre de 2026 a las 10:00 (`2026-12-12T10:00-05:00`)
  Entonces es prioritaria y vence "2026-12-16" (recibida el lunes 14; cuentan martes 15 y miércoles 16), y el acuse dice "...a más tardar el miércoles 16 de diciembre."
  Y a las 9:59 del domingo 13 no hay recordatorio y a las 10:00 del domingo 13 hay uno, con "debe responderse a más tardar el miércoles 16 de diciembre"

Escenario: poner o quitar la marca después no cambia lo ya prometido [003b]
  Dado una solicitud de Marta sin marca (vence "2026-12-15") y otra con marca (vence "2026-12-14" y con recordatorio a las 24 h)
  Cuando Gloria marca a Marta después de la primera, y le quita la marca después de la segunda
  Entonces la primera sigue sin ser prioritaria, con su fecha y sin recordatorio, y la segunda sigue prioritaria, con su fecha y su recordatorio
  Y su acuse y su posición en la lista no cambian

Escenario: las solicitudes de prioritarios salen primero aunque lleguen después [003b]
  Dado una solicitud normal de Jairo el jueves 10 (vence el 15) y una de Marta marcada el lunes 14 a las 9:00 (vence el miércoles 16)
  Cuando Gloria pide sus solicitudes el lunes 14 a las 10:00
  Entonces la de Marta sale primero, y sin la marca habría salido segunda

Escenario: dentro de los prioritarios va por fecha de respuesta y hora de llegada, y las Respondidas al final aunque sean prioritarias [003b]
  Dado a Marta marcada, y solicitudes: P2 y P3 de Marta el jueves 10 a las 9:00 y 10:00 (vencen el 14), P4 de Marta el jueves 10 a las 11:00 ya respondida, N de Jairo el viernes 11 (vence el 16) y P1 de Marta el lunes 14 (vence el 16)
  Cuando Gloria pide sus solicitudes el lunes 14 a las 10:00
  Entonces el orden es P2, P3, P1, N, P4

Escenario: el recordatorio a las 24 horas va al administrador, no al residente, con borde exacto [003b]
  Dado a Marta marcada y su solicitud "2026-001" registrada el jueves 10 a las 9:00
  Cuando el reloj marca el viernes 11 a las 8:59 y Gloria pide sus recordatorios
  Entonces no hay ninguno
  Cuando el reloj marca el viernes 11 a las 9:00 (`2026-12-11T09:00-05:00`)
  Entonces hay uno para Gloria con el texto "Han pasado 24 horas y la solicitud 2026-001 de Marta Ruiz en Los Almendros sigue sin respuesta. Debe responderse a más tardar el lunes 14 de diciembre."
  Y no hay ningún mensaje para el teléfono de Marta

Escenario: solo los prioritarios generan recordatorio y una sola vez [003b]
  Dado una solicitud de Jairo (sin marca) y una de Marta (marcada), ambas del jueves 10 a las 9:00, sin responder
  Cuando el reloj marca el miércoles 16 de diciembre (las dos ya están vencidas: la de Jairo desde el miércoles 16, la de Marta desde el martes 15) y Gloria pide sus recordatorios tres veces
  Entonces siempre ve el mismo recordatorio, uno solo, el de la solicitud de Marta; la de Jairo no genera ninguno aunque se venza

Escenario: responder antes de las 24 horas evita el recordatorio, y responder después no lo borra ni dice que sigue sin respuesta [003b]
  Dado tres solicitudes de Marta marcada del jueves 10 a las 9:00 ("2026-001", "2026-002" y "2026-003"), respondidas el jueves a las 15:00, el viernes 11 a las 9:00 en punto y el viernes 11 a las 9:01
  Cuando el reloj marca el sábado 12 y Gloria pide sus recordatorios
  Entonces hay uno solo, el de la tercera (la primera y la segunda ya estaban Respondidas a las 24 horas)
  Y su texto es "Pasaron 24 horas sin respuesta a la solicitud 2026-003 de Marta Ruiz en Los Almendros. Ya se respondió."
  Y una solicitud marcada que a esa hora sigue sin responder usa el otro texto ("Han pasado 24 horas y la solicitud ... sigue sin respuesta. ..."), y si se responde después, el mismo recordatorio cambia al texto "Ya se respondió"

Escenario: el recordatorio solo lo ve el dueño del conjunto (debe bloquearse) [003b]
  Dado una solicitud de un prioritario de Gloria y otra de uno de Hernán, ambas con más de 24 horas
  Cuando cada uno pide sus recordatorios
  Entonces Gloria ve solo el suyo y Hernán solo el suyo, y "admin-inventado" o "" reciben "no encontrado"

Escenario: otro administrador no ve ni cambia las marcas (debe bloquearse) [003b]
  Dado a un residente marcado por Hernán en pance
  Cuando Gloria intenta marcar, quitar o listar prioritarios de pance o de "conjunto-inventado"
  Entonces recibe "no encontrado" (el mismo, `toEqual`) y las marcas de Hernán siguen igual
  Y marcar con un teléfono inválido en pance también da "no encontrado", no dato inválido

Escenario: la marca no aparece en el acuse, el número ni la respuesta al residente [003b]
  Dado a Marta marcada y a Jairo sin marca, y las dos solicitudes respondidas
  Cuando se miran el acuse y la respuesta de cada una
  Entonces solo tienen `para` y `texto`, ningún texto contiene "prioritari" (sin importar mayúsculas), y los números siguen el formato "2026-00N" sin ninguna señal de la marca
  Y la solicitud que ve el administrador sí dice `prioritaria` verdadero para la de Marta

Escenario: la vista para el consejo tiene solo número, tipo, estado y fechas de llegada y respuesta [003b]
  Dado la solicitud de Marta marcada (Petición, llegó el 10 de diciembre, respondida el 14) y la de Jairo (Queja o reclamo, llegó el 11, sin responder)
  Cuando Gloria pide la vista para el consejo de almendros-gloria
  Entonces cada entrada tiene exactamente `numero`, `tipo`, `estado`, `llegoEl` ("2026-12-10", fecha de Cali) y, si ya se respondió, `respondidoEl` ("2026-12-14")
  Y no trae marca, fecha límite, recordatorios, id, teléfono, nombre, torre ni descripción
  Y el orden es el de llegada aunque la lista del administrador vaya distinta (la de Marta, respondida, sale al final; un prioritario sin responder sí saldría primero) (corregido tras revisión 1 de 003b)

Escenario: las fechas de la vista para el consejo son las de Cali, no las de UTC [003b]
  Dado una solicitud que llegó el jueves 10 de diciembre de 2026 a las 23:30 en Cali (`2026-12-10T23:30-05:00`, ya viernes 11 en UTC) y se respondió el lunes 14 a las 23:30 en Cali
  Cuando Gloria pide la vista para el consejo
  Entonces `llegoEl` es "2026-12-10" y `respondidoEl` es "2026-12-14"

Escenario: nada de la vista para el consejo delata la marca [003b]
  Dado dos solicitudes idénticas (mismo tipo, misma hora, mismo estado), una de Marta marcada y otra de Jairo sin marca
  Cuando Gloria pide la vista para el consejo
  Entonces las dos entradas son iguales salvo el número
  Y quitarle la marca a Marta no cambia la vista, y ninguna entrada de la vista contiene "prioritari" ni la fecha de respuesta

Escenario: la vista para el consejo de un conjunto ajeno se rechaza (debe bloquearse) [003b]
  Cuando Gloria pide la vista de pance, de "conjunto-inventado", o "admin-inventado" la de almendros-gloria
  Entonces recibe el mismo "no encontrado" en los tres casos (`toEqual`)

Escenario: lo que devuelven la lista de marcas, los recordatorios y la vista no cambia el módulo [003b]
  Cuando una prueba cambia lo devuelto por `prioritariosDe`, `recordatoriosDe` y `vistaParaElConsejo` (agrega teléfonos, cambia textos, borra entradas)
  Entonces la siguiente consulta sigue igual
```

(Conteo 003b: marcas 3, plazo corto 4 (con el de día no hábil), marca y orden 3, recordatorios 4, permisos de marcas 1, fugas de la marca 1, vista para el consejo 4 (contenido, fechas de Cali, indistinguible, conjunto ajeno), copias 1 = 21.)

### 3. Seams de prueba (la persona los aprueba antes de implementar)

1. **Interfaz del módulo `solicitudes`**, seam externo, donde se prueban casi todos los escenarios con Vitest. El implementador puede ajustar nombres, no la cantidad de operaciones ni lo que exige cada una. Cada parte agrega operaciones sin cambiar las anteriores.
   - [003a] `crearSolicitudes({ reloj, conjuntos })`. `conjuntos` es `[{ id, nombre, administradorId }]`; el módulo copia la lista.
   - [003a] `registrarSolicitud(administradorId, conjuntoId, { tipo, residente: { nombre, telefono, torre?, apartamento? }, descripcion })` devuelve una copia con `id`, `numero`, `tipo`, `residente`, `descripcion`, `estado`, `llegoEn`, `fechaRespuesta`, `vencida`, `prioritaria` (falso en 003a), `acuse: { para, texto }`. Los ids los genera el módulo con `crypto.randomUUID()`. La hora de llegada es la del reloj.
   - [003a] `configurarPlazo(administradorId, conjuntoId, dias)` y `plazosDe(administradorId, conjuntoId)` (en 003a devuelve `{ plazo }`; las pruebas de 003a leen `.plazo` o usan `toMatchObject`, nunca `toEqual` del objeto entero).
   - [003a] `ponerEnTramite(administradorId, solicitudId)` y `responder(administradorId, solicitudId, texto)`; la respuesta queda en `respuesta: { para, texto }` y `respondidaEn`.
   - [003a] `solicitudesDe(administradorId, conjuntoId?)` devuelve copias profundas en el orden del comparador de `reglas.ts`, con `vencida` calculada con el reloj. Con un administrador inexistente lanza `NoEncontrado` también sin conjunto, nunca una lista vacía.
   - [003b] `marcarPrioritario`, `quitarPrioritario` y `prioritariosDe(administradorId, conjuntoId)` (sin tercer parámetro); `configurarPlazoPrioritario(administradorId, conjuntoId, dias)` (y `plazosDe` suma `plazoPrioritario`, que devuelve el plazo corto efectivo, el mismo que usa el registro); `recordatoriosDe(administradorId)` devuelve `{ administradorId, solicitudId, numero, texto }` ya generados y sin repetir; `vistaParaElConsejo(administradorId, conjuntoId)`.
   - Errores con tipo, comparados con `toEqual`: `NoEncontrado` (administrador, conjunto o solicitud inexistente o de otro; el mismo en todos los casos y antes que cualquier otro), `TransicionInvalida` (dice el estado actual) y `DatoInvalido`.

   Detecta: todas las reglas de los escenarios (tipos, plazos, estados, vencida, número, acuse, marca, orden, recordatorio, vista para el consejo), separación por administrador, precedencia de errores y copias de entrada y salida. No detecta: persistencia, envío real por WhatsApp, concurrencia (dos registros a la vez), asistentes, registro de quién hizo cada acción, ni pantallas.
2. **Calendario de Colombia** (`calendario.ts`): función pura con fechas en texto `AAAA-MM-DD` (se calcula con `Date.UTC`, sin zona horaria) y `festivosDe(anio)`, `esDiaHabil(fecha)`, `fechaDeRecibo(fecha)` (la misma fecha si es hábil, si no el siguiente día hábil) y `sumarDiasHabiles(fecha, dias)` (sin contar la fecha de partida). El plazo es `sumarDiasHabiles(fechaDeRecibo(llegada), dias)`. Es un seam propio porque es una regla legal con muchas fechas y se prueba sin reloj ni conjuntos. Sin guardas internas que ninguna prueba ejercite. Detecta: festivos fijos, trasladados al lunes y de Semana Santa en 2025, 2026, 2027 y otros años, festivos que coinciden, la regla de llegada en día no hábil y la suma. No detecta: festivos extraordinarios decretados por el Gobierno, ni si la Ley 1755 aplica.
3. **Reloj** (`Reloj` con `ahora(): Date`), con los dos adapters ya existentes: `src/reloj.ts` y `tests/apoyo/reloj-falso.ts` tal cual. Detecta: los bordes de las 00:00 en Cali y de las 24 horas exactas, y el año de Cali el 31 de diciembre a las 23:00, sin esperar. No detecta: un error del reloj del sistema.
4. **Conjuntos**, lista en memoria que se pasa al crear el módulo (un solo adapter, no es interfaz nueva). Detecta: cruces entre conjuntos y administradores, incluidos dos conjuntos con el mismo nombre. No detecta: cómo se cargan de verdad.
5. **Vista para el consejo** [003b], el único camino por el que lo que ve el consejo sale del módulo. Es un seam propio a propósito: la ficha del informe mensual solo puede leer de aquí, y la prueba compara forma exacta e indistinguibilidad. Detecta: que ni la marca, ni la fecha límite, ni los recordatorios, ni los datos del residente salen por ahí. No detecta: un informe que lea otra operación del módulo; eso lo cubre la revisión de esa ficha.

Seams internos: tabla de estados, plazo aplicado y comparador de orden (`reglas.ts`), validadores de texto, teléfono, tipo y plazo (`validar.ts`; comprueba `typeof === 'string'` antes de normalizar el teléfono), y textos de acuse, fecha en palabras y recordatorio (`textos.ts`). Los escenarios de la fecha en palabras (siete días y doce meses) llaman a `textos.ts` directo, porque sábado y domingo nunca son fecha de respuesta y no se alcanzan por el módulo. `textos.ts` recibe solo datos primitivos (número, texto, fecha), nunca la solicitud, para que no pueda filtrar la marca. Las copias se hacen con copia profunda, no con `Object.freeze`. Errores: se comparan con `toThrow(new Clase(...))` o con captura y `toEqual`, y el mensaje de `DatoInvalido` se compara en un caso por validador.

### 4. Prueba de extremo a extremo

No hay servidor ni pantallas (ADR 0002 deja abierto el framework web), así que se hacen pruebas de recorrido con Vitest en `tests/recorrido/`, solo con la interfaz pública y el reloj falso, **fijando el reloj en cada paso**. Un archivo por parte. Se corren con `npm test -- tests/recorrido`. Playwright queda pendiente hasta la tarea que elija framework web; el probador lo dice en `## Prueba`.

- **003a** (`solicitudes.test.ts`). Camino principal: el lunes 7 de diciembre de 2026 Marta Ruiz pide un paz y salvo; Gloria recibe el acuse con "2026-001" y "el viernes 11 de diciembre" (salta la Inmaculada); el jueves 10 la pone En trámite; el sábado 12 a las 0:00 ya está vencida (no es hábil, pero la fecha de respuesta pasó); el lunes 14 la responde y vencida pasa a falso. Caso que falla: Hernán intenta responder esa solicitud y recibe "no encontrado" (el mismo error que con una solicitud inventada), y Gloria no puede responderla otra vez (transición inválida que dice "Respondida").
- **003b** (`solicitudes-prioritarios.test.ts`). Camino principal: Gloria marca a Marta; el jueves 10 a las 9:00 Marta pide algo, el acuse promete el lunes 14, la solicitud sale primera en la lista aunque Jairo escribió antes; el viernes 11 a las 9:00 llega el recordatorio para Gloria; Gloria responde y la vista para el consejo muestra número, tipo, estado y fechas, sin marca. Caso que falla: Hernán intenta marcar a un residente en el conjunto de Gloria y recibe "no encontrado"; la vista para el consejo de una solicitud de Marta y otra idéntica de Jairo es igual salvo el número.

### 5. Archivos por parte

Todo el código va en `src/solicitudes/`. Se **importan sin cambiarlos** `normalizarTelefono` de `src/tareas-operativas/telefono.ts` y `hoyEnCali` de `src/obras/fechas.ts`: son funciones pequeñas ya probadas y mutadas por sus dueños, y copiarlas obligaría a mantener tres versiones del mismo teléfono. El riesgo (que cambien allá) se cubre porque los escenarios de teléfono y de borde de Cali fallarían aquí. No se copia nada. No se importa nada más de `obras/` ni de `tareas-operativas/` (los errores y tipos son propios del módulo). Se reutiliza `src/reloj.ts`.

**003a**
- `src/solicitudes/solicitudes.ts` (interfaz y lógica), `tipos.ts`, `errores.ts` (los tres errores con tipo, propios), `reglas.ts` (tabla estado por operación, lista de tipos, límites, plazo por defecto, plazo aplicado y comparador de orden), `validar.ts`, `calendario.ts` (festivos, día hábil, fecha de recibo, suma) y `textos.ts` (acuse, fecha en palabras). Son siete archivos; no hay `plazos.ts` ni `orden.ts` aparte.
- Pruebas al lado: `solicitudes.test.ts`, `calendario.test.ts`, `textos.test.ts` (un `it` o `it.each` por escenario, con el mismo nombre en español).
- `tests/apoyo/datos-de-solicitudes.ts` (residentes, petición de ejemplo, módulo nuevo con reloj), que usa conjuntos y administradores de `datos-de-prueba.ts` sin editarlo.
- `tests/recorrido/solicitudes.test.ts`.
- `stryker.config.json`: agregar `"src/solicitudes/*.ts"` y `"!src/solicitudes/*.test.ts"` a `mutate`. Es el único cambio fuera de `src/solicitudes/` y `tests/`.
- `GLOSSARY.md`: términos nuevos propuestos, "Acuse", "Número de seguimiento" y "Día hábil", los agrega el implementador al cerrar 003a si la persona lo aprueba.

**003b**
- Nuevos: `src/solicitudes/prioritarios.ts` (marcas por conjunto y teléfono), `recordatorios.ts` (cálculo a las 24 horas), `consejo.ts` (vista para el consejo), `prioritarios.test.ts` y `consejo.test.ts` si conviene (o todo en `prioritarios.test.ts`), `tests/recorrido/solicitudes-prioritarios.test.ts`.
- Se editan unas líneas aditivas: `solicitudes.ts` (operaciones nuevas, `prioritaria` al registrar, `plazoPrioritario` en `plazosDe`), `tipos.ts`, `reglas.ts` (un criterio nuevo al comparador y el plazo corto efectivo) y, si hace falta, `textos.ts` (el texto del recordatorio, con solo datos primitivos). Las pruebas de 003a no cambian.
- Cada archivo debe dar 80 % o más en mutación (`npm run mutation -- --mutate src/solicitudes/<archivo>.ts`); el probador revisa el porcentaje por archivo.

### 6. Supuestos

De las 15 respuestas de arriba (no se reabren), con la lectura que el plan les dio:
- Tipos, plazo, días hábiles, número, acuse, estados, marca, plazo corto, recordatorio, orden y vista para el consejo: tal como están en las respuestas 1 a 15.
- Depende de la regla 2, **[Pendiente]** (confirmar el plazo con la mamá de Maria) y **[Por verificar]** (Ley 1755 de 2015 en propiedad horizontal): por eso el plazo es configurable y el 3 es solo el valor por defecto. Ninguno cambia el cálculo.
- La regla 4 (convivencia con registro) y la 3 (borrador con IA) no entran.

Supuestos nuevos del plan, que la persona puede cambiar al aprobar:
1. **Llegar en sábado, domingo o festivo (decidido por la sesión principal tras la duda 1; sustituye la lectura anterior).** Como en el derecho de petición, la solicitud se tiene por recibida el siguiente día hábil y ese día no cuenta: una del sábado 12 de diciembre de 2026 con plazo 3 se tiene por recibida el lunes 14, cuentan 15, 16 y 17, y vence el jueves 17 (la lectura anterior daba el miércoles 16). Si llega en día hábil se cuenta igual que antes. El recordatorio de 24 horas sigue contando horas corridas desde la llegada real. **Para Maria: confirmar.**
2. **Plazo corto efectivo.** `configurarPlazoPrioritario` rechaza un valor que no sea menor al plazo normal vigente (salvo 1 cuando el normal es 1). Si después se baja el plazo normal, `configurarPlazo` no se rechaza: al registrar se usa el menor entre el corto configurado y el normal menos 1 (mínimo 1). Cambiar el plazo normal nunca falla por el corto.
3. **Año en el acuse.** El texto "el miércoles 6 de enero de 2027" lleva año solo si el año de la fecha de respuesta es distinto del año de llegada en Cali.
4. **Número.** Con tres cifras ("001") y, pasando de 999, con las cifras que haga falta ("2026-1000"). Una solicitud rechazada no consume número. La marca no cambia el número.
5. **Textos.** Nombre, torre y apartamento hasta 200 caracteres; descripción y respuesta hasta 2000; el tipo se compara exacto (con tildes y mayúsculas como en la tabla de reglas).
6. **Respondidas en la lista.** Se ordenan con los mismos criterios que las demás, al final. Empates exactos de hora: el orden en que se registraron.
7. **Recordatorio derivado, no almacenado.** Es "prioritaria y (sin responder o respondida después de llegoEn + 24 h)", calculado al consultar; por eso nunca se repite. Responder exactamente a las 24 h no genera recordatorio. Si ya se generó, responder la solicitud no lo borra (es historia). No hay recordatorio de vencimiento.
8. **Marca.** Se puede marcar un teléfono que nunca ha escrito. Marcar dos veces o quitar a quien no está marcado no da error. Una solicitud que registra mientras la marca está puesta guarda `prioritaria: true` para siempre.
9. **Vista para el consejo.** Fechas en formato `AAAA-MM-DD` de Cali (`llegoEl`, `respondidoEl`), sin nombre, teléfono, descripción ni tipo de residente. Incluye solicitudes de los cinco tipos, también Reparación.
10. **Reloj.** La hora de llegada es la del reloj del módulo; el módulo no recibe la hora del mensaje.
11. **Festivos.** Solo los de la ley (Ley 51 de 1983); no se cubren puentes o festivos extraordinarios decretados. Funciona para cualquier año gregoriano.
12. **Asistentes.** Como en la 002, las operaciones reciben el `administradorId` del dueño del conjunto; el permiso del asistente va en otra ficha.
13. **Reparación.** Se trata como cualquier otro tipo (acuse, número, plazo). No se convierte en tarea operativa en esta ficha.
14. **Dependencias de código.** `solicitudes` importa `hoyEnCali` desde `obras/fechas.ts` y `normalizarTelefono` desde `tareas-operativas/telefono.ts`; si esas fichas los mueven, hay que actualizar el import.
15. **Fuga de la marca por la fecha del acuse (riesgo aceptado).** El acuse debe dar la fecha, y la regla pide un plazo más corto para el prioritario, así que la fecha prometida puede dejar ver la diferencia. Se acepta; por eso `textos.ts` recibe solo datos primitivos y nunca la solicitud, y el acuse no dice "prioritario".
16. **Poner la marca después no reordena lo ya registrado.** Respuesta 11: la marca se toma al registrar. **Para Maria: confirmar** si prefiere que las solicitudes ya registradas de un residente recién marcado suban en la lista.
17. **Fecha de llegada.** Siempre la fecha de Cali de `llegoEn` (con `hoyEnCali`), nunca la de UTC; vale para el plazo, el acuse, el año del número y la vista para el consejo.

### Flujo de agentes

1. **003a** va primero y sola: plan aprobado, implementador (cada escenario visto en rojo, con la tabla Escenario | Rojo | Verde en `## Implementación`; primero un esqueleto que compile, luego la falla por afirmación), revisor en sesión aparte (toca permisos) y probador. Escribe solo en sus subsecciones `### 003a`.
2. **003b** después, desde 003a ya cerrada, con su propio implementador, revisor en sesión aparte y probador. Escribe solo en sus subsecciones `### 003b`.
3. Al final: `npm test`, `npm run typecheck` y `npm run mutation -- --mutate "src/solicitudes/*.ts"` (80 % o más por archivo).

### Lo que se necesita

Nada que instalar: Vitest, TypeScript y StrykerJS ya están. Comandos: `npm test -- src/solicitudes`, `npm test -- tests/recorrido`, `npm run typecheck` y `npm run mutation -- --mutate src/solicitudes/<archivo>.ts`. Sin servicios ni accesos externos. Los festivos se calculan con código propio, sin paquete. Un cambio fuera de `src/solicitudes/` y `tests/`: las dos líneas de `stryker.config.json` (y los términos nuevos de `GLOSSARY.md`, si se aprueban).

### Aprobación del plan

Aprobado por la sesión principal el 2026-12-10, por encargo de Yeiner ("te autorespondas todo lo recomendable y comiences el ciclo, no me preguntes nada"). Seams, corte 003a/003b y "Lo que se necesita" (nada que instalar) aprobados así. Juan Manuel o Maria pueden cambiar cualquier supuesto.

### Duda adversaria, ciclo 1 (2026-12-10)

Revisor adversario en Sonnet con contexto limpio (`doubt-driven-development`). Calculó los festivos y la Pascua con un script y confirmó todas las fechas de 2026 y 2027 del plan. Cambios obligatorios que encontró (resumen fiel):

1. Conteo: 003a tenía 28 escenarios, no 29 (Estados tiene 6). Agregar el que falta: "transición inválida gana a dato inválido" (responder una Respondida con `"  "` da `TransicionInvalida`).
2. Falta un caso que distinga fecha de Cali y fecha UTC en la suma de días hábiles: llegada `2026-12-10T23:30-05:00` con plazo 3 vence el `2026-12-15` (con UTC daría el 16). Lo mismo en el texto del acuse ("el martes 15 de diciembre").
3. `textos.ts`: los 7 días y 12 meses son literales que Stryker muta; cubrirlos todos con un `it.each`.
4. Límites de longitud: probar que se acepta exactamente 200 y 2000 caracteres, no solo que se rechaza 201 y 2001.
5. Recordatorio derivado (003b): si se respondió después de las 24 h, el texto no puede decir "sigue sin respuesta". Dos textos: sin responder y respondida tarde ("Pasaron 24 horas sin respuesta a la solicitud 2026-003 de Marta Ruiz. Ya se respondió."). Probar los dos.
6. Escenario "solo los prioritarios generan recordatorio y una sola vez": poner el reloj el miércoles 16 para que ambas estén vencidas.
7. Permisos: probar `ponerEnTramite` y `responder` con `"admin-inventado"` y `""` sobre una solicitud real (`NoEncontrado`), y `solicitudesDe("admin-inventado")` sin conjunto lanza `NoEncontrado`, no `[]`.
8. Festivos repetidos en la misma fecha: `festivosDe(2025)` trae el 30 de junio una sola vez (17 fechas, únicas y ordenadas). Además Ascensión, Corpus y Sagrado Corazón de 2025 (2 jun, 23 jun, 30 jun) y 2038 (7 jun, 28 jun, 5 jul).
9. Pascua: agregar 2049 (18 de abril) y 2076 (19 de abril).
10. Contratos: en 003a `plazosDe(...).plazo` o `toMatchObject`, nunca `toEqual` de todo el objeto; quitar el tercer parámetro de `prioritariosDe` o definirlo y probarlo; `plazosDe().plazoPrioritario` devuelve el efectivo (el mismo que usa el registro).

Recomendados: unir `plazos.ts` y `orden.ts` en `reglas.ts`/`solicitudes.ts` (menos archivos); `validar.ts` comprueba `typeof === 'string'` antes de normalizar el teléfono (probar número y objeto); comparar el mensaje de `DatoInvalido` en un caso por validador; llegada en día no hábil según la práctica del derecho de petición; anotar la fuga por la fecha más corta del acuse como riesgo aceptado y que `textos.ts` reciba solo datos primitivos; caso de la vista del consejo a las 23:30 en Cali; empate exacto de hora; calendario con strings `AAAA-MM-DD` y `Date.UTC`, sin guardas internas sin prueba; "Corpus Christi".

### Decisiones de la sesión principal sobre la duda 1 (2026-12-10)

- Se aplican los 10 cambios obligatorios tal cual. En el 10: se quita el tercer parámetro de `prioritariosDe`; `plazoPrioritario` devuelve el efectivo.
- Se aplican todos los recomendados. En particular:
  - **Llegada en día no hábil (cambia el supuesto nuevo 1 del planificador):** como en el derecho de petición, una solicitud que llega en sábado, domingo o festivo se tiene por recibida el siguiente día hábil, y ese día no cuenta. Sábado 12 de diciembre de 2026 con plazo 3: se tiene por recibida el lunes 14, cuentan 15, 16 y 17, y vence el jueves 17. Una que llega un día hábil se cuenta igual que antes (llega jueves 10, vence martes 15). Para Maria: confirmar.
  - Fuga por la fecha del acuse: riesgo aceptado (la regla pide plazo más corto y el acuse debe dar la fecha). `textos.ts` recibe solo datos primitivos, nunca la solicitud.
  - Poner la marca después no sube ni acorta las solicitudes ya registradas (respuesta 11). Para Maria: confirmar si prefiere que sí suban en la lista.
  - Archivos de 003a: `calendario.ts`, `textos.ts`, `validar.ts`, `errores.ts`, `tipos.ts`, `reglas.ts` (plazos y comparador de orden) y `solicitudes.ts`. 003b solo agrega lo que necesite.
  - Estilo de errores: `toThrow(new Clase(...))` o captura y `toEqual`, comparando el mensaje en un caso por validador.

### Duda adversaria, ciclo 2 (2026-12-10)

Revisor adversario en Sonnet con contexto limpio. Recalculó con un script propio (Pascua de Gauss/Meeus y Ley Emiliani) todas las fechas de 003a y 003b: coinciden. Los 10 cambios del ciclo 1 están aplicados y los conteos (38 y 21) son correctos. **Cambios obligatorios: ninguno.** Recomendados, aplicados por la sesión principal: tabla de días de la semana del día 15 de cada mes de 2026; 2038 en el "Cuando" del festivo doble; quitar una nota histórica; respuesta 12 remite al supuesto 7. Anotado: el empate exacto de hora puede dar un mutante equivalente en `reglas.ts` (el `sort` de JS es estable); se acepta mientras el archivo quede ≥80 %.

## Implementación

### 003a

Archivos nuevos: `src/solicitudes/` (`solicitudes.ts`, `tipos.ts`, `errores.ts`, `reglas.ts`, `validar.ts`, `calendario.ts`, `textos.ts` y `calendario.test.ts`, `textos.test.ts`, `solicitudes.test.ts`), `tests/apoyo/datos-de-solicitudes.ts`, `tests/recorrido/solicitudes.test.ts`. Cambiado: `stryker.config.json` (dos líneas en `mutate`). `normalizarTelefono` y `hoyEnCali` se importan sin cambiarlos. No se tocó `GLOSSARY.md` (queda para cuando la persona apruebe los términos).

Contrato para 003b: `solicitudes.ts` guarda `Guardada` (la solicitud sin `vencida`) y devuelve copias con `structuredClone`; `plazoAplicado` y `CRITERIOS` (comparador, un criterio por línea) están en `reglas.ts`; `textos.ts` solo recibe datos primitivos; `conjuntoDe` y `paraOperar` centralizan "no encontrado" antes que cualquier otro error. Las pruebas usan `toMatchObject` o campo por campo.

Pruebas: `calendario.test.ts` 33, `textos.test.ts` 20, `solicitudes.test.ts` 79 (con 1 de errores), recorrido 2. Total 003a: 134 pruebas. Suite completa: 441 pasan.

Tabla de rojo y verde (un esqueleto con valores fijos erróneos dio el rojo por afirmación; los `it.each` cuentan como un escenario):

| Escenario | Rojo (mensaje real) | Verde |
| --- | --- | --- |
| festivos 2026 / 2027 | `expected [] to deeply equal [ '2026-01-01', '2026-01-12', …(16) ]` | sí |
| festivo doble (2025, 2038) | `expected [] to have a length of 17 but got +0` | sí |
| Pascua en otros años | `expected [] to deeply equal ArrayContaining{…}` | sí |
| días hábiles (13 filas) | las filas "sí" fallan con `expected false to be true`; las filas "no" pasaron de entrada porque el esqueleto devolvía `false`; rota a mano (`return true`): 25 fallas, entre ellas `expected true to be false` en sábado, domingo, Navidad y Viernes Santo | sí |
| suma de días hábiles (8) | `expected '' to be '2026-12-15'` | sí |
| fecha de recibo (8) | `expected '' to be '2026-12-14'` | sí |
| fecha en palabras: siete días, doce meses y año | `expected '' to be 'el lunes 14 de diciembre'` (20 fallas) | sí |
| registrar: número y fecha de respuesta | `expected { id: '', conjuntoId: '', …(10) } to match object { Object (conjuntoId, numero, ...) }` | sí |
| cinco tipos | `expected { id: '', conjuntoId: '', …(10) } to match object { tipo: 'Reparación', …(3) }` | sí |
| datos inválidos (19 casos, uno por validador y por forma) | `expected function to throw an error, but it didn't` | sí |
| límites 200 y 2000 | `expected { nombre: '', telefono: '', …(2) } to match object { …(3) }` | sí |
| textos limpios, torre y apartamento opcionales | `expected { id: '', conjuntoId: '', …(10) } to match object { …(2) }` | sí |
| copias de entrada y salida | falló por `TypeError` del esqueleto (lista vacía), no por afirmación; rota a mano (quitar `structuredClone`): `expected [ { …(12) } ] to match object [ { estado: 'Recibida', …(3) } ]` | sí |
| número consecutivo por conjunto | `expected [ '', '', '' ] to deeply equal [ '2026-001', '2026-003', '2026-001' ]` | sí |
| número se reinicia con el año de Cali | `expected [ '', '', '' ] to deeply equal [ '2026-002', '2027-001', '2027-002' ]` | sí |
| acuse de inmediato y fecha en palabras (4 casos) | falló con el esqueleto (acuse vacío) | sí |
| fecha de llegada es la de Cali | falló con el esqueleto (`numero` vacío) | sí |
| fecha de respuesta salta festivos | pasó de entrada (cubierta por `calendario.test.ts` y "registrar"); rota a mano (`plazo + 1`): `expected [ '2026-12-14', '2026-12-30', …(2) ] to deeply equal [ '2026-12-11', '2026-12-29', …(2) ]` | sí |
| llegada en día no hábil (7 filas) | solo la de plazo 1 falló de entrada: `expected '2026-12-17' to be '2026-12-15'`; las demás pasaron (plazo 3 es el defecto); rota a mano (`sumarDiasHabiles(llegada…` sin `fechaDeRecibo`): fallan 8 pruebas, entre ellas las de sábado y domingo | sí |
| plazo por conjunto, 1 a 30, 3 por defecto | `expected +0 to be 3 // Object.is equality` | sí |
| plazo inválido (8 valores) | `expected function to throw an error, but it didn't` | sí |
| cambiar el plazo no mueve fechas | `expected '2026-12-15' to be '2026-12-17'` | sí |
| Recibida, En trámite, Respondida; respuesta por enviar | `expected { …(12) } to match object { …(2) }` | sí |
| responder directo desde Recibida | `expected { …(12) } to match object { estado: 'Respondida', …(1) }` | sí |
| transiciones inexistentes (3) | `expected function to throw an error, but it didn't` | sí |
| respuesta vacía o demasiado larga (3) | `expected function to throw an error, but it didn't` | sí |
| respuesta de exactamente 2000 | falló con el esqueleto (`TypeError`, `respuesta` indefinida) | sí |
| transición inválida gana a dato inválido | `expected function to throw an error, but it didn't` | sí |
| vencida a las 00:00 en Cali | `expected true to be false // Object.is equality` | sí |
| orden de la lista | `expected [ …(4) ] to deeply equal [ …(4) ]` | sí |
| orden por hora de llegada (agregada para matar un mutante) | pasó de entrada junto con el código; se mató al mutar `() => undefined` (ver mutación) | sí |
| empate exacto: primero el registrado primero | pasó de entrada (el `sort` es estable); rota a mano (`.reverse().sort(...)`): falla esa prueba | sí |
| permisos: conjunto ajeno o inventado (4 operaciones) | `expected function to throw an error, but it didn't` | sí |
| permisos: solicitud de otro | `expected function to throw an error, but it didn't` | sí |
| permisos: administrador inexistente | `expected function to throw an error, but it didn't` | sí |
| "no encontrado" gana | `expected a thrown error to be NoEncontrado: no encontrado` | sí |
| cada administrador ve solo lo suyo | pasó de entrada (el filtro existía desde el registro); rota a mano (quitar el filtro por administrador): 4 fallas, entre ellas esa | sí |
| recorrido 003a (2 pruebas) | pasaron de entrada; rotas a mano: invertir `vencida` falla el camino principal (`expected { …(12) } to match object { Object (estado, vencida) }`) y quitar el dueño en `paraOperar` falla el caso de Hernán (`expected function to throw an error, but it didn't`) | sí |
| errores con tipo (1, agregada para mutación) | pasó de entrada; cubierta por mutación (los 5 mutantes de `errores.ts` de la primera corrida) | sí |

Salida real de las pruebas: `npm test` 441 pasan; `npm run typecheck` sin errores.

Mutación, `npm run mutation -- --mutate "src/solicitudes/!(*.test).ts"` (puntaje total 99.10 %):

| Archivo | Puntaje |
| --- | --- |
| `calendario.ts` | 97.80 % |
| `errores.ts` | 100 % |
| `reglas.ts` | 100 % |
| `solicitudes.ts` | 99.04 % |
| `textos.ts` | 100 % |
| `validar.ts` | 100 % |

Primera corrida: 94.97 % en total, con `errores.ts` en 28.57 %. Se agregaron pruebas que distinguen: nombre y mensaje de los tres errores, orden por hora de llegada con el reloj hacia atrás, `prioritaria: false`, nombre, torre y residente que no son texto u objeto, y más años de Pascua con fechas conocidas.

Sobrevivientes que quedan (3), todos equivalentes: dos en la fórmula de Pascua (`b - f + 1` y `2 * e`), que solo cambian el resultado fuera de 1900 a 2099 (`e` es 0 en los años 2000 a 2099), y `solicitudes = ["Stryker was here"]`, que no se ve porque cada consulta filtra por `conjuntoId`.

Desvíos del plan:
- `validar.plazo` no comprueba `typeof === 'number'`: `Number.isInteger` ya rechaza texto, `null` y `NaN` (el mutante de esa línea era equivalente).
- Los mensajes de `DatoInvalido` quedaron así (el plan no los fijaba): "Falta el nombre del residente", "Escriba menos en la torre: hasta 200 letras", "El tipo de solicitud no es válido", "El teléfono del residente no es válido", "Faltan los datos del residente", "El plazo debe ser un número entero de días hábiles, de 1 a 30", "Falta la respuesta".
- Se agregaron tres pruebas fuera de la lista de 38 escenarios, para matar mutantes: `errores`, orden por hora de llegada y respuesta de exactamente 2000 caracteres (esta última el plan la nombra dentro del escenario de límites).
- `validar.ts` y `reglas.ts` se escribieron con el esqueleto del módulo antes de las pruebas que los usan; ninguna ruta de ellos se activó sin una prueba en rojo.
- `GLOSSARY.md` sin cambios.
- `tipos.ts`: `Solicitud.tipo` es `string` (la lista cerrada está en `reglas.ts` y se valida en `validar.tipo`).

### Corrección de menores 003a

Archivos: `src/solicitudes/validar.ts` (`textoOpcional` y nuevo `datos`), `solicitudes.ts`, `calendario.ts`, y las pruebas `solicitudes.test.ts` y `calendario.test.ts`.

| Menor | Rojo (mensaje real) | Verde |
| --- | --- | --- |
| 1. torre o apartamento null o numérico dicen "Escriba la torre como texto" (no "Falta") | `expected a thrown error to be DatoInvalido: Escriba la torre como texto` (4 casos) | sí |
| 2. datos null o undefined dan `DatoInvalido("Faltan los datos de la solicitud")` | `expected a thrown error to be DatoInvalido: Faltan los datos de la soli…` con `TypeError` (2 casos) | sí |
| 2. "no encontrado" gana a los datos ausentes | pasó de entrada (`conjuntoDe` va primero); rota a mano (validar antes de `conjuntoDe`): `expected a thrown error to be NoEncontrado: no encontrado` | sí |
| 3. la prueba de copias usa `toThrow(new NoEncontrado())` | pasó de entrada; rota a mano (`conjuntoDe` lanza `TypeError`): 11 fallas, entre ellas `expected a thrown error to be NoEncontrado: no encontrado` | sí |
| 4. el número 2026-1000 | pasó de entrada; rota a mano (`padStart(3, '0').slice(-3)`): `expected [ '2026-001', '2026-099', …(3) ] to deeply equal [ '2026-001', '2026-099', …(3) ]` | sí |
| 5. `festivosDe` memorizado por año (copia al devolver) | la prueba "cambiar la lista devuelta no cambia el calendario" pasó de entrada (aún sin memoria); con la memoria sin copia (`return festivosDelAnio(anio)`) falló: `expected [ '2026-01-01', '2026-01-12', …(16) ] to deeply equal [ … ]`; con la copia pasa | sí |

Desvío: la fila "torre que no es texto" de 003a esperaba "Falta la torre"; el menor 1 la cambia a "Escriba la torre como texto", así que reescribí esa fila (ahora "torre numérica") y agregué torre null, apartamento null y apartamento numérico. Es la única prueba de 003a cambiada además de la del menor 3. La memoria de `festivosDe` deja dos mutantes equivalentes (solo cambian la velocidad).

### 003b

Archivos nuevos: `src/solicitudes/prioritarios.ts` (marcas por conjunto y teléfono), `recordatorios.ts` (derivados al consultar), `consejo.ts` (vista para el consejo), `prioritarios.test.ts` (una sola prueba para marcas, plazo corto, orden, recordatorios, permisos, fugas, vista y copias), `tests/recorrido/solicitudes-prioritarios.test.ts`. Cambios aditivos: `solicitudes.ts` (siete operaciones y `prioritaria` real al registrar; `plazosDe` suma `plazoPrioritario`), `tipos.ts` (`Guardada` pasó de `solicitudes.ts` a aquí, `Recordatorio`, `EntradaConsejo`), `reglas.ts` (plazo corto y tope, criterio de la marca después del de Respondida), `validar.ts` (`plazoPrioritario`), `textos.ts` (`recordatorio`, solo con datos primitivos). `tests/apoyo/datos-de-solicitudes.ts` no hizo falta tocarlo. `GLOSSARY.md`: agregué Acuse, Número de seguimiento, Día hábil y Plazo prioritario.

Método: primero esqueletos (operaciones que no hacen nada, `plazoPrioritario: 0`), con la suite completa de 003b escrita contra ellos; 33 de 34 pruebas cayeron por afirmación (ninguna por import ni `TypeError`); luego el código. No fue un escenario a la vez estricto: las pruebas de 003b se escribieron juntas antes del código.

| Escenario | Rojo (mensaje real) | Verde |
| --- | --- | --- |
| marca y quita la marca | `expected [] to deeply equal [ '+573001112233' ]` | sí |
| teléfono inválido (marcar y quitar) | `expected function to throw an error, but it didn't` | sí |
| la marca es por conjunto | pasó de entrada (el esqueleto nunca marca); rota a mano (`esta` busca en todos los conjuntos): `expected { …(12) } to match object { prioritaria: false, …(1) }` | sí |
| plazo corto del prioritario y acuse | `expected { …(12) } to match object { prioritaria: true, …(2) }` | sí |
| plazo corto configurable y bajo el normal | `expected { plazo: 3, plazoPrioritario: +0 } to match object { plazo: 3, plazoPrioritario: 2 }` | sí |
| baja el normal, baja el efectivo | `expected { plazo: 2, plazoPrioritario: +0 } to match object { plazo: 2, plazoPrioritario: 1 }` | sí |
| corto menor que un normal alto se respeta (agregada) | `expected { plazo: 10, plazoPrioritario: +0 } to match object { plazo: 10, plazoPrioritario: 4 }` | sí |
| plazo corto inválido (9 valores) | `expected function to throw an error, but it didn't` | sí |
| prioritaria en día no hábil y recordatorio por horas corridas | `expected { …(12) } to match object { prioritaria: true, …(1) }`; en verde falló una vez porque la prueba escribía "debe" y el texto dice "Debe" (error de la prueba, corregido) | sí |
| poner o quitar la marca después no cambia lo prometido | `expected [ …(2) ] to deeply equal [ …(2) ]` | sí |
| prioritarios primero aunque lleguen después | `expected [ …(2) ] to deeply equal [ …(2) ]` | sí |
| orden dentro de prioritarios y Respondidas al final | `expected [ …(5) ] to deeply equal [ …(5) ]` | sí |
| recordatorio a las 24 h con borde exacto | `expected [] to deeply equal [ { administradorId: 'gloria', …(3) } ]` | sí |
| solo prioritarios y una vez | `expected [] to match object [ { …(2) } ]` | sí |
| responder antes o después de las 24 h | `expected [] to deeply equal [ { administradorId: 'gloria', …(3) } ]` | sí |
| el recordatorio cambia de texto al responder tarde | `expected [] to match object [ { …(2) } ]` | sí |
| recordatorio con el año de Cali (agregada para matar un mutante) | pasó de entrada junto con el código; rota a mano (`getUTCFullYear()`): `expected [ { administradorId: 'gloria', …(3) } ] to match object [ { texto: StringMatching{…} } ]` | sí |
| el recordatorio solo lo ve el dueño | `expected [] to deeply equal [ Array(1) ]` | sí |
| permisos de las marcas | `expected function to throw an error, but it didn't` | sí |
| la marca no sale hacia el residente | `expected { …(14) } to match object { prioritaria: true }` | sí |
| vista para el consejo: contenido | `expected [] to strictly equal [ { numero: '2026-001', …(4) }, …(1) ]` | sí |
| vista en orden de llegada (agregada) | `expected [ '2026-001', '2026-002' ] to deeply equal [ '2026-002', '2026-001' ]` | sí |
| vista con fechas de Cali | `expected [] to match object [ { llegoEl: '2026-12-10', …(1) } ]` | sí |
| vista indistinguible | `expected [] to have a length of 2 but got +0` | sí |
| vista de un conjunto ajeno | `expected function to throw an error, but it didn't` | sí |
| copias de marcas, recordatorios y vista | `expected [] to deeply equal [ Array(1) ]` | sí |
| vista por hora de llegada con el reloj atrás, solo del conjunto pedido (agregada para mutación) | pasó de entrada; rotas a mano: sin `sort` y sin `filter` fallan 1 prueba cada una | sí |
| recorrido 003b (2 pruebas) | pasaron de entrada; rotas a mano: sin el criterio de la marca en el orden falla el camino principal (`expected [ …(2) ] to deeply equal [ …(2) ]`); `prioritaria` en la vista falla las dos (`expected [ { numero: '2026-001', …(4) }, …(1) ] to strictly equal …`); sin `conjuntoDe` en `marcarPrioritario` falla el caso de Hernán (`expected function to throw an error, but it didn't`) | sí |

Salida real: `npm test` 487 pasan (suite completa); `npm run typecheck` sin errores. Pruebas de 003b: `prioritarios.test.ts` 36 (incluye `quitarPrioritario` en un conjunto sin marcas, agregada para mutación) y recorrido 2.

Mutación, `npm run mutation -- --mutate "src/solicitudes/!(*.test).ts"` (puntaje total 98.89 %; la primera corrida dio 97.56 % con `consejo.ts` en 72.73 %, y se agregaron pruebas que distinguen el orden de llegada, el filtro por conjunto y quitar en un conjunto sin marcas):

| Archivo | Puntaje |
| --- | --- |
| `calendario.ts` | 95.83 % |
| `consejo.ts` | 100 % |
| `errores.ts` | 100 % |
| `prioritarios.ts` | 100 % |
| `recordatorios.ts` | 100 % |
| `reglas.ts` | 100 % |
| `solicitudes.ts` | 99.19 % |
| `textos.ts` | 100 % |
| `validar.ts` | 100 % |

Sobrevivientes (5), todos equivalentes: dos de la fórmula de Pascua (fuera de 1900 a 2099), dos de la memoria de `festivosDe` (solo cambian la velocidad) y `solicitudes = ["Stryker was here"]` (cada consulta filtra por conjunto).

Desvíos del plan:
- Mensajes nuevos de `DatoInvalido`: "Escriba la torre como texto" (y "el apartamento"), "Faltan los datos de la solicitud", "El plazo corto debe ser un número entero de días hábiles, de 1 a N" (N es el normal menos 1, mínimo 1); el teléfono de las marcas usa el de 003a.
- La vista para el consejo del escenario "tiene solo número, tipo…" dice que Marta sale primero en la lista del administrador; con Marta Respondida sale al final (las Respondidas van al final). La prueba comprueba entonces que la vista va por llegada (Marta, Jairo) y la lista del administrador va al revés; el caso del prioritario sin responder está en la prueba agregada "la vista va en orden de llegada…".
- `Guardada` se movió de `solicitudes.ts` a `tipos.ts` para que `recordatorios.ts` y `consejo.ts` la usen.
- El recordatorio sin responder dice "Debe responderse…" con mayúscula (empieza frase), el plan lo cita en medio de una oración.
- Pruebas agregadas fuera de los 21: plazo corto con normal alto, recordatorio con año de Cali, vista en orden de llegada y por conjunto.

### Corrección tras revisión 1 de 003b

- Menor 1: el recordatorio dice el conjunto ("... de Marta Ruiz en Los Almendros sigue sin respuesta. Debe responderse a más tardar el lunes 14 de diciembre." y "... de Marta Ruiz en Los Almendros. Ya se respondió.") y el objeto `Recordatorio` trae `conjuntoId`. `textos.ts` sigue recibiendo solo primitivos (agrega el parámetro `conjunto: string`). `recordatoriosDe` recibe la lista de conjuntos.
- Menor 2: corregido en `## Plan` el escenario de la vista del consejo (nota "corregido tras revisión 1 de 003b"). Los textos del plan de los dos recordatorios también quedaron con el conjunto.
- Menor 4: las 6 pruebas de `describe('vista para el consejo')` pasaron sin cambios de `prioritarios.test.ts` a `src/solicitudes/consejo.test.ts` (solo se copiaron los imports y ayudantes que usan).

| Escenario | Rojo (mensaje de la falla) | Verde |
| --- | --- | --- |
| recordatorio sin responder dice el conjunto y trae `conjuntoId` | `expected [ { administradorId: 'gloria', …(3) } ] to deeply equal [ { administradorId: 'gloria', …(4) } ]` | sí |
| recordatorio de respondida tarde dice el conjunto (3 pruebas más, entre ellas el recorrido) | mismos `AssertionError` por texto distinto; 4 fallas en total, todas por afirmación | sí |
| con dos conjuntos, cada recordatorio dice el suyo (prueba nueva) | pasó de entrada (las pruebas anteriores solo usan almendros-gloria); la mutación `conjuntos.find((c) => true)` sobrevivía; con la prueba queda muerta | sí |

Salida: `npm run typecheck` sin errores; `npm test` 18 archivos, 488 pruebas pasan (487 + 1 nueva); mutación de `src/solicitudes/!(*.test).ts`: 98,90 % (antes de la prueba nueva 98,68 %, con un sobreviviente real en `recordatorios.ts`; ahora `recordatorios.ts` 100 %). Los sobrevivientes que quedan (5) están en `calendario.ts` y `solicitudes.ts`, ya existentes.


## Revisión

### 003a, revisión 1

Resultado: aprobada

Revisor en sesión aparte, con contexto limpio (la ficha toca permisos). Leí pedido y plan antes que `## Implementación`; revisé los archivos nuevos de `src/solicitudes/`, `tests/apoyo/datos-de-solicitudes.ts`, `tests/recorrido/solicitudes.test.ts` y el cambio de `stryker.config.json`. Corrí `npm test` (441 pasan) y `npm run typecheck` (sin errores). Comprobé el calendario con un script aparte: `festivosDe(2024)` da exactamente los 18 festivos reales de Colombia de ese año (año que el plan no cubre) y 2099 y 2100 dan 18 sin fallar. No volví a correr la mutación: el 99,10 % del implementador queda como dato suyo, no verificado por mí.

Bloqueantes
- Ninguno. No encontré un escenario roto, una regla o un ADR violado, ni un bug con caso concreto. Lo verifiqué así:
  - Permisos (ADR 0001): `conjuntoDe` y `paraOperar` (`solicitudes.ts`) lanzan el mismo `NoEncontrado` para un conjunto o solicitud inexistente, de otro administrador o con administrador vacío o inventado, y siempre antes de la transición y del dato inválido. `solicitudesDe` sin conjunto lanza `NoEncontrado` y no devuelve `[]`. Ningún error trae ids, dueño ni la marca (que en 003a ni existe: `prioritaria` siempre es `false`).
  - Plazos: `sumarDiasHabiles(fechaDeRecibo(llegada), plazo)` con `llegada = hoyEnCali(llegoEn)`; el 23:30 de Cali del jueves 10 da el 15, no el 16.
  - Vencida: `hoyEnCali(ahora) > fechaRespuesta` y no Respondida; borde de las 00:00 en Cali cubierto por prueba.
  - Número: consecutivo por conjunto y por año de Cali; el rechazo valida antes de contar, así que no consume número.
  - Orden: `compararSolicitudes` (Respondida al final, fecha de respuesta, hora de llegada) y empate por el orden de registro (el `sort` es estable y el arreglo guarda el orden de registro).
  - Copias: `structuredClone` en la salida; el conjunto y el residente de entrada se copian.
  - Acuse: solo `para` y `texto`; `textos.ts` recibe datos primitivos.
- Tabla de rojo y verde de `## Implementación`: está completa. Todo escenario que "pasó de entrada" dice qué prueba lo cubre y cómo se rompió a mano o con mutación (días hábiles, fecha de respuesta, llegada en día no hábil, empate exacto, cada administrador ve lo suyo, recorrido). Las filas "orden por hora de llegada" y "errores con tipo" se sostienen solo por mutación, sin rotura a mano; lo acepto porque el mutante concreto está nombrado.

Menores
- `src/solicitudes/validar.ts:20-23` (`textoOpcional`): una torre o apartamento `null` (no `undefined`) lanza "Falta la torre", y una torre numérica también. El mensaje es engañoso porque el campo es opcional ("Falta" dice que es obligatorio). Un mensaje como "La torre debe ser un texto" sería más claro. No rompe ningún escenario.
- `src/solicitudes/solicitudes.ts` (`registrarSolicitud`): si `datos` es `null` o `undefined` lanza un `TypeError` (`datos.tipo`) y no `DatoInvalido`. El plan no lo pide; es un borde de entrada de la capa de WhatsApp que conviene cerrar cuando exista.
- `src/solicitudes/solicitudes.test.ts`, prueba de copias: la última línea usa `toThrow()` sin tipo, así que pasaría con cualquier error (por ejemplo un `TypeError`), no solo con `NoEncontrado`. Mejor `toThrow(new NoEncontrado())`.
- `src/solicitudes/solicitudes.ts:46`: el número con más de 999 solicitudes en un año (`2026-1000`, supuesto 4 del plan) no tiene prueba. Es una rama real (`padStart(3)` sin truncar), aunque Stryker no la marcó.
- `src/solicitudes/calendario.ts`: `esDiaHabil` recalcula `festivosDe(año)` (incluida la Pascua) en cada llamada y `sumarDiasHabiles` la llama por cada día. Con plazos de 30 días son unas decenas de cálculos baratos y no importa hoy; si 003b o un informe lo llaman en lista, conviene memorizar por año.
- Proceso: la ficha dice que `validar.ts` y `reglas.ts` se escribieron con el esqueleto antes de las pruebas que los usan (sin rojo propio). El implementador asegura que ninguna ruta se activó sin prueba en rojo y la mutación al 100 % de ambos lo respalda; lo dejo como observación.
- `GLOSSARY.md`: los términos "Acuse", "Número de seguimiento" y "Día hábil" siguen sin agregarse (el plan lo deja para cuando la persona apruebe). Pendiente para el cierre.
- Plan, no código: la regla 2 de negocio dice "3 días hábiles para PQRS y convivencia", y la ficha aplica el plazo también a Reparación (respuesta 2 de la persona, ya documentada como supuesto). Queda para que Maria lo confirme.

Escenarios sin prueba
- Ninguno de los 38 de 003a. Cada uno tiene su prueba en `calendario.test.ts`, `textos.test.ts`, `solicitudes.test.ts` o el recorrido. Solo el matiz del `toThrow()` genérico de arriba (copias de entrada) es más débil de lo que pide el plan ("el módulo no conoce el conjunto agregado").

### 003b, revisión 1

Resultado: aprobada

Revisor en sesión aparte, con contexto limpio (la ficha toca permisos). Leí pedido y plan, y revisé el código antes de leer `## Implementación`: `solicitudes.ts`, `prioritarios.ts`, `recordatorios.ts`, `consejo.ts`, `reglas.ts`, `textos.ts`, `validar.ts`, `tipos.ts`, `calendario.ts`, las pruebas de 003b, el recorrido, `datos-de-solicitudes.ts` y el diff de `GLOSSARY.md` y `stryker.config.json`. Corrí `npm test` (487 pasan) y `npm run typecheck` (sin errores). Volví a correr la mutación de `prioritarios.ts` (100 %); las cifras de los demás archivos son del implementador y no las verifiqué.

Bloqueantes
- Ninguno. Revisé los caminos por los que la marca podría salir o por los que otro administrador podría tocar algo:
  - Marca hacia el residente: `acuse` y `respuesta` solo tienen `para` y `texto`; `textos.ts` recibe datos primitivos (nunca la solicitud) y `acuse()` no recibe la marca; el número no depende de la marca (el consecutivo cuenta solicitudes del conjunto y año). Lo único que delata la marca es la fecha prometida (más corta), riesgo ya aceptado en el supuesto 15 del plan.
  - Vista para el consejo (`consejo.ts`): cada campo se copia a mano (`numero`, `tipo`, `estado`, `llegoEl`, `respondidoEl`), sin `prioritaria`, fecha límite, residente ni id. El orden es por `llegoEn` y los empates los deshace el orden de registro, no la marca. Fechas con `hoyEnCali`. Devuelve objetos nuevos de primitivos (nada por referencia).
  - Recordatorios (`recordatorios.ts`): se derivan de `suyas(administradorId)`, así que solo salen de los conjuntos del dueño; `administradorId` del resultado es el que llamó y ya pasó la verificación. Un administrador inexistente, vacío o sin conjuntos recibe `NoEncontrado` (no `[]`). El mensaje es para el administrador (no hay `para` ni teléfono del residente en el objeto). Borde exacto de 24 h correcto (`>=` sin responder, `>` si respondió) y probado.
  - Referencias: `vista()` usa `structuredClone`; `prioritariosDe` devuelve `[...Set]`; `recordatoriosDe` y `vistaParaElConsejo` construyen objetos nuevos; los Guardada internos nunca salen. La prueba de copias cubre los tres.
  - Permisos (ADR 0001): `marcarPrioritario`, `quitarPrioritario`, `prioritariosDe`, `configurarPlazoPrioritario`, `plazosDe` y `vistaParaElConsejo` llaman `conjuntoDe` primero, antes de validar el teléfono o el plazo; por eso un teléfono inválido o un plazo 99 en un conjunto ajeno da `NoEncontrado`, no `DatoInvalido`. Marcas por conjunto (`Map<conjuntoId, Set>`), sin cruce entre conjuntos. Los errores no traen ids, dueño ni marca. (El mensaje de `plazoPrioritario` dice "de 1 a N" con N derivado del plazo normal; solo lo ve el dueño.)
  - Plazo corto: `min(configurado ?? 2, max(normal - 1, 1))`; bajar el normal no falla y baja el efectivo; con normal 1 el corto es 1. Coincide con los escenarios y con `plazosDe` (mismo cálculo que el registro).
  - Orden: criterios Respondida al final, marca, fecha de respuesta, hora de llegada; la marca se toma al registrar, así que marcar o quitar después no reordena ni cambia fechas.
- Tabla de rojo y verde de `### 003b`: completa; los escenarios que "pasaron de entrada" dicen qué los cubre y cómo se rompió a mano o con mutación.
- Desvío de proceso (pruebas de 003b escritas juntas contra esqueletos): lo evalúo como menor, no bloqueante. Es horizontal slicing (la skill `tdd` lo desaconseja), pero el implementador lo declaró, los esqueletos devolvían valores erróneos (`plazoPrioritario: 0`, operaciones vacías), 33 de 34 pruebas cayeron por afirmación (ninguna por import o `TypeError`), y las que pasaron de entrada se rompieron a mano con el mutante nombrado. Verifiqué que las pruebas no son tautológicas: fechas, textos y órdenes son literales del plan. Riesgo que queda: la forma de las pruebas se fijó antes de ver el código; en 003b no se nota (no hay aserciones acopladas a la implementación). No pido repetirlo.

Menores
- `src/solicitudes/textos.ts:21-24` y `recordatorios.ts`: el texto del recordatorio dice "la solicitud 2026-001 de Marta Ruiz" sin el conjunto, y el número es consecutivo por conjunto. Un administrador con varios conjuntos (el caso principal del producto) verá dos recordatorios "2026-001" sin saber cuál es de cuál. `Recordatorio` trae `solicitudId` pero no `conjuntoId` ni nombre del conjunto. Conviene agregar el nombre del conjunto (dato primitivo) al texto o un `conjuntoId` al objeto antes de que haya pantalla. El plan fija el texto sin conjunto, por eso no es bloqueante.
- Plan, no código: el escenario "la vista para el consejo tiene solo número, tipo…" dice que Marta (respondida) "salga primero en la lista del administrador", pero las Respondidas van al final; el implementador lo dejó documentado y probó el caso con un prioritario sin responder en otra prueba. Corregir el texto del plan al cerrar.
- `GLOSSARY.md`: se agregaron "Acuse", "Número de seguimiento" y "Día hábil" (los tres que el plan proponía y que pedía la revisión 003a) y además "Plazo prioritario", que el plan no listaba. Es razonable, pero la persona debe aprobar los cuatro términos; la ficha no registra esa aprobación.
- `src/solicitudes/prioritarios.test.ts`: un solo archivo de 416 líneas para marcas, plazos, orden, recordatorios, permisos, fugas y vista. Legible por `describe`, pero el plan sugería `consejo.test.ts` aparte; es de organización.
- `prioritarios.test.ts` (prueba "la marca no sale hacia el residente"): comprueba que `acuse` y `respuesta` tienen solo `para` y `texto` y que ningún texto dice "prioritari", pero no compara que el acuse de Marta y el de Jairo tengan el mismo formato con la fecha neutralizada; eso lo hace otra prueba del plazo corto. Cubierto en conjunto, no en el escenario nombrado.
- Riesgo a futuro (no es un defecto hoy): `Solicitud` (lo que ve el administrador) trae `prioritaria` junto a `acuse` y `respuesta`. Cuando exista WhatsApp o el informe al consejo, quien arme esos mensajes debe tomar solo `acuse` y `respuesta` (o la vista del consejo), nunca el objeto entero. Vale la pena dejarlo como regla en la ficha del informe mensual.
- `recordatoriosDe` con administrador sin conjuntos lanza `NoEncontrado` (igual que `solicitudesDe`); es coherente con el plan, pero una cuenta recién creada sin conjuntos recibirá un error en vez de una lista vacía cuando haya pantalla.

Regresiones en 003a y "Corrección de menores 003a"
- Sin regresiones: las 134 pruebas de 003a siguen en verde dentro de las 487. Las pruebas de 003a usan `toMatchObject`, así que `prioritaria` real y `plazoPrioritario` no las rompen.
- Menor 1 (`textoOpcional`): torre o apartamento `null` o numérico dan "Escriba la torre como texto"; ausente, vacío o solo espacios queda en `''`. Correcto y probado (4 casos).
- Menor 2: `datos` `null` o `undefined` dan `DatoInvalido("Faltan los datos de la solicitud")` después de `conjuntoDe`, así que "no encontrado" sigue ganando (probado con `pance` y `admin-inventado`).
- Menor 3: la prueba de copias usa `toThrow(new NoEncontrado())`.
- Menor 4: la prueba de `2026-1000` corre 1000 registros y comprueba los bordes 001, 099, 100, 999 y 1000.
- Menor 5: `festivosDe` memoriza por año y devuelve una copia (`[...festivosDelAnio(anio)]`); `esDiaHabil` usa el arreglo interno sin exponerlo. Revisé `alLunes`, Ascensión (+39), Corpus (+60) y Sagrado Corazón (+68) trasladados al lunes: correctos.
- Los términos de GLOSSARY quedaron agregados (ver menor arriba).

Escenarios sin prueba
- Ninguno de los 21 de 003b: cada uno tiene su prueba en `prioritarios.test.ts` o en el recorrido, con literales del plan. Solo el matiz del escenario "la marca no aparece en el acuse, el número ni la respuesta" (ver menor).

### 003b, revisión 2

Resultado: aprobada

Revisión de la subsección "Corrección tras revisión 1 de 003b" y regresiones. Corrí `npm test` (18 archivos, 488 pruebas pasan) y `npm run typecheck` (sin errores). No volví a correr la mutación; la cifra de 98,90 % es del implementador.

Bloqueantes
- Ninguno. El nombre del conjunto no filtra nada: `recordatoriosDe` (`solicitudes.ts:112`) recibe solo `suyas(administradorId)`, que sale de los conjuntos del dueño, y el nombre se busca (`recordatorios.ts`) solo para el `conjuntoId` de esas solicitudes; un conjunto ajeno nunca llega. `textos.ts` sigue recibiendo solo primitivos (`numero`, `nombre`, `conjunto`, `fechaRespuesta`, año, `respondida`), no la solicitud ni la marca. El texto no dice "prioritari". Los textos al residente (`acuse`, `respuesta`) no cambiaron.
- La prueba con dos conjuntos (`prioritarios.test.ts:197`) compara `conjuntoId` y el nombre de cada conjunto con literales; no es tautológica. El rojo y el verde de la tabla están completos, y el escenario que pasó de entrada dice la mutación que lo cubre.
- Las 6 pruebas movidas a `src/solicitudes/consejo.test.ts` están bajo `describe('vista para el consejo')`; en `prioritarios.test.ts` ya no queda ninguna. Sin historial de git no pude diff-ar el contenido de línea a línea, pero los títulos y las aserciones leídas coinciden con lo declarado.

Menores
- El plan (`## Plan`, línea 501) aún describe `recordatoriosDe` como `{ administradorId, solicitudId, numero, texto }`, sin `conjuntoId`. Actualizar al cerrar.
- `recordatorios.ts`: `conjuntos.find(...)!` usa aserción no nula; hoy es seguro porque cada solicitud guardada tiene conjunto, pero un conjunto retirado de la lista rompería con `TypeError`.
- Quedan pendientes de la revisión 1, sin cambio: aprobación de la persona de los 4 términos de `GLOSSARY.md`, y la regla para quien arme mensajes (usar solo `acuse`, `respuesta` o la vista del consejo, nunca `Solicitud` entera).

Escenarios sin prueba
- Ninguno. Sin regresiones en 003a ni en el resto de 003b.

## Prueba

Resultado: en verde (003a y 003b)

Suite: 488 pruebas, 488 pasan, 0 fallan (18 archivos). `npm run typecheck`: sin errores.
Extremo a extremo: tests/recorrido/solicitudes.test.ts y solicitudes-prioritarios.test.ts: 4 pruebas, pasan (camino principal y casos que se bloquean).
Mutación (`npm run mutation` completo): total 95,55 % (línea base 93,72 %), umbral 80 pasa. solicitudes 98,90 %: calendario 95,83, consejo 100, errores 100, prioritarios 100, recordatorios 100, reglas 100, solicitudes 99,19, textos 100, validar 100. obras 93,86 % (igual), tareas-operativas 93,49 % (igual; fechas-bogota 84,62, validar 82,61, zona 88,89, todos >= 80). Ningún archivo bajo 80 %.
Sobrevivientes nuevos en solicitudes: 5 (calendario.ts 4, solicitudes.ts 1; 3 timeouts contados como eliminados). Sin cambio en obras ni tareas-operativas.
Escenarios: los 59 títulos del plan (38 [003a] + 21 [003b]) tienen prueba; 53 por título y 6 esquemas con título reformulado en it.each (cinco tipos, plazo inválido, plazo corto inválido, teléfono inválido, administrador inexistente, llega en día no hábil), verificados a mano.
Fallas para el implementador: ninguna.
## Cierre

Ficha 003 cerrada el 2026-12-10, partida en 003a (registro, acuse, días hábiles con festivos de Colombia, plazos, estados y permisos) y 003b (residentes prioritarios: marca, plazo corto, orden, recordatorio a las 24 h y vista para el consejo). Plan con dos ciclos de duda adversaria (10 cambios obligatorios en el primero, ninguno en el segundo). Revisiones: 003a aprobada a la primera, 003b aprobada en la revisión 1 y su corrección en la revisión 2. Prueba en verde: 488 pruebas, `npm run typecheck` limpio y mutación oficial 95,55 % en total; `src/solicitudes` 98,90 %, ningún archivo bajo 95,83 %; `src/obras` y `src/tareas-operativas` sin cambios frente a la línea base.

Las revisiones las hizo el subagente `revisor` con contexto limpio, porque en el contenedor en la nube `claude -p` no tiene sesión iniciada (igual que en la 002). Menores que quedan: el seam del plan aún lista `Recordatorio` sin `conjuntoId` (el código sí lo trae) y `recordatorios.ts` usa `find(...)!`.

Para Maria o Juan Manuel (supuestos de la sesión principal, no respuestas suyas): plazo de 3 días hábiles para todos los tipos, incluida reparación; plazo prioritario de 2 días; llegada en día no hábil se tiene por recibida el siguiente día hábil; poner la marca después no cambia solicitudes ya registradas; el acuse de un prioritario promete una fecha más corta (riesgo aceptado); términos nuevos del glosario (Acuse, Número de seguimiento, Día hábil, Plazo prioritario).

