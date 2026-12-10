import type { Heroe } from "../../../packages/dominio/tipos";
import { obtenerHeroes, type Pagina } from "./catalogo";

export function crearCacheCatalogo<T>(cargar: () => Promise<T>): {
  obtener: () => Promise<T>;
  invalidar: () => void;
} {
  let version = 0;
  let tieneValor = false;
  let valor: T | undefined;
  let pendiente: Promise<T> | null = null;

  function obtener(): Promise<T> {
    if (tieneValor) {
      return Promise.resolve(valor as T);
    }

    if (pendiente) {
      return pendiente;
    }

    const versionActual = version;

    let solicitud: Promise<T>;
    try {
      solicitud = cargar();
    } catch (err) {
      return Promise.reject(err);
    }

    const enVuelo = solicitud.then(
      (resultado) => {
        if (versionActual === version) {
          valor = resultado;
          tieneValor = true;
          pendiente = null;
        }
        return resultado;
      },
      (err) => {
        if (versionActual === version) {
          pendiente = null;
        }
        throw err;
      }
    );

    pendiente = enVuelo;
    return enVuelo;
  }

  function invalidar(): void {
    version += 1;
    tieneValor = false;
    valor = undefined;
    pendiente = null;
  }

  return { obtener, invalidar };
}

type CachePagina = ReturnType<typeof crearCacheCatalogo<Pagina<Heroe>>>;

// Caché en memoria exclusiva para el catálogo público paginado.
// No usar esta caché para rutas privadas de distintas sesiones.
const cachesPorPagina = new Map<number, CachePagina>();

export function obtenerPaginaCatalogoCacheada(
  pagina: number
): Promise<Pagina<Heroe>> {
  let cache = cachesPorPagina.get(pagina);
  if (!cache) {
    cache = crearCacheCatalogo(() => obtenerHeroes(pagina));
    cachesPorPagina.set(pagina, cache);
  }
  return cache.obtener();
}

export function invalidarCacheCatalogo(pagina?: number): void {
  if (typeof pagina === "number") {
    cachesPorPagina.get(pagina)?.invalidar();
    return;
  }
  for (const cache of cachesPorPagina.values()) {
    cache.invalidar();
  }
}

export function reiniciarCachesCatalogo(): void {
  cachesPorPagina.clear();
}
