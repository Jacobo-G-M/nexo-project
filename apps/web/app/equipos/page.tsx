import { GestorEquipos } from "../../components/GestorEquipos";
import { Pendiente } from "../../components/Pendiente";

// Equipos y asignaciones guardados en la API. Delega la lectura del token en
// memoria y las operaciones CRUD al componente cliente GestorEquipos.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <GestorEquipos />
      <Pendiente pasos={[21, 26]} titulo="Validación de respuesta y estado">
        En pasos siguientes: validar cada equipo recibido con interpretarEquipo
        (paso 21) y refinar la experiencia de carga y errores (paso 26).
      </Pendiente>
    </main>
  );
}
