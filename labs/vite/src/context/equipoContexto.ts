import { createContext, useContext, type Dispatch } from "react";
import type { Accion } from "../../../../packages/dominio/equipoReducer";

export type ValorEquipo = {
  ids: number[];
  dispatch: Dispatch<Accion>;
};

export const EquipoContext = createContext<ValorEquipo | null>(null);

export function useEquipo(): ValorEquipo {
  const contexto = useContext(EquipoContext);
  if (!contexto) {
    throw new Error("useEquipo debe usarse dentro de <EquipoProvider>");
  }
  return contexto;
}
