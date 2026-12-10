"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { usePathname, useSearchParams } from "next/navigation";
import { useEquipo } from "@/context/equipo";

// Búsqueda por nombre y filtro por rol. Componente cliente que recibe los héroes
// cargados en el servidor y mantiene los filtros compartibles en la URL.
export function FiltrosCatalogo({ heroes = [] }: { heroes?: Heroe[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [nombreFiltro, setNombreFiltro] = useState(
    searchParams.get("nombre") ?? ""
  );
  const [rolFiltro, setRolFiltro] = useState(searchParams.get("rol") ?? "");

  const { ids, despachar } = useEquipo();

  const roles = [...new Set(heroes.map((h) => h.rol))];

  const consulta = serializarFiltros(nombreFiltro, rolFiltro);
  const enlace = `${pathname}?${consulta}`;

  const visibles = filtrarHeroes(heroes, nombreFiltro, rolFiltro);

  const onReclutar = (heroe: Heroe) => {
    despachar({ tipo: "añadir", id: heroe.id });
  };

  const onRetirar = (heroe: Heroe) => {
    despachar({ tipo: "retirar", id: heroe.id });
  };

  return (
    <>
      <label htmlFor="filtro-nombre-heroe">
        Buscar nombre de héroe:{" "}
        <input
          id="filtro-nombre-heroe"
          type="search"
          value={nombreFiltro}
          onChange={(e) => setNombreFiltro(e.target.value)}
          placeholder="Ej. Bruma"
        />
      </label>
      <label htmlFor="filtro-rol-heroe">
        Buscar rol de héroe:{" "}
        <select
          id="filtro-rol-heroe"
          value={rolFiltro}
          onChange={(e) => setRolFiltro(e.target.value)}
        >
          <option value="">Todos</option>
          {roles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </label>

      <a href={enlace}>Compartir filtros</a>
      <h2>{visibles.length} héroes disponibles</h2>
      {visibles.length === 0 ? (
        <p role="status">No hay héroes que coincidan con los filtros actuales.</p>
      ) : (
        visibles.map((heroe) => (
          <TarjetaHeroe
            key={heroe.id}
            heroe={heroe}
            onReclutar={onReclutar}
            onRetirar={onRetirar}
            enEquipo={ids.includes(heroe.id)}
            deshabilitado={ids.length >= 4}
          />
        ))
      )}
    </>
  );
}
