"use client";

import ui from "../components/Interfaz.module.css";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="pagina">
      <div className={ui.alerta} role="alert">
        <p>{error.message}</p>
        <button type="button" className="boton-primario" onClick={reset}>
          Intentar de nuevo
        </button>
      </div>
    </main>
  );
}