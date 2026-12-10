import { FormularioAcceso } from "../../components/FormularioAcceso";
import { Pendiente } from "../../components/Pendiente";

// Registro e inicio de sesión contra la API docente.
export default function Ingresar() {
  return (
    <main className="pagina">
      <p className="kicker">Acceso a la central</p>
      <h1>Ingresar</h1>
      <FormularioAcceso />
      <Pendiente pasos={[20]} titulo="Validación declarativa de campos">
        En el paso 20: añadir validación por campo antes de enviar con mensajes
        asociados mediante aria-describedby.
      </Pendiente>
    </main>
  );
}
