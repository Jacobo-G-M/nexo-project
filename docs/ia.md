# Registro de uso de IA · Taller NEXO

Este documento registra el análisis crítico del fragmento propuesto por IA en el paso 26 y el uso responsable y verificado de herramientas de IA a lo largo del proyecto.

---

## 1. Análisis crítico del paso 26 (`normalizarIds`)

### Fragmento propuesto por IA

```ts
valor.map(Number).filter(Boolean);
```

### Entrada de prueba

```ts
const entrada = [2, "2", 0, -3, 1.5, true, 2, 9];
```

- **Resultado de la propuesta de IA:** `[2, 2, -3, 1.5, 1, 2, 9]`
- **Resultado esperado por el contrato:** `[2, 9]`

### Fallos detectados en la propuesta de IA

1. **No valida si la entrada es un arreglo (`Array.isArray`):** ante `null`, `undefined` o un objeto plano lanza `TypeError: valor.map is not a function` en lugar de devolver `[]`.
2. **Coerción silenciosa de tipos que cambia el contrato:** `Number("2")` produce `2` y `Number(true)` produce `1`. El contrato exige aceptar únicamente números reales (`typeof elemento === "number"`), sin convertir strings ni booleanos.
3. **Permite negativos, decimales e infinitos:** `.filter(Boolean)` solo descarta valores *falsy* (`0`, `NaN`, `""`, `false`, `null`, `undefined`), dejando pasar `-3`, `1.5`, `Infinity` y `-Infinity` porque todos son *truthy* en JavaScript.
4. **Conserva duplicados:** el número `2` aparece repetido en la salida porque nunca se deduplica con un `Set`.

### Corrección implementada (`packages/dominio/normalizarIds.ts`)

```ts
export function normalizarIds(valor: unknown): number[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  const vistos = new Set<number>();
  const resultado: number[] = [];

  for (const elemento of valor) {
    if (
      typeof elemento === "number" &&
      Number.isInteger(elemento) &&
      elemento > 0 &&
      !vistos.has(elemento)
    ) {
      vistos.add(elemento);
      resultado.push(elemento);
    }
  }

  return resultado;
}
```

### Decisión de integración (dónde sí y dónde no usarla)

- **Dónde SÍ se usa:** en `apps/web/components/GestorEquipos.tsx` al **importar una selección externa** (cargar los `integrantes` de un equipo guardado en el escuadrón activo o importar un arreglo JSON pegado por el usuario), saneando la entrada antes de despachar al `EquipoContext` e informando qué elementos se importaron.
- **Dónde NO se usa:** en los formularios de creación/edición (`PanelEquipo.tsx`, `FormularioAcceso.tsx`, `FormularioMision.tsx`), porque sanear silenciosamente un formulario ocultaría al usuario sus errores de entrada. Allí los errores se validan y muestran explícitamente con Zod + React Hook Form (`equipoSchema`, `leerFormulario`).

### Pruebas que verifican la corrección

- `tests/normalizarIds.test.ts` (5 suites / 10 casos en Vitest): comprueba `[2, "2", 0, -3, 1.5, true, 2, 9] -> [2, 9]`, inmutabilidad con `Object.freeze`, entradas no-array devolviendo `[]`, descarte de `0`/negativos/decimales/`NaN`/`Infinity`/strings/booleanos, eliminación de duplicados preservando orden y contraste directo con la propuesta defectuosa.

---

## 2. Otros usos de IA en el proyecto y verificación aplicada

Durante el taller se utilizó un asistente de código con IA para acelerar la escritura de módulos, pruebas unitarias y documentación de evidencias, aplicando siempre criterios de verificación independiente:

| Área | Cómo se usó la IA | Verificación y ajustes propios realizados |
| --- | --- | --- |
| Servicios HTTP, REST, Auth y GraphQL (pasos 17–22) | Borrador de clientes `fetch`, manejo de errores HTTP y pruebas con mocks | Contraste directo contra las guías docentes (`/guias/nexo-servicios-estudiante.md`, `/guias/nexo-paso-19-estudiante.md`, `/api/nexo/v2/graphql/schema`), corrección de lectura anidada `{ error: { codigo, mensaje } }` al fallar la primera comprobación del paso 17, y validación en vivo contra la API v2. |
| Formularios complejos y validación en runtime (pasos 20–21) | Conexión de `react-hook-form`, `zodResolver`, `useFieldArray` y type guards | Verificación de que `esEquipo` no usara `as` sino *narrowing* real, ejecución de `tsc --noEmit` en raíz y `apps/web`, y pruebas unitarias de casos límite (`NaN`, `Infinity`, `id: "83"`). |
| Reactividad, WebAssembly y caché (pasos 23–25) | Estructura del laboratorio `labs/signals`, módulo WAT, cargador WASM y caché con versión | Compilación real con `wat2wasm`, prueba del binario `.wasm` de 57 bytes en Vitest, medición real antes/después de deduplicación contra la API y 3 corridas de Lighthouse en producción. |
| Calidad y herramientas (pasos 13–16) | Diagnóstico de advertencias de ESLint v10, React 19 y Next.js 16 | En lugar de silenciar reglas, se corrigieron las causas reales (eliminando `setState` síncrono en `useEffect`, envolviendo `useSearchParams` en `<Suspense>` y verificando `npm test`, `npm run lint`, `npm run format:check`, `npm run typecheck` y `npm run build` en cada paso). |

**Criterio general:** ningún código sugerido por IA se integró sin pasar por el editor del taller, pruebas unitarias en Vitest, verificación de tipos (`tsc --noEmit`), linter (`eslint`/`oxlint`) y compilación de producción (`vite build` / `next build`).
