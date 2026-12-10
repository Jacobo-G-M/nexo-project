import type { Heroe, Mision } from "../../../packages/dominio/tipos";

export type MisionCatalogo = Mision & {
  lugarId?: number;
  riesgo?: string;
  descripcion?: string;
};

export type LugarCatalogo = {
  id: number;
  nombre: string;
};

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

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

export function extraerMisiones(payload: unknown): MisionCatalogo[] {
  if (!esRegistro(payload) || !Array.isArray(payload.misiones)) {
    return [];
  }
  const resultado: MisionCatalogo[] = [];
  for (const item of payload.misiones) {
    if (
      esRegistro(item) &&
      typeof item.id === "number" &&
      typeof item.nombre === "string" &&
      typeof item.presupuesto === "number" &&
      typeof item.objetivo === "number" &&
      Array.isArray(item.rolesRequeridos)
    ) {
      resultado.push({
        id: item.id,
        nombre: item.nombre,
        presupuesto: item.presupuesto,
        objetivo: item.objetivo,
        rolesRequeridos: item.rolesRequeridos.filter(
          (r): r is string => typeof r === "string"
        ),
        lugarId: typeof item.lugarId === "number" ? item.lugarId : undefined,
        riesgo: typeof item.riesgo === "string" ? item.riesgo : undefined,
        descripcion:
          typeof item.descripcion === "string" ? item.descripcion : undefined,
      });
    }
  }
  return resultado;
}

export function extraerLugares(payload: unknown): Record<number, string> {
  if (!esRegistro(payload) || !Array.isArray(payload.lugares)) {
    return {};
  }
  const mapa: Record<number, string> = {};
  for (const item of payload.lugares) {
    if (
      esRegistro(item) &&
      typeof item.id === "number" &&
      typeof item.nombre === "string"
    ) {
      mapa[item.id] = item.nombre;
    }
  }
  return mapa;
}
