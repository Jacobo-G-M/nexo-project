import { useCallback, useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { validarCatalogo } from "../../../packages/dominio/catalogoSchema";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { catalogoConCosteTexto } from "../../../packages/dominio/fixtures/catalogoInvalido";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";

export type DatosCentral = {
  heroes: Heroe[];
  misiones: Mision[];
};

export function useCatalogo(urlBase: string) {
  const [intento, setIntento] = useState(0);
  const claveActual = `${urlBase}#${intento}`;
  const [resuelto, setResuelto] = useState<{
    clave: string;
    carga: EstadoCarga<DatosCentral>;
  } | null>(null);

  const reintentar = useCallback(() => {
    setIntento((n) => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const usarFixtureInvalido =
      new URLSearchParams(window.location.search).get("fixture") === "invalido";

    const peticionCatalogo = usarFixtureInvalido
      ? Promise.resolve<unknown>(catalogoConCosteTexto)
      : cargarJSON<unknown>(urlBase + "/catalogo", controller.signal);

    const peticionMisiones = cargarJSON<{ results: Mision[] }>(
      urlBase + "/misiones",
      controller.signal
    );

    Promise.all([peticionCatalogo, peticionMisiones])
      .then(([catalogoRaw, misionesResp]) => {
        const heroes = validarCatalogo(catalogoRaw);
        const misiones = Array.isArray(misionesResp.results)
          ? misionesResp.results
          : [];
        if (!controller.signal.aborted) {
          setResuelto({
            clave: claveActual,
            carga: { estado: "listo", datos: { heroes, misiones } },
          });
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          const mensaje = e instanceof Error ? e.message : String(e);
          setResuelto({
            clave: claveActual,
            carga: { estado: "error", mensaje },
          });
        }
      });

    return () => controller.abort();
  }, [urlBase, claveActual]);

  const carga: EstadoCarga<DatosCentral> =
    resuelto?.clave === claveActual ? resuelto.carga : { estado: "cargando" };

  return {
    carga,
    heroes: carga.estado === "listo" ? carga.datos.heroes : [],
    misiones: carga.estado === "listo" ? carga.datos.misiones : [],
    cargando: carga.estado === "cargando",
    error: carga.estado === "error" ? carga.mensaje : "",
    reintentar,
  };
}
