import { afterEach, describe, expect, it, vi } from "vitest";
import {
  esEquipo,
  interpretarEquipo,
  interpretarListaEquipos,
  type Equipo,
} from "../apps/web/lib/respuestaEquipo";
import { crearEquipo, type ErrorHttp } from "../apps/web/lib/equipos";

const EQUIPO_VALIDO: Equipo = {
  id: 83,
  usuarioId: 5,
  nombre: "Equipo norte",
  integrantes: [1, 2, 3],
  coste: 75,
  potencia: 184,
  roles: ["Vanguardia", "Control", "Soporte"],
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("esEquipo e interpretarEquipo (paso 21)", () => {
  it("acepta un Equipo válido y lo conserva intacto en el resultado discriminado", () => {
    expect(esEquipo(EQUIPO_VALIDO)).toBe(true);
    const resultado = interpretarEquipo(EQUIPO_VALIDO);

    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.equipo).toBe(EQUIPO_VALIDO);
      expect(resultado.equipo.nombre).toBe("Equipo norte");
    }
  });

  it("acepta coste y potencia iguales a 0 (finitos no negativos)", () => {
    const enCero = {
      ...EQUIPO_VALIDO,
      integrantes: [1],
      coste: 0,
      potencia: 0,
      roles: [],
    };
    expect(esEquipo(enCero)).toBe(true);
    expect(interpretarEquipo(enCero)).toEqual({ ok: true, equipo: enCero });
  });

  it("rechaza id como string ('83') devolviendo { ok: false, error: 'Respuesta inválida' }", () => {
    const idString = { ...EQUIPO_VALIDO, id: "83" };
    expect(esEquipo(idString)).toBe(false);
    expect(interpretarEquipo(idString)).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
  });

  it.each([
    ["null", null],
    ["undefined", undefined],
    ["número", 42],
    ["string", "equipo"],
    ["array", [EQUIPO_VALIDO]],
    ["objeto vacío", {}],
  ])("rechaza entrada no válida (%s)", (_caso, entrada) => {
    expect(esEquipo(entrada)).toBe(false);
    expect(interpretarEquipo(entrada)).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
  });

  it.each([
    ["id cero", { ...EQUIPO_VALIDO, id: 0 }],
    ["id decimal", { ...EQUIPO_VALIDO, id: 1.5 }],
    ["usuarioId negativo", { ...EQUIPO_VALIDO, usuarioId: -2 }],
    ["nombre numérico", { ...EQUIPO_VALIDO, nombre: 123 }],
    ["integrantes con string", { ...EQUIPO_VALIDO, integrantes: ["1", "2"] }],
    ["integrantes con cero", { ...EQUIPO_VALIDO, integrantes: [0, 2] }],
    ["integrantes con decimal", { ...EQUIPO_VALIDO, integrantes: [1, 2.3] }],
    ["coste negativo", { ...EQUIPO_VALIDO, coste: -1 }],
    ["coste NaN", { ...EQUIPO_VALIDO, coste: Number.NaN }],
    ["coste Infinity", { ...EQUIPO_VALIDO, coste: Number.POSITIVE_INFINITY }],
    ["potencia negativa", { ...EQUIPO_VALIDO, potencia: -10 }],
    [
      "potencia -Infinity",
      { ...EQUIPO_VALIDO, potencia: Number.NEGATIVE_INFINITY },
    ],
    ["roles con número", { ...EQUIPO_VALIDO, roles: ["Vanguardia", 9] }],
    ["roles string", { ...EQUIPO_VALIDO, roles: "Vanguardia" }],
  ])("rechaza tipos alterados o números no finitos (%s)", (_caso, invalido) => {
    expect(esEquipo(invalido)).toBe(false);
    expect(interpretarEquipo(invalido)).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
  });

  it.each([
    "id",
    "usuarioId",
    "nombre",
    "integrantes",
    "coste",
    "potencia",
    "roles",
  ] as const)("rechaza cuando falta el campo obligatorio %s", (campo) => {
    const copia: Record<string, unknown> = { ...EQUIPO_VALIDO };
    delete copia[campo];
    expect(esEquipo(copia)).toBe(false);
    expect(interpretarEquipo(copia)).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
  });

  it("interpretarListaEquipos valida listas completas y rechaza si un elemento es inválido", () => {
    expect(interpretarListaEquipos([EQUIPO_VALIDO])).toEqual({
      ok: true,
      equipos: [EQUIPO_VALIDO],
    });
    expect(
      interpretarListaEquipos([EQUIPO_VALIDO, { ...EQUIPO_VALIDO, id: "99" }])
    ).toEqual({ ok: false, error: "Respuesta inválida" });
    expect(interpretarListaEquipos({ results: [EQUIPO_VALIDO] })).toEqual({
      ok: false,
      error: "Respuesta inválida",
    });
  });

  it("crearEquipo rechaza con Respuesta inválida (sin status) cuando la API responde 201 con esquema alterado", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ...EQUIPO_VALIDO, id: "83" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      })
    );

    let capturado: ErrorHttp | undefined;
    try {
      await crearEquipo("tok_demo", {
        nombre: "Equipo norte",
        integrantes: [1, 2, 3],
      });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Respuesta inválida");
    expect(capturado?.status).toBeUndefined();
  });
});
