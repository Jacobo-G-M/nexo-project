import { Pendiente } from "../../components/Pendiente";

// Registro e inicio de sesión contra la API docente.
export default function Ingresar() {
  return (
    <main className="pagina">
      <h1>Ingresar</h1>
      <Pendiente pasos={[19, 20]} titulo="Formulario de acceso">
        Formulario con alias y clave, con etiquetas visibles y errores junto a cada campo (paso 20).
        Llama a iniciarSesion o registrarUsuario (paso 19), guarda la respuesta con guardarSesion
        de useSesion() y redirige a la campaña. Muestra «Ingresando…» mientras espera.
      </Pendiente>
    </main>
  );
}
