# 101. Fecha de visita que propone el proveedor

Issue: sin issue
Toca plata o permisos: no, lo decide el planificador
Estado: pendiente (empieza después de la 001b; encaja con la ficha de WhatsApp)

## Pedido

Salió de la quinta ronda de preguntas de la 001 (David, 2026-12-10, P9.1 a P9.4; ver "Respuestas de la persona" en `docs/tareas/001-ciclo-de-vida-tarea-operativa.md`). Cita de David: "sin limite pero a partir de 7 dias se tiene que confirmar con el administrador, le advierte la fecha que pacto el proveedor y la aprueba o desaprueba el administrador para concretar ya el trabajo".

- **El proveedor responde con una fecha** (por WhatsApp; mientras no exista, con una operación simulada):
  - A 7 días de calendario o menos de hoy en Cali: queda registrada sola y la tarea pasa a Programada.
  - A más de 7 días: queda "por aprobar". Le llega un aviso al administrador: "Plomería Rengifo propone venir el lunes 15 de marzo (en 95 días) por la fuga en el baño comunal de Torre 2. ¿La aprueba?". Con "hoy + 7" no hace falta aprobar; con "hoy + 8", sí.
- **Si el administrador escribe la fecha él mismo**, queda en firme sin aprobación, aunque sea lejana.
- **Mientras está "por aprobar":**
  - La tarea no está en rojo: se quita "sin respuesta" y se muestra la señal "Fecha por aprobar: lunes 15 de marzo".
  - Si pasan 24 horas sin decidir, le sale un solo recordatorio al administrador, respetando el horario silencioso: "Plomería Rengifo sigue esperando que apruebe la fecha del lunes 15 de marzo para la fuga en el baño comunal de Torre 2."
  - Si el administrador escribe otra fecha, esa reemplaza la propuesta.
- **Si la aprueba**, la tarea pasa a Programada.
- **Si no la aprueba**, la tarea sigue Asignada con el mismo proveedor y sin fecha. Le sale solo un mensaje al proveedor: "Hola, Plomería Rengifo. El administrador necesita una fecha más cercana para la fuga en el baño comunal de Torre 2 (Los Almendros). ¿Puede venir antes del jueves 17 de diciembre?" (hoy + 7). Empieza un plazo nuevo de 24 horas. El administrador puede reasignar.

Depende de la 001b (plazos, horario silencioso y `revisarPlazos`).

## Plan
## Implementación
## Revisión
## Prueba
## Cierre
