"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import type { ErrorHttp, Pagina } from "@/lib/catalogo";
import {
  invalidarCacheCatalogo,
  obtenerPaginaCatalogoCacheada,
} from "@/lib/cacheCatalogo";
import { FiltrosCatalogo } from "./FiltrosCatalogo";
import ui from "./Interfaz.module.css";

type Props = {
  paginaInicial: number;
  datosIniciales: Pagina<Heroe>;
};

const HEROES_POR_PAGINA = 6;

// Catálogo paginado en cliente sobre la primera página cargada en el servidor.
// Reutiliza obtenerPaginaCatalogoCacheada(pagina) para deduplicar lecturas del
// catálogo público y ofrece el botón Actualizar que invalida la caché antes de recargar.
export function CatalogoPaginado({ paginaInicial, datosIniciales }: Props) {
  const [paginaActual, setPaginaActual] = useState(paginaInicial);
  const [datos, setDatos] = useState<Pagina<Heroe>>(datosIniciales);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paginaPendiente, setPaginaPendiente] = useState<number | null>(null);
  const [ultimaLecturaMs, setUltimaLecturaMs] = useState<number | null>(null);

  const totalPaginas = Math.max(
    1,
    Math.ceil(datos.count / HEROES_POR_PAGINA)
  );

  async function cargarPagina(destino: number, forzarActualizacion = false) {
    setCargando(true);
    setError(null);
    setPaginaPendiente(destino);

    if (forzarActualizacion) {
      invalidarCacheCatalogo(destino);
    }

    const inicio = performance.now();
    try {
      const nuevaPagina = await obtenerPaginaCatalogoCacheada(destino);
      setDatos(nuevaPagina);
      setPaginaActual(destino);
      setPaginaPendiente(null);
      setUltimaLecturaMs(Math.round(performance.now() - inicio));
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
      <nav className={ui.paginacion} aria-label="Paginación del catálogo">
        <button
          type="button"
          className={ui.botonSecundario}
          onClick={() => void cargarPagina(paginaActual - 1)}
          disabled={cargando || !datos.previous}
        >
          Anterior
        </button>
        <span className={ui.textoSuave}>
          Página {paginaActual} de {totalPaginas} · {datos.count} héroes en
          total
        </span>
        <button
          type="button"
          className={ui.botonSecundario}
          onClick={() => void cargarPagina(paginaActual + 1)}
          disabled={cargando || !datos.next}
        >
          Siguiente
        </button>
        <button
          type="button"
          className={ui.botonSecundario}
          onClick={() => void cargarPagina(paginaActual, true)}
          disabled={cargando}
        >
          Actualizar
        </button>
      </nav>

      {ultimaLecturaMs !== null && !cargando && !error && (
        <p className={ui.textoSuave} role="status">
          Página {paginaActual} lista en {ultimaLecturaMs} ms
        </p>
      )}

      {cargando && (
        <p className={ui.textoSuave} role="status">
          Cargando página {paginaPendiente ?? paginaActual}…
        </p>
      )}

      {error && (
        <div className={ui.alerta} role="alert">
          <p>{error}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() =>
              void cargarPagina(paginaPendiente ?? paginaActual, true)
            }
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
