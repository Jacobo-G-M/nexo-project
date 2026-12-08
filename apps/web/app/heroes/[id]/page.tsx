import Link from "next/link";
import { Pendiente } from "../../../components/Pendiente";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idNum = Number(id)
  if (!Number.isInteger(idNum) || idNum <= 0) {
    notFound()
  }
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <h1>Expediente {id}</h1>
      <Pendiente pasos={[15, 17, 5]} titulo="Datos del héroe">
        Consulta obtenerHeroe(Number(id)) (paso 17). Si el id no es válido o la API responde 404,
        llama a notFound() de next/navigation y crea app/heroes/[id]/not-found.tsx. Muestra
        retrato, rol, coste y las estadísticas recorriendo el objeto (paso 5).
      </Pendiente>
    </main>
  );
}
