# Prompt para Lovable — Quorum (pegar completo en un solo mensaje)

> Pégalo tal cual en el chat de Lovable. Está diseñado para gastar un solo crédito: todo el detalle va en este mensaje para que el primer resultado quede cerca.

---

Construye una app web en **React + Vite + TypeScript** con **CSS plano** (sin Tailwind, sin librería de componentes, sin colores sueltos: todos los colores salen de variables CSS). Es un panel de monitoreo para una administradora de propiedad horizontal de 60 años que solo sabe usar WhatsApp. Regla de oro: si no entiende la pantalla en 5 segundos, está mal.

Enfócate en que la pantalla **Inicio** quede impecable. Las otras tres (Obras, Daños, Solicitudes) créalas como pantallas navegables pero simples, con datos de ejemplo; no les dediques esfuerzo de diseño.

## Temas y tokens (crea un archivo tokens.css con exactamente estos valores)

Dos temas: sigue `prefers-color-scheme` del sistema y permite cambiarlo a mano con un botón "Tema" en la cabecera. Fija el tema con `data-tema="claro"` o `data-tema="oscuro"` en `<html>` y guarda la elección en localStorage.

Variables (oscuro → claro):
- `--q-fondo`: #0B1626 → #F3F6FA (fondo de página)
- `--q-superficie`: #13233A → #FFFFFF (tarjetas)
- `--q-superficie-2`: #1B2F4B → #E8EEF6 (elemento activo/elevado)
- `--q-texto`: #DCE5F0 → #14233A (texto principal)
- `--q-texto-2`: #A8B7CB → #48596F (texto secundario)
- `--q-primario`: #2F64BE → #2F64BE (botón principal, letra blanca)
- `--q-enlace`: #7FB2FF → #2557AA (enlaces y botones secundarios)
- `--q-acento`: #3FD0C0 → #0E7C72 (turquesa de marca, SOLO decorativo, nunca indica estado)
- `--q-borde-control`: #647FA3 → #6B7C93 (borde de campos)
- `--q-rojo` / `--q-rojo-fondo`: #FF8A80 / #3B1D25 → #B3261E / #FCE8E6
- `--q-amarillo` / `--q-amarillo-fondo`: #F6C744 / #3A3014 → #7A5600 / #FFF4D1
- `--q-verde` / `--q-verde-fondo`: #5DD39E / #143326 → #1C6B44 / #E2F5EA

Reglas de color estrictas:
- El color de estado (rojo/amarillo/verde) va **solo en la etiqueta** de estado. NO pintes bordes de tarjeta, barras ni fondos de rojo/amarillo/verde. Bordes, barras y fondos son neutros.
- Cada estado lleva **siempre palabra + ícono**, nunca solo color: rojo = "Vencida" con triángulo; amarillo = "Esta semana" con reloj; verde = "Al día" con check.
- El foco del teclado es un anillo de 3 px: blanco en tema oscuro, azul noche (#0B1626) en tema claro.

## Tipografía

Carga desde Google Fonts: **Atkinson Hyperlegible Next** para todo el texto, y **Atkinson Hyperlegible Mono** para montos de dinero. Tamaños (todo en rem, interlineado 1.55):
- Número grande de pendientes: 44px negrita
- Título de pantalla: 32px negrita (ej. "Buenos días, Gloria")
- Título de tarjeta: 22px negrita
- Texto base: 18px
- Notas y fechas: 16px (nunca menos, tampoco el menú)
- Botones: alto 48–56px

## Pantalla Inicio (la importante)

Responde una sola pregunta: **"¿Qué tengo que hacer hoy?"**. Pon primero lo más atrasado.

Cabecera: "Buenos días, Gloria" + botón "Tema" a la derecha.

Luego una tarjeta por conjunto, cada una con un **número grande** de pendientes y una etiqueta de estado (palabra + ícono). Usa estos datos:
- **Conjunto Altos del Río** — 7 pendientes — etiqueta "Vencida" (rojo)
- **Conjunto La Arboleda** — 3 pendientes — etiqueta "Esta semana" (amarillo)
- **Conjunto Portal del Bosque** — 0 pendientes — etiqueta "Al día" (verde)

Debajo, un bloque **"Lo primero de hoy"** con la acción a un toque:
- "Bombillo dañado en Torre 3 — el electricista viene el jueves" con botón grande "Avisar al proveedor".

Al final, una sección **"También tienes"** con tres accesos discretos (texto + ícono, sin número grande): "DIAN y legales", "Bandeja Revisar", "Actas de consejo".

## Navegación

- En **escritorio**: menú lateral izquierdo con Inicio, Obras, Daños, Solicitudes.
- En **celular** (diseño adaptable desde 390px): menú inferior fijo con 4 botones grandes (Inicio, Obras, Daños, Solicitudes), texto mínimo 16px. Arriba del todo, la tarjeta roja de "Lo primero".

## Otras pantallas (simples, datos de ejemplo)

- **Obras**: lista con "Remodelación salón social — Obra hecha: 1 de 3 hitos · pagado 64%", etiqueta "Esta semana" (amarillo). Barra de avance neutra (gris), no de color.
- **Daños**: lista ordenada por atraso con pasos Reportada → Asignada → Programada → Hecha → Cerrada. Ejemplo: "Bomba de agua sin presión en Torre 2". Cuando algo pasa el tope, etiqueta "Necesita al consejo" con ícono de personas (SIN color de alarma) y botón "Pasar a obra".
- **Solicitudes**: lista con plazo y, en pequeño y sin peso visual, el número de seguimiento "N.º 2026-118". Ejemplo: "Permiso para mudanza el sábado". Muestra el mensaje original y un borrador de respuesta para enviar por WhatsApp con un toque.

## Reglas de interfaz (pantallas-para-mayores)

- Palabras de la vida real, nunca tickets ni siglas (salvo DIAN). Ej.: "Bombillo dañado en Torre 3", no "Ticket #4512".
- Toda acción a uno o dos toques del Inicio.
- En lugar de borrar, ofrece "Deshacer (10 s)".
- Pon un ícono de micrófono junto a cada campo de texto y en "Reportar un daño".
- Botones grandes, mucho espacio, nada apretado.

Todo en **español**. No agregues backend ni base de datos: usa datos de ejemplo en el front.
