import { lazy, Suspense, useReducer, useState, type Dispatch } from "react";
import {
  equipoReducer,
  type AccionEquipo,
} from "../../../packages/dominio/equipoReducer";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

const DetalleMision = lazy(() => import("./DetalleMision"));

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

type PropsCatalogo = {
  url: string;
  idsEquipo: number[];
  despachar: Dispatch<AccionEquipo>;
};

function VistaCatalogo({ url, idsEquipo, despachar }: PropsCatalogo) {
  const { carga, heroes, misiones, cargando, error, reintentar } =
    useCatalogo(url);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mostrarDetalleMision, setMostrarDetalleMision] = useState(false);

  const equipo = idsEquipo
    .map((id) => heroes.find((h) => h.id === id))
    .filter((h): h is Heroe => Boolean(h));

  const visibles = filtrarHeroes(heroes, busqueda);
  const creditosEquipo = sumarCreditos(...equipo.map((h) => h.coste));
  const etiqueta = etiquetaMision(misiones[0]);
  const resumen =
    carga.estado === "listo"
      ? resumirEquipo(equipo.length > 0 ? equipo : heroes.slice(0, 3))
      : null;

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    despachar({ tipo: "añadir", id: heroe.id });
  };

  const onRetirar = (heroe: Heroe) => {
    despachar({ tipo: "retirar", id: heroe.id });
  };

  return (
    <section aria-label="Catálogo de héroes">
      <p>
        Misión: <strong>{etiqueta.nombre}</strong> · Presupuesto:{" "}
        <strong>{etiqueta.presupuesto}</strong> créditos
        {misiones.length > 0 ? ` (${misiones.length} misiones cargadas)` : ""}
      </p>

      <div>
        <button
          type="button"
          onClick={() => setMostrarDetalleMision((abierto) => !abierto)}
        >
          {mostrarDetalleMision
            ? "Ocultar detalle de misión"
            : "Ver detalle de misión"}
        </button>{" "}
        <button type="button" onClick={reintentar}>
          Recargar catálogo
        </button>
      </div>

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

      {idsEquipo.length >= 4 && (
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
          Héroe elegido: <strong>{seleccionado.nombre}</strong> (
          {seleccionado.rol})
        </p>
      )}

      {cargando ? (
        <p role="status">Buscando héroes…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={reintentar}>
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
                  onRetirar={onRetirar}
                  enEquipo={idsEquipo.includes(heroe.id)}
                  deshabilitado={idsEquipo.length >= 4}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function App() {
  const [idsEquipo, despachar] = useReducer(equipoReducer, []);
  const [catalogoVisible, setCatalogoVisible] = useState(true);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Central de Héroes</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
        <p>
          Equipo: <strong>{idsEquipo.length}</strong> / 4
        </p>
        <div>
          <button
            type="button"
            onClick={() => setCatalogoVisible((visible) => !visible)}
          >
            {catalogoVisible ? "Ocultar catálogo" : "Mostrar catálogo"}
          </button>{" "}
          {idsEquipo.length > 0 && (
            <button
              type="button"
              onClick={() => despachar({ tipo: "vaciar" })}
            >
              Vaciar equipo
            </button>
          )}
        </div>
      </header>

      {catalogoVisible ? (
        <VistaCatalogo
          url={API_URL}
          idsEquipo={idsEquipo}
          despachar={despachar}
        />
      ) : (
        <p role="status">
          Catálogo desmontado. Si había una carga en curso, fue cancelada.
        </p>
      )}
    </main>
  );
}
