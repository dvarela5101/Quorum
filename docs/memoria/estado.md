# Estado del proyecto

Memoria compartida entre personas y agentes, sin importar la herramienta que usen. Léela al empezar. Al terminar una sesión, actualiza "Dónde vamos" y agrega a "Decisiones" o "Aprendizajes" lo que la próxima sesión necesite saber. Que siga siendo corta: si algo ya está en una regla, un ADR o el glosario, enlázalo en vez de copiarlo.

## Dónde vamos

- 2026-12-09: repositorio creado, skills de mattpocock instaladas. Alcance v1 cerrado con Maria en 4 rondas de preguntas. Sin stack ni código.
- 2026-12-10: ficha 001 partida en 001a y 001b. 001a cerrada: módulo en memoria `src/tareas-operativas` (reporte simulado, duplicados, estados, respuesta de quien reportó), 77 pruebas y 93,49 % de mutantes eliminados. Ver `docs/tareas/001-ciclo-de-vida-tarea-operativa.md`.
- 2026-12-10 (David): cómo se llegó a cerrar la 001a. Plan con 3 ciclos de duda adversaria y 4 rondas de preguntas; ficha partida en 001a y 001b. 001a: 5 revisiones en sesión aparte (2 con bloqueantes) y 3 pruebas (2 con fallas). Se agregaron el hook de instalaciones, la regla rojo/verde, los agentes en Sonnet y Node 24. Commits `895591e` y `d4f7875`, rama `skills-por-fase` subida a GitHub. Lo que sirvió y lo que no quedó en la skill `ciclo-de-desarrollo` ("Lo que aprendimos en la 001") y en `pruebas-mutacion`.
- 2026-12-10: desde ahora trabajan tres personas en paralelo. Reparto y reglas en `docs/equipo.md`: David sigue con la 001b, Yeiner con la 002 (seguimiento de obra) y Juan Manuel con la 003 (solicitudes de residentes).
- 2026-12-10 (David): quinta ronda de preguntas de negocio para la 001b, anotada en la ficha 001 ("Respuestas de la persona"). Salieron las fichas 100 (mensajes automáticos a residentes) y 101 (fecha que propone el proveedor), con solo el pedido.
- 2026-12-10 (David): plan de la 001b con dos ciclos de duda adversaria y sexta ronda de preguntas. Se partió en 001b (plazos del proveedor y cierre a 48 h, 34 escenarios), 001c (horario silencioso y preguntas de la mañana, 12) y 001d (residentes, 11). 001b cerrada en la rama `001b-plazos` (sin commit): plazos del proveedor, aviso al administrador y cierre a 48 h; 126 pruebas y 94,31 % de mutantes eliminados. Tres revisiones en sesión aparte, con bloqueantes solo de evidencia de rojo y verde.
- Siguiente paso: 001c (horario silencioso y preguntas de la mañana), 001d (residentes), 100 y 101.
- 2026-12-10: Engram 3.7.2 incorporado como memoria compartida de agentes. Binario en `C:\Users\PC\bin\engram.exe`, MCP global configurado, steering global activo. Los cuatro agentes del ciclo actualizados con herramientas `mem_*` e instrucciones de uso. Ver convención en `docs/memoria/engram.md`.
- 2026-12-10: front generado con Lovable e integrado en `web/` dentro del monolito (Camino 1: tal cual lo generó Lovable). Stack real: TanStack Start + Tailwind v4 + shadcn/ui, gestionado con bun; arranca con `bun run dev` en http://localhost:8080. Se desvía de la propuesta (React+Vite+CSS plano) y del ADR 0002; queda registrado en `docs/adr/0003-front-con-lovable-tanstack-start.md`. `tokens.css` conserva exactos los 13 tokens de color acordados. Propuesta y prompt usados guardados en `docs/diseno/` (`propuesta-frontend.md` ya existía; se agregó `prompt-lovable.md`). Pendientes: unir el CI y las pruebas de `web/` con la suite del monolito, y crear la ficha de tarea del front (la integración no pasó por el ciclo).
- 2026-12-10 (Yeiner, con Claude): propuesta de frontend en `docs/diseno/`: tema oscuro azul noche con tema claro opcional, `tokens.css` como única fuente de estilos (21 pares AA medidos), letra Atkinson Hyperlegible y prototipos de inicio, obras, daños y solicitudes. Falta probarla con personas reales y fijar el stack en un ADR.

## Decisiones

