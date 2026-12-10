import { GestorEquipos } from "../../components/GestorEquipos";
import { Pendiente } from "../../components/Pendiente";

// Equipos y asignaciones guardados en la API. Delega la lectura del token en
// memoria, la validación en runtime (interpretarEquipo) y el CRUD a GestorEquipos.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <GestorEquipos />
      <Pendiente pasos={[26]} titulo="Experiencia de carga y errores">
        En el paso 26: refinar la retroalimentación visual de carga y errores.
      </Pendiente>
    </main>
  );
}
