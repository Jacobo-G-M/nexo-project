import { describe, expect, it } from "vitest";
import { normalizarIds } from "../packages/dominio/normalizarIds";

describe("normalizarIds (paso 26)", () => {
  it("convierte [2, '2', 0, -3, 1.5, true, 2, 9] en [2, 9] sin mutar la entrada", () => {
    const entrada = Object.freeze([2, "2", 0, -3, 1.5, true, 2, 9]);
    const resultado = normalizarIds(entrada);

    expect(resultado).toEqual([2, 9]);
    expect(entrada).toEqual([2, "2", 0, -3, 1.5, true, 2, 9]);
  });

  it.each([
    ["null", null],
    ["undefined", undefined],
    ["string", "2,9"],
    ["número", 42],
    ["booleano", true],
    ["objeto", { ids: [2, 9] }],
  ])("devuelve [] cuando la entrada no es un array (%s)", (_caso, entrada) => {
    expect(normalizarIds(entrada)).toEqual([]);
  });

  it("descarta cero, negativos, decimales, NaN, Infinity, strings y booleanos", () => {
    const entrada = [
      0,
      -1,
      -100,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      "1",
      "9",
      true,
      false,
      null,
      undefined,
      {},
      [3],
      7,
    ];

    expect(normalizarIds(entrada)).toEqual([7]);
  });

  it("elimina duplicados conservando el orden de primera aparición", () => {
    expect(normalizarIds([9, 2, 9, 5, 2, 1, 5])).toEqual([9, 2, 5, 1]);
  });

  it("demuestra por qué la propuesta de IA valor.map(Number).filter(Boolean) incumple el contrato", () => {
    const entrada = [2, "2", 0, -3, 1.5, true, 2, 9];
    const propuestaIA = entrada.map(Number).filter(Boolean);

    // La propuesta de IA convierte "2" -> 2 y true -> 1, conserva -3, 1.5 y duplicados.
    expect(propuestaIA).toEqual([2, 2, -3, 1.5, 1, 2, 9]);
    expect(normalizarIds(entrada)).toEqual([2, 9]);
  });
});
