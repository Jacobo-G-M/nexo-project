"use client";

import { useId, useRef, useState } from "react";
import { consultarMision, type MisionGraphQL } from "@/lib/consultas";
import ui from "./Interfaz.module.css";

type Props = {
  misionId: number;
  misionInicial: MisionGraphQL | null;
  errorInicial?: string | null;
};

// Detalle y briefing modal de la misión obtenidos vía GraphQL (consultarMision).
// Usa <dialog> nativo con showModal() para foco atrapado, Escape y retorno de foco.
export function BriefingMision({
  misionId,
  misionInicial,
  errorInicial = null,
}: Props) {
  const tituloDialogoId = useId();
  const dialogoRef = useRef<HTMLDialogElement | null>(null);

  const [mision, setMision] = useState<MisionGraphQL | null>(misionInicial);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(errorInicial);

  async function recargarBriefing() {
    setCargando(true);
    setError(null);
    try {
      const resultado = await consultarMision(misionId);
      setMision(resultado);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo consultar el briefing por GraphQL"
      );
    } finally {
      setCargando(false);
    }
  }

  function abrirBriefing() {
    const dialogo = dialogoRef.current;
    if (dialogo && !dialogo.open) {
      dialogo.showModal();
    }
  }

  function manejarCierre() {
    if (dialogoRef.current) {
      dialogoRef.current.returnValue = "";
    }
  }

  return (
    <section className={ui.bloque} aria-label="Detalle de la misión">
      {cargando && (
        <p className={ui.textoSuave} role="status">
          Consultando briefing por GraphQL…
        </p>
      )}

      {error && (
        <div className={ui.alerta} role="alert">
          <p>Error GraphQL: {error}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => void recargarBriefing()}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      {!error && !mision && !cargando && (
        <p className={ui.textoSuave} role="status">
          No se encontró información para la misión {misionId}.
        </p>
      )}

      {mision && (
        <div className="superficie">
          <h2>{mision.nombre}</h2>
          <p className={ui.textoSuave}>Lugar: {mision.lugar.nombre}</p>
          <div className={ui.fila}>
            {typeof mision.presupuesto === "number" && (
              <p>Presupuesto máximo: {mision.presupuesto} créditos</p>
            )}
            {typeof mision.objetivo === "number" && (
              <p>Potencia objetivo: {mision.objetivo}</p>
            )}
          </div>
          {mision.rolesRequeridos && mision.rolesRequeridos.length > 0 && (
            <div className={ui.chips} aria-label="Roles requeridos">
              {mision.rolesRequeridos.map((rol) => (
                <span key={rol} className={ui.chip}>
                  {rol}
                </span>
              ))}
            </div>
          )}

          <div className={`${ui.fila} ${ui.bloque}`}>
            <button
              type="button"
              className="boton-primario"
              onClick={abrirBriefing}
            >
              Ver briefing completo ({mision.heroes.length} héroes compatibles)
            </button>
            <button
              type="button"
              className={ui.botonSecundario}
              onClick={() => void recargarBriefing()}
              disabled={cargando}
            >
              Actualizar briefing
            </button>
          </div>

          <dialog
            ref={dialogoRef}
            className={ui.dialogo}
            aria-labelledby={tituloDialogoId}
            onClose={manejarCierre}
          >
            <h1 id={tituloDialogoId}>Briefing · {mision.nombre}</h1>
            <p className={ui.textoSuave}>Lugar: {mision.lugar.nombre}</p>
            {typeof mision.presupuesto === "number" && (
              <p>Presupuesto: {mision.presupuesto} créditos</p>
            )}
            {typeof mision.objetivo === "number" && (
              <p>Objetivo: {mision.objetivo} de potencia</p>
            )}
            {mision.rolesRequeridos && mision.rolesRequeridos.length > 0 && (
              <div className={ui.chips} aria-label="Roles requeridos">
                {mision.rolesRequeridos.map((rol) => (
                  <span key={rol} className={ui.chip}>
                    {rol}
                  </span>
                ))}
              </div>
            )}

            <h2>Héroes compatibles</h2>
            {mision.heroes.length === 0 ? (
              <p className={ui.textoSuave}>
                Sin héroes sugeridos para esta misión.
              </p>
            ) : (
              <ul className={ui.lista}>
                {mision.heroes.map((heroe) => (
                  <li key={heroe.id}>
                    {heroe.nombre} — {heroe.rol}
                  </li>
                ))}
              </ul>
            )}

            <form className={ui.bloque} method="dialog">
              <button
                type="submit"
                className="boton-primario"
                value="cerrar"
                autoFocus
              >
                Cerrar briefing
              </button>
            </form>
          </dialog>
        </div>
      )}
    </section>
  );
}
