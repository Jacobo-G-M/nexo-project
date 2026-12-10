import Link from "next/link";
import { Pendiente } from "../components/Pendiente";

// Campaña: portada y misiones. Es un componente de servidor.
export default function Campana() {
  return (
    <main className="pagina">
      <section aria-labelledby="titulo-portada">
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <Pendiente pasos={[16, 25, 33]} titulo="Portada">
          Agrega la imagen de Ciudad Nexo con next/image (prioridad y tamaños declarados), el texto
          de presentación y un botón con la clase boton-primario hacia la primera misión.
        </Pendiente>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones</h2>
        <Pendiente pasos={[16, 7, 5]} titulo="Tarjetas de misión">
          Carga las misiones en el servidor con cargarCatalogoServidor(API_NEXO) (paso 16) y muestra
          una tarjeta por misión: nombre, presupuesto, objetivo y roles requeridos (pasos 5 y 7).
          Cada tarjeta enlaza a /formacion/[id]. Agrega app/loading.tsx y app/error.tsx con reintento.
        </Pendiente>
        <p>
          Mientras tanto puedes navegar a la <Link href="/formacion/1">formación de la misión 1</Link>.
        </p>
      </section>
    </main>
  );
}
