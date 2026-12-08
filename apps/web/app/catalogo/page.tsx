import { EnlaceHeroe } from "@/components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
const heroesMuestra = [
  { id: 1, nombre: "test1" },
  { id: 2, nombre: "test2" },
];

export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <ul>
        {heroesMuestra.map((h) => (
          <li key={h.id}>
            <EnlaceHeroe heroe={h} />
          </li>
        ))}
      </ul>
      <FiltrosCatalogo />
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y
        dibuja {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché
        del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
