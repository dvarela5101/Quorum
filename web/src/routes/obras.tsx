import { createFileRoute } from "@tanstack/react-router";
import { Cabecera, Etiqueta } from "../components/quorum";

export const Route = createFileRoute("/obras")({
  head: () => ({
    meta: [
      { title: "Obras — Quorum" },
      { name: "description", content: "Avance de las obras de tus conjuntos." },
      { property: "og:title", content: "Obras — Quorum" },
      { property: "og:description", content: "Avance de las obras de tus conjuntos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Obras,
});

function Obras() {
  return (
    <main className="q-principal">
      <Cabecera titulo="Obras" />
      <ul className="q-lista">
        <li className="q-tarjeta">
          <div className="q-fila">
            <h3>Remodelación salón social</h3>
            <Etiqueta estado="semana" />
          </div>
          <div
            className="q-barra"
            role="progressbar"
            aria-valuenow={33}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Avance de la obra"
          >
            <span style={{ width: "33%" }} />
          </div>
          <p className="q-nota" style={{ margin: 0 }}>
            Obra hecha: 1 de 3 hitos · pagado <span className="q-monto">64%</span>
          </p>
        </li>
      </ul>
    </main>
  );
}
