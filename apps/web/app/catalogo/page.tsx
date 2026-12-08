import { Suspense } from "react";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import {
  cargarCatalogoServidor,
  extraerHeroes,
} from "@/lib/catalogoServidor";
import { API_NEXO } from "@/lib/config";

// Catálogo completo. Componente de servidor: carga los datos con cache: "no-store"
// y pasa los héroes a un componente cliente que filtra.
export default async function Catalogo() {
  const payload = await cargarCatalogoServidor(API_NEXO);
  const heroes = extraerHeroes(payload);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <Suspense fallback={<p role="status">Cargando filtros…</p>}>
        <FiltrosCatalogo heroes={heroes} />
      </Suspense>
    </main>
  );
}
