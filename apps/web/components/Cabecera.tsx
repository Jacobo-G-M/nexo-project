"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSesion } from "../context/sesion";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const { sesion } = useSesion();
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
          {/* Paso 19: llama a cerrarSesion(sesion.token) y después a limpiarSesion().
              Si falla la red, muestra el error y permite reintentar. */}
          <button type="button" className="boton-primario" disabled>
            Salir
          </button>
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
