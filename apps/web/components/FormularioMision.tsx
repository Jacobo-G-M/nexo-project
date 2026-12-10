"use client";

import Link from "next/link";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSesion } from "../context/sesion";
import { crearMision, type MisionCreada } from "@/lib/misiones";
import type { ErrorHttp } from "@/lib/operaciones";
import { misionSchema, type ValoresMision } from "@/lib/formulario";
import ui from "./Interfaz.module.css";

// Formulario de publicación de misiones (POST /misiones) con React Hook Form,
// zodResolver y lista dinámica de roles requeridos sin duplicados.
export function FormularioMision() {
  const { sesion, limpiarSesion } = useSesion();
  const [misionCreada, setMisionCreada] = useState<MisionCreada | null>(null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<ValoresMision>({
    resolver: zodResolver(misionSchema),
    defaultValues: {
      nombre: "",
      lugar: "",
      presupuesto: 100,
      objetivo: 180,
      roles: [{ valor: "Vanguardia" }, { valor: "Soporte" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "roles",
  });

  if (!sesion) {
    return (
      <p className="superficie">
        Debes iniciar sesión para acceder a coordinación.{" "}
        <Link className={ui.enlaceAcento} href="/ingresar">
          Ir a ingresar
        </Link>
        .
      </p>
    );
  }

  async function onSubmit(valores: ValoresMision) {
    if (!sesion) return;
    clearErrors("root.servidor");
    setMisionCreada(null);

    try {
      const creada = await crearMision(sesion.token, {
        nombre: valores.nombre,
        lugar: valores.lugar,
        presupuesto: valores.presupuesto,
        objetivo: valores.objetivo,
        rolesRequeridos: valores.roles.map((r) => r.valor),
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
      setError("root.servidor", {
        message: `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudo publicar la misión"}`,
      });
    }
  }

  const errorRoles = errors.roles?.message ?? errors.roles?.root?.message;

  return (
    <section
      className={`superficie ${ui.formulario}`}
      aria-label="Publicar misión"
    >
      <p className={ui.textoSuave}>
        Sesión actual: <strong>{sesion.usuario.usuario}</strong> (rol:{" "}
        {sesion.usuario.rol}).
      </p>

      <form
        className={ui.formulario}
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        noValidate
      >
        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="mision-nombre">
            Nombre de la misión
          </label>
          <input
            id="mision-nombre"
            className={ui.input}
            type="text"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-mision-nombre" : undefined}
            {...register("nombre")}
          />
          {errors.nombre && (
            <p id="error-mision-nombre" className={ui.errorCampo} role="alert">
              {errors.nombre.message}
            </p>
          )}
        </div>

        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="mision-lugar">
            Lugar
          </label>
          <input
            id="mision-lugar"
            className={ui.input}
            type="text"
            aria-invalid={Boolean(errors.lugar)}
            aria-describedby={errors.lugar ? "error-mision-lugar" : undefined}
            {...register("lugar")}
          />
          {errors.lugar && (
            <p id="error-mision-lugar" className={ui.errorCampo} role="alert">
              {errors.lugar.message}
            </p>
          )}
        </div>

        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="mision-presupuesto">
            Presupuesto (1 a 1000)
          </label>
          <input
            id="mision-presupuesto"
            className={ui.input}
            type="number"
            aria-invalid={Boolean(errors.presupuesto)}
            aria-describedby={
              errors.presupuesto ? "error-mision-presupuesto" : undefined
            }
            {...register("presupuesto", { valueAsNumber: true })}
          />
          {errors.presupuesto && (
            <p
              id="error-mision-presupuesto"
              className={ui.errorCampo}
              role="alert"
            >
              {errors.presupuesto.message}
            </p>
          )}
        </div>

        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="mision-objetivo">
            Objetivo (1 a 400)
          </label>
          <input
            id="mision-objetivo"
            className={ui.input}
            type="number"
            aria-invalid={Boolean(errors.objetivo)}
            aria-describedby={
              errors.objetivo ? "error-mision-objetivo" : undefined
            }
            {...register("objetivo", { valueAsNumber: true })}
          />
          {errors.objetivo && (
            <p
              id="error-mision-objetivo"
              className={ui.errorCampo}
              role="alert"
            >
              {errors.objetivo.message}
            </p>
          )}
        </div>

        <fieldset
          className={ui.fieldset}
          aria-describedby={errorRoles ? "error-mision-roles" : undefined}
        >
          <legend>Roles requeridos (sin repetir)</legend>
          {fields.map((field, indice) => {
            const errorFila = errors.roles?.[indice]?.valor?.message;
            const inputId = `mision-rol-${indice}`;
            const errorId = `error-mision-rol-${indice}`;
            return (
              <div key={field.id} className={ui.campo}>
                <label className={ui.etiqueta} htmlFor={inputId}>
                  Rol {indice + 1}
                </label>
                <div className={ui.fila}>
                  <input
                    id={inputId}
                    className={ui.input}
                    type="text"
                    aria-invalid={Boolean(errorFila)}
                    aria-describedby={errorFila ? errorId : undefined}
                    {...register(`roles.${indice}.valor`)}
                  />
                  <button
                    type="button"
                    className={ui.botonSecundario}
                    onClick={() => remove(indice)}
                    disabled={fields.length <= 1}
                  >
                    Quitar
                  </button>
                </div>
                {errorFila && (
                  <p id={errorId} className={ui.errorCampo} role="alert">
                    {errorFila}
                  </p>
                )}
              </div>
            );
          })}
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => append({ valor: "" })}
          >
            Añadir rol
          </button>
          {errorRoles && (
            <p id="error-mision-roles" className={ui.errorCampo} role="alert">
              {errorRoles}
            </p>
          )}
        </fieldset>

        <button
          type="submit"
          className="boton-primario"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Publicando…" : "Publicar misión"}
        </button>
      </form>

      {errors.root?.servidor && (
        <div className={ui.alerta} role="alert">
          <p>{errors.root.servidor.message}</p>
        </div>
      )}

      {misionCreada && (
        <p className={ui.estado} role="status">
          Misión publicada: <strong>{misionCreada.nombre}</strong> (ID #
          {misionCreada.id}).
        </p>
      )}
    </section>
  );
}
