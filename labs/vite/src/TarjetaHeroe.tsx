import type { Heroe } from "../../../packages/dominio/tipos";

type Props = {
  heroe: Heroe;
  onReclutar: (heroe: Heroe) => void;
};

export function TarjetaHeroe({ heroe, onReclutar }: Props) {
  return (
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
        <h3>{heroe.nombre}</h3>
        <p>{heroe.coste} créditos</p>
        <button type="button" onClick={() => onReclutar(heroe)}>
          Reclutar
        </button>
      </div>
    </article>
  );
}
