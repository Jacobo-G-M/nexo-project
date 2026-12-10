import { API_NEXO } from "./config";
import { leerErrorApi, type ErrorHttp } from "./operaciones";

export type EntradaMision = {
  nombre: string;
  lugar: string;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

export type MisionCreada = EntradaMision & {
  id: number;
};

const BASE = API_NEXO.replace(/\/+$/, "");

// Operación restringida al rol coordinador en el servidor (un operador recibe 403).
export async function crearMision(
  token: string,
  datos: EntradaMision
): Promise<MisionCreada> {
  const respuesta = await fetch(`${BASE}/misiones`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(datos),
  });

  if (!respuesta.ok) {
    const { mensaje, codigo } = await leerErrorApi(respuesta);
    const error: ErrorHttp = Object.assign(new Error(mensaje), {
      status: respuesta.status,
      ...(codigo ? { codigo } : {}),
    });
    throw error;
  }

  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    throw new Error("Respuesta inválida");
  }

  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    throw new Error("Respuesta inválida");
  }

  return cuerpo as MisionCreada;
}
