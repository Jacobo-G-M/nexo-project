import { Pendiente } from "../../components/Pendiente";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default function Coordinacion() {
  return (
    <main className="pagina">
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <Pendiente pasos={[19, 20]} titulo="Formulario de nueva misión">
        Pide nombre, lugar, presupuesto (1 a 1000), objetivo (1 a 400) y roles requeridos sin
        repetir. Envía POST /misiones con el token. Un 201 muestra la misión creada; un 403 muestra
        acceso denegado; un 400 muestra los errores de cada campo.
      </Pendiente>
    </main>
  );
}
