"use client";

import { useEquipo } from "../context/equipo";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">Misión {misionId} · {ids.length} de 4 héroes</p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno.
        El reducer del paso 10 impide repetidos y un quinto integrante.
      </Pendiente>
      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos con la misión.
        El nombre del equipo y los integrantes se validan con el formulario del paso 20.
      </Pendiente>
      <Pendiente pasos={[17, 18, 21, 22]} titulo="Guardar y asignar">
        Con la sesión activa: crearEquipo (paso 17 o 18), valida la respuesta con interpretarEquipo
        (paso 21) y asigna el equipo a la misión con asignarEquipo por GraphQL (paso 22) o con
        crearAsignacion. Muestra los errores de la API (400, 401, 409) junto al botón.
      </Pendiente>
    </aside>
  );
}
