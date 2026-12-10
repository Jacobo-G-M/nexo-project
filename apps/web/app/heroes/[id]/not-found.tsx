import Link from "next/link"

export default function notFoundPage() {
  return (
    <section className="pagina">
      <h1>No se encontró este héroe</h1>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </section>
  )
}