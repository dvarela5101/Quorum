# Quorum: propuesta de frontend

2026-12-10 · Propuesta, sin aprobar. Documento vivo: https://claude.ai/artifact/2HFu9n7PixCosxmZA4vmeg

## Resumen

La propuesta es un tema oscuro azul noche por defecto, con un tema claro opcional, para que la administradora trabaje jornadas largas sin cansar la vista. Los únicos colores fuertes son los tres de estado (rojo, amarillo y verde), siempre con palabra e ícono, como pide la skill `pantallas-para-mayores`.

- Prototipo de pantallas en el lienzo de diseño: https://claude.ai/artifact/6SYnqhH91vCh9qsrXay9m3 (paleta, inicio en escritorio y en celular, obras, daños y solicitudes). Fuentes en `prototipos/`.
- Moodboard y marca en Canva: https://canva.link/xgfzwda8ttxlm5y
- `tokens.css` es la única fuente de estilos. `contraste.md` tiene los 21 pares medidos y `verificar-contraste.py` los vuelve a medir.

## Paleta azul noche

Todos los pares de texto y fondo pasan WCAG AA en los dos temas: 4,5:1 para el texto y 3:1 para los controles y el foco. El fondo no es negro puro ni el texto es blanco puro, para reducir el destello que cansa la vista en pantallas oscuras.

| Token | Oscuro | Claro | Uso | Contraste en oscuro |
| --- | --- | --- | --- | --- |
| `--q-fondo` | #0B1626 | #F3F6FA | Fondo de la página | |
| `--q-superficie` | #13233A | #FFFFFF | Tarjetas | |
| `--q-superficie-2` | #1B2F4B | #E8EEF6 | Elemento activo o elevado | |
| `--q-texto` | #DCE5F0 | #14233A | Texto principal | 12,4:1 sobre tarjeta |
| `--q-texto-2` | #A8B7CB | #48596F | Texto secundario | 7,8:1 |
| `--q-primario` | #2F64BE | #2F64BE | Botón principal, letra blanca | 5,7:1 |
| `--q-enlace` | #7FB2FF | #2557AA | Enlaces y botones secundarios | 7,3:1 |
| `--q-acento` | #3FD0C0 | #0E7C72 | Turquesa de marca, solo decora | 8,3:1 |
| `--q-borde-control` | #647FA3 | #6B7C93 | Borde de campos | 3,8:1 |
| `--q-rojo` / fondo | #FF8A80 / #3B1D25 | #B3261E / #FCE8E6 | Vencido o urgente | 6,6:1 |
| `--q-amarillo` / fondo | #F6C744 / #3A3014 | #7A5600 / #FFF4D1 | Esta semana, hito atrasado | 8,2:1 |
| `--q-verde` / fondo | #5DD39E / #143326 | #1C6B44 / #E2F5EA | Al día | 7,4:1 |

La turquesa nunca indica un estado, para no competir con el verde. El foco es un anillo blanco de 3 px.

## Letra y tamaños

La letra es Atkinson Hyperlegible Next, del Braille Institute, pensada para personas con baja visión: la I, la l y el 1 no se confunden. Las cifras de plata usan Atkinson Hyperlegible Mono para que las columnas se alineen. Las dos son libres en Google Fonts, y conviene servirlas desde el propio sitio.

| Uso | Tamaño | Ejemplo |
| --- | --- | --- |
| Número de pendientes | 44 px, negrita | 7 cosas por atender |
| Título de pantalla | 30 a 34 px, negrita | Buenos días, Gloria |
| Título de tarjeta | 20 a 22 px, negrita | Bombillo dañado en Torre 3 |
| Texto base | 18 px | El electricista viene el jueves |
| Notas y fechas | 16 px, nunca menos | Reportado hace 2 horas |

El interlineado es 1,55 y los botones miden de 48 a 56 px de alto. Todo va en `rem`, para respetar el tamaño de letra que la persona tenga en el celular.

## Pantallas clave

Cada pantalla responde una sola pregunta y pone primero lo más atrasado.

| Pantalla | Pregunta que responde | Cómo lo muestra |
| --- | --- | --- |
| Inicio (escritorio y celular) | ¿Qué tengo que hacer hoy? | Una tarjeta por conjunto con el número grande de pendientes y el borde rojo, amarillo o verde. Debajo, "Lo primero de hoy" con la acción a un toque. |
| Obras | ¿Qué obra se está atrasando? | Rojo si pasó la fecha de entrega y amarillo si se atrasó un hito, como en `src/obras`. Muestra los hitos con su fecha, la plata cobrada frente a la aprobada y los cobros adicionales por aprobar. La propuesta de la IA llega con las fotos del proveedor, y solo la persona marca el hito. |
| Daños | ¿Qué arreglo está colgado? | Lista ordenada por atraso, con los pasos Reportada, Asignada, Programada, Hecha y Cerrada. Arriba está la bandeja Revisar. Cuando el arreglo pasa el tope aparece el botón "Pasar a obra". |
| Solicitudes | ¿A quién le debo respuesta? | Lista con número de seguimiento y plazo. Al lado, el mensaje original y el borrador de la IA para enviarlo por WhatsApp con un toque. La marca de prioritario dice que solo la ven la administradora y sus asistentes. |

Así cumplen las reglas de `pantallas-para-mayores`:

- Los estados llevan siempre palabra e ícono (triángulo, reloj o check), nunca solo color.
- Usan palabras de la vida real, como "Bomba de agua sin presión en Torre 2", sin tickets ni siglas salvo DIAN.
- Las acciones están a uno o dos toques del inicio, y en lugar de borrar hay "Deshacer (10 s)".
- Hay un micrófono junto a cada campo de texto y en "Reportar un daño".
- En el celular, el menú va abajo con cuatro botones grandes y arriba hay una tarjeta roja con "Lo primero".

## Stack e infraestructura

La propuesta sigue el mismo esquema pequeño de notaTech, sin su marca. El ADR 0002 deja el framework web por definir, así que esto necesita un ADR nuevo antes de construir.

| Tema | Propuesta |
| --- | --- |
| Interfaz | React 19 + Vite + TypeScript estricto, dentro del monolito (carpeta `web/`) |
| Estilos | CSS plano: `tokens.css` como única fuente, sin librería de componentes ni colores sueltos |
| Temas | `data-tema="claro"` en `<html>`; oscuro por defecto, elección guardada por persona |
| Celular | Diseño adaptable desde 390 px; menú inferior en celular y lateral en escritorio |
| Pruebas | Playwright para recorridos en escritorio y 390 px, con revisión de accesibilidad (axe) que falla si un contraste no pasa AA |
| Local | Docker Compose para levantar base de datos y API |
| CI | GitHub Actions: tipos, Vitest, mutación y Playwright en cada PR |
| Hosting | Vercel, región `gru1` (São Paulo); `/api` reescrito al backend para no tener CORS |

Los prototipos y la app leerían el mismo `tokens.css`, para que lo que se apruebe sea lo que se construye.

## Decisiones abiertas

- [ ] Probar el tema oscuro contra el claro con la mamá de Maria y dos administradores (regla 10). A algunas personas con astigmatismo les cuesta leer texto claro sobre fondo oscuro, y por eso el tema claro existe desde el día uno.
- [ ] Confirmar el stack en un ADR nuevo: framework web, carpeta `web/` y Vercel en São Paulo.
- [ ] Definir el nombre y el logotipo. El isotipo del prototipo (una casa con un check turquesa) es un boceto, y el moodboard de Canva sirve para elegir la dirección final.
