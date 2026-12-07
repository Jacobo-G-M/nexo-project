import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reclutar, sumarCreditos } from "../packages/dominio/reclutar.ts";
import type { Heroe } from "../packages/dominio/tipos.ts";

const crearHeroe = (id: number, nombre: string, coste: number): Heroe => ({
  id,
  nombre,
  rol: "Vanguardia",
  coste,
  fuerza: 50,
  inteligencia: 50,
  velocidad: 50,
});

const h1 = crearHeroe(1, "Voltaria", 18);
const h2 = crearHeroe(2, "Bruma", 22);
const h3 = crearHeroe(3, "Tectón", 35);
const h4 = crearHeroe(4, "Eco", 20);
const h5 = crearHeroe(5, "Pulso", 25);

describe("Módulo 3 · Spread y rest (reclutar y sumarCreditos)", () => {
  it("añade un héroe nuevo usando spread sin mutar el equipo original", () => {
    const equipoOriginal = Object.freeze([h1]) as Heroe[];
    const siguiente = reclutar(equipoOriginal, h2);

    assert.equal(siguiente.length, 2);
    assert.equal(equipoOriginal.length, 1);
    assert.notEqual(siguiente, equipoOriginal);
    assert.equal(siguiente[1].id, 2);
  });

  it("no duplica un héroe que ya está en el equipo", () => {
    const equipo = [h1, h2];
    const resultado = reclutar(equipo, h2);

    assert.equal(resultado.length, 2);
    assert.equal(resultado, equipo);
  });

  it("no supera el máximo de cuatro integrantes", () => {
    const equipoLleno = [h1, h2, h3, h4];
    const resultado = reclutar(equipoLleno, h5);

    assert.equal(resultado.length, 4);
    assert.equal(resultado, equipoLleno);
  });

  it("sumarCreditos acumula una cantidad variable de costes mediante rest", () => {
    assert.equal(sumarCreditos(), 0);
    assert.equal(sumarCreditos(18), 18);
    assert.equal(sumarCreditos(18, 22, 35), 75);
  });
});
