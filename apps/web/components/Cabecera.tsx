"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";
import ui from "./Interfaz.module.css";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, saliendo, errorSalida, salir } = useSesion();
  const { despachar } = useEquipo();
  const actual = (href: string) => (ruta === href ? "page" : undefined);

  async function manejarSalir() {
    const cerrada = await salir();
    if (cerrada) {
      despachar({ tipo: "vaciar" });
      router.push("/ingresar");
    }
  }

  return (
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={actual(enlace.href)}
          >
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
          <span>
            {sesion.usuario.usuario} ({sesion.usuario.rol})
          </span>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void manejarSalir()}
            disabled={saliendo}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
          {errorSalida && (
            <div className={ui.alerta} role="alert">
              <span>{errorSalida}</span>
              <button
                type="button"
                className={ui.botonSecundario}
                onClick={() => void manejarSalir()}
                disabled={saliendo}
              >
                Reintentar
              </button>
            </div>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
