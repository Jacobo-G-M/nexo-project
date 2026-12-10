import { useSignals } from "@preact/signals-react/runtime";
import { crearPresupuesto } from "./presupuesto";
import "./App.css";

type Candidato = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
};

const LIMITE_MISION = 100;

const CANDIDATOS: Candidato[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18 },
  { id: 2, nombre: "Órbita", rol: "Control", coste: 25 },
  { id: 3, nombre: "Cobalto", rol: "Soporte", coste: 32 },
  { id: 4, nombre: "Bruma", rol: "Vanguardia", coste: 30 },
];

// Instancia creada fuera del componente; disponible.value se actualiza sin useEffect ni Context.
const presupuestoMision = crearPresupuesto(LIMITE_MISION);

function PanelSaldo() {
  useSignals();
  const disponible = presupuestoMision.disponible.value;
  const excedido = disponible < 0;

  return (
    <section aria-label="Saldo del presupuesto">
      <h2>Presupuesto disponible: {disponible} créditos</h2>
      <p>
        Límite: {LIMITE_MISION} · Gastado:{" "}
        {LIMITE_MISION - presupuestoMision.disponible.value}
      </p>
      {excedido && (
        <p role="alert">El coste del equipo supera el límite de la misión.</p>
      )}
    </section>
  );
}

function ListaCostes() {
  useSignals();
  const costes = presupuestoMision.costes.value;

  return (
    <section aria-label="Costes reclutados">
      <h2>Escuadrón actual ({costes.length})</h2>
      {costes.length === 0 ? (
        <p>Aún no has reclutado ningún héroe.</p>
      ) : (
        <ol>
          {costes.map((coste, indice) => (
            <li key={`${indice}-${coste}`}>
              <span>
                Puesto {indice + 1}: {coste} créditos
              </span>{" "}
              <button
                type="button"
                onClick={() => presupuestoMision.retirar(indice)}
              >
                Retirar
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function App() {
  useSignals();

  return (
    <main>
      <p>Módulo 4 · Laboratorio de reactividad y signals</p>
      <h1>Presupuesto reactivo con Signals</h1>

      <PanelSaldo />

      <section aria-label="Héroes para reclutar">
        <h2>Reclutar héroes</h2>
        <ul>
          {CANDIDATOS.map((heroe) => (
            <li key={heroe.id}>
              <strong>{heroe.nombre}</strong> ({heroe.rol} · {heroe.coste}{" "}
              créditos){" "}
              <button
                type="button"
                onClick={() => presupuestoMision.añadir(heroe.coste)}
              >
                Reclutar (+{heroe.coste})
              </button>
            </li>
          ))}
        </ul>
      </section>

      <ListaCostes />
    </main>
  );
}
