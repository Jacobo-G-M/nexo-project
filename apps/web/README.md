# Esqueleto de apps/web

Estructura inicial de la app Next.js de NEXO. Trae las rutas del flujo obligatorio y un
marcador `<Pendiente>` en cada parte que construyes con los pasos del taller. Así puedes
navegar la app desde el primer día y ver qué falta.

## Cuándo usarlo

En el paso 15, desde la raíz de nexo-taller. Crea primero la carpeta `apps`: `create-next-app` falla con «The application path is not writable» si no existe.

```sh
mkdir apps
npx create-next-app@latest apps/web --ts --eslint --app --use-npm --no-src-dir --no-tailwind --import-alias "@/*"
cp -R plantillas/web/. apps/web/
cd apps/web
cp .env.example .env.local
npm run dev
```

En Windows (PowerShell), cambia la línea de `cp -R` por:

```powershell
Copy-Item -Recurse -Force plantillas\web\* apps\web\
Copy-Item plantillas\web\.env.example apps\web\
```

La copia reemplaza `app/page.tsx`, `app/layout.tsx` y `next.config.ts`. Conserva el
`app/globals.css` que crea Next.js hasta el paso 35.

## Rutas

| Ruta | Archivo | Pasos |
| --- | --- | --- |
| `/` Campaña | `app/page.tsx` | 7, 16, 25, 33 |
| `/catalogo` | `app/catalogo/page.tsx` | 4, 11, 16, 17, 25 |
| `/heroes/[id]` | `app/heroes/[id]/page.tsx` | 5, 15, 17 |
| `/formacion/[id]` | `app/formacion/[id]/page.tsx` | 5, 6, 10, 17, 18, 20, 21, 22 |
| `/equipos` | `app/equipos/page.tsx` | 18, 21, 26 |
| `/ingresar` | `app/ingresar/page.tsx` | 19, 20 |
| `/coordinacion` | `app/coordinacion/page.tsx` | 19, 20 |

## Textos que espera la prueba de recorrido

La prueba `tests/e2e/recorrido.spec.ts` busca, por ejemplo, el botón «Reclutar», el campo «Nombre del equipo» y el botón «Guardar equipo». La tabla completa está en `/guias/nexo-prueba-recorrido.md`. Si usas esos textos al reemplazar los marcadores, la prueba funciona sin cambios.

## Qué no trae

- `loading.tsx`, `error.tsx` y `not-found.tsx`: son parte de tus evidencias de los pasos 15 y 16.
- Los archivos de `lib/` de los pasos 16 a 22 y `globals.css` del paso 35: los llevas desde el taller.
- El estado real del equipo y de la sesión: `context/` trae la estructura y comentarios con lo que falta.

## Cómo avanzar

1. Termina un paso en el taller y copia su archivo en la ruta indicada.
2. Busca en `apps/web` los `<Pendiente>` con ese número de paso.
3. Reemplaza cada marcador por tu componente y comprueba la pantalla.
4. Al terminar, borra `components/Pendiente.tsx` y `app/esqueleto.css` (con su import en `layout.tsx`). Si `npm run build` falla después, todavía queda algún marcador por reemplazar.
