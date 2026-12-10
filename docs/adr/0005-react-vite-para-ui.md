# 0005. React + Vite para la interfaz

Fecha: 2026-12-10. Estado: aceptada.

## Contexto

Se necesita una UI para que el administrador consulte e interactúe con sus tareas.
El ADR 0002 dejó el framework web abierto.

## Decisión

React 19 con Vite como build tool. La UI vive en `ui/` con su propio
tsconfig (JSX, bundler resolution) independiente del tsconfig del servidor.

En desarrollo: Vite en puerto 5173, proxy de `/mensajes` y `/tareas` al
servidor Node en 3000.

En producción: `npm run ui:build` genera `ui/dist/`, que el servidor Node
sirve como archivos estáticos desde `/`.

## Consecuencias

- Dos tsconfig en el mismo repo; sin conflicto porque tienen `include` distintos.
- El dominio (tareas-operativas, contactos, etc.) no depende de React.
- Cuando lleguen más pantallas, se agrega React Router sin cambiar el servidor.
