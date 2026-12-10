# Estado del proyecto

Memoria compartida entre personas y agentes, sin importar la herramienta que usen. Léela al empezar. Al terminar una sesión, actualiza "Dónde vamos" y agrega a "Decisiones" o "Aprendizajes" lo que la próxima sesión necesite saber. Que siga siendo corta: si algo ya está en una regla, un ADR o el glosario, enlázalo en vez de copiarlo.

## Dónde vamos

- 2026-12-09: repositorio creado, skills de mattpocock instaladas. Alcance v1 cerrado con Maria en 4 rondas de preguntas. Sin stack ni código.
- Siguiente paso: primera ficha del ciclo, el ciclo de vida de una tarea operativa (reporte simulado, duplicados, estados, seguimiento a 24 h y cierre a 48 h), sin WhatsApp ni IA. Envío al proveedor fijo fuera de alcance mientras el tope esté pendiente. Resolver los [Pendiente] con la mamá de Maria.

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
- Ideas nuevas de Maria (2026-12-09): importar base de datos de contactos para identificar remitentes; presentaciones para reuniones (gratis) y asambleas (cobro aparte) con estadísticas, estados financieros, obras y cartera; guardar fotos de obras por etapa para mostrar antes y después. Maria conseguirá las presentaciones de asambleas anteriores de su mamá.

## Preguntas abiertas

Las decisiones pendientes están marcadas [Pendiente] en `docs/producto/reglas-de-negocio.md`: tope de gasto, plazo de PQRS, precio, obligaciones del perfil y borrado de audios. Además:
- ¿Cuánto cuesta WhatsApp Business en Colombia con el volumen real de un conjunto?
- Revisar las presentaciones de asamblea de la mamá de Maria para diseñar la v2.

## Aprendizajes

(Errores que no queremos repetir y preferencias de trabajo que salgan en el camino.)
