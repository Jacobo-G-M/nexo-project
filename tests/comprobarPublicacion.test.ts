import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("comprobarPublicacion (paso 28)", () => {
  it("normaliza barras finales y devuelve lista true cuando ambas responden 200", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(new Response('{"ok":true}', { status: 200 }));

    const resultado = await comprobarPublicacion(
      "https://nexo-app.vercel.app///",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/"
    );

    expect(fetchSpy).toHaveBeenNthCalledWith(
      1,
      "https://nexo-app.vercel.app/catalogo"
    );
    expect(fetchSpy).toHaveBeenNthCalledWith(
      2,
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/salud"
    );
    expect(resultado).toEqual({ lista: true, frontend: 200, api: 200 });
  });

  it("devuelve lista false cuando frontend responde 200 y la API responde 503", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }));

    const resultado = await comprobarPublicacion(
      "https://nexo-app.vercel.app",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
    );

    expect(resultado).toEqual({ lista: false, frontend: 200, api: 503 });
  });

  it("devuelve frontend null y conserva api 200 cuando el frontend falla por red", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(new Response('{"ok":true}', { status: 200 }));

    const resultado = await comprobarPublicacion(
      "https://caido.example",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
    );

    expect(resultado).toEqual({ lista: false, frontend: null, api: 200 });
  });

  it("devuelve api null y conserva frontend 200 cuando la API falla por red", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("ok", { status: 200 }))
      .mockRejectedValueOnce(new TypeError("Network error"));

    const resultado = await comprobarPublicacion(
      "https://nexo-app.vercel.app",
      "https://api-caida.example"
    );

    expect(resultado).toEqual({ lista: false, frontend: 200, api: null });
  });

  it("devuelve lista false y conserva el status 404 cuando falta /catalogo", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }))
      .mockResolvedValueOnce(new Response('{"ok":true}', { status: 200 }));

    const resultado = await comprobarPublicacion(
      "https://nexo-app.vercel.app",
      "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2"
    );

    expect(resultado).toEqual({ lista: false, frontend: 404, api: 200 });
  });
});
