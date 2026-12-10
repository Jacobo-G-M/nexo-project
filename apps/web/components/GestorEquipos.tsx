"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import type { MisionCatalogo } from "@/lib/catalogoServidor";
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
import ui from "./Interfaz.module.css";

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

type Props = {
  heroes?: Heroe[];
  misiones?: MisionCatalogo[];
};

// Gestión CRUD completa de equipos y asignaciones contra la API REST v2.
// Después de cada escritura (POST, PUT, PATCH, DELETE) vuelve a consultar la API.
export function GestorEquipos({ heroes = [], misiones = [] }: Props) {
  const { sesion, limpiarSesion } = useSesion();
  const { despachar } = useEquipo();
  const tokenActivo = sesion?.token ?? "";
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
  const [nuevaMisionId, setNuevaMisionId] = useState(
    misiones[0] ? String(misiones[0].id) : "1"
  );

  const [editandoAsignacionId, setEditandoAsignacionId] = useState<
    number | null
  >(null);
  const [equipoIdEditado, setEquipoIdEditado] = useState("");
  const [misionIdEditada, setMisionIdEditada] = useState("");

  function nombreHeroe(id: number): string {
    return heroes.find((heroe) => heroe.id === id)?.nombre ?? `Héroe ${id}`;
  }

  function nombresIntegrantes(ids: number[]): string {
    return ids.map(nombreHeroe).join(", ");
  }

  function nombreEquipo(id: number): string {
    return equipos.find((equipo) => equipo.id === id)?.nombre ?? `Equipo ${id}`;
  }

  function nombreMision(id: number): string {
    return (
      misiones.find((mision) => mision.id === id)?.nombre ?? `Misión ${id}`
    );
  }

  const equipoSeleccionadoNuevo =
    nuevoEquipoId || (equipos[0] ? String(equipos[0].id) : "");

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
          limpiarSesion();
        }
        setErrorLista(
          formatearError(err, "No se pudieron consultar equipos y asignaciones")
        );
        setClaveResuelta(claveActual);
      });

    return () => {
      cancelado = true;
    };
  }, [claveActual, tokenActivo, limpiarSesion]);

  function registrarErrorOperacion(err: unknown, respaldo: string) {
    const errorHttp = err as ErrorHttp;
    if (errorHttp?.status === 401) {
      setEquipos([]);
      setAsignaciones([]);
      limpiarSesion();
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
        `Detalle consultado para «${interpretado.equipo.nombre}».`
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
      setEstadoOperacion(`Equipo «${actualizado.nombre}» actualizado.`);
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
        "Indica un nombre e IDs de integrantes válidos separados por coma."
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
      setEstadoOperacion(`Equipo «${reemplazado.nombre}» reemplazado.`);
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo reemplazar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  async function borrarEquipo(id: number) {
    if (!tokenActivo) return;
    const nombreBorrado = nombreEquipo(id);
    setOcupado(true);
    setErrorOperacion(null);
    setEstadoOperacion(null);
    try {
      await eliminarEquipo(tokenActivo, id);
      await recargarAhora(tokenActivo);
      if (equipoDetalle?.id === id) setEquipoDetalle(null);
      if (editandoEquipoId === id) setEditandoEquipoId(null);
      setEstadoOperacion(`Equipo «${nombreBorrado}» eliminado.`);
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo eliminar el equipo");
    } finally {
      setOcupado(false);
    }
  }

  async function crearNuevaAsignacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!tokenActivo) return;
    const equipoId = Number(equipoSeleccionadoNuevo);
    const misionId = Number(nuevaMisionId);
    if (
      !Number.isInteger(equipoId) ||
      equipoId <= 0 ||
      !Number.isInteger(misionId) ||
      misionId <= 0
    ) {
      setErrorOperacion("Selecciona un equipo y una misión válidos.");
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
        `Asignación creada: ${nombreEquipo(creada.equipoId)} → ${nombreMision(creada.misionId)}.`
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
      setEstadoOperacion(
        `Detalle consultado: ${nombreEquipo(detalle.equipoId)} → ${nombreMision(detalle.misionId)}.`
      );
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
      setErrorOperacion("Selecciona una misión válida.");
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
        `Asignación actualizada: ${nombreEquipo(actualizada.equipoId)} → ${nombreMision(actualizada.misionId)}.`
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
      setErrorOperacion("Selecciona un equipo y una misión válidos.");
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
        `Asignación reemplazada: ${nombreEquipo(reemplazada.equipoId)} → ${nombreMision(reemplazada.misionId)}.`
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
      setEstadoOperacion("Asignación eliminada.");
    } catch (err) {
      registrarErrorOperacion(err, "No se pudo eliminar la asignación");
    } finally {
      setOcupado(false);
    }
  }

  if (!tokenActivo) {
    return (
      <section
        className={`superficie ${ui.formulario}`}
        aria-label="Acceso requerido"
      >
        <p>
          Necesitas iniciar sesión para consultar y administrar tus equipos y
          asignaciones.
        </p>
        <div>
          <Link className="boton-primario" href="/ingresar">
            Ir a iniciar sesión
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className={ui.bloque}>
      <div className={ui.fila}>
        <button
          type="button"
          className={ui.botonSecundario}
          onClick={() => setRecarga((n) => n + 1)}
          disabled={cargandoLista || ocupado}
        >
          Actualizar listas
        </button>
      </div>

      {cargandoLista && (
        <p className={ui.textoSuave} role="status">
          Cargando equipos y asignaciones…
        </p>
      )}

      {errorLista && (
        <div className={`${ui.alerta} ${ui.bloque}`} role="alert">
          <p>{errorLista}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => setRecarga((n) => n + 1)}
            disabled={cargandoLista}
          >
            Reintentar
          </button>
        </div>
      )}

      {estadoOperacion && (
        <p className={`${ui.estado} ${ui.bloque}`} role="status">
          {estadoOperacion}
        </p>
      )}
      {errorOperacion && (
        <div className={`${ui.alerta} ${ui.bloque}`} role="alert">
          <p>{errorOperacion}</p>
        </div>
      )}

      <section className={ui.bloque} aria-labelledby="titulo-lista-equipos">
        <h2 id="titulo-lista-equipos">Equipos ({equipos.length})</h2>
        {equipos.length === 0 && !cargandoLista && !errorLista ? (
          <p className={ui.textoSuave}>
            Aún no tienes equipos guardados.{" "}
            <Link className={ui.enlaceAcento} href="/formacion/1">
              Forma tu primer escuadrón
            </Link>
            .
          </p>
        ) : (
          <ul className={ui.lista}>
            {equipos.map((equipo) => (
              <li key={equipo.id} className="superficie">
                <strong>{equipo.nombre}</strong>
                <p className={ui.textoSuave}>
                  Integrantes: {nombresIntegrantes(equipo.integrantes)} · Coste:{" "}
                  {equipo.coste} créditos · Potencia: {equipo.potencia} · Roles:{" "}
                  {equipo.roles.join(", ")}
                </p>
                <div className={ui.fila}>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => void verEquipo(equipo.id)}
                    disabled={ocupado}
                  >
                    Ver detalle
                  </button>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() =>
                      aplicarSeleccionImportada(
                        equipo.integrantes,
                        `equipo «${equipo.nombre}»`
                      )
                    }
                    disabled={ocupado}
                  >
                    Cargar en formación
                  </button>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => iniciarEdicionEquipo(equipo)}
                    disabled={ocupado}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => void borrarEquipo(equipo.id)}
                    disabled={ocupado}
                  >
                    Eliminar
                  </button>
                </div>

                {editandoEquipoId === equipo.id && (
                  <form
                    className={`${ui.formulario} ${ui.bloque}`}
                    onSubmit={(e) => void guardarPatchEquipo(e, equipo.id)}
                  >
                    <div className={ui.campo}>
                      <label
                        className={ui.etiqueta}
                        htmlFor={`editar-nombre-${equipo.id}`}
                      >
                        Nombre del equipo
                      </label>
                      <input
                        id={`editar-nombre-${equipo.id}`}
                        className={ui.input}
                        type="text"
                        value={nombreEditado}
                        onChange={(e) => setNombreEditado(e.target.value)}
                        required
                      />
                    </div>
                    <div className={ui.campo}>
                      <label
                        className={ui.etiqueta}
                        htmlFor={`editar-integrantes-${equipo.id}`}
                      >
                        Integrantes (IDs separados por coma)
                      </label>
                      <input
                        id={`editar-integrantes-${equipo.id}`}
                        className={ui.input}
                        type="text"
                        value={integrantesEditados}
                        onChange={(e) => setIntegrantesEditados(e.target.value)}
                      />
                    </div>
                    <div className={ui.fila}>
                      <button
                        type="submit"
                        className="boton-primario"
                        disabled={ocupado}
                      >
                        Guardar cambios
                      </button>
                      <button
                        type="button"
                        className={ui.botonSecundario}
                        onClick={() => void guardarPutEquipo(equipo.id)}
                        disabled={ocupado}
                      >
                        Reemplazar equipo
                      </button>
                      <button
                        type="button"
                        className={ui.botonSecundario}
                        onClick={() => setEditandoEquipoId(null)}
                        disabled={ocupado}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}

        {equipoDetalle && (
          <article
            className={`${ui.panelElevado} ${ui.bloque}`}
            aria-label="Detalle del equipo consultado"
          >
            <h3>Detalle del equipo · {equipoDetalle.nombre}</h3>
            <p className={ui.textoSuave}>
              Integrantes: {nombresIntegrantes(equipoDetalle.integrantes)}
            </p>
            <p className={ui.textoSuave}>
              Coste: {equipoDetalle.coste} créditos · Potencia:{" "}
              {equipoDetalle.potencia}
            </p>
            <p className={ui.textoSuave}>
              Roles: {equipoDetalle.roles.join(", ")}
            </p>
          </article>
        )}
      </section>

      <section
        className={ui.bloque}
        aria-labelledby="titulo-lista-asignaciones"
      >
        <h2 id="titulo-lista-asignaciones">
          Asignaciones ({asignaciones.length})
        </h2>

        <form
          className={`superficie ${ui.barraFiltros}`}
          onSubmit={(e) => void crearNuevaAsignacion(e)}
        >
          <div className={ui.campo}>
            <label className={ui.etiqueta} htmlFor="nueva-asignacion-equipo">
              Equipo
            </label>
            {equipos.length > 0 ? (
              <select
                id="nueva-asignacion-equipo"
                className={ui.input}
                value={equipoSeleccionadoNuevo}
                onChange={(e) => setNuevoEquipoId(e.target.value)}
              >
                {equipos.map((equipo) => (
                  <option key={equipo.id} value={equipo.id}>
                    {equipo.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="nueva-asignacion-equipo"
                className={ui.input}
                type="number"
                min={1}
                value={nuevoEquipoId}
                onChange={(e) => setNuevoEquipoId(e.target.value)}
                placeholder="Crea primero un equipo"
                required
              />
            )}
          </div>
          <div className={ui.campo}>
            <label className={ui.etiqueta} htmlFor="nueva-asignacion-mision">
              Misión
            </label>
            {misiones.length > 0 ? (
              <select
                id="nueva-asignacion-mision"
                className={ui.input}
                value={nuevaMisionId}
                onChange={(e) => setNuevaMisionId(e.target.value)}
              >
                {misiones.map((mision) => (
                  <option key={mision.id} value={mision.id}>
                    {mision.nombre}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="nueva-asignacion-mision"
                className={ui.input}
                type="number"
                min={1}
                value={nuevaMisionId}
                onChange={(e) => setNuevaMisionId(e.target.value)}
                required
              />
            )}
          </div>
          <button
            type="submit"
            className="boton-primario"
            disabled={ocupado || equipos.length === 0}
          >
            Crear asignación
          </button>
        </form>

        {asignaciones.length === 0 && !cargandoLista && !errorLista ? (
          <p className={ui.textoSuave}>No tienes asignaciones registradas.</p>
        ) : (
          <ul className={ui.lista}>
            {asignaciones.map((asignacion) => (
              <li key={asignacion.id} className="superficie">
                <p>
                  <strong>{nombreEquipo(asignacion.equipoId)}</strong> →{" "}
                  {nombreMision(asignacion.misionId)}
                </p>
                <div className={ui.fila}>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => void verAsignacion(asignacion.id)}
                    disabled={ocupado}
                  >
                    Ver asignación
                  </button>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => iniciarEdicionAsignacion(asignacion)}
                    disabled={ocupado}
                  >
                    Editar asignación
                  </button>
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => void borrarAsignacion(asignacion.id)}
                    disabled={ocupado}
                  >
                    Eliminar asignación
                  </button>
                </div>

                {editandoAsignacionId === asignacion.id && (
                  <div className={`${ui.formulario} ${ui.bloque}`}>
                    <div className={ui.campo}>
                      <label
                        className={ui.etiqueta}
                        htmlFor={`asig-equipo-${asignacion.id}`}
                      >
                        Equipo
                      </label>
                      {equipos.length > 0 ? (
                        <select
                          id={`asig-equipo-${asignacion.id}`}
                          className={ui.input}
                          value={equipoIdEditado}
                          onChange={(e) => setEquipoIdEditado(e.target.value)}
                        >
                          {equipos.map((equipo) => (
                            <option key={equipo.id} value={equipo.id}>
                              {equipo.nombre}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`asig-equipo-${asignacion.id}`}
                          className={ui.input}
                          type="number"
                          min={1}
                          value={equipoIdEditado}
                          onChange={(e) => setEquipoIdEditado(e.target.value)}
                        />
                      )}
                    </div>
                    <div className={ui.campo}>
                      <label
                        className={ui.etiqueta}
                        htmlFor={`asig-mision-${asignacion.id}`}
                      >
                        Misión
                      </label>
                      {misiones.length > 0 ? (
                        <select
                          id={`asig-mision-${asignacion.id}`}
                          className={ui.input}
                          value={misionIdEditada}
                          onChange={(e) => setMisionIdEditada(e.target.value)}
                        >
                          {misiones.map((mision) => (
                            <option key={mision.id} value={mision.id}>
                              {mision.nombre}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`asig-mision-${asignacion.id}`}
                          className={ui.input}
                          type="number"
                          min={1}
                          value={misionIdEditada}
                          onChange={(e) => setMisionIdEditada(e.target.value)}
                        />
                      )}
                    </div>
                    <div className={ui.fila}>
                      <button
                        type="button"
                        className="boton-primario"
                        onClick={() => void guardarPatchAsignacion(asignacion.id)}
                        disabled={ocupado}
                      >
                        Actualizar misión
                      </button>
                      <button
                        type="button"
                        className={ui.botonSecundario}
                        onClick={() => void guardarPutAsignacion(asignacion.id)}
                        disabled={ocupado}
                      >
                        Reemplazar asignación
                      </button>
                      <button
                        type="button"
                        className={ui.botonSecundario}
                        onClick={() => setEditandoAsignacionId(null)}
                        disabled={ocupado}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {asignacionDetalle && (
          <article
            className={`${ui.panelElevado} ${ui.bloque}`}
            aria-label="Detalle de la asignación consultada"
          >
            <h3>Detalle de la asignación</h3>
            <p className={ui.textoSuave}>
              Equipo: <strong>{nombreEquipo(asignacionDetalle.equipoId)}</strong>{" "}
              · Misión: <strong>{nombreMision(asignacionDetalle.misionId)}</strong>
            </p>
          </article>
        )}
      </section>

      <section
        className={`superficie ${ui.bloque}`}
        aria-labelledby="titulo-importar-seleccion"
      >
        <h2 id="titulo-importar-seleccion">Importar selección de héroes</h2>
        <p className={ui.textoSuave}>
          Pega una lista JSON de IDs de héroes para cargarla directamente en la
          formación (solo se conservan enteros positivos únicos).
        </p>
        <form className={ui.formulario} onSubmit={importarSeleccionJson}>
          <div className={ui.campo}>
            <label className={ui.etiqueta} htmlFor="seleccion-json">
              Selección JSON de IDs
            </label>
            <input
              id="seleccion-json"
              className={ui.input}
              type="text"
              value={seleccionJson}
              onChange={(e) => setSeleccionJson(e.target.value)}
              placeholder='Ej. [2, "2", 0, -3, 1.5, true, 2, 9]'
            />
          </div>
          <button type="submit" className="boton-primario" disabled={ocupado}>
            Importar selección
          </button>
        </form>
      </section>
    </div>
  );
}
