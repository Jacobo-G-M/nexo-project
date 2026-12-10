import { FormularioAcceso } from "../../components/FormularioAcceso";

// Registro e inicio de sesión contra la API docente con validación por campo.
export default function Ingresar() {
  return (
    <main className="pagina">
      <p className="kicker">Acceso a la central</p>
      <h1>Ingresar</h1>
      <FormularioAcceso />
    </main>
  );
}
