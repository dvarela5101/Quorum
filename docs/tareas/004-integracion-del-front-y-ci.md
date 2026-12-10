# 004. Integración del front de Lovable y CI

Issue: sin issue
Toca plata o permisos: no
Estado: cerrada (ficha retroactiva: la integración ya se hizo y está en `main`)

## Pedido

Conectar el front generado con Lovable con el resto del proyecto y dejar el
repositorio sin módulos sueltos. Dos partes:

1. **Integrar el front** que se descargó de Lovable (zip con un proyecto React)
   dentro del monolito.
2. **Unir el CI y las pruebas** de ese front con la suite del monolito, que
   hasta ahora no tenía integración continua.

Contexto: la propuesta de frontend (`docs/diseno/propuesta-frontend.md`) pedía
React + Vite + CSS plano. El front se generó con Lovable a partir de
`docs/diseno/prompt-lovable.md`. Esta ficha es **retroactiva**: la integración
se decidió y ejecutó en una sesión de trabajo directa con la persona, sin pasar
por el ciclo plan → implementación → revisión → prueba. Se escribe para dejar
registro y recoger los pendientes, como pide `AGENTS.md`.

## Decisiones

- **Camino 1 (elegido por la persona):** integrar el front tal cual lo generó
  Lovable, priorizando velocidad sobre apego a la propuesta. El stack real
  (TanStack Start + Tailwind v4 + shadcn/ui + bun + Cloudflare) se desvía de la
  propuesta y del ADR 0002. Se documentó en
  `docs/adr/0003-front-con-lovable-tanstack-start.md`.
  - Se descartó el Camino 2 (rehacer el front como React + Vite + CSS plano
    reusando solo `tokens.css` y el markup), que respetaba la propuesta pero
    costaba más trabajo.
- El front vive en `web/`, como carpeta normal (no submódulo).
- **Push directo a `main`** a pedido de la persona, en vez del flujo de PR
  habitual. Por eso esta integración no tuvo revisión en sesión aparte.

## Implementación

- El proyecto de Lovable se copió del zip a `web/`. `node_modules` queda fuera
  del repo; el zip original (`front lovable/`) no se versiona.
- Dependencias instaladas con bun (517 paquetes). Arranca con `bun run dev` en
  http://localhost:8080.
- Se verificó que `web/src/tokens.css` conserva exactos los 13 tokens de color
  acordados en los dos temas.
- Documentación de diseño consolidada: se eliminó el duplicado degradado
  `quorum-propuesta-frontend.md` de la raíz y se movió `prompt-lovable.md` a
  `docs/diseno/`. Quedan dos `tokens.css` con roles distintos (ver ADR 0003).

### CI y pruebas

- No existía CI. Se añadió `.github/workflows/ci.yml` con **dos trabajos
  separados**, porque el back y el front usan cadenas de herramientas
  incompatibles:
  - `backend`: npm + Node 24 (de `.nvmrc`). Corre `typecheck`, `test` (Vitest) y
    `mutation` (Stryker) sobre el monolito.
  - `frontend`: bun, dentro de `web/`. Corre `lint`, `tsc --noEmit`, `test`
    (Vitest) y `build`.
- No se fusionaron las dos suites de Vitest: la del back corre en Node con UTC
  fijo; la de `web/` en jsdom con React. Fusionarlas habría roto una u otra.
- Se añadió `.gitattributes` (`* text=auto eol=lf`) y se renormalizaron a LF los
  83 archivos de `web/`. Sin esto, el `lint` del front fallaba con miles de
  errores `Delete ␍` (CRLF) al clonar en Linux, y habría dejado el CI en rojo
  desde el primer día. También se fijó `core.autocrlf=false` en el repo local.
- Se corrió `bun run format` (prettier) sobre `web/` para pasar las 22 reglas de
  formato que quedaban; solo reformatea, no cambia lógica.

## Prueba

Los cuatro comandos del job de front se corrieron localmente antes de subir:

| Comando | Resultado |
| --- | --- |
| `bun run lint` | 0 errores (7 warnings de react-refresh en componentes de shadcn) |
| `bun x tsc --noEmit` | sin errores |
| `bun run test` | 1 prueba, pasa |
| `bun run build` | compila (genera `.output/` y `.wrangler/`, ambos ignorados) |

El job de back no se corrió en esta sesión; corre en CI con npm + Node 24.

## Cierre

Hecho y en `main`. Pendientes que no entran en "integrar" y quedan para fichas
propias:

- **Revisión que faltó.** Esta integración no pasó por el ciclo ni por revisión
  en sesión aparte (fue push directo a `main`). Si se quiere, abrir una ficha de
  revisión del front.
- **Pruebas del front casi inexistentes.** `web/` trae una sola prueba de ruteo.
  Falta cubrir las pantallas y, según la propuesta, sumar Playwright + axe
  (revisión de accesibilidad que falle si un contraste no pasa AA). Hoy el CI de
  back no incluye Playwright porque todavía no hay pantallas suyas.
- **Fuentes en `web/`.** `web/src/tokens.css` solo trae colores; faltan las
  fuentes Atkinson que sí están en `docs/diseno/tokens.css`. Al servirlas,
  alinear ambos archivos.
- **Podar shadcn/ui.** Llegaron ~50 componentes; la mayoría no se usa.
- **Mutación en el front.** El back exige 80 % de mutantes; `web/` no tiene
  Stryker configurado. Decidir si aplica.
