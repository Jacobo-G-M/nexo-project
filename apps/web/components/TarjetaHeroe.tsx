"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
  onRetirar?: (heroe: Heroe) => void;
  enEquipo?: boolean;
  deshabilitado?: boolean;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({
  heroe,
  onReclutar,
  onRetirar,
  enEquipo = false,
  deshabilitado = false,
}: Props) {
  return (
    <>
      <article>
        {heroe.arte && (
          <div
            className="retrato"
            role="img"
            aria-label={heroe.nombre}
            style={{
              backgroundImage: "url(" + heroe.arte.retrato + ")",
              backgroundSize:
                heroe.arte.columnas * 100 + "% " + heroe.arte.filas * 100 + "%",
              backgroundPosition:
                (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100 +
                "% " +
                (heroe.arte.fila / (heroe.arte.filas - 1)) * 100 +
                "%",
            }}
          />
        )}
        <div className="ficha">
          <small>{heroe.rol}</small>
          <EnlaceHeroe heroe={{ id: heroe.id, nombre: heroe.nombre }} />
          <p>{heroe.coste} créditos</p>
          {enEquipo && onRetirar ? (
            <button type="button" onClick={() => onRetirar(heroe)}>
              Retirar
            </button>
          ) : (
            <button
              type="button"
              disabled={enEquipo || deshabilitado}
              onClick={() => onReclutar(heroe)}
            >
              {enEquipo ? "En equipo" : "Reclutar"}
            </button>
          )}
        </div>
      </article>
    </>
  );
}
