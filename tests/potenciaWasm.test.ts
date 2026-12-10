import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  calcularPotenciaEquipo,
  cargarMotorPotencia,
  mediaFallbackJS,
} from "../labs/vite/src/potenciaWasm";
import type { Heroe } from "../packages/dominio/tipos";

const RUTA_WASM = resolve(process.cwd(), "labs/vite/public/potencia.wasm");

const HEROE_BASE: Heroe = {
  id: 1,
  nombre: "Voltaria",
  rol: "Vanguardia",
  coste: 18,
  fuerza: 60,
  inteligencia: 61,
  velocidad: 61,
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("WebAssembly potencia.wasm y fallback JavaScript (paso 24)", () => {
  it("el binario compilado labs/vite/public/potencia.wasm exporta media sin redondear", async () => {
    const bytes = await readFile(RUTA_WASM);
    const { instance } = await WebAssembly.instantiate(bytes);
    const media = instance.exports.media as (
      f: number,
      i: number,
      v: number
    ) => number;

    expect(typeof media).toBe("function");
    expect(media(60, 61, 61)).toBeCloseTo(60.666666666666664, 12);
    expect(media(0, 0, 0)).toBe(0);
    expect(media(1.5, 2.5, 5)).toBe(3);
  });

  it("cargarMotorPotencia carga el binario real vía WebAssembly.instantiateStreaming", async () => {
    const bytes = await readFile(RUTA_WASM);
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(bytes, {
        status: 200,
        headers: { "Content-Type": "application/wasm" },
      })
    );
    const streamingSpy = vi.spyOn(WebAssembly, "instantiateStreaming");

    const motor = await cargarMotorPotencia("/potencia.wasm");

    expect(fetchSpy).toHaveBeenCalledWith("/potencia.wasm");
    expect(streamingSpy).toHaveBeenCalledTimes(1);
    expect(motor.origen).toBe("wasm");
    expect(motor.media(60, 61, 61)).toBeCloseTo(60.666666666666664, 12);
    expect(motor.media(0, 0, 0)).toBe(0);
  });

  it("cae al fallback JavaScript cuando falla la carga HTTP o de red", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("No encontrado", { status: 404 })
    );

    const motorHttp = await cargarMotorPotencia("/inexistente.wasm");
    expect(motorHttp.origen).toBe("js");
    expect(motorHttp.media(60, 61, 61)).toBeCloseTo(60.666666666666664, 12);

    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    const motorRed = await cargarMotorPotencia("/potencia.wasm");
    expect(motorRed.origen).toBe("js");
    expect(motorRed.media(0, 0, 0)).toBe(0);
  });

  it("redondea solo después de sumar las medias del equipo (evitando error acumulado)", async () => {
    const bytes = await readFile(RUTA_WASM);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(bytes, {
        status: 200,
        headers: { "Content-Type": "application/wasm" },
      })
    );

    const motor = await cargarMotorPotencia("/potencia.wasm");
    const tresHeroes: Heroe[] = [
      { ...HEROE_BASE, id: 1 },
      { ...HEROE_BASE, id: 2 },
      { ...HEROE_BASE, id: 3 },
    ];

    // 3 * (182 / 3) = 182 exacto; si se redondeara por héroe daría 61 * 3 = 183.
    expect(calcularPotenciaEquipo(tresHeroes, motor.media)).toBe(182);
    expect(calcularPotenciaEquipo(tresHeroes, mediaFallbackJS)).toBe(182);
    expect(calcularPotenciaEquipo([], motor.media)).toBe(0);
  });
});
