import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "vitest";
import React, { type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

type PropsEstadoCatalogo = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

type BotonElement = ReactElement<{
  type?: string;
  onClick?: () => void;
  children?: ReactNode;
}>;

function cargarEstadoCatalogo(): (props: PropsEstadoCatalogo) => ReactElement {
  const ruta = new URL("../labs/vite/src/EstadoCatalogo.tsx", import.meta.url);
  const fuente = readFileSync(ruta, "utf8");
  const { outputText } = ts.transpileModule(fuente, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
      target: ts.ScriptTarget.ES2020,
    },
  });

  const exportsObj: Record<string, unknown> = {};
  const moduleObj = { exports: exportsObj };
  const fakeRequire = (id: string) => {
    if (id === "react") return { default: React, ...React };
    throw new Error(`Dependencia inesperada en prueba: ${id}`);
  };

  new Function("require", "module", "exports", outputText)(
    fakeRequire,
    moduleObj,
    exportsObj
  );

  return (
    moduleObj.exports as {
      EstadoCatalogo: (p: PropsEstadoCatalogo) => ReactElement;
    }
  ).EstadoCatalogo;
}

function buscarBotones(nodo: ReactNode): BotonElement[] {
  if (!nodo || typeof nodo !== "object") return [];
  if (Array.isArray(nodo)) return nodo.flatMap(buscarBotones);

  const el = nodo as ReactElement<{ children?: ReactNode }>;
  const propios: BotonElement[] =
    el.type === "button" ? [el as BotonElement] : [];
  return [...propios, ...buscarBotones(el.props?.children)];
}

const EstadoCatalogo = cargarEstadoCatalogo();

describe("Módulo 4 · Componentes UI modernos (EstadoCatalogo)", () => {
  it("estado cargando muestra role='status'", () => {
    const html = renderToStaticMarkup(
      EstadoCatalogo({
        estado: "cargando",
        heroes: [],
        onReintentar: () => {},
        onSeleccionar: () => {},
      })
    );

    assert.match(html, /role="status"/);
    assert.match(html, /Cargando catálogo/);
  });

  it("estado error muestra props.error con role='alert' y botón Reintentar conectado", () => {
    let reintentos = 0;
    const arbol = EstadoCatalogo({
      estado: "error",
      heroes: [],
      error: "Fallo de red 503",
      onReintentar: () => {
        reintentos += 1;
      },
      onSeleccionar: () => {},
    });

    const html = renderToStaticMarkup(arbol);
    assert.match(html, /role="alert"/);
    assert.match(html, /Fallo de red 503/);
    assert.match(html, /Reintentar/);

    const botones = buscarBotones(arbol);
    assert.equal(botones.length, 1);
    assert.equal(botones[0].props.type, "button");
    botones[0].props.onClick?.();
    assert.equal(reintentos, 1);
  });

  it("estado listo sin héroes muestra 'Sin héroes'", () => {
    const html = renderToStaticMarkup(
      EstadoCatalogo({
        estado: "listo",
        heroes: [],
        onReintentar: () => {},
        onSeleccionar: () => {},
      })
    );

    assert.match(html, /role="status"/);
    assert.match(html, /Sin héroes/);
  });

  it("estado listo con héroes renderiza un botón por héroe e invoca onSeleccionar(id)", () => {
    const seleccionados: number[] = [];
    const arbol = EstadoCatalogo({
      estado: "listo",
      heroes: [
        { id: 37, nombre: "Raíz" },
        { id: 42, nombre: "Lumbre" },
      ],
      onReintentar: () => {},
      onSeleccionar: (id) => {
        seleccionados.push(id);
      },
    });

    const html = renderToStaticMarkup(arbol);
    assert.match(html, /<ul>/);
    assert.match(html, /Raíz/);
    assert.match(html, /Lumbre/);

    const botones = buscarBotones(arbol);
    assert.equal(botones.length, 2);
    assert.equal(botones[0].props.type, "button");
    assert.equal(botones[1].props.type, "button");

    botones[0].props.onClick?.();
    botones[1].props.onClick?.();
    assert.deepEqual(seleccionados, [37, 42]);
  });
});
