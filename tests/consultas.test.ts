import { afterEach, describe, expect, it, vi } from "vitest";
import {
  asignarEquipo,
  consultarMision,
  type ErrorGraphQLHttp,
} from "../apps/web/lib/consultas";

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

describe("cliente GraphQL de NEXO (paso 22)", () => {
  it("consultarMision envía POST /graphql con variable $id: Int! y devuelve data.mision", async () => {
    const misionMock = {
      id: 2,
      nombre: "Tormenta en la torre",
      presupuesto: 120,
      objetivo: 200,
      rolesRequeridos: ["Vanguardia", "Soporte"],
      lugar: { nombre: "Torre Central" },
      heroes: [
        { id: 1, nombre: "Voltaria", rol: "Vanguardia" },
        { id: 3, nombre: "Cobalto", rol: "Soporte" },
      ],
    };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson({ data: { mision: misionMock } }, 200));

    const resultado = await consultarMision(2);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/graphql`);
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({ "Content-Type": "application/json" });

    const body = JSON.parse(String(init?.body)) as {
      query: string;
      variables: { id: number };
    };
    expect(body.variables).toEqual({ id: 2 });
    expect(body.query).toContain("$id: Int!");
    expect(body.query).toContain("mision(id: $id)");
    expect(body.query).toContain("lugar");
    expect(body.query).toContain("heroes");
    expect(resultado).toEqual(misionMock);
  });

  it("asignarEquipo envía mutación POST /graphql con $input: AsignarInput! y Authorization Bearer", async () => {
    const asignacionMock = { id: 15, equipoId: 83, misionId: 2 };

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        respuestaJson({ data: { asignarEquipo: asignacionMock } }, 200)
      );

    const resultado = await asignarEquipo("tok_graphql_123", {
      equipoId: 83,
      misionId: 2,
    });

    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/graphql`);
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer tok_graphql_123",
    });

    const body = JSON.parse(String(init?.body)) as {
      query: string;
      variables: { input: { equipoId: number; misionId: number } };
    };
    expect(body.variables).toEqual({ input: { equipoId: 83, misionId: 2 } });
    expect(body.query).toContain("mutation");
    expect(body.query).toContain("$input: AsignarInput!");
    expect(body.query).toContain("asignarEquipo(input: $input)");
    expect(resultado).toEqual(asignacionMock);
  });

  it("rechaza con Error incluso cuando HTTP es 200 si viene errors en el JSON GraphQL", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        {
          data: null,
          errors: [{ message: "Sin permiso" }],
        },
        200
      )
    );

    await expect(
      asignarEquipo("tok_sin_permiso", { equipoId: 83, misionId: 2 })
    ).rejects.toThrow("Sin permiso");
  });

  it("rechaza con Error y status numérico ante HTTP fallido (401/500)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson({ errors: [{ message: "Inicia sesión" }] }, 401)
    );

    let capturado: ErrorGraphQLHttp | undefined;
    try {
      await asignarEquipo("", { equipoId: 83, misionId: 2 });
    } catch (err) {
      capturado = err as ErrorGraphQLHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.status).toBe(401);
    expect(capturado?.message).toBe("Inicia sesión");
  });

  it("propaga el Error de red sin status cuando fetch falla", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    let capturado: ErrorGraphQLHttp | undefined;
    try {
      await consultarMision(1);
    } catch (err) {
      capturado = err as ErrorGraphQLHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Failed to fetch");
    expect(capturado?.status).toBeUndefined();
  });

  it("rechaza con Respuesta inválida si HTTP 200 no trae data", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(respuestaJson({}, 200));

    await expect(consultarMision(1)).rejects.toThrow("Respuesta inválida");
  });
});
