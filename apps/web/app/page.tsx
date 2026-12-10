import Link from "next/link";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import {
  cargarCatalogoServidor,
  extraerLugares,
  extraerMisiones,
  type MisionCatalogo,
} from "@/lib/catalogoServidor";
import { API_NEXO } from "@/lib/config";
import ui from "../components/Interfaz.module.css";

export const dynamic = "force-dynamic";

// Campaña: portada y misiones cargadas en el servidor desde la API NEXO.
export default async function Campana() {
  let misiones: MisionCatalogo[] = [];
  let lugares: Record<number, string> = {};
  let errorCarga: string | null = null;

  try {
    const payload = await cargarCatalogoServidor(API_NEXO);
    misiones = extraerMisiones(payload);
    lugares = extraerLugares(payload);
  } catch (err) {
    errorCarga =
      err instanceof Error
        ? err.message
        : "No se pudo cargar la campaña desde la API";
  }

  const primeraMisionId = misiones[0]?.id ?? 1;

  return (
    <main className="pagina">
      <section
        className={`superficie ${ui.portada}`}
        aria-labelledby="titulo-portada"
      >
        <p className="kicker">Ciudad Nexo / Sector 07</p>
        <h1 id="titulo-portada">Forma tu escuadrón. Protege la ciudad.</h1>
        <p className={ui.textoSuave}>
          Coordina equipos de hasta cuatro héroes respetando presupuesto,
          potencia objetivo y roles requeridos en cada sector de Ciudad Nexo.
        </p>
        <div className={ui.fila}>
          <Link
            href={`/formacion/${primeraMisionId}`}
            className="boton-primario"
          >
            Iniciar formación
          </Link>
          <Link href="/catalogo" className={ui.enlaceAcento}>
            Explorar catálogo de héroes
          </Link>
        </div>
      </section>

      <section aria-labelledby="titulo-misiones">
        <h2 id="titulo-misiones">Misiones activas</h2>

        {errorCarga && (
          <div className={ui.alerta} role="alert">
            <p>{errorCarga}</p>
            <Link href="/formacion/1" className={ui.enlaceAcento}>
              Ir directamente a la formación de la misión 1
            </Link>
          </div>
        )}

        {!errorCarga && misiones.length === 0 ? (
          <p className={ui.textoSuave} role="status">
            No hay misiones activas en este momento.{" "}
            <Link href="/formacion/1" className={ui.enlaceAcento}>
              Abrir formación de la misión 1
            </Link>
            .
          </p>
        ) : (
          <div className={ui.cuadriculaMisiones}>
            {misiones.map((mision) => {
              const etiqueta = etiquetaMision(mision);
              const lugar =
                typeof mision.lugarId === "number"
                  ? lugares[mision.lugarId]
                  : undefined;

              return (
                <article key={mision.id} className={ui.tarjetaMision}>
                  <p className="kicker">
                    {lugar ?? `Misión #${mision.id}`}
                    {mision.riesgo ? ` · Riesgo ${mision.riesgo}` : ""}
                  </p>
                  <h3>{etiqueta.nombre}</h3>
                  {mision.descripcion ? (
                    <p className={ui.textoSuave}>{mision.descripcion}</p>
                  ) : (
                    <span aria-hidden="true" />
                  )}
                  <p className={ui.textoSuave}>
                    Presupuesto: {etiqueta.presupuesto} créditos · Objetivo:{" "}
                    {mision.objetivo} potencia
                  </p>
                  <div className={ui.chips} aria-label="Roles requeridos">
                    {mision.rolesRequeridos.map((rol) => (
                      <span key={rol} className={ui.chip}>
                        {rol}
                      </span>
                    ))}
                  </div>
                  <Link
                    href={`/formacion/${mision.id}`}
                    className="boton-primario"
                  >
                    Formar equipo
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
