import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  revisarEntrega,
  type Evidencia,
} from "../packages/dominio/revisarEntrega.ts";

export const EVIDENCIAS_ENTREGA: Evidencia[] = [
  {
    paso: 1,
    ruta: "docs/instalacion.md",
    simbolo: "package-lock.json",
    prueba: "npm ci && npm run build",
  },
  {
    paso: 2,
    ruta: "labs/vite/src/TarjetaHeroe.tsx",
    simbolo: "TarjetaHeroe",
    prueba: "npm run typecheck && npm run build",
  },
  {
    paso: 3,
    ruta: "packages/dominio/catalogoSchema.ts",
    simbolo: "catalogoSchema",
    prueba: "npx vitest run tests/catalogoSchema.test.ts",
  },
  {
    paso: 4,
    ruta: "packages/dominio/filtrar.ts",
    simbolo: "filtrarHeroes",
    prueba: "npx vitest run tests/filtrar.test.ts",
  },
  {
    paso: 5,
    ruta: "packages/dominio/resumir.ts",
    simbolo: "resumirEquipo",
    prueba: "npx vitest run tests/resumir.test.ts",
  },
  {
    paso: 6,
    ruta: "packages/dominio/reclutar.ts",
    simbolo: "reclutar / sumarCreditos",
    prueba: "npx vitest run tests/reclutar.test.ts",
  },
  {
    paso: 7,
    ruta: "packages/dominio/etiqueta.ts",
    simbolo: "etiquetaMision / DetalleMision",
    prueba: "npx vitest run tests/etiqueta.test.ts",
  },
  {
    paso: 8,
    ruta: "packages/dominio/cargar.ts",
    simbolo: "cargarCatalogo",
    prueba: "npx vitest run tests/cargar.test.ts",
  },
  {
    paso: 9,
    ruta: "labs/vite/src/useCatalogo.ts",
    simbolo: "useCatalogo / equipoReducer",
    prueba: "npx vitest run tests/equipoReducer.test.ts",
  },
  {
    paso: 10,
    ruta: "labs/vite/src/context/EquipoContext.tsx",
    simbolo: "EquipoProvider / useEquipo",
    prueba: "npx vitest run tests/equipoReducer.test.ts",
  },
  {
    paso: 11,
    ruta: "packages/dominio/filtros.ts",
    simbolo: "serializarFiltros",
    prueba: "npx vitest run tests/filtros.test.ts",
  },
  {
    paso: 12,
    ruta: "labs/vite/src/EstadoCatalogo.tsx",
    simbolo: "EstadoCatalogo",
    prueba: "npx vitest run tests/estadoCatalogo.test.ts",
  },
  {
    paso: 13,
    ruta: "eslint.config.js",
    simbolo: "scripts de calidad (lint, format, typecheck, test, build)",
    prueba: "npm run lint && npm run format:check && npm test",
  },
  {
    paso: 14,
    ruta: "tests/equipo.contrato.ts",
    simbolo: "probarReducer",
    prueba: "npx vitest run tests/equipo.test.ts",
  },
  {
    paso: 15,
    ruta: "apps/web/components/EnlaceHeroe.tsx",
    simbolo: "rutaHeroe / EnlaceHeroe",
    prueba: "npx vitest run tests/enlaceHeroe.test.ts",
  },
  {
    paso: 16,
    ruta: "apps/web/lib/catalogoServidor.ts",
    simbolo: "cargarCatalogoServidor",
    prueba: "npx vitest run tests/catalogoServidor.test.ts",
  },
  {
    paso: 17,
    ruta: "apps/web/lib/servicios.ts",
    simbolo: "obtenerHeroes / obtenerHeroe / crearEquipo",
    prueba: "npx vitest run tests/servicios.test.ts",
  },
  {
    paso: 18,
    ruta: "apps/web/lib/operaciones.ts",
    simbolo: "12 métodos REST de equipos y asignaciones",
    prueba: "npx vitest run tests/operaciones.test.ts",
  },
  {
    paso: 19,
    ruta: "apps/web/lib/autenticacion.ts",
    simbolo:
      "registrarUsuario / iniciarSesion / obtenerUsuarioActual / cerrarSesion",
    prueba: "npx vitest run tests/autenticacion.test.ts",
  },
  {
    paso: 20,
    ruta: "apps/web/lib/formulario.ts",
    simbolo: "equipoSchema / leerFormulario",
    prueba: "npx vitest run tests/formulario.test.ts",
  },
  {
    paso: 21,
    ruta: "apps/web/lib/respuestaEquipo.ts",
    simbolo: "esEquipo / interpretarEquipo",
    prueba: "npx vitest run tests/respuestaEquipo.test.ts",
  },
  {
    paso: 22,
    ruta: "apps/web/lib/consultas.ts",
    simbolo: "consultarMision / asignarEquipo",
    prueba: "npx vitest run tests/consultas.test.ts",
  },
  {
    paso: 23,
    ruta: "labs/signals/src/presupuesto.ts",
    simbolo: "crearPresupuesto",
    prueba: "npx vitest run tests/presupuesto.test.ts",
  },
  {
    paso: 24,
    ruta: "wasm/potencia.wat",
    simbolo: "media (potencia.wasm + cargarMotorPotencia)",
    prueba: "npx vitest run tests/potenciaWasm.test.ts",
  },
  {
    paso: 25,
    ruta: "apps/web/lib/cacheCatalogo.ts",
    simbolo: "crearCacheCatalogo",
    prueba: "npx vitest run tests/cacheCatalogo.test.ts",
  },
  {
    paso: 26,
    ruta: "packages/dominio/normalizarIds.ts",
    simbolo: "normalizarIds",
    prueba: "npx vitest run tests/normalizarIds.test.ts",
  },
  {
    paso: 27,
    ruta: ".github/workflows/ci.yml",
    simbolo: "job verificar (Calidad)",
    prueba: "npx vitest run tests/ciWorkflow.test.ts",
  },
  {
    paso: 28,
    ruta: "scripts/comprobarPublicacion.ts",
    simbolo: "comprobarPublicacion",
    prueba: "npx vitest run tests/comprobarPublicacion.test.ts",
  },
  {
    paso: 29,
    ruta: "packages/dominio/revisarEntrega.ts",
    simbolo: "revisarEntrega",
    prueba: "npx vitest run tests/revisarEntrega.test.ts",
  },
];

