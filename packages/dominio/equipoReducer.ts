export type Accion =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(ids: number[], accion: Accion): number[] {
  switch (accion.tipo) {
    case "añadir":
      if (ids.length >= 4 || ids.includes(accion.id)) {
        return ids;
      }
      return [...ids, accion.id];
    case "retirar":
      return ids.filter((id) => id !== accion.id);
    case "vaciar":
      return [];
    default: 
      return ids;
  }
}
