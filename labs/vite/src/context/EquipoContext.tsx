import { createContext, type Dispatch, type ReactNode, useContext, useMemo, useReducer } from 'react';
import { equipoReducer, type Accion } from '../../../../packages/dominio/equipoReducer';

type ValorEquipo = {
  ids: number[],
  dispatch: Dispatch<Accion>
};

const EquipoContext = createContext<ValorEquipo | null>(null);

export function EquipoProvider({ children }: { children: ReactNode }) {
  const [ids, dispatch] = useReducer(equipoReducer, []);
  const valor = useMemo(() => ({ ids, dispatch }), [ids]);

  return (
    <EquipoContext.Provider value={valor}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo(): ValorEquipo {
  const contexto = useContext(EquipoContext);
  if (!contexto) {
    throw new Error("useEquipo debe usarse dentro de <EquipoProvider>");
  }
  return contexto;
}