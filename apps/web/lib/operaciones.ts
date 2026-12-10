import { API_NEXO } from "./config";
import {
  interpretarEquipo,
  interpretarListaEquipos,
  type Equipo,
} from "./respuestaEquipo";

export type { Equipo };

export type EntradaEquipo = {
  nombre: string;
  integrantes: number[];
};

export type EntradaAsignacion = {
  equipoId: number;
  misionId: number;
};

export type Asignacion = {
  id: number;
  usuarioId: number;
  equipoId: number;
  misionId: number;
};

export type ErrorHttp = Error & {
  status?: number;
  codigo?: string;
};

const BASE = API_NEXO.replace(/\/+$/, "");

export async function leerErrorApi(respuesta: Response): Promise<{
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

async function pedirPrivado<T>(
  ruta: string,
  token: string,
  metodo: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  cuerpo?: Record<string, unknown>
): Promise<T> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  const opciones: RequestInit = {
    method: metodo,
    headers,
  };

  if (cuerpo !== undefined) {
    headers["Content-Type"] = "application/json";
    opciones.body = JSON.stringify(cuerpo);
  }

  const respuesta = await fetch(`${BASE}${ruta}`, opciones);

  if (!respuesta.ok) {
    const { mensaje, codigo } = await leerErrorApi(respuesta);
    const error: ErrorHttp = Object.assign(new Error(mensaje), {
      status: respuesta.status,
      ...(codigo ? { codigo } : {}),
    });
    throw error;
  }

  if (metodo === "DELETE" || respuesta.status === 204) {
    return undefined as T;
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

async function pedirLista<T>(ruta: string, token: string): Promise<T[]> {
  const datos = await pedirPrivado<unknown>(ruta, token, "GET");
  if (!Array.isArray(datos)) {
    throw new Error("Respuesta inválida");
  }
  return datos as T[];
}

async function pedirRecurso<T>(
  ruta: string,
  token: string,
  metodo: "GET" | "POST" | "PUT" | "PATCH",
  cuerpo?: Record<string, unknown>
): Promise<T> {
  const datos = await pedirPrivado<unknown>(ruta, token, metodo, cuerpo);
  if (Array.isArray(datos)) {
    throw new Error("Respuesta inválida");
  }
  return datos as T;
}

function exigirEquipoValido(datos: unknown): Equipo {
  const resultado = interpretarEquipo(datos);
  if (!resultado.ok) {
    throw new Error(resultado.error);
  }
  return resultado.equipo;
}

export async function listarEquipos(token: string): Promise<Equipo[]> {
  const datos = await pedirLista<unknown>("/equipos", token);
  const resultado = interpretarListaEquipos(datos);
  if (!resultado.ok) {
    throw new Error(resultado.error);
  }
  return resultado.equipos;
}

export async function obtenerEquipo(
  token: string,
  id: number
): Promise<Equipo> {
  const datos = await pedirRecurso<unknown>(`/equipos/${id}`, token, "GET");
  return exigirEquipoValido(datos);
}

export async function crearEquipo(
  token: string,
  datos: EntradaEquipo
): Promise<Equipo> {
  const respuesta = await pedirRecurso<unknown>(
    "/equipos",
    token,
    "POST",
    datos
  );
  return exigirEquipoValido(respuesta);
}

export async function reemplazarEquipo(
  token: string,
  id: number,
  datos: EntradaEquipo
): Promise<Equipo> {
  const respuesta = await pedirRecurso<unknown>(
    `/equipos/${id}`,
    token,
    "PUT",
    datos
  );
  return exigirEquipoValido(respuesta);
}

export async function actualizarEquipo(
  token: string,
  id: number,
  cambios: Partial<EntradaEquipo>
): Promise<Equipo> {
  const respuesta = await pedirRecurso<unknown>(
    `/equipos/${id}`,
    token,
    "PATCH",
    cambios
  );
  return exigirEquipoValido(respuesta);
}

export async function eliminarEquipo(
  token: string,
  id: number
): Promise<void> {
  await pedirPrivado<void>(`/equipos/${id}`, token, "DELETE");
}

export async function listarAsignaciones(
  token: string
): Promise<Asignacion[]> {
  return pedirLista<Asignacion>("/asignaciones", token);
}

export async function obtenerAsignacion(
  token: string,
  id: number
): Promise<Asignacion> {
  return pedirRecurso<Asignacion>(`/asignaciones/${id}`, token, "GET");
}

export async function crearAsignacion(
  token: string,
  datos: EntradaAsignacion
): Promise<Asignacion> {
  return pedirRecurso<Asignacion>("/asignaciones", token, "POST", datos);
}

export async function reemplazarAsignacion(
  token: string,
  id: number,
  datos: EntradaAsignacion
): Promise<Asignacion> {
  return pedirRecurso<Asignacion>(`/asignaciones/${id}`, token, "PUT", datos);
}

export async function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>
): Promise<Asignacion> {
  return pedirRecurso<Asignacion>(
    `/asignaciones/${id}`,
    token,
    "PATCH",
    cambios
  );
}

export async function eliminarAsignacion(
  token: string,
  id: number
): Promise<void> {
  await pedirPrivado<void>(`/asignaciones/${id}`, token, "DELETE");
}
