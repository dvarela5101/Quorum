# Glosario

Términos del dominio de Quorum. Úsalos tal cual en código, issues, pruebas e interfaz.

- **Administrador**: persona que administra uno o varios conjuntos y paga Quorum. Dueño de la cuenta. Evitar: "usuario", "cliente" a secas.
- **Conjunto**: copropiedad de propiedad horizontal que el administrador maneja. Es un espacio dentro de la cuenta del administrador. Evitar: "edificio", "propiedad", "tenant".
- **Consejo**: consejo de administración del conjunto. Aprueba las obras.
- **Residente**: persona que vive en el conjunto. Reporta por WhatsApp, no tiene cuenta.
- **Guarda**: vigilante o portero del conjunto. Reporta por WhatsApp, no tiene cuenta.
- **Proveedor**: empresa o persona que hace arreglos o mantenimientos. Se comunica por WhatsApp, no tiene cuenta.
- **Proveedor fijo**: proveedor asignado a una categoría en un conjunto. Recibe con un toque las tareas de esa categoría; el administrador puede escoger otro.
- **Reporte**: mensaje de WhatsApp (texto, foto, video o voz) que avisa de un daño. Uno o varios reportes forman una tarea operativa.
- **Tarea operativa**: arreglo que nace de un reporte y termina cuando quien reportó confirma. Estados: Reportada, Asignada, Programada, Hecha, Cerrada. Si el administrador decide que necesita aprobación del consejo, se convierte en obra.
- **También preguntó**: residente que escribe sobre una tarea operativa sin haberla reportado. Queda anotado en la tarea con cuántas veces preguntó y nunca cambia su estado.
- **Tarea administrativa**: obligación con fecha conocida (DIAN, pólizas, asamblea) o compromiso de un acta.
- **Compromiso**: tarea con responsable y fecha que sale de una reunión de consejo, solo después de que el administrador la confirma.
- **Acta**: resumen, decisiones y compromisos que Quorum genera a partir de la grabación de una reunión de consejo.
- **Perfil del conjunto**: datos del conjunto (NIT, si tiene nómina, si alquila zonas, contratos) que definen qué tareas administrativas se crean solas.
- **Asistente**: persona que el administrador agrega a su cuenta. Tiene sus mismos permisos y el administrador puede quitárselos.
- **Solicitud**: cualquier mensaje de un residente que pide algo: reparación, petición, queja o reclamo, convivencia o sugerencia. Tiene plazo de respuesta.
- **Residente prioritario**: residente que reclama con frecuencia, marcado en privado por el administrador para atenderlo más rápido. Nunca se le muestra al residente ni al consejo.
- **Acuse**: mensaje que Quorum le envía al residente apenas se registra su solicitud, con el número de seguimiento y la fecha en que se le responderá. Nunca dice si el residente es prioritario.
- **Número de seguimiento**: número de una solicitud, consecutivo por conjunto y por año de Cali (`2026-001`). Es el que ve el residente.
- **Día hábil**: lunes a viernes que no es festivo de Colombia. Los plazos de las solicitudes se cuentan en días hábiles, sin contar el día de recibo.
- **Plazo prioritario**: plazo de respuesta más corto (2 días hábiles por defecto, configurable por conjunto) para las solicitudes de un residente prioritario.
- **Crítico**: reporte de WhatsApp que la IA considera urgente y se le avisa de inmediato al administrador. Las emergencias reales llegan por llamada y no pasan por Quorum. Evitar: "emergencia".
- **Obra**: trabajo que necesita aprobación del consejo. Tiene cotizaciones, proveedor elegido, valor aprobado, fecha de entrega y, opcionalmente, hitos.
- **Hito**: etapa con nombre libre dentro de una obra (por ejemplo, "remover fachada actual"). Solo el administrador o su asistente lo marca como listo.
- **Bandeja Revisar**: lugar donde quedan los reportes que la IA no pudo clasificar con seguridad.
