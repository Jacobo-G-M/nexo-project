"use client";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import { createContext, useContext, useReducer, type ReactNode } from "react";

type AccionEquipo =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

type ValorEquipo = {
  ids: number[];
  despachar: (accion: AccionEquipo) => void;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

// Estado del equipo en formación, compartido por el escenario, las tarjetas y el panel.
// Paso 10: reemplaza useState por useReducer con tu equipoReducer:
//   import { equipoReducer } from "../../../packages/dominio/equipoReducer";
//   const [ids, despachar] = useReducer(equipoReducer, []);
// El Context guarda solo los IDs; los datos de cada héroe vienen del catálogo.
export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return (
    <EquipoContext.Provider value={{ ids, despachar }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo(): ValorEquipo {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
