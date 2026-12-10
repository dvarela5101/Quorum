# 0003. Front generado con Lovable (TanStack Start)

Fecha: 2026-12-10. Estado: aceptada.

## Contexto

El ADR 0002 dejó abierto el framework web. La propuesta de frontend
(`docs/diseno/propuesta-frontend.md`) pedía React + Vite + TypeScript con CSS
plano, sin librería de componentes, y dejaba como decisión abierta confirmar el
stack en un ADR nuevo.

Para llegar rápido a una interfaz navegable se generó el front con Lovable a
partir de un prompt único (`docs/diseno/prompt-lovable.md`). Lovable no produce
"React + Vite pelado": entrega su plantilla por defecto, más pesada que lo
propuesto.
Entre ver algo corriendo hoy y respetar la propuesta al pie de la letra, se
eligió integrar lo que Lovable generó tal cual (Camino 1).

## Decisión

El front vive en la carpeta `web/` dentro del monolito, con el stack que generó
Lovable:

- **Framework:** TanStack Start (React 19, SSR, router propio), no Vite "pelado".
- **Estilos:** Tailwind CSS v4 junto con `web/src/tokens.css` como fuente de los
  colores de marca. `tokens.css` respeta los 13 tokens acordados en los dos
  temas (oscuro y claro), `prefers-color-scheme` y el override `data-tema`.
  Ojo: hay dos `tokens.css`. El de `docs/diseno/` es la referencia completa de
  diseño (incluye las fuentes Atkinson con `@font-face` y `unicode-range`); el
  de `web/src/` solo trae los colores que generó Lovable y aún no incorpora las
  fuentes. Al servir las fuentes en `web/` conviene alinear ambos para que no se
  desincronicen.
- **Componentes:** shadcn/ui (Radix) en `web/src/components/ui/`.
- **Gestor de paquetes:** bun (`web/bun.lock`), no npm.
- **Build y despliegue:** Nitro con destino Cloudflare Workers (configurado por
  `@lovable.dev/vite-tanstack-config`), no Vercel.
- **Sincronía con Lovable:** la rama conectada sincroniza de vuelta a Lovable.
  No reescribir el historial ya publicado (sin force push, rebase ni squash
  sobre esa rama). Ver `web/AGENTS.md`.

## Consecuencias

- Hay una interfaz navegable de inmediato, con los colores y la tipografía
  acordados.
- El stack se desvía de la propuesta y del ADR 0002 en tres puntos: framework
  (TanStack Start en vez de Vite pelado), estilos (Tailwind además de CSS plano)
  y despliegue (Cloudflare en vez de Vercel). El monolito ahora tiene dos
  gestores de paquetes (npm en la raíz, bun en `web/`) y dos configuraciones de
  Vitest.
- El CI planeado (tipos, Vitest, mutación, Playwright con axe) todavía no cubre
  `web/`: habrá que decidir cómo se integra la suite del front con la del back.
- shadcn/ui trae ~50 componentes, muchos sin uso; conviene podar lo que no se
  utilice.
- Si el peso de este andamiaje estorba más adelante, queda la opción de rehacer
  el front como React + Vite + CSS plano reusando `tokens.css` y el markup de
  las pantallas (el "Camino 2" que se descartó aquí).
