import { GestorEquipos } from "../../components/GestorEquipos";

// Equipos y asignaciones guardados en la API. Delega la lectura del token en
// memoria, la validación en runtime (interpretarEquipo), la importación de
// selecciones (normalizarIds) y el CRUD a GestorEquipos.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <GestorEquipos />
    </main>
  );
}
