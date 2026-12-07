export type AccionEquipo =
  | { tipo: "añadir"; id: number }
  | { tipo: "retirar"; id: number }
  | { tipo: "vaciar" };

export function equipoReducer(ids: number[], accion: AccionEquipo): number[] {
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
  }
}
