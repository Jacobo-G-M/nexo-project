import { comprobarPublicacion } from "./comprobarPublicacion.ts";

const frontend = process.argv[2] ?? process.env.NEXO_URL ?? "";
const api =
  process.argv[3] ??
  process.env.NEXT_PUBLIC_NEXO_API ??
  "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2";

if (!frontend) {
  console.error(
    "Uso: node scripts/verificar.ts <URL_FRONTEND> [URL_API_V2] (o define NEXO_URL)"
  );
  process.exit(1);
}

const resultado = await comprobarPublicacion(frontend, api);
console.log(JSON.stringify(resultado, null, 2));

if (!resultado.lista) {
  process.exit(1);
}
