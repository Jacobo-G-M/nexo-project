"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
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
// Reutiliza obtenerPaginaCatalogoCacheada(pagina) para deduplicar lecturas y,
// cuando el usuario filtra por nombre o rol, consulta el resto de páginas en
// caché para buscar en todo el catálogo sin obligar a cambiar de página.
export function CatalogoPaginado({ paginaInicial, datosIniciales }: Props) {
  const searchParams = useSearchParams();
  const hayFiltroInicial = Boolean(
    (searchParams.get("nombre") ?? "").trim() ||
      (searchParams.get("rol") ?? "").trim()
  );

  const [paginaActual, setPaginaActual] = useState(paginaInicial);
  const [datos, setDatos] = useState<Pagina<Heroe>>(datosIniciales);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paginaPendiente, setPaginaPendiente] = useState<number | null>(null);
  const [ultimaLecturaMs, setUltimaLecturaMs] = useState<number | null>(null);

  const [filtroActivo, setFiltroActivo] = useState(hayFiltroInicial);
  const [todosLosHeroes, setTodosLosHeroes] = useState<Heroe[] | null>(null);
  const [errorBusquedaTotal, setErrorBusquedaTotal] = useState<string | null>(
    null
  );

  const totalPaginas = Math.max(
    1,
    Math.ceil(datos.count / HEROES_POR_PAGINA)
  );

  const cargandoTodo =
    filtroActivo && todosLosHeroes === null && errorBusquedaTotal === null;

  useEffect(() => {
    if (!filtroActivo || todosLosHeroes !== null || errorBusquedaTotal !== null) {
      return;
    }

    let cancelado = false;
    const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

    Promise.all(
      paginas.map((pagina) =>
        pagina === paginaActual
          ? Promise.resolve(datos)
          : obtenerPaginaCatalogoCacheada(pagina)
      )
    )
      .then((resultados) => {
        if (cancelado) return;
        const porId = new Map<number, Heroe>();
        for (const pagina of resultados) {
          for (const heroe of pagina.results) {
            porId.set(heroe.id, heroe);
          }
        }
        setTodosLosHeroes(Array.from(porId.values()));
      })
      .catch((err) => {
        if (cancelado) return;
        const errorHttp = err as ErrorHttp;
        const prefijo =
          typeof errorHttp.status === "number"
            ? `Error ${errorHttp.status}: `
            : "";
        setErrorBusquedaTotal(
          `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudieron cargar todas las páginas"}`
        );
      });

    return () => {
      cancelado = true;
    };
  }, [
    filtroActivo,
    todosLosHeroes,
    errorBusquedaTotal,
    totalPaginas,
    paginaActual,
    datos,
  ]);

  async function cargarPagina(destino: number, forzarActualizacion = false) {
    setCargando(true);
    setError(null);
    setPaginaPendiente(destino);

    if (forzarActualizacion) {
      invalidarCacheCatalogo();
      setTodosLosHeroes(null);
      setErrorBusquedaTotal(null);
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

  const heroesVisibles =
    filtroActivo && todosLosHeroes ? todosLosHeroes : datos.results;

  return (
    <section aria-label="Catálogo paginado de héroes">
      <nav className={ui.paginacion} aria-label="Paginación del catálogo">
        {!filtroActivo ? (
          <>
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
          </>
        ) : (
          <span className={ui.textoSuave}>
            Buscando en todo el catálogo ({datos.count} héroes)
          </span>
        )}
        <button
          type="button"
          className={ui.botonSecundario}
          onClick={() => void cargarPagina(paginaActual, true)}
          disabled={cargando || cargandoTodo}
        >
          Actualizar
        </button>
      </nav>

      {ultimaLecturaMs !== null && !cargando && !error && !filtroActivo && (
        <p className={ui.textoSuave} role="status">
          Página {paginaActual} lista en {ultimaLecturaMs} ms
        </p>
      )}

      {cargando && (
        <p className={ui.textoSuave} role="status">
          Cargando página {paginaPendiente ?? paginaActual}…
        </p>
      )}

      {cargandoTodo && (
        <p className={ui.textoSuave} role="status">
          Buscando en todas las páginas del catálogo…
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

      {errorBusquedaTotal && filtroActivo && (
        <div className={ui.alerta} role="alert">
          <p>{errorBusquedaTotal}</p>
          <button
            type="button"
            className={ui.botonSecundario}
            onClick={() => {
              invalidarCacheCatalogo();
              setErrorBusquedaTotal(null);
            }}
          >
            Reintentar búsqueda completa
          </button>
        </div>
      )}

      <FiltrosCatalogo
        heroes={heroesVisibles}
        onFiltroActivo={setFiltroActivo}
      />
    </section>
  );
}
