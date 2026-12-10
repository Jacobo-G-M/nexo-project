import { Suspense } from "react";
import { CatalogoPaginado } from "../../components/CatalogoPaginado";
import { obtenerHeroes } from "@/lib/catalogo";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ pagina?: string }>;
};

// Catálogo paginado. Componente de servidor: consulta la página inicial mediante
// obtenerHeroes(pagina) (GET /heroes?pagina=N) y pasa el resultado al cliente.
export default async function Catalogo({ searchParams }: Props) {
  const parametros = await searchParams;
  const paginaParam = Number(parametros.pagina ?? "1");
  const paginaInicial =
    Number.isInteger(paginaParam) && paginaParam > 0 ? paginaParam : 1;

  const datosIniciales = await obtenerHeroes(paginaInicial);

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <Suspense fallback={<p role="status">Cargando catálogo…</p>}>
        <CatalogoPaginado
          paginaInicial={paginaInicial}
          datosIniciales={datosIniciales}
        />
      </Suspense>
    </main>
  );
}
