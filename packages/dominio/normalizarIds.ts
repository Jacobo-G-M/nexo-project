export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  const vistos = new Set<number>();
  const resultado: number[] = [];

  for (const elemento of valor) {
    if (
      typeof elemento === "number" &&
      Number.isInteger(elemento) &&
      elemento > 0 &&
      !vistos.has(elemento)
    ) {
      vistos.add(elemento);
      resultado.push(elemento);
    }
  }

  return resultado;
}
