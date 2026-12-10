# Despliegue en producción · NEXO (`apps/web`)

Este documento registra la configuración de publicación del frontend en Vercel, los scripts de verificación y el procedimiento/ensayo de rollback.

---

## 1. Configuración del proyecto en Vercel

- **Plataforma:** Vercel (HTTPS automático + Deploy Previews por Pull Request).
- **Alcance:** solo frontend (`apps/web`). La API v2, base de datos y autenticación son provistas por la docente.
- **Root Directory:** `apps/web`
- **Framework Preset:** `Next.js`
- **Include files outside the root directory in the Build Step:** **Activado** (necesario para importar `packages/dominio` y `packages/estilos`).
- **Install Command (Override):**
  ```sh
  npm install --prefix ../.. && npm install
  ```
- **Build Command:** `npm run build`
- **Environment Variable (pública, sin secretos):**
  - `NEXT_PUBLIC_NEXO_API` = `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`
  - No se almacenan tokens, contraseñas ni alias en Vercel ni en el repositorio.
- **Despliegue dependiente de checks:** en GitHub (Branch Protection sobre `main`), requerir que los checks de `.github/workflows/ci.yml` (`verificar`, `verificar-web`, `verificar-signals`) pasen en verde antes de fusionar a `main` y promover a producción.

---

## 2. Verificación previa local en modo producción (`next build` + `next start`)

Ejecutado con Node (`node scripts/verificar.ts`) contra `apps/web` en producción (`npm run build` + `npm start`) y la API v2 real:

```json
{
  "lista": true,
  "frontend": 200,
  "api": 200
}
```

- Rutas dinámicas directas verificadas en producción local: `GET /catalogo` (`200`), `GET /heroes/3` (`200`), `GET /formacion/1` (`200`), y `GET https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/salud` (`200`).

---

## 3. Publicación en Vercel y comprobaciones reales *(completar tras Deploy en Vercel)*

> **Nota:** las pruebas locales y mocks no sustituyen la publicación real HTTPS. Tras importar el repositorio en Vercel con la configuración de la sección 1, completa estos datos reales:

- **URL HTTPS de producción:** `https://<tu-proyecto>.vercel.app` *(pendiente de publicar en Vercel)*
- **Commit desplegado:** `<hash-del-commit-en-main>` *(pendiente)*
- **Verificación con script Node:**
  ```sh
  node scripts/verificar.ts "https://<tu-proyecto>.vercel.app"
  ```
  Resultado esperado: `{ "lista": true, "frontend": 200, "api": 200 }`.
- **Comprobación manual en ventana privada:**
  - [ ] Abrir y recargar directamente `/heroes/3` y `/formacion/1`.
  - [ ] Iniciar sesión en `/ingresar`, crear un equipo en `/formacion/1`, recargar, volver a iniciar sesión, verificarlo en `/equipos`, editarlo y eliminarlo.
- **Prueba de recorrido E2E (Playwright) contra la URL publicada:**
  ```sh
  NEXO_URL=https://<tu-proyecto>.vercel.app NEXO_ALIAS=<tu_alias> NEXO_CLAVE=<tu_clave> npx playwright test
  ```

---

## 4. Procedimiento y ensayo de rollback

### Cómo revertir en Vercel
1. Ir a **Vercel → Proyecto → Deployments**.
2. Seleccionar el último deployment previo en estado **Ready** que funcionaba correctamente.
3. Pulsar **⋯ → Promote to Production** (o **Instant Rollback**).
4. Ejecutar nuevamente `node scripts/verificar.ts "https://<tu-proyecto>.vercel.app"` para confirmar `{ lista: true, frontend: 200, api: 200 }`.

### Registro del ensayo de rollback *(completar tras ensayarlo en Vercel)*
- **Fecha del ensayo:** *(pendiente)*
- **Commit previo restaurado:** *(pendiente)*
- **Tiempo de reversión:** *(pendiente)*
- **Resultado tras rollback:** *(pendiente)*
