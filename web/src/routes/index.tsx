import { createFileRoute, Link } from "@tanstack/react-router";
import { Send, Landmark, Inbox, FileText } from "lucide-react";
import { Cabecera, Etiqueta, useDeshacer, type Estado } from "../components/quorum";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Inicio — Quorum" },
      { name: "description", content: "¿Qué tengo que hacer hoy? Pendientes de tus conjuntos." },
      { property: "og:title", content: "Inicio — Quorum" },
      {
        property: "og:description",
        content: "¿Qué tengo que hacer hoy? Pendientes de tus conjuntos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Inicio,
});

const CONJUNTOS: { nombre: string; pendientes: number; estado: Estado }[] = [
  { nombre: "Conjunto Altos del Río", pendientes: 7, estado: "vencida" },
  { nombre: "Conjunto La Arboleda", pendientes: 3, estado: "semana" },
  { nombre: "Conjunto Portal del Bosque", pendientes: 0, estado: "aldia" },
];

function Inicio() {
  const { mostrar, elemento } = useDeshacer();
  const loPrimero = (
    <section aria-labelledby="lo-primero">
      <h2 id="lo-primero" className="q-subtitulo">
        Lo primero de hoy
      </h2>
      <div className="q-tarjeta q-primero">
        <Etiqueta estado="vencida" />
        <p>Bombillo dañado en Torre 3 — el electricista viene el jueves</p>
        <div>
          <button
            type="button"
            className="q-boton principal"
            onClick={() => mostrar("Aviso enviado al proveedor")}
          >
            <Send size={22} aria-hidden="true" /> Avisar al proveedor
          </button>
        </div>
      </div>
    </section>
  );
  return (
    <main className="q-principal">
      <Cabecera titulo="Buenos días, Gloria" />
      <div className="q-solo-movil">{loPrimero}</div>
      <h2 className="q-subtitulo" style={{ marginTop: 0 }}>
        Tus conjuntos
      </h2>
      <ul className="q-lista">
        {CONJUNTOS.map((c) => (
          <li key={c.nombre} className="q-tarjeta q-conjunto">
            <div>
              <div className="q-numero">{c.pendientes}</div>
              <div className="q-numero-txt" style={{ textAlign: "center" }}>
                pendientes
              </div>
            </div>
            <h3>{c.nombre}</h3>
            <Etiqueta estado={c.estado} />
          </li>
        ))}
      </ul>
      <div className="q-solo-escritorio">{loPrimero}</div>
      <section aria-labelledby="tambien">
        <h2 id="tambien" className="q-subtitulo">
          También tienes
        </h2>
        <ul className="q-accesos">
          <li>
            <Link to="/">
              <Landmark size={22} aria-hidden="true" /> DIAN y legales
            </Link>
          </li>
          <li>
            <Link to="/solicitudes">
              <Inbox size={22} aria-hidden="true" /> Bandeja Revisar
            </Link>
          </li>
          <li>
            <Link to="/">
              <FileText size={22} aria-hidden="true" /> Actas de consejo
            </Link>
          </li>
        </ul>
      </section>
      {elemento}
    </main>
  );
}
