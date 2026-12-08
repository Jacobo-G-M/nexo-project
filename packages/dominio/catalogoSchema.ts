import { z } from "zod";
import { esObjeto } from "./estado.ts";
import type { Heroe } from "./tipos.ts";

export const ArteHeroeSchema = z.object({
  retrato: z.string().min(1),
  columna: z.number(),
  fila: z.number(),
  columnas: z.number(),
  filas: z.number(),
});

export const HeroeSchema = z.object({
  id: z.number(),
  nombre: z.string().min(1),
  rol: z.string().min(1),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: ArteHeroeSchema.optional(),
});

export const CatalogoSchema = z.object({
  heroes: z.array(HeroeSchema),
});

export function validarCatalogo(payload: unknown): Heroe[] {
  if (!esObjeto(payload)) {
    throw new Error("Catálogo inválido: se esperaba un objeto JSON");
  }

  const resultado = CatalogoSchema.safeParse(payload);
  if (!resultado.success) {
    const primerError = resultado.error.issues[0];
    const ruta = primerError?.path.join(".") || "raiz";
    throw new Error(
      `Catálogo inválido (${ruta}): ${primerError?.message ?? "estructura incorrecta"}`
    );
  }

  return resultado.data.heroes;
}
