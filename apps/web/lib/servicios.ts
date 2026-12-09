import type { Heroe } from "../../../packages/dominio/tipos";
import { API_NEXO } from "./config";

export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export type Pagina<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export type ErrorHttp = Error & {
  status?: number;
  codigo?: string;
};

const BASE = API_NEXO.replace(/\/+$/, "");

async function leerErrorApi(respuesta: Response): Promise<{
  mensaje: string;
  codigo?: string;
}> {
  try {
    const datos: unknown = await respuesta.json();
    if (datos && typeof datos === "object") {
      const cuerpo = datos as Record<string, unknown>;
      if (cuerpo.error && typeof cuerpo.error === "object") {
        const err = cuerpo.error as Record<string, unknown>;
        const mensaje =
          typeof err.mensaje === "string" && err.mensaje
            ? err.mensaje
            : typeof err.message === "string" && err.message
              ? err.message
              : undefined;
        const codigo = typeof err.codigo === "string" ? err.codigo : undefined;
        if (mensaje) return { mensaje, codigo };
      }

      const mensajePlano =
        typeof cuerpo.mensaje === "string" && cuerpo.mensaje
          ? cuerpo.mensaje
          : typeof cuerpo.message === "string" && cuerpo.message
            ? cuerpo.message
            : typeof cuerpo.error === "string" && cuerpo.error
              ? cuerpo.error
              : undefined;
      if (mensajePlano) return { mensaje: mensajePlano };
    }
  } catch {
    // Si el cuerpo de error no es JSON válido, se usa el mensaje HTTP genérico.
  }

  return { mensaje: `Error HTTP ${respuesta.status}` };
}

async function pedirJSON<T>(ruta: string, init?: RequestInit): Promise<T> {
  const respuesta = init
    ? await fetch(`${BASE}${ruta}`, init)
    : await fetch(`${BASE}${ruta}`);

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
  const datos = await pedirJSON<Partial<Pagina<Heroe>>>(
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
  const datos = await pedirJSON<Heroe>(`/heroes/${id}`);
  if (typeof datos.id !== "number" || typeof datos.nombre !== "string") {
    throw new Error("Respuesta inválida");
  }
  return datos;
}

export async function crearEquipo(
  token: string,
  datos: EntradaEquipo
): Promise<Equipo> {
  return pedirJSON<Equipo>("/equipos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });
}
