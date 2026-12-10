import { z } from "zod";

export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre no puede superar 60 caracteres"),
  integrantes: z
    .array(
      z
        .number({ message: "Cada integrante debe ser un ID numérico" })
        .int("Cada integrante debe ser un número entero")
        .positive("Cada integrante debe ser un entero positivo")
    )
    .min(2, "Selecciona al menos 2 héroes")
    .max(4, "Un equipo puede tener como máximo 4 héroes")
    .refine(
      (ids) => new Set(ids).size === ids.length,
      "No se permiten héroes repetidos en el equipo"
    ),
});

export type DatosEquipoFormulario = z.infer<typeof equipoSchema>;

// Esquema para React Hook Form + useFieldArray (que gestiona objetos por fila).
// Antes de enviar a la API se convierte a FormData y se valida con leerFormulario
// para producir integrantes: number[].
export const formularioEquipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(60, "El nombre no puede superar 60 caracteres"),
  puestos: z
    .array(
      z.object({
        heroeId: z
          .number({ message: "Selecciona un héroe válido" })
          .int("El ID del héroe debe ser entero")
          .positive("El ID del héroe debe ser positivo"),
      })
    )
    .min(2, "Selecciona al menos 2 héroes")
    .max(4, "Un equipo puede tener como máximo 4 héroes")
    .refine(
      (puestos) =>
        new Set(puestos.map((p) => p.heroeId)).size === puestos.length,
      "No se permiten héroes repetidos en el equipo"
    ),
});

export type ValoresFormularioEquipo = z.infer<typeof formularioEquipoSchema>;

export function leerFormulario(form: FormData) {
  const nombreCrudo = form.get("nombre");
  const nombre = typeof nombreCrudo === "string" ? nombreCrudo : "";

  const integrantes = form.getAll("integrantes").map((valor) => {
    if (typeof valor !== "string") return Number.NaN;
    const limpio = valor.trim();
    return limpio === "" ? Number.NaN : Number(limpio);
  });

  return equipoSchema.safeParse({ nombre, integrantes });
}

export function aFormDataEquipo(valores: ValoresFormularioEquipo): FormData {
  const form = new FormData();
  form.set("nombre", valores.nombre);
  for (const puesto of valores.puestos) {
    form.append("integrantes", String(puesto.heroeId));
  }
  return form;
}

export const accesoSchema = z.object({
  usuario: z
    .string()
    .trim()
    .min(3, "El alias debe tener al menos 3 caracteres")
    .max(40, "El alias no puede superar 40 caracteres"),
  clave: z
    .string()
    .min(6, "La clave debe tener al menos 6 caracteres")
    .max(100, "La clave no puede superar 100 caracteres"),
});

export type ValoresAcceso = z.infer<typeof accesoSchema>;

export const misionSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre de la misión debe tener al menos 3 caracteres")
    .max(80, "El nombre no puede superar 80 caracteres"),
  lugar: z
    .string()
    .trim()
    .min(2, "Indica el lugar de la misión")
    .max(80, "El lugar no puede superar 80 caracteres"),
  presupuesto: z
    .number({ message: "Ingresa un presupuesto numérico" })
    .int("El presupuesto debe ser entero")
    .min(1, "El presupuesto mínimo es 1")
    .max(1000, "El presupuesto máximo es 1000"),
  objetivo: z
    .number({ message: "Ingresa un objetivo numérico" })
    .int("El objetivo debe ser entero")
    .min(1, "El objetivo mínimo es 1")
    .max(400, "El objetivo máximo es 400"),
  roles: z
    .array(
      z.object({
        valor: z.string().trim().min(2, "Escribe un rol válido"),
      })
    )
    .min(1, "Agrega al menos un rol requerido")
    .refine(
      (roles) =>
        new Set(roles.map((r) => r.valor.toLowerCase())).size === roles.length,
      "No repitas roles requeridos"
    ),
});

export type ValoresMision = z.infer<typeof misionSchema>;
