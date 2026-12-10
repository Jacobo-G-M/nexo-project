import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { filtrarHeroes } from "../packages/dominio/filtrar.ts";
import type { Heroe } from "../packages/dominio/tipos.ts";

const heroesBase: Heroe[] = [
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
];

describe("Módulo 3 · Funciones flecha y anónimas (filtrarHeroes)", () => {
  it("filtra sin distinguir mayúsculas ni minúsculas", () => {
    const resultado = filtrarHeroes(heroesBase, "BRUMA");
    assert.equal(resultado.length, 1);
    assert.equal(resultado[0].nombre, "Bruma");
  });

  it("ignora espacios al inicio y al final del texto de búsqueda", () => {
    const resultado = filtrarHeroes(heroesBase, "  vol  ");
    assert.equal(resultado.length, 1);
    assert.equal(resultado[0].nombre, "Voltaria");
  });

  it("devuelve una copia con todos los héroes cuando el texto está vacío o solo tiene espacios", () => {
    const congelados = Object.freeze([...heroesBase]) as Heroe[];
    const resultado = filtrarHeroes(congelados, "   ");
    assert.equal(resultado.length, 2);
    assert.notEqual(resultado, congelados);
  });

  it("devuelve arreglo vacío cuando ningún héroe coincide", () => {
    const resultado = filtrarHeroes(heroesBase, "inexistente");
    assert.deepEqual(resultado, []);
  });

  it("filtra opcionalmente por rol solo o combinado con nombre", () => {
    const soloRol = filtrarHeroes(heroesBase, "", "sigilo");
    assert.equal(soloRol.length, 1);
    assert.equal(soloRol[0].nombre, "Bruma");

    const combinado = filtrarHeroes(heroesBase, "vol", "Vanguardia");
    assert.equal(combinado.length, 1);
    assert.equal(combinado[0].nombre, "Voltaria");

    const sinCoincidencia = filtrarHeroes(heroesBase, "vol", "Sigilo");
    assert.deepEqual(sinCoincidencia, []);
  });
});
