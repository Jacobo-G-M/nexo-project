type Props = {
  nombre: string;
  presupuesto: number;
  creditosEquipo: number;
  integrantes: number;
};

export default function DetalleMision({
  nombre,
  presupuesto,
  creditosEquipo,
  integrantes,
}: Props) {
  const excedePresupuesto = creditosEquipo > presupuesto;

  return (
    <section aria-label="Detalle de la misión">
      <h3>Detalle de misión: {nombre}</h3>
      <p>
        Presupuesto asignado: <strong>{presupuesto}</strong> créditos · Gasto
        actual del equipo ({integrantes}/4): <strong>{creditosEquipo}</strong>{" "}
        créditos.
      </p>
      {excedePresupuesto ? (
        <p role="status">
          El equipo supera el presupuesto actual en {creditosEquipo - presupuesto}{" "}
          créditos.
        </p>
      ) : (
        <p role="status">
          Presupuesto disponible restante: {presupuesto - creditosEquipo}{" "}
          créditos.
        </p>
      )}
    </section>
  );
}
