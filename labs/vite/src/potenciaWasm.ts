import type { Heroe } from "../../../packages/dominio/tipos";

export type FuncionMedia = (
  fuerza: number,
  inteligencia: number,
  velocidad: number
) => number;

export type MotorPotencia = {
  media: FuncionMedia;
  origen: "wasm" | "js";
};

export function mediaFallbackJS(
  fuerza: number,
  inteligencia: number,
  velocidad: number
): number {
  return (fuerza + inteligencia + velocidad) / 3;
}

export async function cargarMotorPotencia(
  url = "/potencia.wasm"
): Promise<MotorPotencia> {
  try {
    const respuestaPromise = fetch(url);
    let instancia: WebAssembly.Instance;

    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        const { instance } =
          await WebAssembly.instantiateStreaming(respuestaPromise);
        instancia = instance;
      } catch {
        const respuesta = await respuestaPromise;
        if (!respuesta.ok) {
          throw new Error(`Error HTTP ${respuesta.status}`);
        }
        const bytes = await respuesta.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(bytes);
        instancia = instance;
      }
    } else {
      const respuesta = await respuestaPromise;
      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }
      const bytes = await respuesta.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes);
      instancia = instance;
    }

    const { media } = instancia.exports;
    if (typeof media !== "function") {
      throw new Error("El módulo WebAssembly no exporta media");
    }

    return {
      media: (fuerza, inteligencia, velocidad) =>
        Number((media as FuncionMedia)(fuerza, inteligencia, velocidad)),
      origen: "wasm",
    };
  } catch {
    return { media: mediaFallbackJS, origen: "js" };
  }
}

export function calcularPotenciaEquipo(
  equipo: Heroe[],
  media: FuncionMedia = mediaFallbackJS
): number {
  if (equipo.length === 0) return 0;
  const sumaMedias = equipo.reduce(
    (total, heroe) =>
      total + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad),
    0
  );
  return Math.round(sumaMedias);
}
