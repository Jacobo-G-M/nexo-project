"use client";

import { useState } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { serializarFiltros } from "../../../packages/dominio/filtros";
import { usePathname, useSearchParams } from "next/navigation";
import { useEquipo } from "@/context/equipo";
import ui from "./Interfaz.module.css";

type Props = {
  heroes?: Heroe[];
  onFiltroActivo?: (activo: boolean) => void;
};

// Búsqueda por nombre y filtro por rol. Componente cliente que recibe los héroes
// cargados en el servidor y mantiene los filtros compartibles en la URL.
export function FiltrosCatalogo({ heroes = [], onFiltroActivo }: Props) {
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

  function actualizarNombre(valor: string) {
    setNombreFiltro(valor);
    onFiltroActivo?.(Boolean(valor.trim() || rolFiltro.trim()));
  }

  function actualizarRol(valor: string) {
    setRolFiltro(valor);
    onFiltroActivo?.(Boolean(nombreFiltro.trim() || valor.trim()));
  }

  const onReclutar = (heroe: Heroe) => {
    despachar({ tipo: "añadir", id: heroe.id });
  };

  const onRetirar = (heroe: Heroe) => {
    despachar({ tipo: "retirar", id: heroe.id });
  };

  return (
    <>
      <div className={ui.barraFiltros}>
        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="filtro-nombre-heroe">
            Buscar nombre de héroe
          </label>
          <input
            id="filtro-nombre-heroe"
            className={ui.input}
            type="search"
            value={nombreFiltro}
            onChange={(e) => actualizarNombre(e.target.value)}
            placeholder="Ej. Bruma"
          />
        </div>
        <div className={ui.campo}>
          <label className={ui.etiqueta} htmlFor="filtro-rol-heroe">
            Buscar rol de héroe
          </label>
          <select
            id="filtro-rol-heroe"
            className={ui.input}
            value={rolFiltro}
            onChange={(e) => actualizarRol(e.target.value)}
          >
            <option value="">Todos</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <a className={ui.enlaceAcento} href={enlace}>
          Compartir filtros
        </a>
      </div>

      <h2>
        {visibles.length}{" "}
        {visibles.length === 1 ? "héroe disponible" : "héroes disponibles"}
      </h2>
      {visibles.length === 0 ? (
        <p className={ui.textoSuave} role="status">
          No hay héroes que coincidan con los filtros actuales.
        </p>
      ) : (
        <div className={ui.cuadricula}>
          {visibles.map((heroe) => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={onReclutar}
              onRetirar={onRetirar}
              enEquipo={ids.includes(heroe.id)}
              deshabilitado={ids.length >= 4}
            />
          ))}
        </div>
      )}
    </>
  );
}
