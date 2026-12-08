import { describe, expect, it } from "vitest";
import { equipoReducer, type Accion } from "../packages/dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

describe("equipoReducer (pruebas unitarias)", () => {
  it("agrega un elemento nuevo sin mutar el array original", () => {
    const original = Object.freeze([1]) as number[];
    const resultado = equipoReducer(original, { tipo: "añadir", id: 2 });

    expect(resultado).toEqual([1, 2]);
    expect(original).toEqual([1]);
    expect(resultado).not.toBe(original);
  });

  it("no duplica un id que ya existe", () => {
    const original = [1, 2];
    const resultado = equipoReducer(original, { tipo: "añadir", id: 2 });

    expect(resultado).toEqual([1, 2]);
  });

  it("no supera el máximo de cuatro elementos", () => {
    const lleno = [1, 2, 3, 4];
    const resultado = equipoReducer(lleno, { tipo: "añadir", id: 5 });

    expect(resultado).toEqual([1, 2, 3, 4]);
  });

  it("quita un elemento por id sin mutar el array original", () => {
    const original = Object.freeze([1, 2, 3]) as number[];
    const resultado = equipoReducer(original, { tipo: "retirar", id: 2 });

    expect(resultado).toEqual([1, 3]);
    expect(original).toEqual([1, 2, 3]);
  });

  it("limpia todo devolviendo un array vacío sin mutar el original", () => {
    const original = Object.freeze([1, 2]) as number[];
    const resultado = equipoReducer(original, { tipo: "vaciar" });

    expect(resultado).toEqual([]);
    expect(original).toEqual([1, 2]);
  });
});

describe("probarReducer (contrato y detección de errores)", () => {
  it("devuelve true cuando recibe el reducer correcto", () => {
    const pasa = probarReducer((estado, accion) =>
      equipoReducer(estado, accion as Accion)
    );
    expect(pasa).toBe(true);
  });

  it("devuelve false si un reducer permite duplicados", () => {
    const conDuplicados = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) => {
      if (accion.tipo === "añadir" && accion.id !== undefined) {
        return estado.length >= 4 ? estado : [...estado, accion.id];
      }
      return equipoReducer(estado, accion as Accion);
    };

    expect(probarReducer(conDuplicados)).toBe(false);
  });

  it("devuelve false si un reducer muta el array original con push", () => {
    const mutante = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) => {
      if (accion.tipo === "añadir" && accion.id !== undefined) {
        if (estado.length < 4 && !estado.includes(accion.id)) {
          estado.push(accion.id); // ← mutación intencional
        }
        return estado;
      }
      return equipoReducer(estado, accion as Accion);
    };

    expect(probarReducer(mutante)).toBe(false);
  });

  it("devuelve false si un reducer permite un quinto integrante", () => {
    const sinLimite = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) => {
      if (accion.tipo === "añadir" && accion.id !== undefined) {
        return estado.includes(accion.id) ? estado : [...estado, accion.id];
      }
      return equipoReducer(estado, accion as Accion);
    };

    expect(probarReducer(sinLimite)).toBe(false);
  });

  it("devuelve false si un reducer falla al retirar o vaciar", () => {
    const sinRetirar = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) => {
      if (accion.tipo === "retirar") {
        return estado;
      }
      return equipoReducer(estado, accion as Accion);
    };

    const sinVaciar = (
      estado: number[],
      accion: { tipo: string; id?: number }
    ) => {
      if (accion.tipo === "vaciar") {
        return estado;
      }
      return equipoReducer(estado, accion as Accion);
    };

    expect(probarReducer(sinRetirar)).toBe(false);
    expect(probarReducer(sinVaciar)).toBe(false);
  });

  it("devuelve false si un reducer lanza una excepción", () => {
    const queLanza = () => {
      throw new Error("fallo simulado");
    };

    expect(probarReducer(queLanza)).toBe(false);
  });
});
