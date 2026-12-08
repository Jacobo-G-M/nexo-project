import { useMemo, useReducer, type ReactNode } from "react";
import { equipoReducer } from "../../../../packages/dominio/equipoReducer";
import { EquipoContext } from "./equipoContexto";

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  const valor = useMemo(() => ({ ids, dispatch }), [ids]);

  return (
    <EquipoContext.Provider value={valor}>{children}</EquipoContext.Provider>
  );
}
