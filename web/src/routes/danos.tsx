import { createFileRoute } from "@tanstack/react-router";
import { Mic, Hammer } from "lucide-react";
import { Cabecera, EtiquetaConsejo, useDeshacer } from "../components/quorum";

export const Route = createFileRoute("/danos")({
  head: () => ({
    meta: [
      { title: "Daños — Quorum" },
      { name: "description", content: "Daños reportados, ordenados por atraso." },
      { property: "og:title", content: "Daños — Quorum" },
      { property: "og:description", content: "Daños reportados, ordenados por atraso." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Danos,
});

const PASOS = ["Reportada", "Asignada", "Programada", "Hecha", "Cerrada"];

function Danos() {
  const { mostrar, elemento } = useDeshacer();
  return (
    <main className="q-principal">
      <Cabecera titulo="Daños" />
      <button type="button" className="q-boton secundario" style={{ marginBottom: "1.5rem" }}>
        <Mic size={22} aria-hidden="true" /> Reportar un daño
      </button>
      <ul className="q-lista">
        <li className="q-tarjeta">
          <div className="q-fila">
            <h3>Bomba de agua sin presión en Torre 2</h3>
            <EtiquetaConsejo />
          </div>
          <ol className="q-pasos" aria-label="Pasos">
            {PASOS.map((p, i) => (
              <li key={p} className={i < 2 ? "hecho" : ""}>
                {p}
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="q-boton principal"
            onClick={() => mostrar("Pasado a obra")}
          >
            <Hammer size={22} aria-hidden="true" /> Pasar a obra
          </button>
        </li>
      </ul>
      {elemento}
    </main>
  );
}
