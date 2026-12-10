import { afterEach, describe, expect, it, vi } from "vitest";
import {
  crearCacheCatalogo,
  invalidarCacheCatalogo,
  obtenerPaginaCatalogoCacheada,
  reiniciarCachesCatalogo,
} from "../apps/web/lib/cacheCatalogo";

function diferido<T>() {
  let resolver!: (valor: T) => void;
  let rechazar!: (motivo: unknown) => void;
  const promesa = new Promise<T>((res, rej) => {
    resolver = res;
    rechazar = rej;
  });
  return { promesa, resolver, rechazar };
}

afterEach(() => {
  reiniciarCachesCatalogo();
  vi.restoreAllMocks();
});

describe("crearCacheCatalogo (paso 25)", () => {
  it("deduplica dos lecturas simultáneas ejecutando cargar una sola vez y reutiliza el resultado", async () => {
    const d = diferido<string[]>();
    const cargar = vi.fn(() => d.promesa);
    const cache = crearCacheCatalogo(cargar);

    const p1 = cache.obtener();
    const p2 = cache.obtener();
    expect(cargar).toHaveBeenCalledTimes(1);

    d.resolver(["Voltaria", "Órbita"]);
    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1).toEqual(["Voltaria", "Órbita"]);
    expect(r2).toEqual(["Voltaria", "Órbita"]);

    const r3 = await cache.obtener();
    expect(r3).toEqual(["Voltaria", "Órbita"]);
    expect(cargar).toHaveBeenCalledTimes(1);
  });

  it("invalidar fuerza una nueva carga en la siguiente lectura", async () => {
    let contador = 0;
    const cargar = vi.fn(async () => {
      contador += 1;
      return `v${contador}`;
    });
    const cache = crearCacheCatalogo(cargar);

    expect(await cache.obtener()).toBe("v1");
    expect(await cache.obtener()).toBe("v1");
    expect(cargar).toHaveBeenCalledTimes(1);

    cache.invalidar();
    expect(await cache.obtener()).toBe("v2");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("no almacena errores y permite reintentar en la siguiente llamada", async () => {
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("Fallo temporal"))
      .mockResolvedValueOnce("recuperado");

    const cache = crearCacheCatalogo(cargar);

    await expect(cache.obtener()).rejects.toThrow("Fallo temporal");
    expect(await cache.obtener()).toBe("recuperado");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("si se invalida con una petición pendiente, su resultado tardío no reemplaza la caché nueva", async () => {
    const lenta = diferido<string>();
    const rapida = diferido<string>();
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(lenta.promesa)
      .mockReturnValueOnce(rapida.promesa);

    const cache = crearCacheCatalogo(cargar);

    const primera = cache.obtener();
    cache.invalidar();
    const segunda = cache.obtener();

    rapida.resolver("datos nuevos");
    expect(await segunda).toBe("datos nuevos");

    // La petición anterior resuelve tarde y NO debe sobrescribir la caché nueva.
    lenta.resolver("datos viejos");
    expect(await primera).toBe("datos viejos");
    expect(await cache.obtener()).toBe("datos nuevos");
    expect(cargar).toHaveBeenCalledTimes(2);
  });

  it("si la petición antigua resuelve después de invalidar pero antes que la nueva, no pisa la nueva pendiente", async () => {
    const antigua = diferido<string>();
    const nueva = diferido<string>();
    const cargar = vi
      .fn<() => Promise<string>>()
      .mockReturnValueOnce(antigua.promesa)
      .mockReturnValueOnce(nueva.promesa);

    const cache = crearCacheCatalogo(cargar);

    const p1 = cache.obtener();
    cache.invalidar();
    const p2 = cache.obtener();

    antigua.resolver("viejo");
    await p1;

    // Otra lectura simultánea debe seguir esperando a p2, no a "viejo".
    const p3 = cache.obtener();
    expect(cargar).toHaveBeenCalledTimes(2);

    nueva.resolver("nuevo");
    expect(await Promise.all([p2, p3])).toEqual(["nuevo", "nuevo"]);
    expect(await cache.obtener()).toBe("nuevo");
  });

  it("deduplica peticiones del catálogo público por página y recarga tras invalidarCacheCatalogo", async () => {
    const paginaMock = {
      count: 18,
      next: "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/heroes?pagina=2",
      previous: null,
      results: [{ id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18 }],
    };

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(
      async () =>
        new Response(JSON.stringify(paginaMock), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
    );

    const [a, b] = await Promise.all([
      obtenerPaginaCatalogoCacheada(1),
      obtenerPaginaCatalogoCacheada(1),
    ]);
    expect(a.count).toBe(18);
    expect(b.count).toBe(18);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await obtenerPaginaCatalogoCacheada(1);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    invalidarCacheCatalogo(1);
    await obtenerPaginaCatalogoCacheada(1);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
