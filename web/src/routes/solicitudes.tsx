import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { BotonMicrofono, Cabecera, Etiqueta } from "../components/quorum";

export const Route = createFileRoute("/solicitudes")({
  head: () => ({
    meta: [
      { title: "Solicitudes — Quorum" },
      { name: "description", content: "Solicitudes de los residentes con su plazo." },
      { property: "og:title", content: "Solicitudes — Quorum" },
      { property: "og:description", content: "Solicitudes de los residentes con su plazo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Solicitudes,
});

const BORRADOR =
  "Buenos días. Con gusto, el permiso para la mudanza del sábado queda aprobado. Por favor avise en portería al llegar.";

function Solicitudes() {
  return (
    <main className="q-principal">
      <Cabecera titulo="Solicitudes" />
      <ul className="q-lista">
        <li className="q-tarjeta">
          <div className="q-fila">
            <h3>Permiso para mudanza el sábado</h3>
            <Etiqueta estado="semana" />
          </div>
          <p className="q-seguimiento" style={{ margin: ".25rem 0 0" }}>
            N.º 2026-118
          </p>
          <p className="q-nota" style={{ margin: "1rem 0 0" }}>
            Mensaje original
          </p>
          <blockquote className="q-cita">
            Hola, quiero pedir permiso para hacer la mudanza este sábado en la mañana.
          </blockquote>
          <label htmlFor="borrador" className="q-nota">
            Borrador de respuesta
          </label>
          <div className="q-campo" style={{ margin: ".5rem 0 1rem" }}>
            <textarea id="borrador" defaultValue={BORRADOR} />
            <BotonMicrofono etiqueta="Dictar respuesta" />
          </div>
          <a
            className="q-boton principal"
            href={`https://wa.me/?text=${encodeURIComponent(BORRADOR)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={22} aria-hidden="true" /> Enviar por WhatsApp
          </a>
        </li>
      </ul>
    </main>
  );
}
