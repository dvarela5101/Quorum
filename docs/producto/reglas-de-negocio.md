# Reglas de negocio y alcance v1

Este archivo es la fuente de verdad de las reglas de Quorum. Nació del documento "Quorum: reglas de negocio y alcance v1.1" (https://claude.ai/artifact/VtUoUSatFc5Fu8cebd6xYE), que ya no se mantiene, y recoge lo que Maria decidió el 2026-12-09. Si cambias una regla, anota la fecha y el motivo en `docs/memoria/estado.md`.

Marcas:
- **[Pendiente]**: decisión que Maria aún no toma o que debe validar con su mamá u otros administradores. No la implementes como regla firme; si una tarea depende de ella, dilo.
- **[Por verificar]**: dato técnico o legal que hay que confirmar.

## Qué es Quorum

Un centro de monitoreo para el administrador de propiedad horizontal que maneja varios conjuntos. En una sola pantalla ve lo que tiene pendiente en cada uno: daños, solicitudes de residentes, obras, obligaciones legales y compromisos del consejo. La prioridad del producto es el administrador.

## Cliente

1. Paga el administrador. La cuenta es suya y los conjuntos son espacios dentro de ella (ver `docs/adr/0001-la-cuenta-es-del-administrador.md`).
2. El administrador puede agregar **asistentes**. Un asistente ve todo y puede hacer lo mismo que el administrador, incluido aprobar. También ve y pone la marca de residente prioritario. El administrador puede quitarle el acceso cuando quiera y toda acción queda registrada con quién la hizo.
3. Residentes, guardas, consejeros y proveedores no tienen cuenta. Interactúan por WhatsApp.
4. Cuando el administrador deja un conjunto no se lleva nada: datos, documentos e historial se quedan con el conjunto. Quorum prepara la transición para el nuevo administrador y, después, el que sale puede eliminar ese conjunto de su cuenta. A veces conserva contactos por fuera de Quorum. Al eliminar el conjunto, Quorum borra sus datos. Entregárselos al nuevo administrador o al consejo, con el informe de transición, es tarea del administrador que sale.
5. **[Pendiente]** Precio. Primero se implementa, se miden costos fijos y variables y luego se define un precio o varios planes.

## Contactos

1. Cada contacto tiene nombre, teléfono, papel (residente, guarda, consejero, proveedor), conjunto y, si aplica, torre y apartamento.
2. El administrador carga la base con un Excel. Si la tiene en otros formatos (planillas en papel, listados entregados en persona), sube fotos y la IA las convierte en la misma tabla; el administrador la revisa antes de guardarla.
3. Si escribe un número que no está en la base, Quorum le pregunta una sola vez quién es y de qué conjunto, y el administrador confirma con un toque.
4. **[Por verificar]** La API de WhatsApp Business entrega el número y el nombre de perfil de quien escribe, pero no da acceso a los contactos del celular. WhatsApp Web no tiene una forma oficial de leerlos.

## Números de WhatsApp

Cada administrador usa sus números a su manera y Quorum se adapta. Ejemplo real: la mamá de Maria usa un número de trabajo con los residentes y su número personal con el grupo del consejo.

| Cómo trabaja el administrador | Qué hace Quorum |
| --- | --- |
| Número de trabajo para residentes y personal para el consejo | Conecta solo el de trabajo. Lo del consejo se lo prepara al administrador para que lo reenvíe. |
| Un solo número para todo | No lo conecta. Ofrece un número de Quorum para reportes y el administrador reenvía lo de trabajo. |
| Un número de trabajo para todo lo laboral | Lo conecta. **[Por verificar]** Uso simultáneo en la app de WhatsApp Business y en la API. |
| Un número por conjunto | Conecta cada uno y lo asocia a su conjunto. |

Reglas:
1. Quorum nunca se conecta al número personal del administrador ni lee chats personales.
2. Reenviar un mensaje a Quorum siempre funciona como plan B.
3. El administrador puede cambiar su configuración sin perder el historial.

## Tareas operativas (daños)

Nacen de un mensaje de WhatsApp y terminan cuando quien reportó confirma el arreglo.

1. **Entrada.** Texto, fotos, video o nota de voz por WhatsApp.
2. **Clasificación.** La IA propone conjunto, zona (torre, piso, área común), categoría (eléctrico, plomería, ascensor, bomba, planta, aseo, seguridad, otro) y urgencia (crítico, esta semana, puede esperar). Si no está segura, la tarea va a la bandeja Revisar.
3. **Duplicados.** Si hay una tarea abierta de la misma categoría y zona, el reporte se suma a ella. La zona se compara sin mayúsculas, tildes ni espacios de más, y la ñ cuenta como n ("Peña" = "Pena"). La categoría "otro" nunca se junta.
4. **Críticos.** Las emergencias reales llegan por llamada y quedan fuera de Quorum. Si un reporte de WhatsApp parece crítico, Quorum le avisa de inmediato al administrador marcándolo como crítico.
5. **Proveedor fijo.** Cada conjunto tiene una tabla categoría → proveedor fijo. Con un toque, el administrador asigna la tarea al proveedor fijo de su categoría, o escoge otro: el que escoge manda y el fijo no cambia. Quorum le envía al proveedor descripción, ubicación y fotos, y le pide fecha de visita. **[Pendiente]** Mientras no haya WhatsApp el mensaje sale sin fotos. Las fotos son primordiales para que el proveedor entienda el daño.
6. **Obra.** Quorum no maneja montos en la v1: asignar no aprueba ningún gasto. Si el administrador decide que un daño necesita aprobación del consejo, toca "Necesita aprobación del consejo" antes de Hecha y la tarea se convierte en obra. Más adelante la IA podrá proponerlo. **[Pendiente]** Qué pasa con la tarea y con quienes reportaron al convertirla.
7. **Seguimiento.** Los plazos se cuentan en horas corridas, también en fines de semana y festivos.
   - Si el proveedor no da fecha en 24 horas, o no llega en la fecha (desde la medianoche en Cali que termina ese día), la tarea se pone en rojo y Quorum le recuerda una vez.
   - Si 24 horas después de que sale ese recordatorio sigue igual, Quorum le avisa una vez al administrador ("Puede llamarlo o cambiar de proveedor") y no le insiste más al proveedor.
   - Si el proveedor propone una fecha a más de 7 días, el administrador la aprueba o no. Una fecha que escribe el administrador queda en firme. No se aceptan fechas anteriores a hoy en Cali.
8. **Cierre.** El proveedor envía foto del trabajo y el administrador marca Hecha, aunque no se hubiera registrado la fecha de visita. Quorum pregunta a quienes reportaron si quedó bien. Sin respuesta en 48 horas corridas, se cierra sola.
   - Si alguien que reportó dice que no, la tarea vuelve a Asignada con el mismo proveedor, en rojo, y le llega un aviso al administrador con lo que escribió la persona. El caso es del administrador: no hay recordatorios al proveedor, y si en 3 días no registra una fecha nueva, Quorum le recuerda una vez.
   - Si alguien que reportó dice que no sobre una tarea Cerrada, sigue Cerrada y el administrador recibe un solo aviso por persona.
   - Si el administrador marca Hecha entre las 9:00 p. m. y las 6:59 a. m., la pregunta sale a las 7:00 y las 48 horas cuentan desde que sale. Lo que diga quien reportó antes de que salga la pregunta vale igual, y esa mañana ya no se pregunta.
9. **Mantenimientos programados.** Ascensores, bomba, planta y similares generan tareas recurrentes según contrato.
10. **Quien pregunta sin haber reportado.** Queda anotado en la tarea con cuántas veces preguntó y cuándo fue la última. Recibe una sola vez un mensaje automático, sin fecha ni proveedor. La tarea muestra "residente espera respuesta" hasta que el administrador toque "Ya le respondí". Nunca cambia el estado ni genera avisos. La advertencia por mensajes sin responder es la misma de Solicitudes.
11. **Horario silencioso.** Los mensajes que Quorum manda solo por un plazo, y las preguntas "¿Quedó bien?", no salen entre las 9:00 p. m. y las 7:00 a. m. de Cali: esperan hasta las 7:00. Salen de una vez las respuestas a quien acaba de escribir, el aviso de crítico, el aviso de "no quedó bien" al administrador y el mensaje al proveedor cuando el administrador asigna.

Estados: Reportada → Asignada → Programada → Hecha → Cerrada.

## Obras (trabajos que necesitan aprobación del consejo)

1. **Cotizaciones.** Llegan por correo o WhatsApp. En la v1 el administrador las sube a la plataforma o las reenvía a Quorum. Quorum arma un cuadro comparativo para la reunión del consejo.
2. **Elección.** El consejo elige el proveedor en reunión. El administrador registra en Quorum el proveedor elegido, el valor aprobado, la fecha de entrega y quién aprobó.
3. **Hitos.** Son opcionales y tienen nombres libres (por ejemplo, fachada: "remover fachada actual", "preparar fachada", "fachada terminada"). Los acuerdan el administrador y el proveedor. Quorum los toma de un documento que el administrador sube o los detecta en los mensajes de WhatsApp, y los muestra en el panel para que el administrador los confirme.
4. **Avance.** El proveedor reporta por WhatsApp, con foto. La IA evalúa el mensaje y le propone al administrador marcar el hito. Solo el administrador (o su asistente) marca un hito como listo.
5. **Colores.** Amarillo si un hito se atrasa, rojo si pasa la fecha de entrega.
6. **Plata.** Se muestra el valor aprobado frente a lo que se lleva cobrado. Todo cobro adicional queda registrado y necesita nueva aprobación.
7. **Fotos.** Las fotos de cada hito quedan guardadas por etapa, para mostrar el antes y el después sin buscarlas.

## Solicitudes de residentes

Cualquier mensaje que pida algo es una solicitud con plazo. Ninguna se queda sin contestar.

| Tipo | Ejemplos | Quién la resuelve |
| --- | --- | --- |
| Reparación | Bombillo, filtración, ascensor | Proveedor (tarea operativa) |
| Petición | Paz y salvo, copia del reglamento, permiso de trasteo | Administrador |
| Queja o reclamo | Cobro mal liquidado, mal servicio de vigilancia o aseo | Administrador, a veces el consejo |
| Convivencia | Ruido, mascotas, parqueo indebido, basuras | Administrador o comité de convivencia |
| Sugerencia | Mejoras en zonas comunes | Se registra para el consejo |

1. **Acuse inmediato** con número de seguimiento y fecha de respuesta.
2. **Plazo.** 3 días hábiles para PQRS y convivencia. **[Pendiente]** Confirmar con la mamá de Maria. **[Por verificar]** Si la Ley 1755 de 2015 aplica a la propiedad horizontal.
3. **Borrador de respuesta.** La IA redacta con base en el reglamento y casos anteriores; el administrador revisa y envía con un toque.
4. **Convivencia con registro** de fechas, partes y llamados de atención.
5. **Residentes prioritarios.** El administrador puede marcar a un residente que reclama con frecuencia. Sus solicitudes salen primero, tienen plazo más corto y generan recordatorio a las 24 horas. La marca nunca la ve el residente ni sale en informes al consejo.
6. **Informe mensual al consejo** con solicitudes por tipo, cerradas y tiempos.

## Tareas administrativas

Quorum las crea solas a partir del perfil del conjunto.

| Obligación | Aplica a | Qué genera Quorum |
| --- | --- | --- |
| Retención en la fuente | Conjuntos que pagan vigilancia, aseo, honorarios o nómina | Tarea por periodo, 10 días antes del vencimiento |
| Información exógena | Conjuntos que practicaron retenciones | Tarea anual con lista de terceros |
| RUT y beneficiarios finales | Todo conjunto | Recordatorio cuando cambia el representante legal |
| IVA y factura electrónica | Solo si alquila salón o parqueadero a terceros | Tarea por periodo si el perfil lo marca |
| Impuesto al patrimonio | Solo conjuntos que generan rentas | Alerta para revisar con el contador |

Las fechas salen del último dígito del NIT y del calendario tributario del año. El contador presenta las declaraciones; Quorum recuerda, pide la constancia y la guarda. Otras obligaciones del perfil: asamblea ordinaria, póliza de áreas comunes, SG-SST, certificación de ascensores, lavado de tanques y fumigación. **[Pendiente]** Lista y fechas por validar.

## Actas de consejo

1. El administrador graba la reunión desde Quorum o sube un audio. Antes de grabar se pide consentimiento (Ley 1581). Maria cree que los consejos casi siempre lo dan.
2. Quorum transcribe, identifica quién habló y produce resumen, decisiones y compromisos con responsable y fecha.
3. Ningún compromiso entra al tablero sin que el administrador toque "Confirmar".
4. En la siguiente reunión, Quorum muestra los compromisos pendientes.
5. **[Pendiente]** El audio se borra a los 90 días; transcripción y resumen se guardan.

## Uso de la IA en el producto

1. La IA propone; el administrador confirma. Nada se paga, se aprueba, se marca como listo ni se envía al consejo sin un toque humano.
2. Si la IA no está segura, el caso va a la bandeja Revisar.
3. Los datos no se usan para entrenar modelos de terceros.
4. El costo de IA va incluido. Presupuesto de referencia: 2 USD por conjunto al mes. El costo de WhatsApp está sin calcular.

## Diseño

Toda pantalla sigue la skill `pantallas-para-mayores`.

## Alcance

**v1:** daños, solicitudes de residentes, obras con hitos y fotos por etapa, calendario legal, actas de consejo, asistentes, contactos por Excel o por fotos, y antes y después de obras listo para usar. **Al final de la v1:** informe de transición para entregar un conjunto al nuevo administrador y, después, eliminarlo de la cuenta. Es la última funcionalidad que se construye.

**[Pendiente] en v1:** fotos del reporte en el mensaje al proveedor. Son primordiales y dependen de conectar WhatsApp.

**Fuera de la v1:** tope de gasto sin aprobación del consejo (quitado el 2026-12-10, idea para después).

**v2 y siguientes:**
- Presentación de asamblea completa (estadísticas, estados financieros, cartera y obras). Los datos contables se subirían desde el programa contable. Posible cobro aparte; la de reuniones simples podría ser gratis. Depende de revisar las presentaciones anteriores de la mamá de Maria.
- Conexión con el correo de cada conjunto (IMAP) para leer cotizaciones.
- SOS: llamada al administrador cuando llega algo crítico.

**Fuera de Quorum:** contabilidad, cartera y recaudo de cuotas; presentar declaraciones ante la DIAN; app para residentes; pagos a proveedores.
