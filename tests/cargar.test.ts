import assert from "node:assert/strict";
import { afterEach, describe, it } from "vitest";
import { cargarJSON } from "../packages/dominio/cargar.ts";

const fetchOriginal = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = fetchOriginal;
});

describe("Módulo 3 · Funciones síncronas y asíncronas (cargarJSON)", () => {
  it("devuelve el JSON parseado cuando la respuesta es 200 OK", async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ heroes: [{ id: 1, nombre: "Voltaria" }] }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      )) as typeof fetch;

    const datos = await cargarJSON<{
      heroes: { id: number; nombre: string }[];
    }>("https://ejemplo.local/catalogo");

    assert.equal(datos.heroes.length, 1);
    assert.equal(datos.heroes[0].nombre, "Voltaria");
  });

  it("lanza Error con el código HTTP cuando la respuesta no es ok (404)", async () => {
    globalThis.fetch = (async () =>
      new Response("Not Found", { status: 404 })) as typeof fetch;

    await assert.rejects(
      () => cargarJSON("https://ejemplo.local/inexistente"),
      /Error 404/
    );
  });

  it("propaga AbortSignal y rechaza al cancelar la petición", async () => {
    const controller = new AbortController();

    globalThis.fetch = ((_input: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          reject(new DOMException("La petición fue cancelada", "AbortError"));
        });
      })) as typeof fetch;

    const promesa = cargarJSON(
      "https://ejemplo.local/lento",
      controller.signal
    );
    controller.abort();

    await assert.rejects(() => promesa, { name: "AbortError" });
  });

  it("carga dos recursos independientes en paralelo con Promise.all", async () => {
    const urlsSolicitadas: string[] = [];

    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      urlsSolicitadas.push(url);
      if (url.endsWith("/catalogo")) {
        return new Response(JSON.stringify({ heroes: [{ id: 1 }] }), {
          status: 200,
        });
      }
      return new Response(JSON.stringify({ results: [{ id: 10 }] }), {
        status: 200,
      });
    }) as typeof fetch;

    const [catalogo, misiones] = await Promise.all([
      cargarJSON<{ heroes: { id: number }[] }>(
        "https://ejemplo.local/catalogo"
      ),
      cargarJSON<{ results: { id: number }[] }>(
        "https://ejemplo.local/misiones"
      ),
    ]);

    assert.equal(urlsSolicitadas.length, 2);
    assert.equal(catalogo.heroes[0].id, 1);
    assert.equal(misiones.results[0].id, 10);
  });
});
