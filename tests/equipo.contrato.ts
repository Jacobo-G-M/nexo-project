function iguales(a: unknown, b: number[]): boolean {
  return (
    Array.isArray(a) &&
    a.length === b.length &&
    a.every((valor, indice) => valor === b[indice])
  );
}

export function probarReducer(
  reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[]
): boolean {
  try {
    const base = [1];
    const copiaBase = [...base];
    const add = reducer(base, { tipo: "añadir", id: 2 });
    if (!iguales(add, [1, 2]) || !iguales(base, copiaBase)) {
      return false;
    }

    const conDos = [1, 2];
    const trasDuplicado = reducer(conDos, { tipo: "añadir", id: 2 });
    if (!iguales(trasDuplicado, [1, 2]) || !iguales(conDos, [1, 2])) {
      return false;
    }

    const lleno = [1, 2, 3, 4];
    const trasQuinto = reducer(lleno, { tipo: "añadir", id: 5 });
    if (!iguales(trasQuinto, [1, 2, 3, 4]) || !iguales(lleno, [1, 2, 3, 4])) {
      return false;
    }

    const trio = [1, 2, 3];
    const trasRetirar = reducer(trio, { tipo: "retirar", id: 2 });
    if (!iguales(trasRetirar, [1, 3]) || !iguales(trio, [1, 2, 3])) {
      return false;
    }

    const activos = [1, 2];
    const trasVaciar = reducer(activos, { tipo: "vaciar" });
    if (!iguales(trasVaciar, []) || !iguales(activos, [1, 2])) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
