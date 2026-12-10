import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  revisarEntrega,
  type Evidencia,
} from "../packages/dominio/revisarEntrega";
import { EVIDENCIAS_ENTREGA } from "../scripts/auditarEntrega";

function crearEvidenciasCompletas(): Evidencia[] {
  return Array.from({ length: 29 }, (_, idx) => {
    const paso = idx + 1;
    return {
      paso,
      ruta: `src/paso-${paso}.ts`,
      simbolo: `simbolo${paso}`,
      prueba: `npx vitest run paso-${paso}`,
    };
  });
}

describe("revisarEntrega (paso 29)", () => {
  it("devuelve lista true y faltantes [] cuando las 29 evidencias están completas sin duplicados", () => {
    const completas = crearEvidenciasCompletas();
    expect(revisarEntrega(completas)).toEqual({ lista: true, faltantes: [] });
  });

  it("detecta un único paso ausente (ej. paso 19)", () => {
    const sin19 = crearEvidenciasCompletas().filter((e) => e.paso !== 19);
    expect(revisarEntrega(sin19)).toEqual({ lista: false, faltantes: [19] });
  });

  it("detecta campos vacíos o solo espacios tras recortar", () => {
    const lista = crearEvidenciasCompletas();
    lista[2] = { ...lista[2], ruta: "   " };
    lista[9] = { ...lista[9], simbolo: "" };
    lista[24] = { ...lista[24], prueba: "\t\n " };

    expect(revisarEntrega(lista)).toEqual({
      lista: false,
      faltantes: [3, 10, 25],
    });
  });

  it("marca un paso duplicado como pendiente aunque ambos registros tengan contenido", () => {
    const lista = crearEvidenciasCompletas();
    lista.push({
      paso: 7,
      ruta: "packages/dominio/etiqueta.ts",
      simbolo: "etiquetaMision",
      prueba: "vitest",
    });

    expect(revisarEntrega(lista)).toEqual({ lista: false, faltantes: [7] });
  });

  it("ignora números fuera de 1-29 y devuelve faltantes ordenados ascendentemente", () => {
    const desordenadas = crearEvidenciasCompletas()
      .reverse()
      .filter((e) => e.paso !== 22 && e.paso !== 4);

    desordenadas.push(
      { paso: 0, ruta: "a", simbolo: "b", prueba: "c" },
      { paso: -3, ruta: "a", simbolo: "b", prueba: "c" },
      { paso: 30, ruta: "a", simbolo: "b", prueba: "c" },
      { paso: 1.5, ruta: "a", simbolo: "b", prueba: "c" }
    );

    expect(revisarEntrega(desordenadas)).toEqual({
      lista: false,
      faltantes: [4, 22],
    });
  });

  it("valida las 29 evidencias reales de EVIDENCIAS_ENTREGA y comprueba que cada ruta existe en disco", async () => {
    expect(revisarEntrega(EVIDENCIAS_ENTREGA)).toEqual({
      lista: true,
      faltantes: [],
    });

    for (const evidencia of EVIDENCIAS_ENTREGA) {
      await expect(
        access(resolve(process.cwd(), evidencia.ruta))
      ).resolves.toBeUndefined();
    }
  });
});
