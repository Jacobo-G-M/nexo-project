import type { Heroe } from "../../../packages/dominio/tipos";
import { API_NEXO } from "./config";
import {
  crearEquipo,
  leerErrorApi,
  type EntradaEquipo,
  type Equipo,
  type ErrorHttp,
} from "./operaciones";

export { crearEquipo, type EntradaEquipo, type Equipo, type ErrorHttp };

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

const BASE = API_NEXO.replace(/\/+$/, "");

async function pedirPublicoJSON<T>(ruta: string): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`);

  if (!respuesta.ok) {
    const { mensaje, codigo } = await leerErrorApi(respuesta);
    const error: ErrorHttp = Object.assign(new Error(mensaje), {
      status: respuesta.status,
      ...(codigo ? { codigo } : {}),
    });
    throw error;
  }

  let datos: unknown;
  try {
    datos = await respuesta.json();
  } catch {
    throw new Error("Respuesta inválida");
  }

  if (datos === null || typeof datos !== "object") {
    throw new Error("Respuesta inválida");
  }

  return datos as T;
}

export async function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  const datos = await pedirPublicoJSON<Partial<Pagina<Heroe>>>(
    `/heroes?pagina=${pagina}`
  );
  if (
    typeof datos.count !== "number" ||
    !Array.isArray(datos.results) ||
    (datos.next !== null && typeof datos.next !== "string") ||
    (datos.previous !== null && typeof datos.previous !== "string")
  ) {
    throw new Error("Respuesta inválida");
  }
  return {
    count: datos.count,
    next: datos.next,
    previous: datos.previous,
    results: datos.results,
  };
}

export async function obtenerHeroe(id: number): Promise<Heroe> {
  const datos = await pedirPublicoJSON<Heroe>(`/heroes/${id}`);
  if (typeof datos.id !== "number" || typeof datos.nombre !== "string") {
    throw new Error("Respuesta inválida");
  }
  return datos;
}
