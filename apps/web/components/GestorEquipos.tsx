"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import {
  actualizarEquipo,
  eliminarEquipo,
  listarEquipos,
  obtenerEquipo,
  reemplazarEquipo,
  type Equipo,
  type ErrorHttp,
} from "@/lib/equipos";
import {
  actualizarAsignacion,
  crearAsignacion,
  eliminarAsignacion,
  listarAsignaciones,
  obtenerAsignacion,
  reemplazarAsignacion,
  type Asignacion,
} from "@/lib/asignaciones";
import {
  interpretarEquipo,
  interpretarListaEquipos,
} from "@/lib/respuestaEquipo";

function formatearError(err: unknown, respaldo: string): string {
  const errorHttp = err as ErrorHttp;
  if (typeof errorHttp?.status === "number") {
    return `Error HTTP ${errorHttp.status}: ${errorHttp.message}`;
  }
  if (err instanceof Error && err.message === "Respuesta inválida") {
    return "Error de formato: Respuesta inválida";
  }
  return `Error de red: ${err instanceof Error ? err.message : respaldo}`;
}

function parsearIntegrantes(texto: string): number[] | null {
  const partes = texto
    .split(",")
    .map((parte) => parte.trim())
    .filter(Boolean);
  if (partes.length === 0) return null;
  const numeros = partes.map(Number);
  if (numeros.some((n) => !Number.isInteger(n) || n <= 0)) return null;
  return numeros;
}

