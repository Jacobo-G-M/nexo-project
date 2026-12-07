import type { Heroe } from "../../../packages/dominio/tipos";
import { Pendiente } from "./Pendiente";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe }: Props) {
  return (
    <Pendiente pasos={[2, 15, 36]} titulo={`Tarjeta de ${heroe.nombre}`}>
      Lleva aquí tu TarjetaHeroe del laboratorio (paso 2): retrato del atlas, rol, coste,
      estadísticas y botón Reclutar que despacha {"{ tipo: \"añadir\", id }"} al EquipoContext.
      El nombre enlaza al expediente con EnlaceHeroe (paso 15). Los estilos van en
      TarjetaHeroe.module.css (paso 36).
    </Pendiente>
  );
}
