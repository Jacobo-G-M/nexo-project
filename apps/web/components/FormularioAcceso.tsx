"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  iniciarSesion,
  registrarUsuario,
  type ErrorHttp,
} from "@/lib/autenticacion";
import { accesoSchema, type ValoresAcceso } from "@/lib/formulario";
import { useSesion } from "../context/sesion";
import { useEquipo } from "../context/equipo";

type Modo = "login" | "registro";

function formatearError(err: unknown, respaldo: string): string {
  const errorHttp = err as ErrorHttp;
  const prefijo =
    typeof errorHttp?.status === "number" ? `Error ${errorHttp.status}: ` : "";
  return `${prefijo}${errorHttp instanceof Error ? errorHttp.message : respaldo}`;
}

// Formulario de inicio de sesión y registro con React Hook Form + zodResolver.
// Muestra errores accesibles junto a cada campo y errores HTTP/red del servidor.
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
  const [estadoMe, setEstadoMe] = useState<string | null>(null);
  const [errorMe, setErrorMe] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<ValoresAcceso>({
    resolver: zodResolver(accesoSchema),
    defaultValues: { usuario: "", clave: "" },
  });

  async function onSubmit(valores: ValoresAcceso) {
    clearErrors("root.servidor");

    try {
      const nuevaSesion =
        modo === "login"
          ? await iniciarSesion(valores)
          : await registrarUsuario(valores);

      guardarSesion(nuevaSesion);
      resetField("clave");
      router.push("/");
    } catch (err) {
      setError("root.servidor", {
        message: formatearError(
          err,
          modo === "login"
            ? "No se pudo iniciar sesión"
            : "No se pudo registrar la cuenta"
        ),
      });
    }
  }

  async function manejarVerificar() {
    setErrorMe(null);
    setEstadoMe(null);
    try {
      const usuario = await verificarSesion();
      if (usuario) {
        setEstadoMe(
          `Sesión verificada en /auth/me: ${usuario.usuario} (rol: ${usuario.rol}).`
        );
      }
    } catch (err) {
      setErrorMe(formatearError(err, "La sesión no es válida"));
    }
  }

  async function manejarSalir() {
    setErrorMe(null);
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
        {errorMe && (
          <div role="alert">
            <p>{errorMe}</p>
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
            clearErrors("root.servidor");
          }}
          aria-pressed={modo === "login"}
          disabled={isSubmitting}
        >
          Iniciar sesión
        </button>{" "}
        <button
          type="button"
          onClick={() => {
            setModo("registro");
            clearErrors("root.servidor");
          }}
          aria-pressed={modo === "registro"}
          disabled={isSubmitting}
        >
          Crear cuenta
        </button>
      </div>

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate>
        <div>
          <label htmlFor="acceso-alias">Alias</label>
          <input
            id="acceso-alias"
            type="text"
            autoComplete="username"
            placeholder="Ej. mi_alias_nexo"
            aria-invalid={Boolean(errors.usuario)}
            aria-describedby={errors.usuario ? "error-acceso-alias" : undefined}
            {...register("usuario")}
          />
          {errors.usuario && (
            <p id="error-acceso-alias" role="alert">
              {errors.usuario.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="acceso-clave">Clave</label>
          <input
            id="acceso-clave"
            type="password"
            autoComplete={
              modo === "registro" ? "new-password" : "current-password"
            }
            placeholder="Usa una clave exclusiva para NEXO"
            aria-invalid={Boolean(errors.clave)}
            aria-describedby={errors.clave ? "error-acceso-clave" : undefined}
            {...register("clave")}
          />
          {errors.clave && (
            <p id="error-acceso-clave" role="alert">
              {errors.clave.message}
            </p>
          )}
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? modo === "login"
              ? "Ingresando…"
              : "Registrando…"
            : modo === "login"
              ? "Ingresar"
              : "Registrarse"}
        </button>
      </form>

      {isSubmitting && (
        <p role="status">
          {modo === "login" ? "Ingresando…" : "Registrando cuenta…"}
        </p>
      )}

      {errors.root?.servidor && (
        <div role="alert">
          <p>{errors.root.servidor.message}</p>
        </div>
      )}
    </section>
  );
}
