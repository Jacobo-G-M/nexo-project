import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const RUTA_CI = resolve(process.cwd(), ".github/workflows/ci.yml");

describe("workflow de GitHub Actions .github/workflows/ci.yml (paso 27)", () => {
  it("declara eventos push y pull_request, job verificar en ubuntu-latest y acciones con versión explícita", async () => {
    const contenido = await readFile(RUTA_CI, "utf8");

    expect(contenido).toContain("push:");
    expect(contenido).toContain("pull_request:");
    expect(contenido).toContain("verificar:");
    expect(contenido).toContain("runs-on: ubuntu-latest");
    expect(contenido).toContain("actions/checkout@v4");
    expect(contenido).toContain("actions/setup-node@v4");
    expect(contenido).toContain("node-version: 22");
  });

  it("ejecuta los cinco comandos de calidad en el orden correcto y sin continue-on-error", async () => {
    const contenido = await readFile(RUTA_CI, "utf8");
    const bloqueVerificar = contenido.split("verificar-web:")[0];

    expect(bloqueVerificar).not.toContain("continue-on-error");
    expect(bloqueVerificar).not.toContain("|| true");

    const pasos = [
      "run: npm ci",
      "run: npm run lint",
      "run: npm run typecheck",
      "run: npm test -- --run",
      "run: npm run build",
    ];

    let posicionAnterior = -1;
    for (const paso of pasos) {
      const posicion = bloqueVerificar.indexOf(paso);
      expect(posicion).toBeGreaterThan(posicionAnterior);
      posicionAnterior = posicion;
    }
  });

  it("incluye verificación de apps/web y labs/signals", async () => {
    const contenido = await readFile(RUTA_CI, "utf8");

    expect(contenido).toContain("verificar-web:");
    expect(contenido).toContain("working-directory: apps/web");
    expect(contenido).toContain("verificar-signals:");
    expect(contenido).toContain("working-directory: labs/signals");
  });
});
