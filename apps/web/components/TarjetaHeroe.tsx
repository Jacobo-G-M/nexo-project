"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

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
  const posX =
    heroe.arte && heroe.arte.columnas > 1
      ? (heroe.arte.columna / (heroe.arte.columnas - 1)) * 100
      : 0;
  const posY =
    heroe.arte && heroe.arte.filas > 1
      ? (heroe.arte.fila / (heroe.arte.filas - 1)) * 100
      : 0;

  return (
    <article
      className={`${styles.tarjeta} ${enEquipo ? styles.seleccionada : ""}`}
    >
      {heroe.arte && (
        <div
          className={styles.retrato}
          role="img"
          aria-label={heroe.nombre}
          style={{
            backgroundImage: `url(${heroe.arte.retrato})`,
            backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
            backgroundPosition: `${posX}% ${posY}%`,
          }}
        />
      )}
      <div className={styles.cuerpo}>
        <small className={styles.rol}>{heroe.rol}</small>
        <h3 className={styles.nombre}>
          <EnlaceHeroe heroe={{ id: heroe.id, nombre: heroe.nombre }} />
        </h3>
        <p className={styles.coste}>{heroe.coste} créditos</p>
        {enEquipo && onRetirar ? (
          <button
            type="button"
            className={styles.botonSecundario}
            onClick={() => onRetirar(heroe)}
          >
            Retirar
          </button>
        ) : (
          <button
            type="button"
            className="boton-primario"
            disabled={enEquipo || deshabilitado}
            onClick={() => onReclutar(heroe)}
          >
            {enEquipo ? "En equipo" : "Reclutar"}
          </button>
        )}
      </div>
    </article>
  );
}
