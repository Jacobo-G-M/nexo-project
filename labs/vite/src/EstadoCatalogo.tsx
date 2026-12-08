import React from "react";
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};
export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") {
    return <p role="status">Cargando catálogo...</p>;
  }

  if (props.estado === "error") {
    return (
      <div role="alert">
        <p>{props.error ?? "Ocurrió un error al cargar el catálogo."}</p>
        <button type="button" onClick={props.onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (props.heroes.length === 0) {
    return <p role="status">Sin héroes</p>;
  }

  return (
    <ul>
      {props.heroes.map((h) => (
        <li key={h.id}>
          <button type="button" onClick={() => props.onSeleccionar(h.id)}>
            {h.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}
