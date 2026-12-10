import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Clock,
  Check,
  Users,
  Home,
  Hammer,
  Wrench,
  Inbox,
  Mic,
  SunMoon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

export type Estado = "vencida" | "semana" | "aldia";
const ESTADOS = {
  vencida: { txt: "Vencida", cls: "rojo", Icono: AlertTriangle },
  semana: { txt: "Esta semana", cls: "amarillo", Icono: Clock },
  aldia: { txt: "Al día", cls: "verde", Icono: Check },
} as const;

export function Etiqueta({ estado }: { estado: Estado }) {
  const { txt, cls, Icono } = ESTADOS[estado];
  return (
    <span className={`q-etiqueta ${cls}`}>
      <Icono size={20} aria-hidden="true" /> {txt}
    </span>
  );
}

export function EtiquetaConsejo() {
  return (
    <span className="q-etiqueta neutra">
      <Users size={20} aria-hidden="true" /> Necesita al consejo
    </span>
  );
}

export function BotonMicrofono({ etiqueta }: { etiqueta: string }) {
  return (
    <button type="button" className="q-icono-btn" aria-label={etiqueta}>
      <Mic size={24} aria-hidden="true" />
    </button>
  );
}

export function BotonTema() {
  const cambiar = () => {
    const html = document.documentElement;
    const actual =
      html.dataset["tema"] ??
      (window.matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro");
    const nuevo = actual === "claro" ? "oscuro" : "claro";
    html.dataset["tema"] = nuevo;
    localStorage.setItem("q-tema", nuevo);
  };
  return (
    <button type="button" className="q-boton secundario chico" onClick={cambiar}>
      <SunMoon size={22} aria-hidden="true" /> Tema
    </button>
  );
}

export function Cabecera({ titulo }: { titulo: string }) {
  return (
    <header className="q-cabecera">
      <h1 className="q-titulo">{titulo}</h1>
      <BotonTema />
    </header>
  );
}

export function useDeshacer() {
  const [aviso, setAviso] = useState<{ texto: string; segundos: number } | null>(null);
  useEffect(() => {
    if (!aviso) return;
    if (aviso.segundos <= 0) {
      setAviso(null);
      return;
    }
    const t = setTimeout(() => setAviso({ ...aviso, segundos: aviso.segundos - 1 }), 1000);
    return () => clearTimeout(t);
  }, [aviso]);
  const mostrar = (texto: string) => setAviso({ texto, segundos: 10 });
  const elemento: ReactNode = aviso ? (
    <div className="q-aviso" role="status">
      <span>{aviso.texto}</span>
      <button type="button" className="q-boton secundario chico" onClick={() => setAviso(null)}>
        Deshacer ({aviso.segundos} s)
      </button>
    </div>
  ) : null;
  return { mostrar, elemento };
}

const MENU = [
  { to: "/", txt: "Inicio", Icono: Home },
  { to: "/obras", txt: "Obras", Icono: Hammer },
  { to: "/danos", txt: "Daños", Icono: Wrench },
  { to: "/solicitudes", txt: "Solicitudes", Icono: Inbox },
] as const;

export function Menu() {
  return (
    <nav className="q-menu" aria-label="Menú principal">
      <div className="q-marca">
        <span className="q-marca-punto" aria-hidden="true" /> Quorum
      </div>
      {MENU.map(({ to, txt, Icono }) => (
        <Link key={to} to={to} activeOptions={{ exact: true }}>
          <Icono size={26} aria-hidden="true" /> {txt}
        </Link>
      ))}
    </nav>
  );
}
