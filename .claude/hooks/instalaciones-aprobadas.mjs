#!/usr/bin/env node
// Hook PreToolUse (Bash) de Quorum: controla los comandos que instalan paquetes.
// - Si el comando no instala nada, no opina.
// - Si lo pide un subagente, lo bloquea: solo la sesión principal instala.
// - Si el comando es idéntico a una línea aprobada en una ficha de docs/tareas/,
//   lo deja pasar sin preguntar. Formato de la línea aprobada:
//     - Instalación aprobada (AAAA-MM-DD): `npm install -D paquete@1.2.3`
// - Si no, lo bloquea. No se deja a la regla "ask" de settings.json porque en modo
//   automático esa regla no siempre le pregunta a la persona (visto el 2026-12-10).
// - Si no se pueden leer las fichas, también bloquea.
// Ver la skill ciclo-de-desarrollo.
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
import { join } from "node:path";

const INSTALA =
  /(^|[;&|(]\s*|\s)(npx|pnpm|yarn|bun|npm\s+(install|i|add|ci|update|uninstall|exec))(\s|$)/;

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

if (process.env.QUORUM_HOOK_LOG) {
  appendFileSync(process.env.QUORUM_HOOK_LOG, JSON.stringify(entrada) + "\n");
}

const comando = String(entrada?.tool_input?.command ?? "").trim();
if (!INSTALA.test(comando)) process.exit(0);

const decidir = (permissionDecision, permissionDecisionReason) => {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision,
        permissionDecisionReason,
      },
    }),
  );
  process.exit(0);
};

if (entrada.agent_id || entrada.agent_type) {
  decidir(
    "deny",
    "En Quorum solo la sesión principal instala paquetes. Detente y escribe en la ficha qué paquete necesitas, la versión y la razón.",
  );
}

const raiz = process.env.CLAUDE_PROJECT_DIR || entrada.cwd || process.cwd();
const carpeta = join(raiz, "docs", "tareas");
const APROBADA = /^\s*-\s*Instalación aprobada \(\d{4}-\d{2}-\d{2}\):\s*`([^`]+)`/;

let aprobados = [];
try {
  for (const archivo of readdirSync(carpeta)) {
    if (!archivo.endsWith(".md")) continue;
    for (const linea of readFileSync(join(carpeta, archivo), "utf8").split("\n")) {
      const m = linea.match(APROBADA);
      if (m) aprobados.push({ comando: m[1].trim(), archivo });
    }
  }
} catch {
  decidir("deny", "No se pudieron leer las fichas de docs/tareas/ para comprobar la aprobación.");
}

const encontrado = aprobados.find((a) => a.comando === comando);
if (encontrado) {
  decidir("allow", `Instalación aprobada por la persona en docs/tareas/${encontrado.archivo}.`);
}
decidir(
  "deny",
  "Este comando instala paquetes y no está aprobado en ninguna ficha de docs/tareas/. Escribe la propuesta con su razón, evalúala y pídele aprobación a la persona (skill ciclo-de-desarrollo).",
);
