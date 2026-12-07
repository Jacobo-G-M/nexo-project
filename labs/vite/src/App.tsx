import { lazy, Suspense, useEffect, useState } from "react";
import { validarCatalogo } from "../../../packages/dominio/catalogoSchema";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { catalogoConCosteTexto } from "../../../packages/dominio/fixtures/catalogoInvalido";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

const DetalleMision = lazy(() => import("./DetalleMision"));

export function App() {
  const [carga, setCarga] = useState<EstadoCarga<Heroe[]>>({
    estado: "cargando",
  });
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mostrarDetalleMision, setMostrarDetalleMision] = useState(false);
  const [intento, setIntento] = useState(0);

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    setEquipo((actual) => reclutar(actual, heroe));
  };

  useEffect(() => {
    const controller = new AbortController();
    setCarga({ estado: "cargando" });

    const usarFixtureInvalido =
      new URLSearchParams(window.location.search).get("fixture") === "invalido";

    const cargar = usarFixtureInvalido
      ? Promise.resolve(catalogoConCosteTexto)
      : fetch(
          (import.meta.env.VITE_API_URL ||
            "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") +
            "/catalogo",
          { signal: controller.signal }
        ).then((r) => {
          if (!r.ok) throw new Error("No pudimos cargar los héroes");
          return r.json() as Promise<unknown>;
        });

    cargar
      .then((datos) => {
        const heroes = validarCatalogo(datos);
        if (!controller.signal.aborted) {
          setCarga({ estado: "listo", datos: heroes });
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          const mensaje = e instanceof Error ? e.message : String(e);
          setCarga({ estado: "error", mensaje });
        }
      });

    return () => controller.abort();
  }, [intento]);

  const visibles =
    carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : [];
  const creditosEquipo = sumarCreditos(...equipo.map((h) => h.coste));
  const etiqueta = etiquetaMision({
    nombre: "Apagón en el puerto",
    presupuesto: 0,
  });
  const resumen =
    carga.estado === "listo"
      ? resumirEquipo(equipo.length > 0 ? equipo : carga.datos.slice(0, 3))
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
        </p>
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

