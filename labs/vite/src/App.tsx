import { lazy, Suspense, useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { validarCatalogo } from "../../../packages/dominio/catalogoSchema";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { catalogoConCosteTexto } from "../../../packages/dominio/fixtures/catalogoInvalido";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

const DetalleMision = lazy(() => import("./DetalleMision"));

type DatosCentral = {
  heroes: Heroe[];
  misiones: Mision[];
};

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<DatosCentral>>({
    estado: "cargando",
  });
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mostrarDetalleMision, setMostrarDetalleMision] = useState(false);
  const [sincronizando, setSincronizando] = useState(false);
  const [intento, setIntento] = useState(0);

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    setEquipo((actual) => reclutar(actual, heroe));
  };

  useEffect(() => {
    const controller = new AbortController();
    const url =
      import.meta.env.VITE_API_URL ||
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

    const usarFixtureInvalido =
      new URLSearchParams(window.location.search).get("fixture") === "invalido";

    setCarga({ estado: "cargando" });
    setSincronizando(true);

    const peticionCatalogo = usarFixtureInvalido
      ? Promise.resolve<unknown>(catalogoConCosteTexto)
      : cargarJSON<unknown>(url + "/catalogo", controller.signal);

    const peticionMisiones = cargarJSON<{ results: Mision[] }>(
      url + "/misiones",
      controller.signal
    );

    Promise.all([peticionCatalogo, peticionMisiones])
      .then(([catalogoRaw, misionesResp]) => {
        const heroes = validarCatalogo(catalogoRaw);
        const misiones = Array.isArray(misionesResp.results)
          ? misionesResp.results
          : [];
        if (!controller.signal.aborted) {
          setCarga({ estado: "listo", datos: { heroes, misiones } });
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          const mensaje = e instanceof Error ? e.message : String(e);
          setCarga({ estado: "error", mensaje });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSincronizando(false);
        }
      });

    return () => controller.abort();
  }, [intento]);

  const heroes = carga.estado === "listo" ? carga.datos.heroes : [];
  const misiones = carga.estado === "listo" ? carga.datos.misiones : [];
  const visibles = filtrarHeroes(heroes, busqueda);
  const creditosEquipo = sumarCreditos(...equipo.map((h) => h.coste));
  const etiqueta = etiquetaMision(misiones[0]);
  const resumen =
    carga.estado === "listo"
      ? resumirEquipo(equipo.length > 0 ? equipo : heroes.slice(0, 3))
      : null;

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Central de Héroes</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        <p>
          Misión: <strong>{etiqueta.nombre}</strong> · Presupuesto:{" "}
          <strong>{etiqueta.presupuesto}</strong> créditos
          {misiones.length > 0 ? ` (${misiones.length} misiones cargadas)` : ""}
        </p>
        {sincronizando && <p role="status">Sincronizando catálogo y misiones…</p>}
        <button
          type="button"
          onClick={() => setMostrarDetalleMision((abierto) => !abierto)}
        >
          {mostrarDetalleMision
            ? "Ocultar detalle de misión"
            : "Ver detalle de misión"}
        </button>
        <p>
          Equipo: <strong>{equipo.length}</strong> / 4 · {creditosEquipo}{" "}
          créditos
        </p>
      </header>

      {mostrarDetalleMision && (
        <Suspense fallback={<p role="status">Cargando detalle de misión…</p>}>
          <DetalleMision
            nombre={etiqueta.nombre}
            presupuesto={etiqueta.presupuesto}
            creditosEquipo={creditosEquipo}
            integrantes={equipo.length}
          />
        </Suspense>
      )}

      {equipo.length >= 4 && (
        <p role="status">Equipo completo: máximo 4 integrantes.</p>
      )}

      {resumen && (
        <p>
          {equipo.length > 0 ? "Resumen del equipo" : "Muestra inicial (3)"}:{" "}
          {resumen.coste} créditos · {resumen.potencia} de potencia · Roles:{" "}
          {resumen.roles.join(", ")}
        </p>
      )}

      {seleccionado && (
        <p role="status">
          Héroe elegido: <strong>{seleccionado.nombre}</strong> ({seleccionado.rol})
        </p>
      )}

      {carga.estado === "cargando" ? (
        <p role="status">Buscando héroes…</p>
      ) : carga.estado === "error" ? (
        <div role="alert">
          <p>{carga.mensaje}</p>
          <button type="button" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <label htmlFor="buscar-heroe">
            Buscar héroe:{" "}
            <input
              id="buscar-heroe"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Ej. Bruma"
            />
          </label>
          <h2>{visibles.length} héroes disponibles</h2>
          {visibles.length === 0 ? (
            <p role="status">No hay héroes que coincidan con «{busqueda}».</p>
          ) : (
            <div className="catalogo">
              {visibles.map((heroe) => (
                <TarjetaHeroe
                  key={heroe.id}
                  heroe={heroe}
                  onReclutar={onReclutar}
                  enEquipo={equipo.some((h) => h.id === heroe.id)}
                  deshabilitado={equipo.length >= 4}
                />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}

