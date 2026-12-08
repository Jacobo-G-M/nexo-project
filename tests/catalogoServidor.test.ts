import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cargarCatalogoServidor,
  extraerHeroes,
} from "../apps/web/lib/catalogoServidor";

const fetchOriginal = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = fetchOriginal;
});

describe("Módulo 4 · Arquitecturas de rendering (cargarCatalogoServidor)", () => {
  it("consulta GET {api}/catalogo con cache: 'no-store' y devuelve el JSON recibido", async () => {
    const payload = {
      heroes: [{ id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18 }],
    };
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const resultado = await cargarCatalogoServidor(
      "https://docente.test/api/nexo/v2"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "https://docente.test/api/nexo/v2/catalogo",
      { cache: "no-store" }
    );
    expect(resultado).toEqual(payload);
  });

  it("normaliza una o más barras finales en la URL base de la API", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(JSON.stringify({ heroes: [] }), { status: 200 });
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await cargarCatalogoServidor("https://docente.test/api/nexo/v2///");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://docente.test/api/nexo/v2/catalogo",
      { cache: "no-store" }
    );
  });

  it("lanza un Error con propiedad numérica status cuando falla HTTP", async () => {
    globalThis.fetch = vi.fn(async () => {
      return new Response("Bad Request", { status: 400 });
    }) as unknown as typeof fetch;

    let capturado: unknown;
    try {
      await cargarCatalogoServidor("https://docente.test/api/nexo/v2");
    } catch (error) {
      capturado = error;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect((capturado as Error & { status?: number }).status).toBe(400);
  });

  it("propaga el error original cuando falla la red", async () => {
    const errorRed = new TypeError("fetch failed");
    globalThis.fetch = vi.fn(async () => {
      throw errorRed;
    }) as unknown as typeof fetch;

    await expect(
      cargarCatalogoServidor("https://docente.test/api/nexo/v2")
    ).rejects.toThrow("fetch failed");
  });

  it("extraerHeroes valida la estructura del payload y lanza Error si es inválida", () => {
    const heroes = extraerHeroes({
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

    expect(heroes).toHaveLength(1);
    expect(heroes[0].nombre).toBe("Voltaria");
    expect(() => extraerHeroes(null)).toThrow("Formato de respuesta inválido");
    expect(() => extraerHeroes({ heroes: "no-es-array" })).toThrow(
      "Formato de respuesta inválido"
    );
  });
});
