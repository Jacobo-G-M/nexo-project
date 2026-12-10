import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { EnlaceHeroe, rutaHeroe } from "../apps/web/components/EnlaceHeroe";

describe("Módulo 4 · Meta-frameworks (rutaHeroe y EnlaceHeroe)", () => {
  it("genera /heroes/{id} para distintos IDs enteros positivos", () => {
    expect(rutaHeroe(1)).toBe("/heroes/1");
    expect(rutaHeroe(73)).toBe("/heroes/73");
    expect(rutaHeroe(999)).toBe("/heroes/999");
  });

  it("rechaza con Error cero, negativos, decimales y valores no finitos", () => {
    expect(() => rutaHeroe(0)).toThrow(Error);
    expect(() => rutaHeroe(-5)).toThrow(Error);
    expect(() => rutaHeroe(1.5)).toThrow(Error);
    expect(() => rutaHeroe(Number.NaN)).toThrow(Error);
    expect(() => rutaHeroe(Number.POSITIVE_INFINITY)).toThrow(Error);
  });

  it("renderiza EnlaceHeroe con el nombre y destino /heroes/{id}", () => {
    const elemento = EnlaceHeroe({
      heroe: { id: 73, nombre: "Órbita" },
    }) as {
      props: { href: string; children: ReactNode };
    };

    expect(elemento.props.href).toBe("/heroes/73");
    expect(elemento.props.children).toBe("Órbita");
  });

  it("lanza Error en EnlaceHeroe si el id del héroe no es entero positivo", () => {
    expect(() =>
      EnlaceHeroe({
        heroe: { id: 0, nombre: "Inválido" },
      })
    ).toThrow(Error);
  });
});
