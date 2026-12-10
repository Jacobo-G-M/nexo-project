import { lazy, Suspense, useEffect, useState } from "react";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";
import { EquipoProvider } from "./context/EquipoContext";
import { useEquipo } from "./context/equipoContexto";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { EstadoCatalogo } from "./EstadoCatalogo";
import {
  calcularPotenciaEquipo,
  cargarMotorPotencia,
  mediaFallbackJS,
  type MotorPotencia,
} from "./potenciaWasm";

const DetalleMision = lazy(() => import("./DetalleMision"));

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1";

type PropsCatalogo = {
  url: string;
};

function VistaCatalogo({ url }: PropsCatalogo) {
  const { carga, heroes, misiones, error, reintentar } = useCatalogo(url);
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [mostrarDetalleMision, setMostrarDetalleMision] = useState(false);
  const roles = [...new Set(heroes.map((h) => h.rol))];

  const [nombre, setNombre] = useState(
    () => new URLSearchParams(window.location.search).get("nombre") ?? ""
  );
  const [rol, setRol] = useState(
    () => new URLSearchParams(window.location.search).get("rol") ?? ""
  );

  const { ids, dispatch } = useEquipo();

  const equipo = heroes.filter((h) => ids.includes(h.id));

  const visibles = filtrarHeroes(heroes, nombre).filter(
    (h) => !rol || h.rol.toLocaleLowerCase() === rol.toLocaleLowerCase()
  );
  const consulta = serializarFiltros(nombre, rol);
  const enlace = `${window.location.pathname}?${consulta}`;

  const creditosEquipo = sumarCreditos(...equipo.map((h) => h.coste));
  const etiqueta = etiquetaMision(misiones[0]);

  function manejarEleccion(id: number) {
    const encontrado = heroes.find((h) => h.id === id) ?? null;
    setSeleccionado(encontrado);
  }

  const onReclutar = (heroe: Heroe) => {
    setSeleccionado(heroe);
    dispatch({ tipo: "añadir", id: heroe.id });
  };

  const onRetirar = (heroe: Heroe) => {
    dispatch({ tipo: "retirar", id: heroe.id });
  };

  return (
    <section aria-label="Catálogo de héroes">
      <VistaFormacion heroes={heroes} />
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
        <button type="button" className="boton-primario" onClick={reintentar}>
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

      {ids.length >= 4 && (
        <p role="status">Equipo completo: máximo 4 integrantes.</p>
      )}

      {seleccionado && (
        <p role="status">
          Héroe elegido: <strong>{seleccionado.nombre}</strong> (
          {seleccionado.rol})
        </p>
      )}

      <EstadoCatalogo
        estado={carga.estado}
        heroes={visibles}
        error={error}
        onReintentar={reintentar}
        onSeleccionar={manejarEleccion}
      />

      {carga.estado === "listo" && (
        <>
          <label htmlFor="filtro-nombre-heroe">
            Buscar nombre de héroe:{" "}
            <input
              id="filtro-nombre-heroe"
              type="search"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Bruma"
            />
          </label>
          <label htmlFor="filtro-rol-heroe">
            Buscar rol de héroe:{" "}
            <select
              id="filtro-rol-heroe"
              value={rol}
              onChange={(e) => setRol(e.target.value)}
            >
              <option value="">Todos</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <a href={enlace}>Compartir filtros</a>
          <h2>{visibles.length} héroes disponibles</h2>
        </>
      )}

      {carga.estado === "listo" && visibles.length > 0 && (
        <div className="catalogo">
          {visibles.map((heroe) => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={onReclutar}
              onRetirar={onRetirar}
              enEquipo={ids.includes(heroe.id)}
              deshabilitado={ids.length >= 4}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function VistaFormacion({ heroes }: { heroes: Heroe[] }) {
  const { ids, dispatch } = useEquipo();
  const [motor, setMotor] = useState<MotorPotencia>({
    media: mediaFallbackJS,
    origen: "js",
  });

  useEffect(() => {
    let cancelado = false;
    cargarMotorPotencia("/potencia.wasm").then((cargado) => {
      if (!cancelado) {
        setMotor(cargado);
      }
    });
    return () => {
      cancelado = true;
    };
  }, []);

  const integrantes = heroes.filter((h) => ids.includes(h.id));
  const resumen = resumirEquipo(integrantes);
  const potencia = calcularPotenciaEquipo(integrantes, motor.media);

  return (
    <section className="superficie" aria-label="Formación del equipo">
      <p>
        Formación: <strong>{integrantes.length}</strong> / 4 · Motor de
        potencia:{" "}
        <strong>
          {motor.origen === "wasm"
            ? "WebAssembly (potencia.wasm)"
            : "Fallback JavaScript"}
        </strong>
      </p>
      {integrantes.length === 0 ? (
        <p>Aún no hay héroes en formación</p>
      ) : (
        <>
          <p>
            Resumen del equipo: {resumen.coste} créditos · {potencia} de
            potencia · Roles: {resumen.roles.join(", ")}
          </p>
          <ul>
            {integrantes.map((h) => (
              <li key={h.id}>
                <strong>{h.nombre}</strong> - <strong>Rol: </strong>
                {h.rol} - <strong>{h.coste}</strong> créditos
                <button
                  type="button"
                  onClick={() => dispatch({ tipo: "retirar", id: h.id })}
                >
                  Retirar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function ContenidoCatalogo() {
  const { ids, dispatch } = useEquipo();
  const [catalogoVisible, setCatalogoVisible] = useState(true);

  return (
    <main>
      <header>
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Central de Héroes</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>

        <div>
          <button
            type="button"
            className="boton-primario"
            onClick={() => setCatalogoVisible((visible) => !visible)}
          >
            {catalogoVisible ? "Ocultar catálogo" : "Mostrar catálogo"}
          </button>{" "}
          {ids.length > 0 && (
            <button type="button" onClick={() => dispatch({ tipo: "vaciar" })}>
              Vaciar equipo
            </button>
          )}
        </div>
      </header>
      {catalogoVisible ? (
        <VistaCatalogo url={API_URL} />
      ) : (
        <p role="status">
          Catálogo desmontado. Si había una carga en curso, fue cancelada.
        </p>
      )}
    </main>
  );
}

export function App() {
  return (
    <EquipoProvider>
      <ContenidoCatalogo />
    </EquipoProvider>
  );
}
