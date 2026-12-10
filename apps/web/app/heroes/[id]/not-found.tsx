import Link from "next/link";
import ui from "../../../components/Interfaz.module.css";

export default function NotFoundPage() {
  return (
    <main className="pagina">
      <section className="superficie">
        <h1>No se encontró este héroe</h1>
        <Link className={ui.enlaceAcento} href="/catalogo">
          ← Volver al catálogo
        </Link>
      </section>
    </main>
  );
}