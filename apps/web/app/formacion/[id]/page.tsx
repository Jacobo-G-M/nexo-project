import Link from "next/link";
import { Suspense } from "react";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";
import {
  cargarCatalogoServidor,
  extraerHeroes,
} from "@/lib/catalogoServidor";
import { API_NEXO } from "@/lib/config";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const payload = await cargarCatalogoServidor(API_NEXO);
  const heroes = extraerHeroes(payload);

  const { id } = await params;
  const misionId = Number(id);
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <Pendiente pasos={[22, 12]} titulo="Briefing de la misión">
        Consulta la misión con consultarMision(misionId) por GraphQL (paso 22) y muestra nombre,
        lugar, presupuesto, objetivo y roles en un diálogo accesible: foco atrapado, Escape para
        cerrar y foco de vuelta al botón que lo abrió.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <Suspense fallback={<p role="status">Cargando filtros…</p>}>
            <FiltrosCatalogo heroes={heroes} />
          </Suspense>
        </section>
        <PanelEquipo misionId={misionId} heroes={heroes} />
      </div>
    </main>
  );
}
