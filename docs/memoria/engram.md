# Engram en Quorum

Engram es la memoria persistente de los agentes del ciclo de desarrollo. Los agentes la consultan al empezar una tarea y la actualizan al terminarla.

## Qué va dónde

| Tipo de información | Dónde vive |
|---|---|
| Decisiones de producto (alcance, reglas, pendientes con Maria) | `docs/memoria/estado.md` |
| Decisiones de arquitectura y stack | `docs/adr/` |
| Decisiones de diseño de un módulo (seams, restricciones no obvias) | Engram, proyecto `quorum` |
| Errores encontrados y cómo se resolvieron | Engram, proyecto `quorum` |
| Mutantes que sobrevivieron y su clasificación | Engram, proyecto `quorum` |
| Trampas de un módulo que el próximo agente debe saber | Engram, proyecto `quorum` |
| Restricciones que el implementador hereda del plan | Engram, proyecto `quorum` |

La regla: si la información la necesita una persona (tú, Maria), va en un archivo de texto del repositorio. Si la necesita un agente para no repetir errores o para retomar contexto entre sesiones, va en engram.

## Proyecto

Todos los agentes del ciclo usan el proyecto `quorum` en engram. Eso hace que la memoria sea compartida entre fases: lo que guarda el planificador lo ve el implementador, lo que guarda el implementador lo ve el revisor, y así.

## Cuándo guardar

Los agentes guardan con `mem_save` al terminar su fase, no durante. Guardan solo lo que es costoso de reconstruir: una decisión de diseño, una restricción real, un error no obvio. No guardan progreso rutinario ni descripciones de lo que ya está en la ficha o en el código.

## Cuándo buscar

Los agentes buscan con `mem_context` y `mem_search` al empezar su fase, antes de leer la ficha, para ver si hay contexto previo sobre el módulo o la regla que van a tocar.

## Binario e instalación

- Instalado en `C:\Users\PC\bin\engram.exe` (versión 3.7.2).
- MCP configurado en `C:\Users\PC\.kiro\settings\mcp.json` con `--tools=agent`.
- El steering global en `C:\Users\PC\.kiro\steering\engram.md` inyecta el protocolo en cada sesión de Kiro.
- Para actualizar: descargar el nuevo binario de [Gentleman-Programming/engram releases](https://github.com/Gentleman-Programming/engram/releases) y reemplazar `C:\Users\PC\bin\engram.exe`.
