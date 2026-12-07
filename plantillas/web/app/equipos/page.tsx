import { Pendiente } from "../../components/Pendiente";

// Equipos y asignaciones guardados en la API. Requiere sesión: conviértelo en un
// componente cliente (o usa uno dentro) que lea el token con useSesion().
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <Pendiente pasos={[18, 21, 26]} titulo="Equipos y asignaciones">
        Sin sesión, enlaza a /ingresar. Con sesión, consulta listarEquipos y listarAsignaciones
        (paso 18) y valida cada equipo (paso 21). Permite editar el nombre o los integrantes con
        PATCH o PUT y eliminar con DELETE: un 204 termina sin leer JSON y un 409 pide eliminar
        primero sus asignaciones. Después de cada cambio vuelve a consultar la API.
      </Pendiente>
    </main>
  );
}
