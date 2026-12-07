import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resumirEquipo } from "../packages/dominio/resumir.ts";
import type { Heroe } from "../packages/dominio/tipos.ts";

const equipoMuestra: Heroe[] = [
  {
    id: 1,
    nombre: "Voltaria",
    rol: "Vanguardia",
    coste: 18,
    fuerza: 45,
    inteligencia: 50,
    velocidad: 40,
  },
  {
    id: 2,
    nombre: "Bruma",
    rol: "Sigilo",
    coste: 22,
    fuerza: 35,
    inteligencia: 60,
    velocidad: 70,
  },
  {
    id: 3,
    nombre: "Tectón",
    rol: "Vanguardia",
    coste: 34,
    fuerza: 90,
    inteligencia: 62,
    velocidad: 100,
  },
];

describe("Módulo 3 · Recorrer arrays y objetos (resumirEquipo)", () => {
  it("devuelve ceros y roles vacíos cuando el equipo está vacío", () => {
    assert.deepEqual(resumirEquipo([]), { coste: 0, potencia: 0, roles: [] });
  });

  it("suma coste, calcula potencia redondeada y elimina roles repetidos", () => {
    const congelado = Object.freeze([...equipoMuestra]) as Heroe[];
    const resumen = resumirEquipo(congelado);

    assert.equal(resumen.coste, 74);
    assert.equal(resumen.potencia, Math.round((135 + 165 + 252) / 3));
    assert.deepEqual(resumen.roles, ["Vanguardia", "Sigilo"]);
  });

  it("calcula correctamente el resumen de un solo héroe con redondeo", () => {
    const resumen = resumirEquipo([
      {
        id: 10,
        nombre: "Eco",
        rol: "Soporte",
        coste: 15,
        fuerza: 10,
        inteligencia: 10,
        velocidad: 11,
      },
    ]);

    assert.deepEqual(resumen, {
      coste: 15,
      potencia: 10,
      roles: ["Soporte"],
    });
  });
});
