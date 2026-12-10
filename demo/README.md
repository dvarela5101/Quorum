# Demo para probar Quorum

`index.html` es una sola página que corre la lógica real de `src/` (daños, obras, solicitudes)
con el diseño de `docs/diseno/` y un reloj simulado. No se envía nada por WhatsApp; al recargar vuelve a empezar.

Abrirla en un localhost (desde la raíz del repo):

    npx serve demo -l 5173

y entrar a http://localhost:5173

Regenerarla tras cambiar `src/`: empaquetar `dominio.ts` con rolldown
(`web/node_modules/.bin/rolldown dominio.ts -o dominio.js -f iife -n Quorum`) y correr `node armar.mjs`
(ajustar antes las rutas de ambos archivos).
