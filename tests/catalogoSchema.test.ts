import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { esObjeto } from "../packages/dominio/estado.ts";
import { validarCatalogo } from "../packages/dominio/catalogoSchema.ts";
import { catalogoConCosteTexto } from "../packages/dominio/fixtures/catalogoInvalido.ts";

describe("Módulo 3 · TypeScript profundizado (EstadoCarga y Zod)", () => {
  it("esObjeto distingue objetos válidos de null y primitivos", () => {
    assert.equal(esObjeto({ heroes: [] }), true);
    assert.equal(esObjeto(null), false);
    assert.equal(esObjeto("texto"), false);
    assert.equal(esObjeto(42), false);
  });

  it("validarCatalogo acepta un catálogo válido con id, nombre, rol, coste y estadísticas", () => {
    const heroes = validarCatalogo({
      heroes: [
        {
          id: 1,
          nombre: "Voltaria",
          rol: "Vanguardia",
          coste: 18,
          fuerza: 45,
          inteligencia: 50,
          velocidad: 40,
        },
      ],
    });

    assert.equal(heroes.length, 1);
    assert.equal(heroes[0].nombre, "Voltaria");
    assert.equal(heroes[0].coste, 18);
  });

  it("validarCatalogo rechaza el fixture cuando coste es texto", () => {
    assert.throws(
      () => validarCatalogo(catalogoConCosteTexto),
      /Catálogo inválido \(heroes\.0\.coste\)/
    );
  });

  it("validarCatalogo rechaza un payload que no es objeto", () => {
    assert.throws(
      () => validarCatalogo(null),
      /Catálogo inválido: se esperaba un objeto JSON/
    );
  });
});
