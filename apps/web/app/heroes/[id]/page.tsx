import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerHeroe, type ErrorHttp } from "@/lib/catalogo";
import ui from "../../../components/Interfaz.module.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta funciona al abrirla o recargarla directamente.
// Si el id no es válido o la API responde 404, delega en not-found.tsx.
// Otros fallos HTTP o de red suben a app/error.tsx (con botón de reintento).
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) {
    notFound();
  }

  let heroe;
  try {
    heroe = await obtenerHeroe(idNum);
  } catch (err) {
    const errorHttp = err as ErrorHttp;
    if (errorHttp.status === 404) {
      notFound();
    }
    throw err;
  }

  const estadisticas = {
    Fuerza: heroe.fuerza,
    Inteligencia: heroe.inteligencia,
    Velocidad: heroe.velocidad,
  };

  const posX =
    heroe.arte && heroe.arte.columnas > 1
      ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100
      : 0;
  const posY =
    heroe.arte && heroe.arte.filas > 1
      ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100
      : 0;

  return (
    <main className="pagina">
      <Link className={ui.enlaceAcento} href="/catalogo">
        ← Volver al catálogo
      </Link>
      <article className={`superficie ${ui.bloque} ${ui.detalleHeroe}`}>
        {heroe.arte && (
          <div
            className={ui.retratoDetalle}
            role="img"
            aria-label={heroe.nombre}
            style={{
              backgroundImage: `url(${heroe.arte.retrato})`,
              backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
              backgroundPosition: `${posX}% ${posY}%`,
            }}
          />
        )}
        <div className={ui.detalleInfo}>
          <p className="kicker">{heroe.rol}</p>
          <h1>{heroe.nombre}</h1>
          <p className={ui.textoSuave}>{heroe.coste} créditos</p>
          {heroe.poder && <p>Poder: {heroe.poder}</p>}
          {heroe.descripcion && (
            <p className={ui.textoSuave}>{heroe.descripcion}</p>
          )}

          <section aria-label="Estadísticas del héroe">
            <h2>Estadísticas</h2>
            <dl className={ui.estadisticas}>
              {Object.entries(estadisticas).map(([nombre, valor]) => (
                <div key={nombre} className={ui.estadistica}>
                  <dt>{nombre}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </article>
    </main>
  );
}