export async function auditarEntregaEnDisco(raiz = process.cwd()) {
  const revision = revisarEntrega(EVIDENCIAS_ENTREGA);
  const rutasInexistentes: string[] = [];

  for (const ev of EVIDENCIAS_ENTREGA) {
    try {
      await access(resolve(raiz, ev.ruta));
    } catch {
      rutasInexistentes.push(ev.ruta);
    }
  }

  const contenidoMd = await readFile(
    resolve(raiz, "docs/evidencias.md"),
    "utf8"
  );
  const secciones = contenidoMd.match(/^## /gm)?.length ?? 0;
  const plantillasSinLlenar = (
    contenidoMd.match(/^Archivo y símbolo:\s*$/gm) ?? []
  ).length;

  return {
    ...revision,
    rutasInexistentes,
    seccionesEvidenciasMd: secciones,
    plantillasSinLlenar,
    entregaCompleta:
      revision.lista &&
      rutasInexistentes.length === 0 &&
      secciones >= 29 &&
      plantillasSinLlenar === 0,
  };
}

const esEjecucionDirecta =
  typeof process !== "undefined" &&
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (esEjecucionDirecta) {
  const informe = await auditarEntregaEnDisco();
  console.log(JSON.stringify(informe, null, 2));
  if (!informe.entregaCompleta) {
    process.exit(1);
  }
}
