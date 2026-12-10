"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  cerrarSesion,
  obtenerUsuarioActual,
  type ErrorHttp,
  type Sesion,
  type Usuario,
} from "@/lib/autenticacion";

export type { Usuario, Sesion };

type ValorSesion = {
  sesion: Sesion | null;
  saliendo: boolean;
  verificando: boolean;
  errorSalida: string | null;
  guardarSesion: (sesion: Sesion) => void;
  limpiarSesion: () => void;
  verificarSesion: () => Promise<Usuario | null>;
  salir: () => Promise<boolean>;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage
// ni cookies. Al recargar, la persona vuelve a iniciar sesión (paso 19).
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [saliendo, setSaliendo] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [errorSalida, setErrorSalida] = useState<string | null>(null);
  const versionRef = useRef(0);

  const guardarSesion = useCallback((nuevaSesion: Sesion) => {
    versionRef.current += 1;
    setErrorSalida(null);
    setSesion(nuevaSesion);
  }, []);

  const limpiarSesion = useCallback(() => {
    versionRef.current += 1;
    setErrorSalida(null);
    setSesion(null);
  }, []);

  const verificarSesion = useCallback(async (): Promise<Usuario | null> => {
    if (!sesion) return null;
    const versionInicial = versionRef.current;
    setVerificando(true);
    try {
      const usuario = await obtenerUsuarioActual(sesion.token);
      // Si se cerró sesión o cambió la sesión mientras /auth/me estaba en vuelo,
      // ignoramos la respuesta tardía para no reconectar al usuario.
      if (versionRef.current !== versionInicial) {
        return null;
      }
      setSesion((actual) => (actual ? { ...actual, usuario } : null));
      return usuario;
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      if (versionRef.current === versionInicial && errorHttp.status === 401) {
        limpiarSesion();
      }
      throw err;
    } finally {
      setVerificando(false);
    }
  }, [sesion, limpiarSesion]);

  const salir = useCallback(async (): Promise<boolean> => {
    if (!sesion) return true;
    const tokenActual = sesion.token;
    const versionInicial = versionRef.current;
    setSaliendo(true);
    setErrorSalida(null);

    try {
      await cerrarSesion(tokenActual);
      if (versionRef.current === versionInicial) {
        limpiarSesion();
      }
      return true;
    } catch (err) {
      const errorHttp = err as ErrorHttp;
      // Si el servidor responde 401, el token ya no sirve: limpiamos sesión local.
      if (errorHttp.status === 401) {
        if (versionRef.current === versionInicial) {
          limpiarSesion();
        }
        return true;
      }
      // Ante fallo de red u otro error, NO fingimos cierre remoto; permitimos reintentar.
      const prefijo =
        typeof errorHttp.status === "number"
          ? `Error ${errorHttp.status}: `
          : "";
      setErrorSalida(
        `${prefijo}${errorHttp instanceof Error ? errorHttp.message : "No se pudo cerrar sesión"}`
      );
      return false;
    } finally {
      setSaliendo(false);
    }
  }, [sesion, limpiarSesion]);

  return (
    <SesionContext.Provider
      value={{
        sesion,
        saliendo,
        verificando,
        errorSalida,
        guardarSesion,
        limpiarSesion,
        verificarSesion,
        salir,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}
