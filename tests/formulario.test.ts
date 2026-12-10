import { describe, expect, it } from "vitest";
import {
  accesoSchema,
  aFormDataEquipo,
  equipoSchema,
  leerFormulario,
  misionSchema,
} from "../apps/web/lib/formulario";

function crearForm(nombre: string, integrantes: string[]): FormData {
  const form = new FormData();
  form.set("nombre", nombre);
  for (const id of integrantes) {
    form.append("integrantes", id);
  }
  return form;
}

describe("equipoSchema y leerFormulario (paso 20)", () => {
  it("recorta nombre, convierte integrantes de FormData a number[] y devuelve success true", () => {
    const form = crearForm(" Equipo norte ", ["2", "9"]);
    const resultado = leerFormulario(form);

    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data).toEqual({
        nombre: "Equipo norte",
        integrantes: [2, 9],
      });
    }
  });

  it("rechaza nombres menores a 3 caracteres tras recortar o mayores a 60", () => {
    const corto = leerFormulario(crearForm("  ab  ", ["1", "2"]));
    expect(corto.success).toBe(false);

    const exacto60 = leerFormulario(crearForm("A".repeat(60), ["1", "2"]));
    expect(exacto60.success).toBe(true);

    const largo61 = leerFormulario(crearForm("A".repeat(61), ["1", "2"]));
    expect(largo61.success).toBe(false);
  });

  it("rechaza menos de 2 o más de 4 integrantes", () => {
    const uno = leerFormulario(crearForm("Escuadrón", ["1"]));
    expect(uno.success).toBe(false);

    const cuatro = leerFormulario(crearForm("Escuadrón", ["1", "2", "3", "4"]));
    expect(cuatro.success).toBe(true);

    const cinco = leerFormulario(
      crearForm("Escuadrón", ["1", "2", "3", "4", "5"])
    );
    expect(cinco.success).toBe(false);
  });

  it("rechaza IDs repetidos y entrega resultado discriminado de Zod con error.issues", () => {
    const repetidos = leerFormulario(crearForm("Escuadrón", ["2", "2"]));
    expect(repetidos.success).toBe(false);
    if (!repetidos.success) {
      expect(repetidos.error.issues.length).toBeGreaterThan(0);
    }
  });

  it.each([
    ["cero", ["0", "2"]],
    ["negativo", ["-3", "2"]],
    ["decimal", ["1.5", "2"]],
    ["texto", ["abc", "2"]],
    ["vacío", ["", "2"]],
  ])("rechaza ID inválido (%s) en FormData", (_caso, integrantes) => {
    const resultado = leerFormulario(crearForm("Escuadrón", integrantes));
    expect(resultado.success).toBe(false);
  });

  it("aFormDataEquipo transforma filas de useFieldArray a FormData y valida con equipoSchema", () => {
    const form = aFormDataEquipo({
      nombre: "  Vanguardia 07  ",
      puestos: [{ heroeId: 3 }, { heroeId: 7 }, { heroeId: 12 }],
    });
    const resultado = leerFormulario(form);

    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data).toEqual({
        nombre: "Vanguardia 07",
        integrantes: [3, 7, 12],
      });
    }

    const directo = equipoSchema.safeParse({
      nombre: "Escuadrón",
      integrantes: [1, 2],
    });
    expect(directo.success).toBe(true);
  });
});

describe("esquemas auxiliares de acceso y misión (paso 20)", () => {
  it("accesoSchema valida alias recortado y longitud mínima de clave", () => {
    const valido = accesoSchema.safeParse({
      usuario: "  ana_nexo  ",
      clave: "clave-segura",
    });
    expect(valido.success).toBe(true);
    if (valido.success) {
      expect(valido.data.usuario).toBe("ana_nexo");
    }

    const invalido = accesoSchema.safeParse({
      usuario: "ab",
      clave: "123",
    });
    expect(invalido.success).toBe(false);
  });

  it("misionSchema valida rangos de presupuesto/objetivo y rechaza roles repetidos", () => {
    const valida = misionSchema.safeParse({
      nombre: "Rescate del puerto",
      lugar: "Sector 04",
      presupuesto: 200,
      objetivo: 150,
      roles: [{ valor: "Vanguardia" }, { valor: "Soporte" }],
    });
    expect(valida.success).toBe(true);

    const repetidos = misionSchema.safeParse({
      nombre: "Rescate del puerto",
      lugar: "Sector 04",
      presupuesto: 200,
      objetivo: 150,
      roles: [{ valor: "Vanguardia" }, { valor: "vanguardia" }],
    });
    expect(repetidos.success).toBe(false);

    const fueraRango = misionSchema.safeParse({
      nombre: "Rescate",
      lugar: "Sector 04",
      presupuesto: 1500,
      objetivo: 500,
      roles: [{ valor: "Control" }],
    });
    expect(fueraRango.success).toBe(false);
  });
});
