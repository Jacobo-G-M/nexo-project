import { API_NEXO } from "./config";

export type HeroeMision = {
  id: number;
  nombre: string;
  rol: string;
};

export type MisionGraphQL = {
  id?: number;
  nombre: string;
  presupuesto?: number;
  objetivo?: number;
  rolesRequeridos?: string[];
  lugar: {
    nombre: string;
  };
  heroes: HeroeMision[];
};

export type EntradaAsignarGraphQL = {
  equipoId: number;
  misionId: number;
};

export type AsignacionGraphQL = {
  id: number;
  equipoId: number;
  misionId: number;
};

export type ErrorGraphQLHttp = Error & {
  status?: number;
};

type ErrorGraphQL = {
  message?: unknown;
};

type RespuestaGraphQL<T> = {
  data?: T;
  errors?: ErrorGraphQL[];
};

const BASE = API_NEXO.replace(/\/+$/, "");

const CONSULTA_MISION = `
  query Mision($id: Int!) {
    mision(id: $id) {
      id
      nombre
      presupuesto
      objetivo
      rolesRequeridos
      lugar {
        nombre
      }
      heroes {
        id
        nombre
        rol
      }
    }
  }
`;

const MUTACION_ASIGNAR = `
  mutation AsignarEquipo($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

function extraerMensajeError(cuerpo: unknown, respaldo: string): string {
  if (cuerpo && typeof cuerpo === "object") {
    const obj = cuerpo as Record<string, unknown>;
    if (Array.isArray(obj.errors) && obj.errors.length > 0) {
      const primero = obj.errors[0] as ErrorGraphQL | undefined;
      if (typeof primero?.message === "string" && primero.message) {
        return primero.message;
      }
    }
    if (obj.error && typeof obj.error === "object") {
      const err = obj.error as Record<string, unknown>;
      if (typeof err.mensaje === "string" && err.mensaje) {
        return err.mensaje;
      }
    }
  }
  return respaldo;
}

async function ejecutarGraphQL<T>(
  query: string,
  variables: Record<string, unknown>,
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token !== undefined) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${BASE}/graphql`, {
    method: "POST",
    headers,
    body: JSON.stringify({ query, variables }),
  });

  if (!respuesta.ok) {
    let cuerpoError: unknown;
    try {
      cuerpoError = await respuesta.json();
    } catch {
      // Sin cuerpo JSON en el error HTTP.
    }
    const mensaje = extraerMensajeError(
      cuerpoError,
      `Error HTTP ${respuesta.status}`
    );
    const error: ErrorGraphQLHttp = Object.assign(new Error(mensaje), {
      status: respuesta.status,
    });
    throw error;
  }

  let cuerpo: RespuestaGraphQL<T>;
  try {
    cuerpo = (await respuesta.json()) as RespuestaGraphQL<T>;
  } catch {
    throw new Error("Respuesta inválida");
  }

  if (!cuerpo || typeof cuerpo !== "object") {
    throw new Error("Respuesta inválida");
  }

  if (Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
    const mensaje = extraerMensajeError(cuerpo, "Error en la operación GraphQL");
    throw new Error(mensaje);
  }

  if (!cuerpo.data || typeof cuerpo.data !== "object") {
    throw new Error("Respuesta inválida");
  }

  return cuerpo.data;
}

export async function consultarMision(
  id: number
): Promise<MisionGraphQL | null> {
  const data = await ejecutarGraphQL<{ mision: MisionGraphQL | null }>(
    CONSULTA_MISION,
    { id }
  );
  return data.mision;
}

export async function asignarEquipo(
  token: string,
  input: EntradaAsignarGraphQL
): Promise<AsignacionGraphQL> {
  const data = await ejecutarGraphQL<{ asignarEquipo: AsignacionGraphQL }>(
    MUTACION_ASIGNAR,
    { input },
    token
  );
  if (!data.asignarEquipo || typeof data.asignarEquipo !== "object") {
    throw new Error("Respuesta inválida");
  }
  return data.asignarEquipo;
}
