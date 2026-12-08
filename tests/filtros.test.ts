import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { serializarFiltros } from "../packages/dominio/filtros.ts";

describe("Módulo 5 · Formatos de intercambio (serializarFiltros)", () => {
  it("conserva ñ, tildes, espacios y & al decodificar sin romper los parámetros", () => {
    const query = serializarFiltros("Raíz & Ñandú", "Soporte & Control");
    const params = new URLSearchParams(query);

    assert.equal(params.get("nombre"), "Raíz & Ñandú");
    assert.equal(params.get("rol"), "Soporte & Control");
    assert.equal([...params.keys()].length, 2);
  });

  it("incluye las claves nombre y rol con sus valores", () => {
    const query = serializarFiltros("Raíz", "Soporte");
    const params = new URLSearchParams(query);

    assert.equal(params.get("nombre"), "Raíz");
    assert.equal(params.get("rol"), "Soporte");
  });

  it("admite filtros vacíos devolviendo cadena vacía (y no null) al decodificar", () => {
    const query = serializarFiltros("", "");
    const params = new URLSearchParams(query);

    assert.equal(params.get("nombre"), "");
    assert.equal(params.get("rol"), "");
  });

  it("recorta espacios sobrantes al inicio y al final de cada filtro", () => {
    const query = serializarFiltros("  Bruma  ", "  Sigilo  ");
    const params = new URLSearchParams(query);

    assert.equal(params.get("nombre"), "Bruma");
    assert.equal(params.get("rol"), "Sigilo");
  });
});
