import { API_NEXO } from "./config";
import { leerErrorApi, type ErrorHttp } from "./operaciones";

export type Credenciales = {
  usuario: string;
  clave: string;
};

export type Usuario = {
  id: number;
  usuario: string;
  rol: "operador" | "coordinador";
};

export type Sesion = {
  token: string;
  expiraEn: string;
  usuario: Usuario;
};

export type { ErrorHttp };

const BASE = API_NEXO.replace(/\/+$/, "");

function esUsuario(valor: unknown): valor is Usuario {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    return false;
  }
  const u = valor as Record<string, unknown>;
  return (
    typeof u.id === "number" &&
    typeof u.usuario === "string" &&
    (u.rol === "operador" || u.rol === "coordinador")
  );
}

function esSesion(valor: unknown): valor is Sesion {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) {
    return false;
  }
  const s = valor as Record<string, unknown>;
  return (
    typeof s.token === "string" &&
    typeof s.expiraEn === "string" &&
    esUsuario(s.usuario)
  );
}

async function pedirAuth<T>(
  ruta: string,
  opciones: RequestInit,
  esperaSinCuerpo = false
): Promise<T> {
  const respuesta = await fetch(`${BASE}${ruta}`, opciones);

  if (!respuesta.ok) {
    const { mensaje, codigo } = await leerErrorApi(respuesta);
    const error: ErrorHttp = Object.assign(new Error(mensaje), {
      status: respuesta.status,
      ...(codigo ? { codigo } : {}),
    });
    throw error;
  }

  if (esperaSinCuerpo || respuesta.status === 204) {
    return undefined as T;
  }

  let datos: unknown;
  try {
    datos = await respuesta.json();
  } catch {
    throw new Error("Respuesta inválida");
  }

  return datos as T;
}

export async function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  const sesion = await pedirAuth<unknown>("/auth/registro", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!esSesion(sesion)) {
    throw new Error("Respuesta inválida");
  }
  return sesion;
}

export async function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  const sesion = await pedirAuth<unknown>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  if (!esSesion(sesion)) {
    throw new Error("Respuesta inválida");
  }
  return sesion;
}

export async function obtenerUsuarioActual(token: string): Promise<Usuario> {
  const usuario = await pedirAuth<unknown>("/auth/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!esUsuario(usuario)) {
    throw new Error("Respuesta inválida");
  }
  return usuario;
}

export async function cerrarSesion(token: string): Promise<void> {
  await pedirAuth<void>(
    "/auth/logout",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    },
    true
  );
}
