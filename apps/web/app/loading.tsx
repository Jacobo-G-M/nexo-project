import ui from "../components/Interfaz.module.css";

export default function Cargando() {
  return (
    <main className="pagina">
      <p className={ui.textoSuave} role="status">
        Preparando…
      </p>
    </main>
  );
}