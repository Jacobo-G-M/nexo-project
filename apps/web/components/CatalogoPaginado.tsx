"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { obtenerHeroes, type ErrorHttp, type Pagina } from "@/lib/catalogo";
import { FiltrosCatalogo } from "./FiltrosCatalogo";

type Props = {
  paginaInicial: number;
  datosIniciales: Pagina<Heroe>;
};

const HEROES_POR_PAGINA = 6;

// Catálogo paginado en cliente sobre la primera página cargada en el servidor.
// Llama a obtenerHeroes(pagina) al cambiar de página o recargar, mostrando
// carga, error, reintento y resultado.
export function CatalogoPaginado({ paginaInicial, datosIniciales }: Props) {
  const [paginaActual, setPaginaActual] = useState(paginaInicial);
  const [datos, setDatos] = useState<Pagina<Heroe>>(datosIniciales);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paginaPendiente, setPaginaPendiente] = useState<number | null>(null);

  const totalPaginas = Math.max(
    1,
    Math.ceil(datos.count / HEROES_POR_PAGINA)
  );

  async function cargarPagina(destino: number) {
    setCargando(true);
    setError(null);
    setPaginaPendiente(destino);
    try {
      const nuevaPagina = await obtenerHeroes(destino);
      setDatos(nuevaPagina);
      setPaginaActual(destino);
      setPaginaPendiente(null);
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      const prefijo =
        typeof errorHttp.status === "number"
          ? `Error ${errorHttp.status}: `
          : "";
      setError(
        `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudo cargar la página"}`
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <section aria-label="Catálogo paginado de héroes">
      <nav aria-label="Paginación del catálogo">
        <button
          type="button"
          onClick={() => void cargarPagina(paginaActual - 1)}
          disabled={cargando || !datos.previous}
        >
          Anterior
        </button>{" "}
        <span>
          Página {paginaActual} de {totalPaginas} · {datos.count} héroes en
          total
        </span>{" "}
        <button
          type="button"
          onClick={() => void cargarPagina(paginaActual + 1)}
          disabled={cargando || !datos.next}
        >
          Siguiente
        </button>{" "}
        <button
          type="button"
          onClick={() => void cargarPagina(paginaActual)}
          disabled={cargando}
        >
          Recargar página
        </button>
      </nav>

      {cargando && (
        <p role="status">
          Cargando página {paginaPendiente ?? paginaActual}…
        </p>
      )}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void cargarPagina(paginaPendiente ?? paginaActual)}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      <FiltrosCatalogo heroes={datos.results} />
    </section>
  );
}
