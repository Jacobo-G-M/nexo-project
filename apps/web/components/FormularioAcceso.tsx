"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  iniciarSesion,
  registrarUsuario,
  type ErrorHttp,
} from "@/lib/autenticacion";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";

type Modo = "login" | "registro";

function formatearError(err: unknown, respaldo: string): string {
  const errorHttp = err as ErrorHttp;
  const prefijo =
    typeof errorHttp?.status === "number" ? `Error ${errorHttp.status}: ` : "";
  return `${prefijo}${errorHttp instanceof Error ? errorHttp.message : respaldo}`;
}

// Formulario de inicio de sesión y registro. Guarda la sesión solo en memoria
// mediante SesionContext y muestra carga, errores HTTP (400/401/409) y de red.
export function FormularioAcceso() {
  const router = useRouter();
  const {
    sesion,
    saliendo,
    verificando,
    errorSalida,
    guardarSesion,
    verificarSesion,
    salir,
  } = useSesion();
  const { despachar } = useEquipo();

  const [modo, setModo] = useState<Modo>("login");
  const [alias, setAlias] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estadoMe, setEstadoMe] = useState<string | null>(null);

  async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (cargando) return;

    const usuario = alias.trim();
    if (!usuario || !clave) {
      setError("Completa tu alias y tu clave.");
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const nuevaSesion =
        modo === "login"
          ? await iniciarSesion({ usuario, clave })
          : await registrarUsuario({ usuario, clave });

      guardarSesion(nuevaSesion);
      setClave("");
      router.push("/");
    } catch (err) {
      setError(
        formatearError(
          err,
          modo === "login"
            ? "No se pudo iniciar sesión"
            : "No se pudo registrar la cuenta"
        )
      );
    } finally {
      setCargando(false);
    }
  }

  async function manejarVerificar() {
    setError(null);
    setEstadoMe(null);
    try {
      const usuario = await verificarSesion();
      if (usuario) {
        setEstadoMe(
          `Sesión verificada en /auth/me: ${usuario.usuario} (rol: ${usuario.rol}).`
        );
      }
    } catch (err) {
      setError(formatearError(err, "La sesión no es válida"));
    }
  }

  async function manejarSalir() {
    setError(null);
    setEstadoMe(null);
    const cerrada = await salir();
    if (cerrada) {
      despachar({ tipo: "vaciar" });
    }
  }

  if (sesion) {
    return (
      <section aria-label="Sesión activa">
        <p role="status">
          Conectado como <strong>{sesion.usuario.usuario}</strong> (rol:{" "}
          {sesion.usuario.rol}).
        </p>
        <div>
          <button
            type="button"
            onClick={() => void manejarVerificar()}
            disabled={verificando || saliendo}
          >
            {verificando ? "Verificando…" : "Verificar sesión"}
          </button>{" "}
          <button
            type="button"
            onClick={() => void manejarSalir()}
            disabled={saliendo}
          >
            {saliendo ? "Saliendo…" : "Salir"}
          </button>
        </div>

        {estadoMe && <p role="status">{estadoMe}</p>}
        {error && (
          <div role="alert">
            <p>{error}</p>
          </div>
        )}
        {errorSalida && (
          <div role="alert">
            <p>{errorSalida}</p>
            <button
              type="button"
              onClick={() => void manejarSalir()}
              disabled={saliendo}
            >
              Reintentar cierre
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Formulario de acceso">
      <div role="group" aria-label="Modo de acceso">
        <button
          type="button"
          onClick={() => {
            setModo("login");
            setError(null);
          }}
          aria-pressed={modo === "login"}
          disabled={cargando}
        >
          Iniciar sesión
        </button>{" "}
        <button
          type="button"
          onClick={() => {
            setModo("registro");
            setError(null);
          }}
          aria-pressed={modo === "registro"}
          disabled={cargando}
        >
          Crear cuenta
        </button>
      </div>

      <form onSubmit={(e) => void manejarSubmit(e)}>
        <div>
          <label htmlFor="acceso-alias">Alias</label>
          <input
            id="acceso-alias"
            name="usuario"
            type="text"
            value={alias}
            onChange={(e) => setAlias(e.target.value)}
            autoComplete="username"
            placeholder="Ej. mi_alias_nexo"
            required
          />
        </div>

        <div>
          <label htmlFor="acceso-clave">Clave</label>
          <input
            id="acceso-clave"
            name="clave"
            type="password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete={
              modo === "registro" ? "new-password" : "current-password"
            }
            placeholder="Usa una clave exclusiva para NEXO"
            required
          />
        </div>

        <button type="submit" disabled={cargando}>
          {cargando
            ? modo === "login"
              ? "Ingresando…"
              : "Registrando…"
            : modo === "login"
              ? "Ingresar"
              : "Registrarse"}
        </button>
      </form>

      {cargando && (
        <p role="status">
          {modo === "login" ? "Ingresando…" : "Registrando cuenta…"}
        </p>
      )}

      {error && (
        <div role="alert">
          <p>{error}</p>
        </div>
      )}
    </section>
  );
}
