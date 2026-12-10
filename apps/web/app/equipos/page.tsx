import type { Heroe } from "../../../../packages/dominio/tipos";
import { GestorEquipos } from "../../components/GestorEquipos";
import {
  cargarCatalogoServidor,
  extraerHeroes,
  extraerMisiones,
  type MisionCatalogo,
} from "@/lib/catalogoServidor";
import { API_NEXO } from "@/lib/config";

export const dynamic = "force-dynamic";

// Equipos y asignaciones guardados en la API. Carga nombres de héroes y misiones
// desde el catálogo público para mostrar etiquetas legibles en la interfaz.
export default async function MisEquipos() {
  let heroes: Heroe[] = [];
  let misiones: MisionCatalogo[] = [];

  try {
    const payload = await cargarCatalogoServidor(API_NEXO);
    heroes = extraerHeroes(payload);
    misiones = extraerMisiones(payload);
  } catch {
    // Si el catálogo público falla temporalmente, GestorEquipos sigue funcionando.
  }

  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <GestorEquipos heroes={heroes} misiones={misiones} />
    </main>
  );
}
