import { Pendiente } from "./Pendiente";

// Búsqueda por nombre y filtro por rol. Es un componente cliente: agrega "use client"
// cuando uses estado. Los filtros se guardan en la URL para poder compartirlos.
export function FiltrosCatalogo() {
  return (
    <Pendiente pasos={[4, 11]} titulo="Búsqueda y filtros">
      Usa filtrarHeroes (paso 4) sobre los héroes recibidos y serializarFiltros (paso 11) para
      escribir nombre y rol en la URL. Al abrir un enlace compartido, lee los filtros con
      useSearchParams.
    </Pendiente>
  );
}
