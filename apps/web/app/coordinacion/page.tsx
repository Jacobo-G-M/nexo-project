import { FormularioMision } from "../../components/FormularioMision";
import { Pendiente } from "../../components/Pendiente";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default function Coordinacion() {
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <FormularioMision />
      <Pendiente pasos={[20]} titulo="Validación por campo">
        En el paso 20: añadir validación detallada por campo y mensajes
        específicos para errores 400.
      </Pendiente>
    </main>
  );
}
