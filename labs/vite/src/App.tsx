import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

export function App() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError("");

    fetch(
      (import.meta.env.VITE_API_URL ||
        "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo",
      { signal: controller.signal }
    )
      .then((r) => {
        if (!r.ok) throw new Error("No pudimos cargar los héroes");
        return r.json();
      })
      .then((datos) => {
        if (!Array.isArray(datos.heroes)) throw new Error("Catálogo inválido");
        setHeroes(datos.heroes);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(String(e));
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [intento]);

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO · Central de Héroes</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>

      {seleccionado && (
        <p role="status">
          Héroe elegido: <strong>{seleccionado.nombre}</strong> ({seleccionado.rol})
        </p>
      )}

      {cargando ? (
        <p role="status">Buscando héroes…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setIntento((n) => n + 1)}>
            Reintentar
          </button>
        </div>
      ) : (
        <>
          <h2>{heroes.length} héroes disponibles</h2>
          <div className="catalogo">
            {heroes.map((heroe) => (
              <TarjetaHeroe
                key={heroe.id}
                heroe={heroe}
                onReclutar={setSeleccionado}
              />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

