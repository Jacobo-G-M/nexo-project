export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

function tieneTexto(valor: unknown): boolean {
  return typeof valor === "string" && valor.trim().length > 0;
}

export function revisarEntrega(evidencias: Evidencia[]): {
  lista: boolean;
  faltantes: number[];
} {
  const porPaso = new Map<number, Evidencia[]>();

  for (const evidencia of evidencias) {
    if (
      Number.isInteger(evidencia.paso) &&
      evidencia.paso >= 1 &&
      evidencia.paso <= 29
    ) {
      const existentes = porPaso.get(evidencia.paso) ?? [];
      existentes.push(evidencia);
      porPaso.set(evidencia.paso, existentes);
    }
  }

  const faltantes: number[] = [];

  for (let paso = 1; paso <= 29; paso += 1) {
    const entradas = porPaso.get(paso);
    if (!entradas || entradas.length !== 1) {
      faltantes.push(paso);
      continue;
    }

    const [unica] = entradas;
    if (
      !tieneTexto(unica.ruta) ||
      !tieneTexto(unica.simbolo) ||
      !tieneTexto(unica.prueba)
    ) {
      faltantes.push(paso);
    }
  }

  return {
    lista: faltantes.length === 0,
    faltantes,
  };
}
