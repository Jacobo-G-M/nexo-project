import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { equipoReducer } from "../packages/dominio/equipoReducer.ts";

describe("Módulo 4 · Hooks desde cero (equipoReducer)", () => {
  it("añade un id sin mutar el estado previo", () => {
    const inicial = Object.freeze([1]) as number[];
    const siguiente = equipoReducer(inicial, { tipo: "añadir", id: 2 });

    assert.deepEqual(siguiente, [1, 2]);
    assert.deepEqual(inicial, [1]);
    assert.notEqual(siguiente, inicial);
  });

  it("ignora duplicados y respeta el límite máximo de 4 integrantes", () => {
    const conDuplicado = equipoReducer([1, 2], { tipo: "añadir", id: 2 });
    assert.deepEqual(conDuplicado, [1, 2]);

    const lleno = [1, 2, 3, 4];
    const intentoQuinto = equipoReducer(lleno, { tipo: "añadir", id: 5 });
    assert.deepEqual(intentoQuinto, [1, 2, 3, 4]);
    assert.equal(intentoQuinto, lleno);
  });

  it("retira un integrante por id sin mutar el estado previo", () => {
    const inicial = Object.freeze([1, 2, 3]) as number[];
    const siguiente = equipoReducer(inicial, { tipo: "retirar", id: 2 });

    assert.deepEqual(siguiente, [1, 3]);
    assert.deepEqual(inicial, [1, 2, 3]);
  });

  it("vacía el equipo devolviendo un arreglo vacío", () => {
    assert.deepEqual(equipoReducer([1, 2, 3], { tipo: "vaciar" }), []);
  });
});
