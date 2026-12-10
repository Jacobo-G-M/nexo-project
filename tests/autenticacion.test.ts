import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cerrarSesion,
  iniciarSesion,
  obtenerUsuarioActual,
  registrarUsuario,
  type ErrorHttp,
  type Sesion,
  type Usuario,
} from "../apps/web/lib/autenticacion";
import { crearMision } from "../apps/web/lib/misiones";
import { listarEquipos } from "../apps/web/lib/equipos";

const BASE = "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

const USUARIO_MOCK: Usuario = {
  id: 7,
  usuario: "operador_demo",
  rol: "operador",
};

const SESION_MOCK: Sesion = {
  token: "tok_sesion_abc",
  expiraEn: "2026-12-31T23:59:59.000Z",
  usuario: USUARIO_MOCK,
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

describe("autenticación NEXO (paso 19)", () => {
  it("registrarUsuario envía POST /auth/registro con usuario y clave y devuelve Sesion", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(SESION_MOCK, 201));

    const credenciales = { usuario: "operador_demo", clave: "clave-nexo-123" };
    const sesion = await registrarUsuario(credenciales);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/auth/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credenciales),
    });
    expect(sesion).toEqual(SESION_MOCK);
  });

  it("registrarUsuario propaga 409 cuando el alias ya existe", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        {
          error: { codigo: "HTTP_409", mensaje: "El alias ya está registrado" },
        },
        409
      )
    );

    let capturado: ErrorHttp | undefined;
    try {
      await registrarUsuario({ usuario: "repetido", clave: "clave-123" });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.status).toBe(409);
    expect(capturado?.message).toBe("El alias ya está registrado");
  });

  it("iniciarSesion envía POST /auth/login y devuelve Sesion", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(SESION_MOCK, 200));

    const credenciales = { usuario: "operador_demo", clave: "clave-nexo-123" };
    const sesion = await iniciarSesion(credenciales);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credenciales),
    });
    expect(sesion).toEqual(SESION_MOCK);
  });

  it("iniciarSesion propaga 401 con credenciales incorrectas", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        { error: { codigo: "HTTP_401", mensaje: "Credenciales inválidas" } },
        401
      )
    );

    let capturado: ErrorHttp | undefined;
    try {
      await iniciarSesion({ usuario: "operador_demo", clave: "incorrecta" });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.status).toBe(401);
    expect(capturado?.message).toBe("Credenciales inválidas");
  });

  it("obtenerUsuarioActual envía GET /auth/me con Authorization Bearer y devuelve Usuario", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuestaJson(USUARIO_MOCK, 200));

    const usuario = await obtenerUsuarioActual(SESION_MOCK.token);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/auth/me`, {
      method: "GET",
      headers: { Authorization: `Bearer ${SESION_MOCK.token}` },
    });
    expect(usuario).toEqual(USUARIO_MOCK);
  });

  it("obtenerUsuarioActual rechaza con 401 si el token es inválido", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson(
        { error: { codigo: "HTTP_401", mensaje: "Sesión expirada" } },
        401
      )
    );

    let capturado: ErrorHttp | undefined;
    try {
      await obtenerUsuarioActual("tok_invalido");
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.status).toBe(401);
    expect(capturado?.message).toBe("Sesión expirada");
  });

  it("cerrarSesion envía POST /auth/logout con Bearer y retorna undefined en 204 sin leer JSON", async () => {
    const respuesta204 = new Response(null, { status: 204 });
    const jsonSpy = vi.spyOn(respuesta204, "json");
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(respuesta204);

    const resultado = await cerrarSesion(SESION_MOCK.token);

    expect(fetchSpy).toHaveBeenCalledWith(`${BASE}/auth/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SESION_MOCK.token}` },
    });
    expect(resultado).toBeUndefined();
    expect(jsonSpy).not.toHaveBeenCalled();
  });

  it("cerrarSesion rechaza con Error sin status ante fallo de red para permitir reintento", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(
      new TypeError("Failed to fetch")
    );

    let capturado: ErrorHttp | undefined;
    try {
      await cerrarSesion(SESION_MOCK.token);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Failed to fetch");
    expect(capturado?.status).toBeUndefined();
  });

  it("rechaza con Respuesta inválida sin status cuando /auth/login devuelve forma incorrecta", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      respuestaJson({ ok: true }, 200)
    );

    let capturado: ErrorHttp | undefined;
    try {
      await iniciarSesion({ usuario: "operador_demo", clave: "clave-123" });
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(capturado).toBeInstanceOf(Error);
    expect(capturado?.message).toBe("Respuesta inválida");
    expect(capturado?.status).toBeUndefined();
  });

  it("un token revocado tras cerrarSesion recibe 401 al consultar /equipos", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        respuestaJson(
          { error: { codigo: "HTTP_401", mensaje: "Inicia sesión" } },
          401
        )
      );

    await cerrarSesion(SESION_MOCK.token);

    let capturado: ErrorHttp | undefined;
    try {
      await listarEquipos(SESION_MOCK.token);
    } catch (err) {
      capturado = err as ErrorHttp;
    }

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(capturado?.status).toBe(401);
    expect(capturado?.message).toBe("Inicia sesión");
  });

  it("autorización por rol: crearMision con operador recibe 403 y con coordinador devuelve 201", async () => {
    const entrada = {
      nombre: "Rescate norte",
      lugar: "Sector 09",
      presupuesto: 120,
      objetivo: 180,
      rolesRequeridos: ["Vanguardia", "Soporte"],
    };

    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        respuestaJson(
          { error: { codigo: "HTTP_403", mensaje: "Solo coordinadores" } },
          403
        )
      )
      .mockResolvedValueOnce(respuestaJson({ id: 99, ...entrada }, 201));

    let errorOperador: ErrorHttp | undefined;
    try {
      await crearMision("tok_operador", entrada);
    } catch (err) {
      errorOperador = err as ErrorHttp;
    }

    expect(errorOperador?.status).toBe(403);
    expect(errorOperador?.message).toBe("Solo coordinadores");

    const creada = await crearMision("tok_coordinador", entrada);
    expect(creada.id).toBe(99);
    expect(creada.nombre).toBe("Rescate norte");
  });
});
