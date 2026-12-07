import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { etiquetaMision } from "../packages/dominio/etiqueta.ts";

describe("Módulo 3 · JavaScript moderno (etiquetaMision)", () => {
  it("conserva presupuesto 0 gracias a nullish coalescing (??)", () => {
    const resultado = etiquetaMision({
      nombre: "Apagón en el puerto",
      presupuesto: 0,
    });

    assert.deepEqual(resultado, {
      nombre: "Apagón en el puerto",
      presupuesto: 0,
    });
  });

  it("usa valores por defecto cuando no hay misión (undefined)", () => {
    assert.deepEqual(etiquetaMision(), {
      nombre: "Sin misión",
      presupuesto: 100,
    });
  });

  it("usa valores por defecto cuando nombre y presupuesto son null", () => {
    assert.deepEqual(etiquetaMision({ nombre: null, presupuesto: null }), {
      nombre: "Sin misión",
      presupuesto: 100,
    });
  });

  it("conserva cadena vacía y cero sin confundirlos con null/undefined", () => {
    assert.deepEqual(etiquetaMision({ nombre: "", presupuesto: 0 }), {
      nombre: "",
      presupuesto: 0,
    });
  });
});
