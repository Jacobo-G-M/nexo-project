import { describe, expect, it } from "vitest";
import { crearPresupuesto } from "../labs/signals/src/presupuesto";

describe("crearPresupuesto con signals (paso 23)", () => {
  it("calcula disponible.value tras añadir y retirar costes", () => {
    const presupuesto = crearPresupuesto(100);
    expect(presupuesto.disponible.value).toBe(100);

    presupuesto.añadir(25);
    presupuesto.añadir(30);
    expect(presupuesto.costes.value).toEqual([25, 30]);
    expect(presupuesto.disponible.value).toBe(45);

    presupuesto.retirar(0);
    expect(presupuesto.costes.value).toEqual([30]);
    expect(presupuesto.disponible.value).toBe(70);
  });

  it("no muta el arreglo anterior al añadir ni al retirar", () => {
    const presupuesto = crearPresupuesto(100);
    const inicial = presupuesto.costes.value;

    presupuesto.añadir(18);
    const trasAnadir = presupuesto.costes.value;
    expect(trasAnadir).not.toBe(inicial);
    expect(inicial).toEqual([]);

    presupuesto.retirar(0);
    const trasRetirar = presupuesto.costes.value;
    expect(trasRetirar).not.toBe(trasAnadir);
    expect(trasAnadir).toEqual([18]);
    expect(trasRetirar).toEqual([]);
  });

  it("notifica a suscriptores cuando cambia el saldo disponible", () => {
    const presupuesto = crearPresupuesto(100);
    const historial: number[] = [];

    const cancelar = presupuesto.disponible.subscribe((valor) => {
      historial.push(valor);
    });

    presupuesto.añadir(25);
    presupuesto.añadir(30);
    presupuesto.retirar(0);
    cancelar();

    presupuesto.añadir(10);
    expect(historial).toEqual([100, 75, 45, 70]);
  });

  it("crea presupuestos independientes en cada llamada", () => {
    const norte = crearPresupuesto(100);
    const sur = crearPresupuesto(50);

    norte.añadir(40);
    expect(norte.disponible.value).toBe(60);
    expect(sur.disponible.value).toBe(50);

    sur.añadir(15);
    expect(norte.disponible.value).toBe(60);
    expect(sur.disponible.value).toBe(35);
  });

  it("ignora índices fuera de rango al retirar", () => {
    const presupuesto = crearPresupuesto(80);
    presupuesto.añadir(20);
    const antes = presupuesto.costes.value;

    presupuesto.retirar(-1);
    presupuesto.retirar(5);
    expect(presupuesto.costes.value).toBe(antes);
    expect(presupuesto.disponible.value).toBe(60);
  });
});
