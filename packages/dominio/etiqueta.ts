export function etiquetaMision(mision?: {
  nombre?: string | null;
  presupuesto?: number | null;
}) {
  return {
    nombre: mision?.nombre ?? "Sin misión",
    presupuesto: mision?.presupuesto ?? 100,
  };
}
