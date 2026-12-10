"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Heroe } from "../../../packages/dominio/tipos";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import {
  crearEquipo,
  listarEquipos,
  type Equipo,
  type ErrorHttp,
} from "@/lib/equipos";
import { listarAsignaciones, type Asignacion } from "@/lib/asignaciones";
import type { MisionCatalogo } from "@/lib/catalogoServidor";
import { asignarEquipo, type AsignacionGraphQL } from "@/lib/consultas";
import {
  interpretarEquipo,
  interpretarListaEquipos,
} from "@/lib/respuestaEquipo";
import {
  aFormDataEquipo,
  formularioEquipoSchema,
  leerFormulario,
  type ValoresFormularioEquipo,
} from "@/lib/formulario";
import ui from "./Interfaz.module.css";

function describirFallo(err: unknown, respaldo: string): string {
  const errorHttp = err as ErrorHttp;
  if (typeof errorHttp?.status === "number") {
    return `Error HTTP ${errorHttp.status}: ${errorHttp.message}`;
  }
  if (err instanceof Error && err.message === "Respuesta inválida") {
    return "Error de formato: Respuesta inválida";
  }
  return `Error de red: ${err instanceof Error ? err.message : respaldo}`;
}

type Props = {
  misionId: number;
  misionNombre?: string;
  misiones?: MisionCatalogo[];
  heroes?: Heroe[];
};