- La cuenta es del administrador: `docs/adr/0001-la-cuenta-es-del-administrador.md`.
- Los issues van en GitHub Issues del repositorio.
- Las reglas de negocio viven solo en `docs/producto/reglas-de-negocio.md`. El documento de Claude quedó congelado con una nota. La mamá de Maria no usa GitHub: Maria le explica los cambios.
- 2026-12-09 (grill ronda 1, Maria): paga el administrador. La v1 incluye las cuatro partes: daños por WhatsApp, solicitudes de residentes, obligaciones legales y actas de consejo (el permiso de grabar casi seguro se da). Fuera de v1: contabilidad y recaudo, presentar declaraciones, app de residentes, pagos a proveedores. La prioridad es el administrador.
- 2026-12-09 (grill ronda 2, Maria): (P4) la mamá de Maria es solo un ejemplo: número de trabajo para residentes y personal para el consejo; Quorum debe soportar varias formas. (P5) tope de gasto: pendiente, varía por conjunto. (P6) obras con aprobación: llegan cotizaciones por correo o WhatsApp, el consejo elige en reunión; idea nueva: después de aprobar, monitorear metas del proveedor (entrega a tiempo, si pidió más plata). (P7) las emergencias llegan por llamada, no por WhatsApp; si un reporte de WhatsApp parece crítico, se le avisa al administrador como crítico (se quita la regla de llamada a los 15 min). (P8) 3 días para PQRS y convivencia, pendiente confirmar con su mamá.
- 2026-12-09 (grill ronda 3, Maria): (P9) obras: hitos opcionales con nombres libres (ej. fachada: remover actual, preparar, terminada); colores sí; la IA evalúa el mensaje de avance del proveedor y se lo pasa al administrador, que es el único que marca listo. (P10) cotizaciones: el administrador las sube a la plataforma; conectar el correo de cada conjunto es buena idea. (P11) aviso inmediato al administrador; "SOS" con llamada es idea futura. (P12) cuenta de asistente con los mismos permisos del administrador. (P13) el administrador no se lleva nada al salir; idea de servicio: informe de transición para el nuevo administrador. (P14) precio pendiente: implementar, medir costos fijos y variables y luego definir precio o tiers.
- 2026-12-09 (grill ronda 4, Maria): (P15) contactos por Excel, o fotos de formatos en papel que la IA convierte a la tabla. (P16) hitos los acuerdan administrador y proveedor; se suben en documento o Quorum los detecta en WhatsApp. (P17) el asistente también ve y pone la marca de residente prioritario. (P18) corte v1/v2 aceptado; ver `docs/producto/reglas-de-negocio.md`.
- 2026-12-09: ciclo de desarrollo obligatorio por funcionalidad: plan → implementación → revisión → prueba, un agente por fase (`.claude/agents/`), traspaso por fichas en `docs/tareas/`. TDD, extremo a extremo y mutación (mínimo 80 % pendiente de ajustar). Revisión con contexto limpio porque no hay otro proveedor de modelos.
- 2026-12-09 (Maria): al dejar un conjunto el administrador no se lleva nada. Quorum prepara la transición y luego él puede eliminar el conjunto de su cuenta. Corrige el ADR 0001, que decía que se llevaba su historial de gestión. El informe de transición pasa de v2 a v1, como última funcionalidad. Al eliminar el conjunto, sus datos se borran; entregarlos es tarea del administrador.
- 2026-12-10: monolito en TypeScript con Vitest, StrykerJS y Playwright: `docs/adr/0002-monolito-en-typescript.md`. Skills cargadas por fase en cada agente.
- 2026-12-10 (David, quinta ronda de la 001): se cambiaron las reglas 3, 5, 6, 7 y 8 de Tareas operativas, se agregaron la 10 (quien pregunta sin haber reportado) y la 11 (horario silencioso), y se ajustó el Alcance. Motivo: Quorum no lleva finanzas (Maria, cuarta ronda), así que el tope sale de la v1, y había que fijar plazos, avisos y mensajes antes de planear la 001b. El glosario pierde "Tope" y gana "También preguntó". Detalle en la ficha 001, "Quinta ronda".
- 2026-12-10 (David, sexta ronda de la 001): las reglas 8 y 11 de Tareas operativas recogen lo que pasa de noche. Las preguntas "¿Quedó bien?" de una Hecha marcada de noche esperan a las 7:00 y las 48 horas cuentan desde que salen; el aviso de "no quedó bien" y el mensaje al proveedor al asignar salen de una vez.
- 2026-12-10: stack del front en `docs/adr/0003-front-con-lovable-tanstack-start.md`. Se eligió integrar el front de Lovable tal cual (Camino 1) priorizando velocidad sobre apego a la propuesta.
- Ideas nuevas de Maria (2026-12-09): importar base de datos de contactos para identificar remitentes; presentaciones para reuniones (gratis) y asambleas (cobro aparte) con estadísticas, estados financieros, obras y cartera; guardar fotos de obras por etapa para mostrar antes y después. Maria conseguirá las presentaciones de asambleas anteriores de su mamá.