// Gestión CRUD completa de equipos y asignaciones contra la API REST v2.
// Después de cada escritura (POST, PUT, PATCH, DELETE) vuelve a consultar la API.
export function GestorEquipos() {
  const { sesion, limpiarSesion } = useSesion();
  const { despachar } = useEquipo();
  const [tokenEntrada, setTokenEntrada] = useState("");
  const [tokenTemporal, setTokenTemporal] = useState("");
  const tokenActivo = sesion?.token ?? tokenTemporal;
  const [seleccionJson, setSeleccionJson] = useState("");

  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [asignaciones, setAsignaciones] = useState<Asignacion[]>([]);
  const [recarga, setRecarga] = useState(0);
  const [claveResuelta, setClaveResuelta] = useState<string | null>(null);
  const [errorLista, setErrorLista] = useState<string | null>(null);

  const [ocupado, setOcupado] = useState(false);
  const [estadoOperacion, setEstadoOperacion] = useState<string | null>(null);
  const [errorOperacion, setErrorOperacion] = useState<string | null>(null);

  const [equipoDetalle, setEquipoDetalle] = useState<Equipo | null>(null);
  const [editandoEquipoId, setEditandoEquipoId] = useState<number | null>(null);
  const [nombreEditado, setNombreEditado] = useState("");
  const [integrantesEditados, setIntegrantesEditados] = useState("");

  const [asignacionDetalle, setAsignacionDetalle] = useState<Asignacion | null>(
    null
  );
  const [nuevoEquipoId, setNuevoEquipoId] = useState("");
  const [nuevaMisionId, setNuevaMisionId] = useState("1");

  const [editandoAsignacionId, setEditandoAsignacionId] = useState<
    number | null
  >(null);
  const [equipoIdEditado, setEquipoIdEditado] = useState("");
  const [misionIdEditada, setMisionIdEditada] = useState("");

  const claveActual = tokenActivo ? `${tokenActivo}#${recarga}` : null;
  const cargandoLista = Boolean(claveActual && claveResuelta !== claveActual);

  useEffect(() => {
    if (!claveActual || !tokenActivo) return;
    let cancelado = false;

    Promise.all([listarEquipos(tokenActivo), listarAsignaciones(tokenActivo)])
      .then(([listaEquipos, listaAsignaciones]) => {
        if (cancelado) return;
        const validados = interpretarListaEquipos(listaEquipos);
        if (!validados.ok) {
          setErrorLista(`Error de formato: ${validados.error}`);
          setClaveResuelta(claveActual);
          return;
        }
        setEquipos(validados.equipos);
        setAsignaciones(listaAsignaciones);
        setErrorLista(null);
        setClaveResuelta(claveActual);
      })
      .catch((err) => {
        if (cancelado) return;
        const errorHttp = err as ErrorHttp;
        if (errorHttp?.status === 401) {
          setEquipos([]);
          setAsignaciones([]);
          if (sesion) {
            limpiarSesion();
          } else {
            setTokenTemporal("");
          }
        }
        setErrorLista(
          formatearError(err, "No se pudieron consultar equipos y asignaciones")
        );
        setClaveResuelta(claveActual);
      });

    return () => {
      cancelado = true;
    };
  }, [claveActual, tokenActivo, sesion, limpiarSesion]);

  function registrarErrorOperacion(err: unknown, respaldo: string) {
    const errorHttp = err as ErrorHttp;
    if (errorHttp?.status === 401) {
      setEquipos([]);
      setAsignaciones([]);
      if (sesion) {
        limpiarSesion();
      } else {
        setTokenTemporal("");
      }
    }
    setErrorOperacion(formatearError(err, respaldo));
  }

  async function recargarAhora(token: string) {
    const [listaEquipos, listaAsignaciones] = await Promise.all([
      listarEquipos(token),
      listarAsignaciones(token),
    ]);
    const validados = interpretarListaEquipos(listaEquipos);
    if (!validados.ok) {
      throw new Error(validados.error);
    }
    setEquipos(validados.equipos);
    setAsignaciones(listaAsignaciones);
    setErrorLista(null);
  }

  function aplicarSeleccionImportada(origen: unknown, etiqueta: string) {
    const idsValidos = normalizarIds(origen).slice(0, 4);
    if (idsValidos.length === 0) {
      setErrorOperacion(
        `No se encontraron IDs enteros positivos válidos en ${etiqueta}.`
      );
      setEstadoOperacion(null);
      return;
    }

    despachar({ tipo: "vaciar" });
    for (const idHeroe of idsValidos) {
      despachar({ tipo: "añadir", id: idHeroe });
    }
    setErrorOperacion(null);
    setEstadoOperacion(
      `Selección importada desde ${etiqueta}: [${idsValidos.join(", ")}] cargados en formación.`
    );
  }

  function importarSeleccionJson(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    try {
      const parsed: unknown = JSON.parse(seleccionJson);
      aplicarSeleccionImportada(parsed, "JSON importado");
    } catch {
      setErrorOperacion("El texto pegado no es un JSON válido.");
      setEstadoOperacion(null);
    }
  }

  function aplicarTokenTemporal(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const limpio = tokenEntrada.trim();
    if (!limpio) return;
    setTokenTemporal(limpio);
    setErrorLista(null);
    setErrorOperacion(null);
    setEstadoOperacion(null);
  }

  async function verEquipo(id: number) {
    if (!tokenActivo) return;
    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const respuesta: unknown = await obtenerEquipo(tokenActivo, id);
      const interpretado = interpretarEquipo(respuesta);
      if (!interpretado.ok) {
        setErrorOperacion(`Error de formato: ${interpretado.error}`);
        return;
      }
      setEquipoDetalle(interpretado.equipo);
      setEstadoOperacion(
        `Detalle consultado para equipo #${interpretado.equipo.id}.`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo consultar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  function iniciarEdicionEquipo(equipo: Equipo) {
    setEditandoEquipoId(equipo.id);
    setNombreEditado(equipo.nombre);
    setIntegrantesEditados(equipo.integrantes.join(", "));
    setErrorOperacion(null);
    setEstadoOperacion(null);
  }

  async function guardarPatchEquipo(
    evento: FormEvent<HTMLFormElement>,
    id: number
  ) {
    evento.preventDefault();
    if (!tokenActivo) return;
    const nombreLimpio = nombreEditado.trim();
    if (!nombreLimpio) {
      setErrorOperacion("Escribe un nombre válido para el equipo.");
      return;
    }

    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const actualizado = await actualizarEquipo(tokenActivo, id, {
        nombre: nombreLimpio,
      });
      await recargarAhora(tokenActivo);
      setEditandoEquipoId(null);
      if (equipoDetalle?.id === id) setEquipoDetalle(actualizado);
      setEstadoOperacion(
        `Equipo #${actualizado.id} actualizado con PATCH (${actualizado.nombre}).`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo actualizar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  async function guardarPutEquipo(id: number) {
    if (!tokenActivo) return;
    const nombreLimpio = nombreEditado.trim();
    const integrantes = parsearIntegrantes(integrantesEditados);
    if (!nombreLimpio || !integrantes) {
      setErrorOperacion(
        "PUT requiere nombre e IDs de integrantes válidos separados por coma."
      );
      return;
    }

    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const reemplazado = await reemplazarEquipo(tokenActivo, id, {
        nombre: nombreLimpio,
        integrantes,
      });
      await recargarAhora(tokenActivo);
      setEditandoEquipoId(null);
      if (equipoDetalle?.id === id) setEquipoDetalle(reemplazado);
      setEstadoOperacion(
        `Equipo #${reemplazado.id} reemplazado con PUT (${reemplazado.nombre}).`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo reemplazar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  async function borrarEquipo(id: number) {
    if (!tokenActivo) return;
    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      await eliminarEquipo(tokenActivo, id);
      await recargarAhora(tokenActivo);
      if (equipoDetalle?.id === id) setEquipoDetalle(null);
      if (editandoEquipoId === id) setEditandoEquipoId(null);
      setEstadoOperacion(`Equipo #${id} eliminado (204 No Content).`);
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo eliminar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  async function crearNuevaAsignacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!tokenActivo) return;
    const equipoId = Number(nuevoEquipoId);
    const misionId = Number(nuevaMisionId);
    if (
      !Number.isInteger(equipoId) ||
      equipoId <= 0 ||
      !Number.isInteger(misionId) ||
      misionId <= 0
    ) {
      setErrorOperacion("Indica un ID de equipo y de misión válidos.");
      return;
    }

    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const creada = await crearAsignacion(tokenActivo, {
        equipoId,
        misionId,
      });
      await recargarAhora(tokenActivo);
      setEstadoOperacion(
        `Asignación #${creada.id} creada (equipo #${creada.equipoId} → misión #${creada.misionId}).`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo crear la asignación");
    } finally {
      setOcupado(false);
    }
  }

  async function verAsignacion(id: number) {
    if (!tokenActivo) return;
    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const detalle = await obtenerAsignacion(tokenActivo, id);
      setAsignacionDetalle(detalle);
      setEstadoOperacion(`Detalle consultado para asignación #${detalle.id}.`);
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo consultar la asignación");
    } finally {
      setOcupado(false);
    }
  }

  function iniciarEdicionAsignacion(asignacion: Asignacion) {
    setEditandoAsignacionId(asignacion.id);
    setEquipoIdEditado(String(asignacion.equipoId));
    setMisionIdEditada(String(asignacion.misionId));
    setErrorOperacion(null);
    setEstadoOperacion(null);
  }

  async function guardarPatchAsignacion(id: number) {
    if (!tokenActivo) return;
    const misionId = Number(misionIdEditada);
    if (!Number.isInteger(misionId) || misionId <= 0) {
      setErrorOperacion("Indica un ID de misión válido para PATCH.");
      return;
    }

    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const actualizada = await actualizarAsignacion(tokenActivo, id, {
        misionId,
      });
      await recargarAhora(tokenActivo);
      setEditandoAsignacionId(null);
      if (asignacionDetalle?.id === id) setAsignacionDetalle(actualizada);
      setEstadoOperacion(
        `Asignación #${actualizada.id} actualizada con PATCH (misión #${actualizada.misionId}).`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo actualizar la asignación");
    } finally {
      setOcupado(false);
    }
  }

  async function guardarPutAsignacion(id: number) {
    if (!tokenActivo) return;
    const equipoId = Number(equipoIdEditado);
    const misionId = Number(misionIdEditada);
    if (
      !Number.isInteger(equipoId) ||
      equipoId <= 0 ||
      !Number.isInteger(misionId) ||
      misionId <= 0
    ) {
      setErrorOperacion(
        "PUT requiere IDs de equipo y misión válidos para la asignación."
      );
      return;
    }

    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      const reemplazada = await reemplazarAsignacion(tokenActivo, id, {
        equipoId,
        misionId,
      });
      await recargarAhora(tokenActivo);
      setEditandoAsignacionId(null);
      if (asignacionDetalle?.id === id) setAsignacionDetalle(reemplazada);
      setEstadoOperacion(
        `Asignación #${reemplazada.id} reemplazada con PUT (equipo #${reemplazada.equipoId} → misión #${reemplazada.misionId}).`
      );
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo reemplazar la asignación");
    } finally {
      setOcupado(false);
    }
  }

  async function borrarAsignacion(id: number) {
    if (!tokenActivo) return;
    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      await eliminarAsignacion(tokenActivo, id);
      await recargarAhora(tokenActivo);
      if (asignacionDetalle?.id === id) setAsignacionDetalle(null);
      if (editandoAsignacionId === id) setEditandoAsignacionId(null);
      setEstadoOperacion(`Asignación #${id} eliminada (204 No Content).`);
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo eliminar la asignación");
    } finally {
      setOcupado(false);
    }
  }

  if (!tokenActivo) {
    return (
      <section aria-label="Acceso requerido">
        <p>
          Necesitas iniciar sesión para consultar y administrar tus equipos y
          asignaciones.{" "}
          <Link href="/ingresar">Ir a iniciar sesión</Link>.
        </p>

        <form onSubmit={aplicarTokenTemporal}>
          <label htmlFor="token-equipos-temporal">
            Token Bearer temporal en memoria (opcional antes del paso 19)
          </label>
          <input
            id="token-equipos-temporal"
            type="password"
            value={tokenEntrada}
            onChange={(e) => setTokenEntrada(e.target.value)}
            autoComplete="off"
            placeholder="Pega tu token temporal de prueba"
          />
          <button type="submit">Cargar con token temporal</button>
        </form>
      </section>
    );
  }

  return (
    <div>
      <div>
        <button
          type="button"
          onClick={() => setRecarga((n) => n + 1)}
          disabled={cargandoLista || ocupado}
        >
          Actualizar listas
        </button>{" "}
        {!sesion && tokenTemporal && (
          <button
            type="button"
            onClick={() => {
              setTokenTemporal("");
              setTokenEntrada("");
              setEquipos([]);
              setAsignaciones([]);
            }}
          >
            Limpiar token temporal
          </button>
        )}
      </div>

      {cargandoLista && (
        <p role="status">Cargando equipos y asignaciones…</p>
      )}

      {errorLista && (
        <div role="alert">
          <p>{errorLista}</p>
          <button
            type="button"
            onClick={() => setRecarga((n) => n + 1)}
            disabled={cargandoLista}
          >
            Reintentar
          </button>
        </div>
      )}

      {estadoOperacion && <p role="status">{estadoOperacion}</p>}
      {errorOperacion && (
        <div role="alert">
          <p>{errorOperacion}</p>
        </div>
      )}

      <section aria-labelledby="titulo-lista-equipos">
        <h2 id="titulo-lista-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 && !cargandoLista && !errorLista ? (
          <p>
            Aún no tienes equipos guardados.{" "}
            <Link href="/formacion/1">Forma tu primer escuadrón</Link>.
          </p>
        ) : (
          <ul>
            {equipos.map((equipo) => (
              <li key={equipo.id}>
                <strong>{equipo.nombre}</strong>
                <p>
                  ID #{equipo.id} · Integrantes: [
                  {equipo.integrantes.join(", ")}] · Coste: {equipo.coste} ·
                  Potencia: {equipo.potencia} · Roles: {equipo.roles.join(", ")}
                </p>
                <div>
                  <button
                    type="button"
                    onClick={() => void verEquipo(equipo.id)}
                    disabled={ocupado}
                  >
                    Ver detalle
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() =>
                      aplicarSeleccionImportada(
                        equipo.integrantes,
                        `equipo «${equipo.nombre}»`
                      )
                    }
                    disabled={ocupado}
                  >
                    Cargar en formación
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() => iniciarEdicionEquipo(equipo)}
                    disabled={ocupado}
                  >
                    Editar
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() => void borrarEquipo(equipo.id)}
                    disabled={ocupado}
                  >
                    Eliminar
                  </button>
                </div>

                {editandoEquipoId === equipo.id && (
                  <form
                    onSubmit={(e) => void guardarPatchEquipo(e, equipo.id)}
                  >
                    <div>
                      <label htmlFor={`editar-nombre-${equipo.id}`}>
                        Nombre del equipo
                      </label>
                      <input
                        id={`editar-nombre-${equipo.id}`}
                        type="text"
                        value={nombreEditado}
                        onChange={(e) => setNombreEditado(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor={`editar-integrantes-${equipo.id}`}>
                        Integrantes (IDs separados por coma, para PUT)
                      </label>
                      <input
                        id={`editar-integrantes-${equipo.id}`}
                        type="text"
                        value={integrantesEditados}
                        onChange={(e) => setIntegrantesEditados(e.target.value)}
                      />
                    </div>
                    <button type="submit" disabled={ocupado}>
                      Guardar cambios
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => void guardarPutEquipo(equipo.id)}
                      disabled={ocupado}
                    >
                      Reemplazar equipo (PUT)
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => setEditandoEquipoId(null)}
                      disabled={ocupado}
                    >
                      Cancelar
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}

        {equipoDetalle && (
          <article aria-label="Detalle del equipo consultado">
            <h3>Detalle consultado · Equipo #{equipoDetalle.id}</h3>
            <p>Nombre: {equipoDetalle.nombre}</p>
            <p>Integrantes: {equipoDetalle.integrantes.join(", ")}</p>
            <p>
              Coste: {equipoDetalle.coste} · Potencia: {equipoDetalle.potencia}
            </p>
            <p>Roles: {equipoDetalle.roles.join(", ")}</p>
          </article>
        )}
      </section>

      <section aria-labelledby="titulo-lista-asignaciones">
        <h2 id="titulo-lista-asignaciones">
          Asignaciones ({asignaciones.length})
        </h2>

        <form onSubmit={(e) => void crearNuevaAsignacion(e)}>
          <div>
            <label htmlFor="nueva-asignacion-equipo">ID del equipo</label>
            <input
              id="nueva-asignacion-equipo"
              type="number"
              min={1}
              value={nuevoEquipoId}
              onChange={(e) => setNuevoEquipoId(e.target.value)}
              placeholder={equipos[0] ? String(equipos[0].id) : "Ej. 1"}
              required
            />
          </div>
          <div>
            <label htmlFor="nueva-asignacion-mision">ID de la misión</label>
            <input
              id="nueva-asignacion-mision"
              type="number"
              min={1}
              value={nuevaMisionId}
              onChange={(e) => setNuevaMisionId(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={ocupado}>
            Crear asignación
          </button>
        </form>

        {asignaciones.length === 0 && !cargandoLista && !errorLista ? (
          <p>No tienes asignaciones registradas.</p>
        ) : (
          <ul>
            {asignaciones.map((asignacion) => (
              <li key={asignacion.id}>
                <span>
                  Asignación #{asignacion.id} · Equipo #{asignacion.equipoId} →
                  Misión #{asignacion.misionId}
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => void verAsignacion(asignacion.id)}
                    disabled={ocupado}
                  >
                    Ver asignación
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() => iniciarEdicionAsignacion(asignacion)}
                    disabled={ocupado}
                  >
                    Editar asignación
                  </button>{" "}
                  <button
                    type="button"
                    onClick={() => void borrarAsignacion(asignacion.id)}
                    disabled={ocupado}
                  >
                    Eliminar asignación
                  </button>
                </div>

                {editandoAsignacionId === asignacion.id && (
                  <div>
                    <div>
                      <label htmlFor={`asig-equipo-${asignacion.id}`}>
                        ID del equipo (para PUT)
                      </label>
                      <input
                        id={`asig-equipo-${asignacion.id}`}
                        type="number"
                        min={1}
                        value={equipoIdEditado}
                        onChange={(e) => setEquipoIdEditado(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor={`asig-mision-${asignacion.id}`}>
                        ID de la misión
                      </label>
                      <input
                        id={`asig-mision-${asignacion.id}`}
                        type="number"
                        min={1}
                        value={misionIdEditada}
                        onChange={(e) => setMisionIdEditada(e.target.value)}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => void guardarPatchAsignacion(asignacion.id)}
                      disabled={ocupado}
                    >
                      Actualizar misión (PATCH)
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => void guardarPutAsignacion(asignacion.id)}
                      disabled={ocupado}
                    >
                      Reemplazar asignación (PUT)
                    </button>{" "}
                    <button
                      type="button"
                      onClick={() => setEditandoAsignacionId(null)}
                      disabled={ocupado}
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {asignacionDetalle && (
          <article aria-label="Detalle de la asignación consultada">
            <h3>Detalle consultado · Asignación #{asignacionDetalle.id}</h3>
            <p>
              Equipo #{asignacionDetalle.equipoId} · Misión #
              {asignacionDetalle.misionId} · Usuario #
              {asignacionDetalle.usuarioId}
            </p>
          </article>
        )}
      </section>

      <section aria-labelledby="titulo-importar-seleccion">
        <h2 id="titulo-importar-seleccion">Importar selección de héroes</h2>
        <p>
          Pega un arreglo JSON externo de IDs. Se valida con{" "}
          <code>normalizarIds</code> para conservar solo enteros positivos
          únicos sin ocultar errores del formulario de guardado.
        </p>
        <form onSubmit={importarSeleccionJson}>
          <label htmlFor="seleccion-json">Selección JSON de IDs</label>
          <input
            id="seleccion-json"
            type="text"
            value={seleccionJson}
            onChange={(e) => setSeleccionJson(e.target.value)}
            placeholder='Ej. [2, "2", 0, -3, 1.5, true, 2, 9]'
          />
          <button type="submit" disabled={ocupado}>
            Importar selección
          </button>
        </form>
      </section>
    </div>
  );
}