// Panel lateral de la formación: el equipo actual, sus cifras y el formulario
// validado con React Hook Form + zodResolver + campos dinámicos (useFieldArray).
export function PanelEquipo({
  misionId,
  misionNombre,
  misiones = [],
  heroes = [],
}: Props) {
  const { ids, despachar } = useEquipo();
  const { sesion, limpiarSesion } = useSesion();

  const [equipoGuardado, setEquipoGuardado] = useState<Equipo | null>(null);
  const [asignando, setAsignando] = useState(false);
  const [errorAsignacion, setErrorAsignacion] = useState<string | null>(null);
  const [asignacionCreada, setAsignacionCreada] =
    useState<AsignacionGraphQL | null>(null);
  const [asignacionesActualizadas, setAsignacionesActualizadas] = useState<
    Asignacion[] | null
  >(null);
  const [equiposUsuario, setEquiposUsuario] = useState<Equipo[]>([]);

  function nombreMision(id: number): string {
    if (id === misionId && misionNombre) return misionNombre;
    return misiones.find((m) => m.id === id)?.nombre ?? `Misión ${id}`;
  }

  function nombreEquipo(id: number): string {
    if (equipoGuardado?.id === id) return equipoGuardado.nombre;
    return equiposUsuario.find((e) => e.id === id)?.nombre ?? `Equipo ${id}`;
  }

  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ValoresFormularioEquipo>({
    resolver: zodResolver(formularioEquipoSchema),
    defaultValues: {
      nombre: "",
      puestos: ids.map((id) => ({ heroeId: id })),
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "puestos",
  });

  // Sincroniza las altas/bajas hechas desde las tarjetas del catálogo con useFieldArray.
  useEffect(() => {
    replace(ids.map((id) => ({ heroeId: id })));
  }, [ids, replace]);

  const integrantes = ids
    .map((id) => heroes.find((heroe) => heroe.id === id))
    .filter((heroe): heroe is Heroe => Boolean(heroe));

  const resumen = resumirEquipo(integrantes);

  function anadirPuestoDinamico() {
    if (ids.length >= 4) return;
    const disponible = heroes.find((heroe) => !ids.includes(heroe.id));
    if (!disponible) return;
    despachar({ tipo: "añadir", id: disponible.id });
    append({ heroeId: disponible.id });
    clearErrors("puestos");
  }

  function retirarPuesto(indice: number, heroeId: number) {
    despachar({ tipo: "retirar", id: heroeId });
    remove(indice);
  }

  function cambiarHeroeEnPuesto(idAnterior: number, idNuevo: number) {
    if (!Number.isInteger(idNuevo) || idNuevo <= 0 || idNuevo === idAnterior) {
      return;
    }
    despachar({ tipo: "retirar", id: idAnterior });
    despachar({ tipo: "añadir", id: idNuevo });
    clearErrors("puestos");
  }

  async function onSubmit(valores: ValoresFormularioEquipo) {
    clearErrors("root.servidor");
    setEquipoGuardado(null);
    setAsignacionCreada(null);
    setErrorAsignacion(null);

    const form = aFormDataEquipo(valores);
    const validacion = leerFormulario(form);

    if (!validacion.success) {
      const primerError =
        validacion.error.issues[0]?.message ?? "Revisa los datos del equipo";
      setError("root.servidor", { message: primerError });
      return;
    }

    const tokenActivo = sesion?.token ?? "";
    try {
      const respuesta: unknown = await crearEquipo(tokenActivo, validacion.data);
      const interpretado = interpretarEquipo(respuesta);
      if (!interpretado.ok) {
        setError("root.servidor", {
          message: `Error de formato: ${interpretado.error}`,
        });
        return;
      }
      setEquipoGuardado(interpretado.equipo);
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      if (errorHttp.status === 401 && sesion) {
        limpiarSesion();
      }
      setError("root.servidor", {
        message: describirFallo(err, "No se pudo guardar el equipo"),
      });
    }
  }

  async function asignarEquipoAMision() {
    if (!equipoGuardado) return;
    const tokenActivo = sesion?.token ?? "";
    setAsignando(true);
    setErrorAsignacion(null);
    setAsignacionCreada(null);

    try {
      const creada = await asignarEquipo(tokenActivo, {
        equipoId: equipoGuardado.id,
        misionId,
      });
      setAsignacionCreada(creada);
      if (tokenActivo) {
        const [lista, listaEquipos] = await Promise.all([
          listarAsignaciones(tokenActivo),
          listarEquipos(tokenActivo),
        ]);
        setAsignacionesActualizadas(lista);
        const validados = interpretarListaEquipos(listaEquipos);
        if (validados.ok) {
          setEquiposUsuario(validados.equipos);
        }
      }
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      if (errorHttp.status === 401 && sesion) {
        limpiarSesion();
      }
      setErrorAsignacion(
        err instanceof Error ? err.message : "No se pudo asignar el equipo"
      );
    } finally {
      setAsignando(false);
    }
  }

  const errorPuestos = errors.puestos?.message ?? errors.puestos?.root?.message;

  return (
    <aside className={`panel-equipo ${ui.panelElevado}`} aria-label="Tu equipo">
      <p className="kicker">
        {misionNombre ?? `Misión ${misionId}`} · {ids.length} de 4 héroes
      </p>

      <section aria-label="Resumen del equipo">
        <h2>Resumen</h2>
        <p>Coste total: {resumen.coste} créditos</p>
        <p>Potencia: {resumen.potencia}</p>
        <p className={ui.textoSuave}>
          Roles:{" "}
          {resumen.roles.length > 0 ? resumen.roles.join(", ") : "Ninguno"}
        </p>
      </section>

      <form
        className={ui.formulario}
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
      >
        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="nombre-equipo">
            Nombre del equipo
          </label>
          <input
            id="nombre-equipo"
            className={ui.input}
            type="text"
            placeholder="Ej. Escuadrón Nexo"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
            {...register("nombre")}
          />
          {errors.nombre && (
            <p id="error-nombre-equipo" className={ui.errorCampo} role="alert">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <fieldset
          className={ui.fieldset}
          aria-describedby={errorPuestos ? "error-puestos-equipo" : undefined}
        >
          <legend>Puestos del escuadrón (2 a 4 héroes)</legend>

          {fields.length === 0 ? (
            <p className={ui.textoSuave}>
              Recluta héroes en el catálogo o añade un puesto dinámico.
            </p>
          ) : (
            <ol className={ui.lista}>
              {fields.map((field, indice) => {
                const heroeActual = heroes.find((h) => h.id === field.heroeId);
                const errorFila = errors.puestos?.[indice]?.heroeId?.message;
                const campoId = `puesto-heroe-${indice}`;
                const errorFilaId = `error-puesto-${indice}`;

                return (
                  <li key={field.id} className={ui.campo}>
                    <label className={ui.etiqueta} htmlFor={campoId}>
                      Puesto {indice + 1}
                    </label>
                    <div className={ui.fila}>
                      {heroes.length > 0 ? (
                        <select
                          id={campoId}
                          className={ui.input}
                          aria-invalid={Boolean(errorFila)}
                          aria-describedby={errorFila ? errorFilaId : undefined}
                          {...register(`puestos.${indice}.heroeId`, {
                            valueAsNumber: true,
                            onChange: (e) =>
                              cambiarHeroeEnPuesto(
                                field.heroeId,
                                Number(e.target.value)
                              ),
                          })}
                        >
                          {heroes.map((heroe) => (
                            <option key={heroe.id} value={heroe.id}>
                              {heroe.nombre} ({heroe.rol} · {heroe.coste} cr.)
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={campoId}
                          className={ui.input}
                          type="number"
                          aria-invalid={Boolean(errorFila)}
                          aria-describedby={errorFila ? errorFilaId : undefined}
                          {...register(`puestos.${indice}.heroeId`, {
                            valueAsNumber: true,
                          })}
                        />
                      )}
                      <button
                        type="button"
                        className={ui.botonSecundario}
                        onClick={() => retirarPuesto(indice, field.heroeId)}
                      >
                        Retirar
                      </button>
                    </div>
                    {heroeActual && (
                      <span className={ui.textoSuave}>
                        {heroeActual.rol} · {heroeActual.coste} créditos
                      </span>
                    )}
                    {errorFila && (
                      <p
                        id={errorFilaId}
                        className={ui.errorCampo}
                        role="alert"
                      >
                        {errorFila}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
          )}

          <div className={ui.fila}>
            <button
              type="button"
              className={ui.botonSecundario}
              onClick={anadirPuestoDinamico}
              disabled={fields.length >= 4 || heroes.length <= ids.length}
            >
              Añadir puesto
            </button>
            <button
              type="button"
              className={ui.botonSecundario}
              onClick={() => despachar({ tipo: "vaciar" })}
              disabled={ids.length === 0}
            >
              Vaciar escuadrón
            </button>
          </div>

          {errorPuestos && (
            <p
              id="error-puestos-equipo"
              className={ui.errorCampo}
              role="alert"
            >
              {errorPuestos}
            </p>
          )}
        </fieldset>

        {!sesion && (
          <p className={ui.textoSuave}>
            <Link className={ui.enlaceAcento} href="/ingresar">
              Inicia sesión
            </Link>{" "}
            para guardar equipos en tu cuenta.
          </p>
        )}

        <button
          type="submit"
          className="boton-primario"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>

      {isSubmitting && (
        <p className={ui.textoSuave} role="status">
          Guardando equipo…
        </p>
      )}

      {errors.root?.servidor && (
        <div className={ui.alerta} role="alert">
          <p>{errors.root.servidor.message}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => void handleSubmit(onSubmit)()}
            disabled={isSubmitting}
          >
            Reintentar
          </button>
        </div>
      )}

      {equipoGuardado && (
        <div className={ui.estado} role="status">
          <p>
            Equipo guardado: <strong>{equipoGuardado.nombre}</strong>
          </p>
          <p className={ui.textoSuave}>
            Coste: {equipoGuardado.coste} créditos · Potencia:{" "}
            {equipoGuardado.potencia}
          </p>
          <button
            type="button"
            className="boton-primario"
            onClick={() => void asignarEquipoAMision()}
            disabled={asignando}
          >
            {asignando ? "Asignando…" : "Asignar"}
          </button>
        </div>
      )}

      {errorAsignacion && (
        <div className={ui.alerta} role="alert">
          <p>{errorAsignacion}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => void asignarEquipoAMision()}
            disabled={asignando}
          >
            Reintentar
          </button>
        </div>
      )}

      {asignacionCreada && (
        <div className={ui.estado} role="status">
          <p>
            Equipo <strong>{nombreEquipo(asignacionCreada.equipoId)}</strong>{" "}
            asignado a <strong>{nombreMision(asignacionCreada.misionId)}</strong>
            .
          </p>
        </div>
      )}

      {asignacionesActualizadas && (
        <section aria-label="Asignaciones actualizadas">
          <h3>Tus asignaciones ({asignacionesActualizadas.length})</h3>
          <ul className={ui.lista}>
            {asignacionesActualizadas.map((item) => (
              <li key={item.id} className={ui.textoSuave}>
                {nombreEquipo(item.equipoId)} → {nombreMision(item.misionId)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
