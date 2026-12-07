import { useEffect, useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";

export function App() {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError("");
    fetch((import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo", { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("No pudimos cargar los héroes"); return r.json(); })
      .then(datos => { if (!Array.isArray(datos.heroes)) throw new Error("Catálogo inválido"); setHeroes(datos.heroes); })
      .catch(e => { if (!controller.signal.aborted) setError(String(e)); })
      .finally(() => { if (!controller.signal.aborted) setCargando(false); });
    return () => controller.abort();
  }, [intento]);
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {cargando ? <p role="status">Buscando héroes…</p> : error ? <div role="alert"><p>{error}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div> : <>
      <h2>{heroes.length} héroes disponibles</h2>
      <div className="catalogo">{heroes.map(heroe => <article key={heroe.id}>
        {heroe.arte && <div className="retrato" role="img" aria-label={heroe.nombre} style={{ backgroundImage: "url(" + heroe.arte.retrato + ")", backgroundSize: heroe.arte.columnas * 100 + "% " + heroe.arte.filas * 100 + "%", backgroundPosition: heroe.arte.columna / (heroe.arte.columnas - 1) * 100 + "% " + heroe.arte.fila / (heroe.arte.filas - 1) * 100 + "%" }} />}
        <div className="ficha"><small>{heroe.rol}</small><h3>{heroe.nombre}</h3><p>{heroe.coste} créditos</p></div>
      </article>)}</div>
    </>}
  </main>;
}
