import type { Heroe } from "../../../packages/dominio/tipos";

export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const baseUrl = api.replace(/\/+$/, "");
  const respuesta = await fetch(`${baseUrl}/catalogo`, {
    cache: "no-store",
  });

  if (!respuesta.ok) {
    const error = Object.assign(new Error(`Error HTTP ${respuesta.status}`), {
      status: respuesta.status,
    });
    throw error;
  }

  return respuesta.json();
}

export function extraerHeroes(payload: unknown): Heroe[] {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "heroes" in payload &&
    Array.isArray(payload.heroes)
  ) {
    return payload.heroes as Heroe[];
  }
  throw new Error("Formato de respuesta inválido");
}