## Preguntas abiertas

Las decisiones pendientes están marcadas [Pendiente] en `docs/producto/reglas-de-negocio.md`: fotos al proveedor, conversión de un daño en obra, plazo de PQRS, precio, obligaciones del perfil y borrado de audios. Además:
- ¿Cuánto cuesta WhatsApp Business en Colombia con el volumen real de un conjunto?
- Revisar las presentaciones de asamblea de la mamá de Maria para diseñar la v2.

Pendientes sin ficha (David, 2026-12-10, quinta ronda de la 001):
- **Fotos en el mensaje al proveedor.** Primordial: sin fotos el proveedor no entiende el daño. Necesita WhatsApp y almacenamiento.
- **Conectar la API de WhatsApp.** Lleva un ADR acordado entre David, Yeiner y Juan Manuel, y una ficha del rango de David. Antes de construir, verificar con la documentación oficial de Meta la descarga de fotos recibidas y las plantillas para el primer mensaje al proveedor.
- **Convertir un daño en obra.** El administrador toca "Necesita aprobación del consejo" antes de Hecha; más adelante la IA podrá proponerlo. Por decidir: si la tarea queda Cerrada o en un estado nuevo, si los reportes nuevos se suman a la obra y si se pregunta "¿Quedó bien?" al terminar la obra. Coordinar con Yeiner (002): su `registrarObra` exige valor aprobado y fecha de entrega, que un daño no tiene antes de que el consejo decida, así que la tarea tendría que quedar esperando al consejo hasta que se registre la obra.
- **Mostrar la fecha de visita en palabras** ("lunes 15 de marzo de 2027") y decir "esa fecha no existe" cuando no exista. Va en la ficha de pantallas.
- **Juntar dos tareas a mano**, por ejemplo dos de "otro" que resultan ser el mismo daño.
- **Avisarle a Juan Manuel (003):** la regla general de "mensaje sin responder" debe cubrir también a quien pregunta por una tarea operativa sin haberla reportado. La 001b guarda desde cuándo espera cada persona.
- **Tope de gasto:** quitado de la v1; idea para después.
- **Avisarle a Yeiner (002):** la 001b rechaza los teléfonos que empiezan por +0, y su copia de `normalizarTelefono` en `src/obras/validar.ts` debe hacer lo mismo. Los dos tocamos una línea de `mutate` en `stryker.config.json`. Unificar teléfono y fechas de Cali en un módulo compartido sería una ficha aparte.
- **Engram (commit de Juan Manuel en `main`):** los agentes del ciclo ahora piden herramientas `mcp__engram__*`, pero Engram está instalado solo en su Windows. En las otras máquinas no existe y lo que guarde cada uno no se comparte. Hay que decidirlo entre los tres. La 001b se trabaja en la rama `001b-plazos`, creada desde `skills-por-fase`, con los agentes sin Engram.

## Aprendizajes

(Errores que no queremos repetir y preferencias de trabajo que salgan en el camino.)

- Los subagentes corren en Sonnet; la sesión principal coordina y supervisa.
- Solo la sesión principal instala paquetes, y solo el comando exacto aprobado en la ficha ("Instalación aprobada (fecha)"). Lo hace cumplir `.claude/hooks/instalaciones-aprobadas.mjs`: en modo automático las reglas `ask` no siempre preguntan.
- Cada prueba se ve fallar antes de escribir el código (tabla rojo/verde en la ficha).
- La revisión en sesión aparte necesita `--` antes del prompt: `claude -p --agent revisor --allowedTools "..." -- "prompt"`.
- TypeScript 7 no trae la API que usa Stryker; quedó fijo en 6.0.3.
- Pedir al implementador que trabaje en bloques no basta: en la 001b escribió la lógica completa de una vez y luego rompió a mano cada prueba que pasó de entrada. La revisión aparte lo aceptó por estar declarado, pero marcó como bloqueantes las filas cuya mutación no rompía lo que la prueba dice probar. La mutación anotada tiene que tocar justo esa regla.
- La revisión en sesión aparte (`claude -p --agent revisor`) no puede copiar el proyecto a una carpeta temporal para reproducir mutaciones (el hook y los permisos se lo impiden): verifica leyendo. La evidencia real de rojo la dan el implementador y el probador.
- Un "código redundante" para subir la mutación puede no serlo: el `.trim()` de `zona.ts` hacía falta. Antes de quitar código por un mutante, buscar la entrada que lo distinga.
