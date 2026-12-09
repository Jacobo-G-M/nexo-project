"use client";

import { useState, type FormEvent } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { crearEquipo, type Equipo, type ErrorHttp } from "@/lib/equipos";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
  heroes?: Heroe[];
};

const PUESTOS = [0, 1, 2, 3];

// Panel lateral de la formación: el equipo actual, sus cifras y el formulario para guardar.
export function PanelEquipo({ misionId, heroes = [] }: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion } = useSesion();

  const [nombre, setNombre] = useState("");
  const [tokenManual, setTokenManual] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [equipoGuardado, setEquipoGuardado] = useState<Equipo | null>(null);

  const integrantes = ids
    .map((id) => heroes.find((heroe) => heroe.id === id))
    .filter((heroe): heroe is Heroe => Boolean(heroe));

  const resumen = resumirEquipo(integrantes);

  async function enviarEquipo() {
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError("Escribe un nombre para el equipo antes de guardar.");
      return;
    }

    const tokenActivo = sesion?.token ?? tokenManual.trim();
    setCargando(true);
    setError(null);
    setEquipoGuardado(null);

    try {
      const creado = await crearEquipo(tokenActivo, {
        nombre: nombreLimpio,
        integrantes: ids,
      });
      setEquipoGuardado(creado);
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      const prefijo =
        typeof errorHttp.status === "number"
          ? `Error ${errorHttp.status}: `
          : "";
      setError(
        `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudo guardar el equipo"}`
      );
    } finally {
      setCargando(false);
    }
  }

  function manejarSubmit(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    void enviarEquipo();
  }

  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>

      <section aria-label="Puestos del escuadrón">
        <h2>Escuadrón</h2>
        <ol>
          {PUESTOS.map((indice) => {
            const heroe = integrantes[indice];
            return (
              <li key={indice}>
                {heroe ? (
                  <>
                    <span>
                      {heroe.nombre} ({heroe.rol} · {heroe.coste} créditos)
                    </span>{" "}
                    <button
                      type="button"
                      onClick={() =>
                        despachar({ tipo: "retirar", id: heroe.id })
                      }
                    >
                      Retirar
                    </button>
                  </>
                ) : (
                  <span>Puesto {indice + 1} libre</span>
                )}
              </li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={() => despachar({ tipo: "vaciar" })}
          disabled={ids.length === 0}
        >
          Vaciar escuadrón
        </button>
      </section>

      <section aria-label="Resumen del equipo">
        <h2>Resumen</h2>
        <p>Coste total: {resumen.coste} créditos</p>
        <p>Potencia: {resumen.potencia}</p>
        <p>
          Roles:{" "}
          {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
        </p>
      </section>

      <form onSubmit={manejarSubmit}>
        <div>
          <label htmlFor="nombre-equipo">Nombre del equipo</label>
          <input
            id="nombre-equipo"
            name="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Escuadrón Nexo"
            required
          />
        </div>

        {!sesion && (
          <div>
            <label htmlFor="token-bearer">
              Token Bearer (opcional hasta iniciar sesión en el paso 19)
            </label>
            <input
              id="token-bearer"
              name="token"
              type="password"
              value={tokenManual}
              onChange={(e) => setTokenManual(e.target.value)}
              autoComplete="off"
              placeholder="Déjalo vacío para ver el 401 de la API"
            />
          </div>
        )}

        <button type="submit" disabled={cargando}>
          {cargando ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>

      {cargando && <p role="status">Guardando equipo en la API…</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void enviarEquipo()}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      {equipoGuardado && (
        <div role="status">
          <p>
            Equipo guardado: <strong>{equipoGuardado.nombre}</strong> (ID #
            {equipoGuardado.id})
          </p>
          <p>
            Coste: {equipoGuardado.coste} créditos · Potencia:{" "}
            {equipoGuardado.potencia}
          </p>
        </div>
      )}

      <Pendiente pasos={[20, 21, 22]} titulo="Validación avanzada y asignación">
        En pasos siguientes: validación declarativa del formulario (paso 20),
        validar la respuesta con interpretarEquipo (paso 21) y asignar el equipo
        a la misión con asignarEquipo por GraphQL (paso 22).
      </Pendiente>
    </aside>
  );
}
