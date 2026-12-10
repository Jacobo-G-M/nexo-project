import { afterEach, describe, expect, it, vi } from "vitest";
import {
  actualizarAsignacion,
  actualizarEquipo,
  crearAsignacion,
  crearEquipo,
  eliminarAsignacion,
  eliminarEquipo,
  listarAsignaciones,
  listarEquipos,
  obtenerAsignacion,
  obtenerEquipo,
  reemplazarAsignacion,
  reemplazarEquipo,
  type Asignacion,
  type Equipo,
  type ErrorHttp,
} from "../apps/web/lib/operaciones";
import * as equiposLib from "../apps/web/lib/equipos";
import * as asignacionesLib from "../apps/web/lib/asignaciones";

const BASE = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";
const TOKEN = "tok_demo_nexo";

const EQUIPO_MOCK: Equipo = {
  id: 83,
  usuarioId: 5,
  nombre: "Equipo norte",
  integrantes: [1, 2, 3],
  coste: 75,
  potencia: 184,
  roles: ["Vanguardia", "Control", "Soporte"],
};

const ASIGNACION_MOCK: Asignacion = {
  id: 14,
  usuarioId: 5,
  equipoId: 83,
  misionId: 1,
};

function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("operaciones REST de equipos (paso 18)", () => {
  it("listarEquipos envía GET /equipos con Authorization y devuelve array", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson([EQUIPO_MOCK]));

    const lista = await listarEquipos(TOKEN);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos`, {
      method: "GET",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(lista).toEqual([EQUIPO_MOCK]);
  });

  it("obtenerEquipo envía GET /equipos/{id} con Authorization", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(EQUIPO_MOCK));

    const equipo = await obtenerEquipo(TOKEN, 83);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos/83`, {
      method: "GET",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(equipo).toEqual(EQUIPO_MOCK);
  });

  it("crearEquipo envía POST /equipos con JSON y Authorization", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(EQUIPO_MOCK, 201));

    const entrada = { nombre: "Equipo norte", integrantes: [1, 2, 3] };
    const equipo = await crearEquipo(TOKEN, entrada);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(entrada),
    });
    expect(equipo).toEqual(EQUIPO_MOCK);
  });

  it("reemplazarEquipo envía PUT /equipos/{id} con todos los campos", async () => {
    const reemplazado = {
      ...EQUIPO_MOCK,
      nombre: "Escuadrón sur",
      integrantes: [4, 5],
    };
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(reemplazado));

    const entrada = { nombre: "Escuadrón sur", integrantes: [4, 5] };
    const resultado = await reemplazarEquipo(TOKEN, 83, entrada);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos/83`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(entrada),
    });
    expect(resultado).toEqual(reemplazado);
  });

  it("actualizarEquipo envía PATCH /equipos/{id} con cambios parciales", async () => {
    const actualizado = { ...EQUIPO_MOCK, nombre: "Nuevo nombre" };
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(actualizado));

    const resultado = await actualizarEquipo(TOKEN, 83, {
      nombre: "Nuevo nombre",
    });

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos/83`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nombre: "Nuevo nombre" }),
    });
    expect(resultado).toEqual(actualizado);
  });

  it("eliminarEquipo envía DELETE /equipos/{id} y retorna undefined en 204 sin leer JSON", async () => {
    const respuesta204 = new Response(null, { status: 204 });
    const jsonSpy = vi.spyOn(respuesta204, "json");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuesta204);

    const resultado = await eliminarEquipo(TOKEN, 83);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/equipos/83`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(resultado).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });
});

describe("operaciones REST de asignaciones (paso 18)", () => {
  it("listarAsignaciones envía GET /asignaciones y devuelve array", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson([ASIGNACION_MOCK]));

    const lista = await listarAsignaciones(TOKEN);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones`, {
      method: "GET",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(lista).toEqual([ASIGNACION_MOCK]);
  });

  it("obtenerAsignacion envía GET /asignaciones/{id}", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(ASIGNACION_MOCK));

    const asignacion = await obtenerAsignacion(TOKEN, 14);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones/14`, {
      method: "GET",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(asignacion).toEqual(ASIGNACION_MOCK);
  });

  it("crearAsignacion envía POST /asignaciones con equipoId y misionId", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(ASIGNACION_MOCK, 201));

    const entrada = { equipoId: 83, misionId: 1 };
    const creada = await crearAsignacion(TOKEN, entrada);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(entrada),
    });
    expect(creada).toEqual(ASIGNACION_MOCK);
  });

  it("reemplazarAsignacion envía PUT /asignaciones/{id}", async () => {
    const reemplazada = { ...ASIGNACION_MOCK, misionId: 2 };
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(reemplazada));

    const entrada = { equipoId: 83, misionId: 2 };
    const resultado = await reemplazarAsignacion(TOKEN, 14, entrada);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones/14`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(entrada),
    });
    expect(resultado).toEqual(reemplazada);
  });

  it("actualizarAsignacion envía PATCH /asignaciones/{id}", async () => {
    const actualizada = { ...ASIGNACION_MOCK, misionId: 3 };
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(actualizada));

    const resultado = await actualizarAsignacion(TOKEN, 14, { misionId: 3 });

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones/14`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ misionId: 3 }),
    });
    expect(resultado).toEqual(actualizada);
  });

  it("eliminarAsignacion envía DELETE /asignaciones/{id} y retorna undefined en 204 sin leer JSON", async () => {
    const respuesta204 = new Response(null, { status: 204 });
    const jsonSpy = vi.spyOn(respuesta204, "json");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuesta204);

    const resultado = await eliminarAsignacion(TOKEN, 14);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/asignaciones/14`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${TOKEN}` },
    });
    expect(resultado).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });
});

describe("manejo de errores y separación de módulos (paso 18)", () => {
  it.each([
    [400, "HTTP_400", "Cuerpo inválido"],
    [401, "HTTP_401", "Inicia sesión"],
    [403, "HTTP_403", "Sin permisos"],
    [404, "HTTP_404", "Recurso inexistente"],
    [409, "HTTP_409", "El equipo tiene asignaciones activas"],
  ])(
    "propaga status %i y error.mensaje de la API",
    async (status, codigo, mensaje) => {
      vi.spyOn(globalThis, "fetch").mockResolvedValue(
        respuestaJson({ error: { codigo, mensaje } }, status)
      );

      let capturado: ErrorHttp | undefined;
      try {
        await eliminarEquipo(TOKEN, 83);
      } catch (err) {
        capturado = err as ErrorHttp;
      }

      expect(capturado).toBeInstanceOf(Error);
      expect(capturado?.status).toBe(status);
      expect(capturado?.message).toBe(mensaje);
      expect(capturado?.codigo).toBe(codigo);
    }
  );

  it("rechaza con Error sin status ante fallo de red", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Network error")
    );

    let capturado: ErrorHttp | undefined;
    try {
      await listarEquipos(TOKEN);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Network error");
    expect(capturado?.status).toBeUndefined();
  });

  it("rechaza con Respuesta inválida sin status cuando listarEquipos no recibe un array", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson({ results: [] })
    );

    let capturado: ErrorHttp | undefined;
    try {
      await listarEquipos(TOKEN);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Respuesta inválida");
    expect(capturado?.status).toBeUndefined();
  });

  it("re-exporta los 6 métodos de equipos y los 6 de asignaciones en sus módulos", () => {
    expect(equiposLib.listarEquipos).toBe(listarEquipos);
    expect(equiposLib.obtenerEquipo).toBe(obtenerEquipo);
    expect(equiposLib.crearEquipo).toBe(crearEquipo);
    expect(equiposLib.reemplazarEquipo).toBe(reemplazarEquipo);
    expect(equiposLib.actualizarEquipo).toBe(actualizarEquipo);
    expect(equiposLib.eliminarEquipo).toBe(eliminarEquipo);

    expect(asignacionesLib.listarAsignaciones).toBe(listarAsignaciones);
    expect(asignacionesLib.obtenerAsignacion).toBe(obtenerAsignacion);
    expect(asignacionesLib.crearAsignacion).toBe(crearAsignacion);
    expect(asignacionesLib.reemplazarAsignacion).toBe(reemplazarAsignacion);
    expect(asignacionesLib.actualizarAsignacion).toBe(actualizarAsignacion);
    expect(asignacionesLib.eliminarAsignacion).toBe(eliminarAsignacion);
  });
});
