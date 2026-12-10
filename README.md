# NEXO · Taller guiado

Base ejecutable del laboratorio Vite. Durante el taller construyes el frontend Next.js y consumes la API docente. La docente proporciona el backend, la autenticación del servidor y la base de datos; no debes implementarlos. Consulta /guias/nexo-api-estudiante.md para usar la API v2.

## Inicio

Usa Node 22.12 o superior. Abre esta carpeta en VS Code y ejecuta en su terminal:

```sh
npm install
npm run dev
```

Abre la URL que indica Vite. Debes ver 18 héroes o un error con reintento. Guarda package-lock.json y usa npm ci en las siguientes instalaciones.

## Ejecución y verificación desde cero

Desde la raíz del repositorio (con Node 22.12+):

```sh
# 1. Instalar dependencias de raíz y subproyectos de forma reproducible
npm ci
npm ci --prefix apps/web
npm ci --prefix labs/signals

# 2. Calidad, pruebas (180+ casos) y build del laboratorio Vite
npm run lint
npm run format:check
npm run typecheck
npm test -- --run
npm run build

# 3. Verificación y arranque de la app Next.js (apps/web)
npm --prefix apps/web run lint
npm --prefix apps/web run build
npm --prefix apps/web run dev

# 4. Verificación del laboratorio Signals (labs/signals)
npm --prefix labs/signals run lint
npm --prefix labs/signals run build

# 5. Auditoría de evidencias (pasos 1 a 29) y comprobación de publicación
node scripts/auditarEntrega.ts
node scripts/verificar.ts https://<tu-app>.vercel.app
```

Para `apps/web`, crea `apps/web/.env.local` con `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2` (nunca subas `.env.local` al repositorio).

## Cada paso

1. Completa el archivo en la guía.
2. Ejecuta sus pruebas cuando estén disponibles.
3. Crea o reemplaza el archivo en la ruta indicada, sin borrar tu trabajo previo.
4. Importa el módulo donde se indica y comprueba el cambio visible.
5. Ejecuta npm run typecheck y npm run build.

Las pruebas del navegador cubren casos de funciones, no sustituyen TypeScript, integración, seguridad ni revisión docente. Los pasos locales requieren pruebas en tu proyecto.

## Estructura final

```text
nexo-taller/
  labs/vite/          Laboratorio inicial, ya ejecutable
  packages/dominio/  Tipos y funciones compartidas
  plantillas/web/    Esqueleto de apps/web: se copia en el paso 15
  apps/web/          Crear con Next.js en el paso 15
  labs/signals/      Crear en el paso 23
  wasm/              Crear en el paso 24
  packages/estilos/  Sistema de tokens, pasos 30 a 36
  tests/             Añadir durante el taller
  docs/              Evidencias y decisiones
```

No crees apps/web ni labs/signals con plantillas antes de ejecutar sus generadores. Después copia los archivos del paso. Los ZIP de avance incluyen un archivo actual y ejercicios aprobados; no sustituyen el repositorio local ni respaldan modificaciones hechas en VS Code.

## API v1 y v2

El laboratorio Vite (pasos 1 a 14) usa el catálogo v1, de solo lectura, con VITE_API_URL en .env. La app Next.js (paso 15 en adelante) usa la v2, con sesión, equipos, asignaciones y GraphQL, configurada con NEXT_PUBLIC_NEXO_API en apps/web/.env.local. Los héroes son los mismos en las dos.

## Cuenta coordinadora

Registra dos cuentas propias. Escribe a la docente desde tu correo institucional con el asunto «NEXO · cuenta coordinadora» y solo el alias de la segunda; nunca la clave. Detalle en /guias/nexo-api-estudiante.md.

## Antes de entregar

- Publica apps/web en Vercel: /guias/nexo-publicar-estudiante.md
- Ejecuta la prueba de recorrido (playwright.config.ts y tests/e2e/recorrido.spec.ts): /guias/nexo-prueba-recorrido.md
- Revisa docs/evidencias-ejemplo.md antes de completar docs/evidencias.md.
- Practica con el simulacro de sustentación de la página del reto.

## Recursos

Catálogo y arte original: https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1/catalogo
Uso educativo en el reto NEXO.
Guía: https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo#taller
