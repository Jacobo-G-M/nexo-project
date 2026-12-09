import { afterEach, describe, expect, it, vi } from "vitest";
import {
  crearEquipo,
  obtenerHeroe,
  obtenerHeroes,
  type ErrorHttp,
} from "../apps/web/lib/servicios";
import * as catalogoLib from "../apps/web/lib/catalogo";
import * as equiposLib from "../apps/web/lib/equipos";

const BASE = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("servicios HTTP de NEXO (paso 17)", () => {
  it("obtenerHeroes consulta /heroes?pagina=N y conserva count, next, previous y results", async () => {
    const paginaMock = {
      count: 18,
      next: `${BASE}/heroes?pagina=2`,
      previous: null,
      results: [{ id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18 }],
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(paginaMock));

    const resultado = await obtenerHeroes(1);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/heroes?pagina=1`);
    expect(resultado).toEqual(paginaMock);
  });

  it("obtenerHeroes rechaza con Respuesta inválida (sin status) cuando el JSON no tiene forma de página", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson({ heroes: [] })
    );

    let capturado: ErrorHttp | undefined;
    try {
      await obtenerHeroes(1);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Respuesta inválida");
    expect(capturado?.status).toBeUndefined();
  });

  it("obtenerHeroe solicita /heroes/{id} y devuelve el héroe recibido", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson({ id: 37, nombre: "Raíz" }));

    const heroe = await obtenerHeroe(37);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/heroes/37`);
    expect(heroe).toEqual({ id: 37, nombre: "Raíz" });
  });

  it("obtenerHeroe ante 404 conserva error.mensaje de la API, codigo y status numérico", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        {
          error: {
            codigo: "HTTP_404",
            mensaje: "Recurso inexistente",
          },
        },
        404
      )
    );

    let capturado: ErrorHttp | undefined;
    try {
      await obtenerHeroe(9999);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Recurso inexistente");
    expect(capturado?.status).toBe(404);
    expect(capturado?.codigo).toBe("HTTP_404");
  });

  it("crearEquipo envía POST /equipos con Content-Type, Authorization Bearer y body JSON", async () => {
    const creado = {
      id: 12,
      usuarioId: 5,
      nombre: "Escuadrón Nexo",
      integrantes: [1, 2, 3],
      coste: 75,
      potencia: 88,
      roles: ["Vanguardia", "Control", "Soporte"],
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(creado, 201));

    const entrada = { nombre: "Escuadrón Nexo", integrantes: [1, 2, 3] };
    const resultado = await crearEquipo("tok_prueba_123", entrada);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/equipos`);
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer tok_prueba_123",
    });
    expect(init?.body).toBe(JSON.stringify(entrada));
    expect(resultado).toEqual(creado);
  });

  it("crearEquipo ante 401 propaga Error con error.mensaje de la API y status 401", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        {
          error: {
            codigo: "NO_AUTENTICADO",
            mensaje: "Token Bearer inválido o ausente",
          },
        },
        401
      )
    );

    let capturado: ErrorHttp | undefined;
    try {
      await crearEquipo("", { nombre: "Sin sesión", integrantes: [1] });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Token Bearer inválido o ausente");
    expect(capturado?.status).toBe(401);
  });

  it("propaga el Error de red sin propiedad status cuando fetch falla", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    let capturado: ErrorHttp | undefined;
    try {
      await crearEquipo("tok", { nombre: "Sin red", integrantes: [1] });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Failed to fetch");
    expect(capturado?.status).toBeUndefined();
  });

  it("re-exporta los métodos separados en catalogo.ts y equipos.ts", () => {
    expect(catalogoLib.obtenerHeroes).toBe(obtenerHeroes);
    expect(catalogoLib.obtenerHeroe).toBe(obtenerHeroe);
    expect(equiposLib.crearEquipo).toBe(crearEquipo);
  });
});
