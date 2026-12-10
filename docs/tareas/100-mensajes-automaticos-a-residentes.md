# 100. Mensajes automáticos a residentes

Issue: sin issue
Toca plata o permisos: no, lo decide el planificador
Estado: pendiente (empieza después de la 001b)

## Pedido

Salió de la quinta ronda de preguntas de la 001 (David, 2026-12-10, P1 a P1.5, P3.1 y P3.2; ver "Respuestas de la persona" en `docs/tareas/001-ciclo-de-vida-tarea-operativa.md`). Quorum les contesta solo, con textos fijos, sin fecha y sin nombre del proveedor, a los residentes que escriben sobre una tarea operativa:

- **Quien escribe sin haber reportado:** una sola vez por persona y por tarea, con un texto que depende del estado:
  - Reportada, Asignada o Programada: "Hola Pedro, ya sabemos del daño en Torre 2 (fuga en el baño comunal) y lo estamos atendiendo."
  - Hecha: "Hola Pedro, ya se hizo el arreglo de la fuga en el baño comunal de Torre 2 y estamos confirmando que haya quedado bien."
  - Cerrada: "Hola Pedro, el arreglo de la fuga en el baño comunal de Torre 2 ya se terminó. Si el daño sigue, mándenos una foto y lo revisamos."
- **Quien reportó y responde "¿Quedó bien?":**
  - "Sí": "Gracias, Marta. Damos por terminado el arreglo de la fuga en el baño comunal de Torre 2."
  - "No": "Gracias por avisar, Marta. Ya le pasamos el caso al administrador para que lo revise con el proveedor."
  - "Sí" de otra persona que reportó, cuando la tarea ya volvió por un "no": "Gracias, Jairo. Lo tendremos en cuenta."

Estas respuestas salen de una vez, a cualquier hora, porque contestan a alguien que acaba de escribir (el horario silencioso de la 001b no se les aplica). Son mensajes por enviar, igual que los demás: todavía no hay WhatsApp.

Depende de la 001b, que deja listos el contador de "también preguntó", la señal "residente espera respuesta" y las anotaciones de "sí" y "no" después de otro "no".

## Plan
## Implementación
## Revisión
## Prueba
## Cierre
