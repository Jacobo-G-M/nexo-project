import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { BriefingMision } from "../../../components/BriefingMision";
import {
  cargarCatalogoServidor,
  extraerHeroes,
  extraerMisiones,
} from "@/lib/catalogoServidor";
import { consultarMision, type MisionGraphQL } from "@/lib/consultas";
import { API_NEXO } from "@/lib/config";
import ui from "../../../components/Interfaz.module.css";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. Carga el catálogo y el briefing
// de la misión por GraphQL en el servidor.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId <= 0) {
    notFound();
  }

  const payload = await cargarCatalogoServidor(API_NEXO);
  const heroes = extraerHeroes(payload);
  const misiones = extraerMisiones(payload);

  let mision: MisionGraphQL | null = null;
  let errorMision: string | null = null;
  try {
    mision = await consultarMision(misionId);
  } catch (err) {
    errorMision =
      err instanceof Error ? err.message : "No se pudo consultar la misión";
  }

  const misionNombre =
    mision?.nombre ?? misiones.find((item) => item.id === misionId)?.nombre;

  return (
    <main className="pagina tema-formacion">
      <Link className={ui.enlaceAcento} href="/">
        ← Volver a la campaña
      </Link>
      <p className={`kicker ${ui.bloque}`}>Cuartel de operaciones</p>
      <h1>Formación · {misionNombre ?? `misión ${id}`}</h1>
      <BriefingMision
        misionId={misionId}
        misionInicial={mision}
        errorInicial={errorMision}
      />
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <Suspense fallback={<p role="status">Cargando filtros…</p>}>
            <FiltrosCatalogo heroes={heroes} />
          </Suspense>
        </section>
        <PanelEquipo
          misionId={misionId}
          misionNombre={misionNombre}
          misiones={misiones}
          heroes={heroes}
        />
      </div>
    </main>
  );
}
