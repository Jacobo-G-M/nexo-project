import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contraste, cumpleAA, luminancia } from "../packages/estilos/contraste";

function leerTokens(rutaRelativa: string): Record<string, string> {
  const css = readFileSync(resolve(process.cwd(), rutaRelativa), "utf8");
  const tokens: Record<string, string> = {};
  for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
}

function resolverPaleta(): Record<string, string> {
  const primitivos = leerTokens("packages/estilos/primitivos.css");
  const semanticosCss = readFileSync(
    resolve(process.cwd(), "packages/estilos/semanticos.css"),
    "utf8"
  );
  const bloqueRoot = semanticosCss.split(".tema-formacion")[0];
  const semanticos: Record<string, string> = {};

  for (const match of bloqueRoot.matchAll(
    /(--[a-z0-9-]+)\s*:\s*var\((--[a-z0-9-]+)\)\s*;/gi
  )) {
    semanticos[match[1]] = primitivos[match[2]];
  }

  return { ...primitivos, ...semanticos };
}

describe("fórmula de contraste WCAG 2.2 (paso 34)", () => {
  it("calcula 21:1 para negro sobre blanco en cualquier orden", () => {
    expect(luminancia("#000000")).toBe(0);
    expect(luminancia("#ffffff")).toBe(1);
    expect(contraste("#000000", "#ffffff")).toBe(21);
    expect(contraste("#ffffff", "#000000")).toBe(21);
  });

  it("calcula pares de referencia y distingue texto normal vs texto grande en AA", () => {
    expect(contraste("#c9ee85", "#0c181a")).toBe(13.82);
    expect(contraste("#777777", "#ffffff")).toBe(4.48);
    expect(cumpleAA("#777777", "#ffffff")).toBe(false);
    expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  });

  it.each(["#fff", "c9ee85", "#12345g", "#1234567", ""])(
    "rechaza color hexadecimal inválido (%s)",
    (invalido) => {
      expect(() => luminancia(invalido)).toThrow();
    }
  );
});

describe("contraste AA real de los tokens de la paleta NEXO (paso 34)", () => {
  const paleta = resolverPaleta();

  it("texto, texto suave y texto tenue sobre superficie cumplen AA (>= 4.5)", () => {
    expect(
      cumpleAA(paleta["--color-texto"], paleta["--color-superficie"])
    ).toBe(true);
    expect(
      cumpleAA(paleta["--color-texto-suave"], paleta["--color-superficie"])
    ).toBe(true);
    expect(
      cumpleAA(paleta["--color-texto-tenue"], paleta["--color-superficie"])
    ).toBe(true);
    expect(
      cumpleAA(paleta["--color-texto-peligro"], paleta["--color-superficie"])
    ).toBe(true);
  });

  it("acento sobre fondo y texto sobre acento (lima y oro) cumplen AA (>= 4.5)", () => {
    expect(cumpleAA(paleta["--color-acento"], paleta["--color-fondo"])).toBe(
      true
    );
    expect(cumpleAA(paleta["--nexo-oro-300"], paleta["--color-fondo"])).toBe(
      true
    );
    expect(
      cumpleAA(paleta["--color-sobre-acento"], paleta["--color-acento"])
    ).toBe(true);
    expect(
      cumpleAA(paleta["--color-sobre-acento"], paleta["--nexo-oro-300"])
    ).toBe(true);
  });

  it("el borde sutil (#304243) da 1.71 sobre fondo, mientras --color-borde-fuerte supera 3:1 para campos", () => {
    expect(contraste(paleta["--color-borde"], paleta["--color-fondo"])).toBe(
      1.71
    );
    expect(
      cumpleAA(paleta["--color-borde"], paleta["--color-fondo"], true)
    ).toBe(false);

    expect(
      contraste(paleta["--color-borde-fuerte"], paleta["--color-fondo"])
    ).toBeGreaterThanOrEqual(3);
    expect(
      cumpleAA(
        paleta["--color-borde-fuerte"],
        paleta["--color-superficie"],
        true
      )
    ).toBe(true);
  });
});

describe("módulos CSS de apps/web sin colores escritos a mano (paso 36)", () => {
  it("ningún *.module.css de apps/web/components ni esqueleto.css contiene códigos hexadecimales", () => {
    const carpeta = resolve(process.cwd(), "apps/web/components");
    const modulos = readdirSync(carpeta).filter((nombre) =>
      nombre.endsWith(".module.css")
    );
    expect(modulos).toContain("TarjetaHeroe.module.css");

    for (const archivo of modulos) {
      const contenido = readFileSync(resolve(carpeta, archivo), "utf8");
      expect(contenido, `${archivo} contiene color hexadecimal`).not.toMatch(
        /#[0-9a-fA-F]{3,8}/
      );
    }

    const esqueleto = readFileSync(
      resolve(process.cwd(), "apps/web/app/esqueleto.css"),
      "utf8"
    );
    expect(esqueleto).not.toMatch(/#[0-9a-fA-F]{3,8}/);
  });
});
