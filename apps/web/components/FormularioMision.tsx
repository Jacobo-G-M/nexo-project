"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useSesion } from "../context/sesion";
import { crearMision, type MisionCreada } from "@/lib/misiones";
import type { ErrorHttp } from "@/lib/operaciones";

// Formulario de publicación de misiones (POST /misiones).
// El backend valida permisos: un operador que entre por URL directa recibe 403.
export function FormularioMision() {
  const { sesion, limpiarSesion } = useSesion();

  const [nombre, setNombre] = useState("");
  const [lugar, setLugar] = useState("");
  const [presupuesto, setPresupuesto] = useState("100");
  const [objetivo, setObjetivo] = useState("180");
  const [rolesTexto, setRolesTexto] = useState("Vanguardia, Soporte");

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [misionCreada, setMisionCreada] = useState<MisionCreada | null>(null);

  if (!sesion) {
    return (
      <p>
        Debes iniciar sesión para acceder a coordinación.{" "}
        <Link href="/ingresar">Ir a ingresar</Link>.
      </p>
    );
  }

  async function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sesion || cargando) return;

    const rolesRequeridos = [
      ...new Set(
        rolesTexto
          .split(",")
          .map((rol) => rol.trim())
          .filter(Boolean)
      ),
    ];

    setCargando(true);
    setError(null);
    setMisionCreada(null);

    try {
      const creada = await crearMision(sesion.token, {
        nombre: nombre.trim(),
        lugar: lugar.trim(),
        presupuesto: Number(presupuesto),
        objetivo: Number(objetivo),
        rolesRequeridos,
      });
      setMisionCreada(creada);
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      if (errorHttp.status === 401) {
        limpiarSesion();
        return;
      }
      const prefijo =
        typeof errorHttp.status === "number"
          ? `Error ${errorHttp.status}: `
          : "";
      setError(
        `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudo publicar la misión"}`
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <section aria-label="Publicar misión">
      <p>
        Sesión actual: <strong>{sesion.usuario.usuario}</strong> (rol:{" "}
        {sesion.usuario.rol}).
      </p>

      <form onSubmit={(e) => void manejarSubmit(e)}>
        <div>
          <label htmlFor="mision-nombre">Nombre de la misión</label>
          <input
            id="mision-nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="mision-lugar">Lugar</label>
          <input
            id="mision-lugar"
            type="text"
            value={lugar}
            onChange={(e) => setLugar(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="mision-presupuesto">Presupuesto (1 a 1000)</label>
          <input
            id="mision-presupuesto"
            type="number"
            min={1}
            max={1000}
            value={presupuesto}
            onChange={(e) => setPresupuesto(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="mision-objetivo">Objetivo (1 a 400)</label>
          <input
            id="mision-objetivo"
            type="number"
            min={1}
            max={400}
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="mision-roles">
            Roles requeridos (separados por coma)
          </label>
          <input
            id="mision-roles"
            type="text"
            value={rolesTexto}
            onChange={(e) => setRolesTexto(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={cargando}>
          {cargando ? "Publicando…" : "Publicar misión"}
        </button>
      </form>

      {error && (
        <div role="alert">
          <p>{error}</p>
        </div>
      )}

      {misionCreada && (
        <p role="status">
          Misión publicada: <strong>{misionCreada.nombre}</strong> (ID #
          {misionCreada.id}).
        </p>
      )}
    </section>
  );
}
