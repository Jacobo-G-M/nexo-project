export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

export type ResultadoEquipo =
  | { ok: true; equipo: Equipo }
  | { ok: false; error: string };

export type ResultadoListaEquipos =
  | { ok: true; equipos: Equipo[] }
  | { ok: false; error: string };

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNumeroFinitoNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  if (
    !("id" in valor) ||
    !("usuarioId" in valor) ||
    !("nombre" in valor) ||
    !("integrantes" in valor) ||
    !("coste" in valor) ||
    !("potencia" in valor) ||
    !("roles" in valor)
  ) {
    return false;
  }

  return (
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroFinitoNoNegativo(valor.coste) &&
    esNumeroFinitoNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every((rol) => typeof rol === "string")
  );
}

export function interpretarEquipo(valor: unknown): ResultadoEquipo {
  if (esEquipo(valor)) {
    return { ok: true, equipo: valor };
  }
  return { ok: false, error: "Respuesta inválida" };
}

export function interpretarListaEquipos(
  valor: unknown
): ResultadoListaEquipos {
  if (!Array.isArray(valor)) {
    return { ok: false, error: "Respuesta inválida" };
  }

  const equipos: Equipo[] = [];
  for (const elemento of valor) {
    if (!esEquipo(elemento)) {
      return { ok: false, error: "Respuesta inválida" };
    }
    equipos.push(elemento);
  }

  return { ok: true, equipos };
}
