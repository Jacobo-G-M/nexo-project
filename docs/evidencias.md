# Evidencias de NEXO

Cada tema necesita implementación y prueba. Este archivo no es una calificación.

## Módulo 3 · Gestores de paquetes

**Requisito:** configurar el repositorio `nexo-taller` con Node 22.12 o superior, instalar dependencias una sola vez conservando un único lockfile (`package-lock.json`) sin mezclar gestores, documentar la elección y comandos reproducibles en `docs/instalacion.md`, y comprobar la ejecución del laboratorio Vite.

**Dónde:**
- `package.json` → declara las dependencias (`react`, `react-dom`, `vite`, `typescript`) y los scripts `dev`, `typecheck`, `build` y `preview` que apuntan a `labs/vite/vite.config.ts`.
- `package-lock.json` → único lockfile versionado en la raíz del proyecto para fijar versiones exactas de dependencias.
- `docs/instalacion.md` → registra el gestor elegido (`npm`), el motivo, la versión de Node (`v26.12.0`) y las equivalencias reproducibles (`npm ci`, `pnpm install --frozen-lockfile`, `yarn install --immutable`).

**Cómo se comprueba:**
- `node --version` → `v26.12.0` (superior a 22.12) y `npm --version` → `11.20.0`.
- `npm install` → `added 27 packages, and audited 28 packages` (0 vulnerabilidades) y creó únicamente `package-lock.json` en la raíz (sin `yarn.lock` ni `pnpm-lock.yaml`).
- `npm ci` → reinstalación reproducible limpia en verde (27 paquetes, 0 vulnerabilidades).
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → Vite v8.4.0 compiló 15 módulos correctamente (`dist/index.html` y assets generados).
- `npm run dev` levanta el laboratorio en Vite (`labs/vite/src/App.tsx`), donde se carga el catálogo de 18 héroes desde la API v1.

**Decisión propia:** elegí `npm` como único gestor porque viene incluido con Node (`v26.12.0`), evita introducir herramientas extra o mezclar lockfiles distintos en el repositorio y garantiza instalaciones idénticas en cualquier entorno versionando `package-lock.json` y validando con `npm ci`. Commit `ed87c4e`.

## Módulo 4 · Primer proyecto React y Vite

**Requisito:** crear el componente `TarjetaHeroe` en `labs/vite/src/TarjetaHeroe.tsx`, importarlo en `App.tsx` dentro del `.map` del catálogo pasando `heroe` y `onReclutar` como props, mostrar el nombre del héroe seleccionado en la interfaz, comprobar HMR cambiando el título en `npm run dev` y generar la carpeta `dist` con `npm run build`.

**Dónde:**
- `labs/vite/src/TarjetaHeroe.tsx` → componente `TarjetaHeroe({ heroe, onReclutar })`, tipado con `Heroe`, que renderiza la ficha del héroe y el botón `Reclutar` conectado a `onReclutar(heroe)`.
- `labs/vite/src/App.tsx`, línea 7 → estado local `seleccionado` (`useState<Heroe | null>(null)`).
- `labs/vite/src/App.tsx`, líneas 44, 48-52 y 67-73 → título actualizado (`NEXO · Central de Héroes`), mensaje `role="status"` con el héroe elegido y renderizado `<TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={setSeleccionado} />`.

**Cómo se comprueba:**
- `npm run typecheck` (`tsc --noEmit`) → sin errores de tipos entre `App.tsx` y `TarjetaHeroe.tsx`.
- `npm run build` → `vite v8.4.0` transformó 16 módulos en 108 ms y generó `dist/index.html`, `dist/assets/index-DMH-8Rsr.css` y `dist/assets/index-D7U5Wpt9.js`.
- En la app (`npm run dev`): cambiar el título o el contenido de la tarjeta se refleja sin recargar la página (HMR), y pulsar `Reclutar` en una tarjeta muestra el nombre y rol del héroe elegido encima del catálogo.

**Decisión propia:** en lugar de dejar `TarjetaHeroe` con un `<h2>` sin estilos y perder el arte del catálogo base, conservé el bloque `.retrato` y el contenedor `.ficha` de `labs/vite/src/style.css`, usando `<h3>` para mantener la jerarquía bajo el `<h2>` del listado y `type="button"` en el botón de reclutar para evitar envíos accidentales en futuros formularios. Commit `8c55cbf`.

## Módulo 3 · TypeScript profundizado

**Requisito:** reemplazar los estados separados de carga en `App.tsx` por `EstadoCarga<Heroe[]>`, instalar Zod para validar en ejecución el catálogo recibido (`id`, `nombre`, `rol`, `coste` y estadísticas) antes de guardarlo, y comprobar con un fixture con `coste` en texto que la validación lo rechaza y la UI muestra el error.

**Dónde:**
- `packages/dominio/estado.ts` → tipo discriminado `EstadoCarga<T>` (`cargando` | `error` | `listo`) y type guard `esObjeto(valor: unknown): valor is Record<string, unknown>`.
- `packages/dominio/catalogoSchema.ts` → esquemas Zod `ArteHeroeSchema`, `HeroeSchema`, `CatalogoSchema` y función `validarCatalogo(payload: unknown): Heroe[]`.
- `packages/dominio/fixtures/catalogoInvalido.ts` → fixture `catalogoConCosteTexto` con `coste: "18"`.
- `labs/vite/src/App.tsx`, líneas 9-11, 19-46 y 65-87 → estado único `carga: EstadoCarga<Heroe[]>`, llamada a `validarCatalogo(datos)` antes de pasar a `listo`, modo `?fixture=invalido` para comprobar el rechazo en pantalla y renderizado por discriminante `carga.estado`.

**Cómo se comprueba:**
- `node --test tests/catalogoSchema.test.ts` → 4 de 4 casos en verde: verifica `esObjeto`, un catálogo válido, el rechazo de `catalogoConCosteTexto` reportando `heroes.0.coste` y el rechazo de payload no objeto (`null`).
- Validación directa del catálogo en vivo (`/api/nexo/v1/catalogo`) con `validarCatalogo` → 18 héroes validados correctamente.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; TypeScript obliga a comprobar `carga.estado` antes de leer `carga.datos` o `carga.mensaje`.
- `npm run build` → `vite v8.4.0` transformó 114 módulos en 136 ms sin errores.
- En la app (`npm run dev`): al abrir `/?fixture=invalido`, `validarCatalogo` rechaza el coste en texto y la interfaz muestra el error dentro de `role="alert"` con botón `Reintentar`.

**Decisión propia:** separé la validación de runtime en `packages/dominio/catalogoSchema.ts` usando `safeParse` en vez de `parse` para formatear la ruta exacta del campo inválido (`heroes.0.coste`) en un mensaje entendible para la UI; además, conecté `catalogoConCosteTexto` mediante `?fixture=invalido` para poder probar el rechazo de Zod en el navegador sin alterar el flujo normal del catálogo real ni dejar código sin usar. Commit `17c3c8a`.

## Módulo 3 · Funciones flecha y anónimas

**Requisito:** implementar la función flecha `filtrarHeroes(heroes, texto)` en `packages/dominio/filtrar.ts` usando una función anónima en `filter`, comprobarla con pruebas unitarias, importarla en `labs/vite/src/App.tsx` antes del `return` para renderizar `visibles.map` y conectar el texto de búsqueda a un input controlado con `useState`.

**Dónde:**
- `packages/dominio/filtrar.ts` → función flecha `filtrarHeroes(heroes: Heroe[], texto: string): Heroe[]` con callback anónimo `(h) => h.nombre.toLocaleLowerCase().includes(textoNormalizado)`.
- `labs/vite/src/App.tsx`, líneas 13 y 53-54 → estado `busqueda` (`useState("")`) y cálculo derivado `const visibles = carga.estado === "listo" ? filtrarHeroes(carga.datos, busqueda) : []`.
- `labs/vite/src/App.tsx`, líneas 81-104 → campo controlado `<input id="buscar-heroe" type="search">` con callback flecha `(e) => setBusqueda(e.target.value)`, contador dinámico y renderizado mediante `visibles.map(...)`.

**Cómo se comprueba:**
- `node --test tests/filtrar.test.ts` → 4 de 4 casos en verde: búsqueda insensible a mayúsculas (`"BRUMA"` → Bruma), recorte de espacios (`"  vol  "` → Voltaria), texto vacío/espacios devolviendo copia nueva sin mutar el array original y arreglo vacío cuando no hay coincidencias.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → 115 módulos compilados en 139 ms.
- En la app (`npm run dev`): al escribir `"BRUMA"` en el buscador solo aparece Bruma; al borrar el texto vuelve a mostrarse el catálogo completo de 18 héroes y si no hay coincidencias aparece un aviso `role="status"`.

**Decisión propia:** en `filtrarHeroes` usé `toLocaleLowerCase().trim()` y devolví una copia `[...heroes]` cuando el filtro está vacío en vez de regresar la misma referencia, evitando efectos secundarios si el consumidor transforma el resultado; en `App.tsx` añadí un estado vacío explícito (`visibles.length === 0`) para diferenciar «sin coincidencias» de un error de carga. Commit `f8ae8f2`.

## Módulo 3 · Recorrer arrays y objetos

**Requisito:** implementar `resumirEquipo(equipo)` en `packages/dominio/resumir.ts` para recorrer el arreglo de héroes y calcular coste total, potencia redondeada y roles únicos sin mutar la entrada; comprobarla con pruebas unitarias e importarla en `labs/vite/src/App.tsx` para mostrar el resumen en la interfaz.

**Dónde:**
- `packages/dominio/resumir.ts` → función `resumirEquipo(equipo: Heroe[])`, que recorre `equipo` en una sola pasada con `reduce` acumulando `coste`, `potenciaTotal` (`fuerza + inteligencia + velocidad`) y roles únicos mediante `Set<string>`.
- `labs/vite/src/App.tsx`, líneas 56-57 → cálculo derivado `const resumen = carga.estado === "listo" ? resumirEquipo(carga.datos.slice(0, 3)) : null`.
- `labs/vite/src/App.tsx`, líneas 67-72 → renderizado dentro de `<main>` de `{resumen.coste} créditos · {resumen.potencia} de potencia · Roles: {resumen.roles.join(", ")}`.

**Cómo se comprueba:**
- `node --test tests/resumir.test.ts` → 3 de 3 casos en verde: equipo vacío (`{ coste: 0, potencia: 0, roles: [] }`), suma de coste + potencia redondeada + deduplicación de roles sin mutar `Object.freeze`, y redondeo con un solo héroe.
- Ejecución directa sobre los 3 primeros héroes reales de `/api/nexo/v1/catalogo` → `{ coste: 75, potencia: 184, roles: ['Vanguardia', 'Control', 'Soporte'] }`.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → 116 módulos compilados en 139 ms.
- En la app (`npm run dev`): tras cargar el catálogo se muestra el resumen de créditos, potencia y roles en `<main>`.

**Decisión propia:** acumulé coste, potencia y roles en un único `reduce` usando `new Set<string>()` en lugar de encadenar varios recorridos (`reduce` + `map` + `filter`) y devolver un arreglo con roles duplicados; además en `App.tsx` también rendericé `resumen.roles.join(", ")` junto a créditos y potencia para exponer en la interfaz las tres propiedades que calcula la función. Commit `8aca49b`.

## Módulo 3 · Spread y rest

**Requisito:** implementar en `packages/dominio/reclutar.ts` la función inmutable `reclutar(equipo, heroe)` con operador spread (límite de 4 integrantes y sin duplicados por `id`) y la función `sumarCreditos(...costes)` con parámetro rest; validarlas con pruebas unitarias que detecten mutaciones y conectarlas al estado del equipo en `labs/vite/src/App.tsx` mostrando `equipo.length` en el encabezado.

**Dónde:**
- `packages/dominio/reclutar.ts` → `reclutar(equipo: Heroe[], heroe: Heroe): Heroe[]` usando `[...equipo, heroe]` y `sumarCreditos(...costes: number[]): number`.
- `labs/vite/src/App.tsx`, líneas 15 y 20-23 → estado `equipo` (`useState<Heroe[]>([])`) y manejador `onReclutar` que actualiza de forma funcional con `setEquipo((actual) => reclutar(actual, heroe))`.
- `labs/vite/src/App.tsx`, líneas 63, 75-83 y 126-132 → cálculo `sumarCreditos(...equipo.map((h) => h.coste))`, contador `Equipo: {equipo.length} / 4 · {creditosEquipo} créditos` en `<header>`, aviso de cupo lleno y envío de `onReclutar`, `enEquipo` y `deshabilitado` a `TarjetaHeroe`.
- `labs/vite/src/TarjetaHeroe.tsx`, líneas 36-42 → botón deshabilitado cuando el héroe ya pertenece al equipo (`En equipo`) o el cupo de 4 está completo.

**Cómo se comprueba:**
- `node --test tests/reclutar.test.ts` → 4 de 4 casos en verde: comprueba inmutabilidad con `Object.freeze([h1])` (fallaría si se usara `push`), evita duplicar el mismo `id`, bloquea el quinto integrante y verifica `sumarCreditos()` con 0, 1 y múltiples argumentos.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → 117 módulos compilados en 137 ms.
- En la app (`npm run dev`): al reclutar héroes distintos el contador del encabezado sube hasta `4 / 4` sumando sus créditos; pulsar de nuevo el mismo héroe no lo duplica y al llegar a cuatro se muestra el aviso de equipo completo y se deshabilitan los demás botones.

**Decisión propia:** además de conectar `reclutar` en el `onReclutar` de `App.tsx`, integré `sumarCreditos(...equipo.map((h) => h.coste))` en el encabezado y agregué props opcionales `enEquipo` y `deshabilitado` en `TarjetaHeroe` para reflejar visualmente tanto los héroes ya reclutados como el tope de cuatro, sin romper la firma mínima `{ heroe, onReclutar }` del paso 2. Commit `87dca1d`.

## Módulo 3 · JavaScript moderno

**Requisito:** implementar `etiquetaMision(mision?)` en `packages/dominio/etiqueta.ts` usando encadenamiento opcional (`?.`) y fusión nula (`??`) para conservar presupuesto `0` y aplicar `"Sin misión"` / `100` solo ante `null` o `undefined`; integrarla en `labs/vite/src/App.tsx` mostrando `etiqueta.nombre` y `etiqueta.presupuesto`, y añadir un `import()` dinámico para cargar el detalle de la misión bajo demanda al abrirlo.

**Dónde:**
- `packages/dominio/etiqueta.ts` → `etiquetaMision(mision?)`, aplicando `mision?.nombre ?? "Sin misión"` y `mision?.presupuesto ?? 100`.
- `labs/vite/src/DetalleMision.tsx` → componente cargado bajo demanda que muestra el detalle de la misión y compara el presupuesto contra el coste actual del equipo.
- `labs/vite/src/App.tsx`, líneas 12, 68-71, 83-94 y 101-110 → import dinámico `const DetalleMision = lazy(() => import("./DetalleMision"))`, cálculo de `etiqueta = etiquetaMision({ nombre: "Apagón en el puerto", presupuesto: 0 })`, encabezado con nombre y presupuesto, botón alternador y renderizado envuelto en `<Suspense>`.

**Cómo se comprueba:**
- `node --test tests/etiqueta.test.ts` → 4 de 4 casos en verde: preserva `presupuesto: 0` para `"Apagón en el puerto"`, devuelve `"Sin misión"` y `100` con `undefined` o valores `null`, y conserva `""` y `0` sin confundirlos con nulos.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → `vite v8.4.0` generó un chunk separado para el import dinámico: `dist/assets/DetalleMision-glq6lNmP.js` (0.67 kB) aparte del bundle principal `index-*.js`.
- En la app (`npm run dev`): el encabezado muestra `Apagón en el puerto · Presupuesto: 0 créditos` (conservando el `0`), y solo al pulsar `Ver detalle de misión` se descarga el chunk de `DetalleMision` y aparece el panel.

**Decisión propia:** usé `??` en lugar de `||` precisamente porque en JavaScript `0` es falsy y con `||` un presupuesto de `0` se habría sobrescrito a `100`; para el import dinámico utilicé `React.lazy(() => import("./DetalleMision"))` con `<Suspense>` y un fallback `role="status"` en vez de cargar el detalle en el bundle inicial, logrando code-splitting verificable en `dist/assets/`. Commit `0ab254e`.

## Módulo 3 · Funciones síncronas y asíncronas

**Requisito:** implementar la función asíncrona `cargarJSON<T>(url, signal?)` en `packages/dominio/cargar.ts` verificando `res.ok` y propagando `AbortSignal`; sustituir `fetch` en `labs/vite/src/App.tsx` por `cargarJSON` conservando `finally` y la cancelación en la limpieza del efecto, y usar `Promise.all` para cargar recursos independientes en paralelo.

**Dónde:**
- `packages/dominio/cargar.ts` → `cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T>`, lanza `Error(\`Error ${res.status}\`)` si `!res.ok` y parsea la respuesta JSON.
- `labs/vite/src/App.tsx`, líneas 36-80 → efecto que define `url`, dispara en paralelo `/catalogo` y `/misiones` mediante `Promise.all([peticionCatalogo, peticionMisiones])` compartiendo `controller.signal`, valida los héroes con `validarCatalogo`, maneja errores ignorando abortos, cierra `sincronizando` en `finally` y cancela con `return () => controller.abort()`.
- `labs/vite/src/App.tsx`, líneas 86 y 98-103 → usa la primera misión real cargada en `etiquetaMision(misiones[0])` y muestra tanto el conteo de misiones cargadas como el estado `sincronizando`.

**Cómo se comprueba:**
- `node --test tests/cargar.test.ts` → 4 de 4 casos en verde: respuesta 200 OK con JSON parseado, error HTTP 404 lanzando `Error 404`, cancelación vía `AbortController` rechazando con `AbortError` y carga concurrente de dos recursos con `Promise.all`.
- Ejecución real contra la API v1 con `Promise.all([cargarJSON(.../catalogo), cargarJSON(.../misiones)])` → `18 heroes, 6 misiones`.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → 121 módulos compilados en 148 ms.
- En la app (`npm run dev`): catálogo y misiones cargan en paralelo, una URL errónea muestra el mensaje `Error <status>` con botón `Reintentar`, y desmontar o reintentar aborta las peticiones pendientes sin actualizar estado obsoleto.

**Decisión propia:** aproveché que la API v1 expone tanto `/catalogo` como `/misiones` para cargar ambos recursos independientes en un mismo `Promise.all` compartiendo un único `AbortController`; así evito peticiones en cascada, mantengo la validación Zod de héroes sobre el primer resultado y conecto `etiquetaMision(misiones[0])` con datos reales (mostrando `Sin misión · 100` mientras llega la respuesta). Commit `d55fd95`.

## Módulo 4 · Hooks desde cero

**Requisito:** crear el custom hook `useCatalogo` en `labs/vite/src/useCatalogo.ts` apoyado en `cargarJSON` con estado `cargando`, función de reintento y cancelación al desmontar mediante `AbortController`; sustituir la carga directa de `App.tsx` por `useCatalogo`, permitir desmontar el catálogo para verificar la cancelación en Network, y conectar `equipoReducer` mediante `useReducer`.

**Dónde:**
- `labs/vite/src/useCatalogo.ts` → custom hook `useCatalogo(urlBase)`, encapsula `EstadoCarga<DatosCentral>`, `useEffect` con `AbortController` y `Promise.all` (`/catalogo` + `/misiones`), validación Zod con `validarCatalogo`, `cargando`, `error` y `reintentar` con `useCallback`.
- `packages/dominio/equipoReducer.ts` → reducer puro `equipoReducer(ids, accion)` con acciones discriminadas `AccionEquipo` (`añadir`, `retirar`, `vaciar`), respetando el tope de 4 integrantes y evitando duplicados sin mutar el estado.
- `labs/vite/src/App.tsx`, líneas 26-52, 71-73, 106-114 y 150-192 → `App` gestiona `idsEquipo` con `useReducer(equipoReducer, [])`, botón `Vaciar equipo` y botón `Ocultar catálogo` / `Mostrar catálogo` que desmonta `VistaCatalogo` (donde vive `useCatalogo(url)` con sus botones `Recargar catálogo` y `Reintentar`).
- `labs/vite/src/TarjetaHeroe.tsx`, líneas 38-50 → permite reclutar (`añadir`) o retirar (`retirar`) un integrante directamente desde su tarjeta.

**Cómo se comprueba:**
- `node --test tests/equipoReducer.test.ts` → 4 de 4 casos en verde: `añadir` inmutable con `Object.freeze`, bloqueo de duplicados y quinto integrante, `retirar` inmutable y `vaciar` devolviendo `[]`.
- Suite acumulada (`node --test tests/catalogoSchema.test.ts tests/filtrar.test.ts tests/resumir.test.ts tests/reclutar.test.ts tests/etiqueta.test.ts tests/cargar.test.ts tests/equipoReducer.test.ts`) → 27 de 27 casos en verde.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → 123 módulos compilados en 160 ms.
- En la app (`npm run dev`): pulsar `Recargar catálogo` o `Reintentar` dispara una nueva petición mostrando `Buscando héroes…`; pulsar `Ocultar catálogo` durante una petición lenta (Network con throttling `Slow 3G`) desmonta `VistaCatalogo` y cancela las solicitudes en vuelo en la pestaña Network; reclutar, retirar y vaciar actualizan `idsEquipo` mediante `useReducer`.

**Decisión propia:** separé la vista consumidora de `useCatalogo` en el subcomponente `VistaCatalogo` controlado por el estado `catalogoVisible` en `App` porque si el hook vivía directamente en el componente raíz nunca se desmontaba y no era posible comprobar la cancelación de `AbortController` en Network; además diseñé `equipoReducer` guardando solo IDs (`number[]`) con acciones `añadir`, `retirar` y `vaciar` para mantenerlo alineado con el contrato de `plantillas/web/context/equipo.tsx` del paso 10. Commit `0349550`.

## Módulo 5 · Gestión de estado global

**Requisito:** completar `equipoReducer` y el tipo `Accion` en `packages/dominio/equipoReducer.ts` manejando solo IDs (`añadir`, `retirar`, `vaciar` y `default`); reemplazar el estado local del equipo sin duplicarlo, derivar integrantes con `heroes.filter(h => ids.includes(h.id))` y extraer el reducer a un proveedor React Context compartido entre catálogo y formación sin almacenar una segunda copia del catálogo remoto.

**Dónde:**
- `packages/dominio/equipoReducer.ts`, líneas 1-20 → tipo discriminado `Accion` y función pura `equipoReducer(ids, accion)` con tope de 4 integrantes, bloqueo de duplicados, inmutabilidad y rama defensiva `default`.
- `labs/vite/src/context/EquipoContext.tsx`, líneas 1-28 → `EquipoProvider` (mantiene el único `useReducer(equipoReducer, [])` memorizando `{ ids, dispatch }` con `useMemo`, guardando únicamente IDs y `dispatch`) y hook `useEquipo()` que lanza error si se invoca fuera de `<EquipoProvider>`.
- `labs/vite/src/App.tsx`, líneas 21-48, 136-166, 168-207 y 209-216 → `App` envuelve `ContenidoCatalogo` en `<EquipoProvider>`; `ContenidoCatalogo` usa `useEquipo()` para vaciar el equipo sin *prop drilling* hacia `VistaCatalogo`; `VistaCatalogo` y `VistaFormacion` consumen el mismo Context, derivando los integrantes con `heroes.filter(h => ids.includes(h.id))`, mostrando resumen/lista en `VistaFormacion` y sincronizando reclutar y retirar entre ambas vistas.

**Cómo se comprueba:**
- `node --test tests/equipoReducer.test.ts` → 6 de 6 casos en verde (`añadir` inmutable con `Object.freeze`, bloqueo de duplicados y quinto integrante, `retirar` existente e inexistente sin mutar, `vaciar` y rama `default` devolviendo la misma referencia).
- Suite acumulada (`node --test tests/catalogoSchema.test.ts tests/filtrar.test.ts tests/resumir.test.ts tests/reclutar.test.ts tests/etiqueta.test.ts tests/cargar.test.ts tests/equipoReducer.test.ts`) → 29 de 29 casos en verde en 7 suites.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → `vite v8.4.0` transformó 124 módulos en 143 ms (conservando el chunk dinámico `DetalleMision-*.js` de 0.67 kB).
- En la app (`npm run dev`): reclutar un héroe en el catálogo lo añade inmediatamente a `VistaFormacion` con su coste, potencia y roles; pulsar `Retirar` en `VistaFormacion` vuelve a habilitar `Reclutar` en su `TarjetaHeroe`, y `Vaciar equipo` limpia ambas vistas a la vez.

**Decisión propia:** mantuve `EquipoProvider` en la raíz guardando únicamente `ids: number[]` y `dispatch` mientras `useCatalogo(url)` permanece dentro de `VistaCatalogo`; así el equipo reclutado sobrevive al ocultar y volver a mostrar el catálogo, se conserva la cancelación de peticiones con `AbortController` al desmontar `VistaCatalogo` y el Context nunca duplica los objetos del catálogo remoto, que se derivan en render con `heroes.filter(h => ids.includes(h.id))`. Commit `679e1fc`.

## Módulo 5 · Formatos de intercambio

**Requisito:** implementar `serializarFiltros(nombre, rol)` en `packages/dominio/filtros.ts` usando `URLSearchParams` (conservando `ñ`, espacios y `&`, incluyendo ambas claves y admitiendo filtros vacíos); integrarla en `labs/vite/src/App.tsx` inicializando los filtros desde `window.location.search` y renderizando `<a href={enlace}>Compartir filtros</a>`, además de documentar la validación y los límites de `JSON`, `URLSearchParams` y `FormData`.

**Dónde:**
- `packages/dominio/filtros.ts`, líneas 1-7 → `serializarFiltros(nombre, rol)`, construye `URLSearchParams` fijando siempre las claves `nombre` y `rol` con `.trim()` y devuelve `params.toString()`.
- `labs/vite/src/App.tsx`, líneas 27-34 y 40-44 → extrae los roles únicos del catálogo, inicializa `nombre` y `rol` desde `new URLSearchParams(window.location.search)` con `?? ""`, encadena el filtro por nombre y rol en `visibles` y construye `enlace = \`${window.location.pathname}?${serializarFiltros(nombre, rol)}\``.
- `labs/vite/src/App.tsx`, líneas 116-145 → controles `<input id="filtro-nombre-heroe">` y `<select id="filtro-rol-heroe">`, enlace `<a href={enlace}>Compartir filtros</a>` y mensaje de estado vacío para los filtros actuales.

**Cómo se comprueba:**
- `node --test tests/filtros.test.ts` → 4 de 4 casos en verde: conserva `ñ`, tildes, espacios y `&` al decodificar sin crear claves extra, incluye `nombre` y `rol`, admite filtros vacíos devolviendo `""` (y no `null`) y recorta espacios sobrantes en bordes.
- Suite acumulada (`node --test tests/catalogoSchema.test.ts tests/filtrar.test.ts tests/resumir.test.ts tests/reclutar.test.ts tests/etiqueta.test.ts tests/cargar.test.ts tests/equipoReducer.test.ts tests/filtros.test.ts`) → 33 de 33 casos en verde en 8 suites.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → `vite v8.4.0` transformó 125 módulos en 152 ms.
- En la app (`npm run dev`): filtrar por nombre (ej. `Raíz`) y rol (`Soporte`) reduce la cuadrícula a quienes cumplen ambos criterios; abrir `Compartir filtros` en una pestaña nueva conserva los parámetros codificados en la URL y restaura automáticamente ambos controles y el listado filtrado.

**Decisión propia:** inicialmente omití las claves vacías con condicionales `if`, pero al decodificar con `URLSearchParams.get()` las pruebas recibían `null` en lugar de `""`; cambié `serializarFiltros` para registrar siempre ambas claves con `.trim()` y encadené el filtro por `rol` en `visibles` para que el enlace compartido restaure tanto los controles como los resultados. Criterios de formatos y límites: **JSON** para recursos estructurados de la API (validado en runtime con Zod en `catalogoSchema.ts`, sin soporte nativo de binarios/`File` ni `Date`), **`URLSearchParams`** para filtros compartibles en URL (todo llega como `string`, visible en historial y con límite de longitud, siempre normalizado con `?? ""`) y **`FormData`** para captura nativa de formularios y archivos (valores `string | File | null` que requieren comprobación de tipo; se integrará en profundidad en el paso de formularios). Commit `c5fe55e`.

## Módulo 4 · Componentes UI modernos

**Requisito:** implementar el componente `EstadoCatalogo(props)` en `labs/vite/src/EstadoCatalogo.tsx` sin modificar el contrato de `Props`, cubriendo los cuatro estados (`cargando` con `role="status"`, `error` con `props.error` en `role="alert"` y botón `Reintentar`, `listo` vacío con «Sin héroes» y `listo` con datos mostrando un botón por héroe que llama `onSeleccionar(id)`); importarlo en `labs/vite/src/App.tsx` y comprobar los cuatro estados con ratón y teclado.

**Dónde:**
- `labs/vite/src/EstadoCatalogo.tsx`, líneas 1-34 → tipo `Props` intacto y componente `EstadoCatalogo(props)` con retornos tempranos para `cargando` (`role="status"`), `error` (`role="alert"` + `<button type="button" onClick={props.onReintentar}>`), vacío (`Sin héroes`) y listado semántico `<ul>` con `<button type="button">` nativos conectados a `props.onSeleccionar(h.id)`.
- `labs/vite/src/App.tsx`, líneas 50-53 y 109-115 → manejador `manejarEleccion(id)` que actualiza `seleccionado` e integración de `<EstadoCatalogo estado={carga.estado} heroes={visibles} error={error} onReintentar={reintentar} onSeleccionar={manejarEleccion} />` reemplazando los ternarios previos de carga, error y vacío.
- `labs/vite/src/App.tsx`, líneas 117-163 → mantiene los controles de filtro visibles en estado `"listo"` (incluso sin resultados) y renderiza la cuadrícula `<TarjetaHeroe />` debajo cuando `visibles.length > 0`.
- `packages/estilos/primitivos.css`, líneas 1-26; `packages/estilos/semanticos.css`, líneas 1-29; `packages/estilos/escalas.css`, líneas 1-35; `packages/estilos/base.css`, líneas 1-74 y `packages/estilos/contraste.ts`, líneas 1-34 (`tests/contraste.test.ts`, líneas 1-131) → sistema de tokens en dos capas (primitivos `--nexo-*` + semánticos `--color-*`/`--fuente-*`), escalas fluidas, estilos base globales, tema `.tema-formacion` y verificación automática de contraste WCAG 2.2 y ausencia de colores escritos a mano en CSS Modules.
- `apps/web/app/globals.css`, líneas 1-12; `apps/web/app/layout.tsx`, líneas 1-43 y `apps/web/app/esqueleto.css`, líneas 1-81 → importación ordenada de las cuatro hojas compartidas de `packages/estilos/` en Next.js, carga de `DM_Sans` y `Space_Grotesk` vía `next/font/google` en `<html>` y maquetación global solo con tokens.
- `apps/web/components/TarjetaHeroe.module.css`, líneas 1-92; `apps/web/components/TarjetaHeroe.tsx`, líneas 1-75 y `apps/web/components/Interfaz.module.css`, líneas 1-254 → CSS Modules sin colores hexadecimales escritos a mano aplicados en `TarjetaHeroe`, `FiltrosCatalogo`, `CatalogoPaginado`, `PanelEquipo`, `BriefingMision`, `FormularioAcceso`, `FormularioMision`, `GestorEquipos` y las páginas `app/page.tsx`, `app/formacion/[id]/page.tsx`, `app/heroes/[id]/page.tsx`, `app/error.tsx` y `app/heroes/[id]/not-found.tsx`.

**Cómo se comprueba:**
- `node --test tests/estadoCatalogo.test.ts` → 4 de 4 casos en verde: verifica HTML con `role="status"` en `cargando`, `role="alert"` + mensaje recibido + callback `onReintentar` en `error`, texto «Sin héroes» con lista vacía, y lista `<ul>` con botones `<button type="button">` invocando `onSeleccionar(37)` y `onSeleccionar(42)`.
- Suite acumulada (`node --test tests/catalogoSchema.test.ts tests/filtrar.test.ts tests/resumir.test.ts tests/reclutar.test.ts tests/etiqueta.test.ts tests/cargar.test.ts tests/equipoReducer.test.ts tests/filtros.test.ts tests/estadoCatalogo.test.ts`) → 37 de 37 casos en verde en 9 suites.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → `vite v8.4.0` transformó 126 módulos en 150 ms (y 146 ms tras añadir las pruebas).
- Comprobación manual en la app (`npm run dev`): pulsar `Recargar catálogo` muestra el estado `cargando` (`role="status"`); abrir `/?fixture=invalido` muestra el error en `role="alert"` con botón `Reintentar`; escribir un filtro sin coincidencias muestra «Sin héroes» sin ocultar los controles; con resultados, navegar con `Tab` y activar un botón con `Enter`/`Space` o ratón actualiza el aviso `Héroe elegido`.
- Pruebas del editor del taller para pasos 30–36 (`primitivos.css`, `semanticos.css`, `escalas.css`, `base.css`, `contraste.ts`, `globals.css` y `TarjetaHeroe.module.css`) → todas aprobadas; `npx vitest run tests/contraste.test.ts` → 11 de 11 casos en verde, comprobando los pares reales de la paleta (`texto/superficie` `14.03:1`, `texto-suave/superficie` `9.98:1`, `texto-tenue/superficie` `7.51:1`, `acento-lima/fondo` `13.82:1`, `sobre-acento/lima` `12.43:1`, `sobre-acento/oro` `9.61:1`, `borde/fondo` `1.71:1`, `borde-fuerte/fondo` `4.74:1`, `borde-fuerte/superficie` `4.21:1`) y verificando 0 códigos hexadecimales en `apps/web/components/*.module.css` y `apps/web/app/esqueleto.css`.
- Búsqueda `Select-String -Path "apps/web/components/*.module.css" -Pattern "#[0-9a-fA-F]{3,8}"` (equivalente a `grep -rnE "#[0-9a-fA-F]{3,8}" components --include=*.module.css`) → `Sin colores escritos a mano`.
- Suite final del monorepo: raíz `npm test` (`26` archivos, `197` pruebas en verde), `npm run lint` (0 errores), `npm run format:check`, `npm run typecheck`, `npm run build` (`132` módulos en 174 ms), `labs/signals` `npm run build` (`22` módulos en 147 ms) y `apps/web` (`npx tsc --noEmit`, `npm run lint` sin errores ni warnings y `npm run build` con Next.js 16.5.1 compilando las 8 rutas sin errores). Verificación visual en `/catalogo` (acento lima) y `/formacion/1` (acento dorado heredado de `.tema-formacion` sin duplicar reglas).

**Decisión propia:** mantuve `EstadoCatalogo` como un componente UI presentacional desacoplado respetando el contrato mínimo de `Props` (`{ id, nombre }[]`) en lugar de incrustar `TarjetaHeroe` o el Context dentro de él; en `VistaCatalogo` lo saqué fuera de los antiguos ternarios de carga/error/vacío para que gestione de verdad los cuatro estados, dejando los filtros visibles en estado `"listo"` (evitando quedar atrapado al buscar sin coincidencias) y usando botones `<button type="button">` nativos en una lista `<ul>` para garantizar navegación y activación por teclado sin ARIA redundante. Además, en la arquitectura de diseño (pasos 30–36), separar **tokens primitivos** (`--nexo-lima-300`, `--nexo-oro-300`) de **tokens semánticos** (`--color-acento`, `--color-acento-hover`, `--color-foco`) desacopla el *valor* de su *intención*, permitiendo que `.tema-formacion` cambie la vista a dorado por cascada sin duplicar estilos en `TarjetaHeroe.module.css` ni en `Interfaz.module.css`; al auditar los tokens con `contraste.ts` confirmamos que `--color-borde` (`#304243` sobre `#0c181a`) da solo `1.71:1` (por debajo del mínimo `3:1` de WCAG 2.2 1.4.11 para controles de interfaz), por lo que `--color-borde` se reserva a divisores/tarjetas decorativas mientras que los campos de formulario y botones secundarios usan `--color-borde-fuerte` (`#6d897a`, `4.74:1` sobre fondo y `4.21:1` sobre superficie); y consolidé en `Interfaz.module.css` las utilidades de componentes de `apps/web` (formularios, filtros, chips, alertas, diálogos con `overscroll-behavior: contain` y cuadrículas) consumiendo únicamente `var(--...)` y reemplazando los bloques `<Pendiente>` de la portada por las misiones reales cargadas en el servidor. Commits `1c8be2e`, `25e2637`, `3a49eab`, `d06171e`, `2ee1ce0`, `df3f849`, `f63a4af` y `469b74f`.

## Módulo 3 · Tooling y flujo de desarrollo

**Requisito:** definir en `package.json` los seis scripts de flujo (`dev`, `typecheck`, `lint`, `format:check`, `test` con `vitest run` sin modo watch, y `build` encadenando comprobación de tipos con `vite build` mediante `&&`) conservando dependencias y scripts previos; instalar y configurar ESLint, Prettier y Vitest en el proyecto, ejecutar los seis scripts y corregir los errores encontrados.

**Dónde:**
- `package.json`, líneas 6-15 y 21-36 → scripts `dev`, `typecheck`, `lint`, `format:check`, `format`, `test` (`vitest run`), `build` (`npm run typecheck && vite build --config labs/vite/vite.config.ts`) y `preview`, más `devDependencies` de ESLint, `typescript-eslint`, `react-hooks`, `react-refresh`, `eslint-config-prettier`, Prettier y Vitest.
- `eslint.config.js`, líneas 1-42 → configuración *flat* ESM de ESLint para TypeScript + React Hooks + React Refresh + `eslint-config-prettier`, ignorando `dist/**`, `node_modules/**`, `.next/**`, `plantillas/**` y `tests/e2e/**`.
- `.prettierrc`, líneas 1-6 y `.prettierignore`, líneas 1-6 → reglas de formato (`semi`, `singleQuote: false`, `trailingComma: "es5"`, `endOfLine: "auto"`) y exclusiones (`node_modules`, `dist`, `.next`, `package-lock.json`, `plantillas`, `docs`).
- `vitest.config.ts`, líneas 1-8 → configura Vitest sobre `tests/**/*.test.ts` excluyendo `tests/e2e/**`, `node_modules/**` y `dist/**`; además se migraron los 9 archivos `tests/*.test.ts` de `node:test` a `vitest`.
- `labs/vite/src/useCatalogo.ts`, líneas 13-76 → corrige `react-hooks/set-state-in-effect` derivando `cargando` con `claveActual` (`${urlBase}#${intento}`) y `resuelto`.
- `labs/vite/src/context/equipoContexto.ts`, líneas 1-17 y `labs/vite/src/context/EquipoContext.tsx`, líneas 1-12 → separa contexto/hook del componente `EquipoProvider` para cumplir `react-refresh/only-export-components`.

**Cómo se comprueba:**
- `npm run lint` (`eslint .`) → 0 errores y 0 warnings.
- `npm run format:check` (`prettier --check .`) → `All matched files use Prettier code style!`.
- `npm run typecheck` (`tsc --noEmit`) → sin errores.
- `npm test` (`vitest run`) → ejecuta las 9 suites y termina sin modo watch: `Test Files 9 passed (9)`, `Tests 37 passed (37)` en 856 ms.
- `npm run build` (`npm run typecheck && vite build --config labs/vite/vite.config.ts`) → ejecuta primero `tsc --noEmit` y luego compila 127 módulos en 198 ms (si TypeScript falla, `&&` detiene el build).
- `npm run dev` → levanta el laboratorio Vite con `labs/vite/vite.config.ts`.

**Decisión propia:** en lugar de deshabilitar las reglas que saltaron al activar ESLint, corregí las causas reales: eliminé el `setState` síncrono dentro de `useEffect` en `useCatalogo.ts` derivando el estado de carga a partir de `claveActual`, separé `equipoContexto.ts` y `EquipoContext.tsx` para respetar Fast Refresh, agregué `eslint-config-prettier` al final de `eslint.config.js` para evitar conflictos entre ESLint y Prettier, excluí `plantillas/` y `tests/e2e/` en ESLint/Prettier/Vitest para aislar el laboratorio activo del esqueleto del paso 15 y de Playwright, y migré las 9 suites de `node:test` a `vitest` para unificar la ejecución bajo `npm test`. Commit `eeaf084`.

## Módulo 3 · Testing frontend

**Requisito:** implementar `probarReducer(reducer)` en `tests/equipo.contrato.ts` devolviendo `true` cuando el reducer recibido cumple todas las reglas (`añadir`, `retirar`, `vaciar`, sin duplicados, máximo 4 y sin mutar el array original) y `false` si falla o lanza; llevar los casos a `tests/equipo.test.ts` con Vitest contra `equipoReducer` del paso 10 y comprobar con `npm test` que distinguen una implementación correcta de versiones defectuosas.

**Dónde:**
- `tests/equipo.contrato.ts`, líneas 1-48 → helper `iguales(a, b)` y verificador `probarReducer(reducer)` envuelto en `try / catch`, que comprueba las 6 reglas (añadir, duplicados, quinto integrante, retirar, vaciar e inmutabilidad del arreglo original).
- `tests/equipo.test.ts`, líneas 1-44 → 5 pruebas unitarias en Vitest (`expect`, `.toEqual`, `.not.toBe` y `Object.freeze`) contra `equipoReducer`.
- `tests/equipo.test.ts`, líneas 46-131 → 6 pruebas de contrato y mutación sobre `probarReducer`: acepta `equipoReducer` (`true`) y rechaza implementaciones defectuosas (`false`) que permiten duplicados, mutan con `push`, aceptan un quinto integrante, fallan al retirar/vaciar o lanzan excepciones.
- `package.json`, líneas 21-39 → incorpora las dependencias de testing (`@testing-library/react`, `@testing-library/jest-dom`, `jsdom` y `@playwright/test`) junto a `vitest`.

**Cómo se comprueba:**
- `npx vitest run tests/equipo.test.ts` → 11 de 11 casos en verde (243 ms): 5 pruebas unitarias + 6 pruebas de contrato/mutación.
- `npm test` (`vitest run`) → suite acumulada: `Test Files 10 passed (10)`, `Tests 48 passed (48)` en 769 ms.
- `npm run lint` → 0 errores y 0 warnings; `npm run format:check` → `All matched files use Prettier code style!`.
- `npm run typecheck` (`tsc --noEmit`) → sin errores; `npm run build` → `127 modules transformed` en 147 ms.

**Decisión propia:** separé las pruebas unitarias directas (`expect` con `Object.freeze` sobre `equipoReducer`) de la función de contrato `probarReducer` en `tests/equipo.contrato.ts`, y además incorporé en `tests/equipo.test.ts` mutantes defectuosos intencionales (duplicados, quinto integrante, mutación con `push`, retirada/vaciado rotos y excepción lanzada) para verificar en cada `npm test` que las pruebas detectan fallos reales y no solo validan el camino feliz. Commit `3e8312d`.

## Módulo 4 · Meta-frameworks

**Requisito:** implementar `rutaHeroe(id)` (devolviendo `/heroes/{id}` y lanzando `Error` ante cero, negativos o decimales) y `EnlaceHeroe({ heroe })` en `apps/web/components/EnlaceHeroe.tsx`; crear la app Next.js en `apps/web` copiando el esqueleto de `plantillas/web`, usar `EnlaceHeroe` en `/catalogo`, crear `loading.tsx`, `error.tsx` y `not-found.tsx`, y verificar navegación, recarga de `/heroes/[id]` y manejo de rutas no encontradas.

**Dónde:**
- `apps/web/components/EnlaceHeroe.tsx`, líneas 1-11 → `rutaHeroe(id)` valida enteros positivos con `Number.isInteger(id) && id > 0` (lanzando `Error` en caso contrario) y `EnlaceHeroe({ heroe })` renderiza `<Link href={rutaHeroe(heroe.id)}>{heroe.nombre}</Link>`.
- `apps/web/app/catalogo/page.tsx`, líneas 1, 7-10 y 17-23 → renderiza `EnlaceHeroe` dentro de una lista semántica `<ul>/<li>` hacia las rutas dinámicas `/heroes/[id]`.
- `apps/web/app/heroes/[id]/page.tsx`, líneas 10-19 → ruta dinámica App Router que resuelve `await params`, convierte `idNum = Number(id)` y llama a `notFound()` de `next/navigation` cuando `!Number.isInteger(idNum) || idNum <= 0`.
- `apps/web/app/loading.tsx`, líneas 1-7; `apps/web/app/error.tsx`, líneas 1-12 y `apps/web/app/heroes/[id]/not-found.tsx`, líneas 1-10 → archivos de convención del App Router (`role="status"` de carga, *Error Boundary* cliente con `"use client"`, `role="alert"` y botón `reset`, y vista 404 con enlace a `/catalogo`).
- `eslint.config.js`, líneas 10-17 y `.prettierignore`, líneas 1-7 → excluyen `apps/**` del tooling de la raíz para convivir con la configuración ESLint propia de Next.js.

**Cómo se comprueba:**
- `npx vitest run tests/enlaceHeroe.test.ts` → 4 de 4 casos en verde (364 ms): genera `/heroes/{id}` para distintos IDs, rechaza con `Error` `0`, negativos, decimales, `NaN` e `Infinity`, valida `href` y texto en `EnlaceHeroe` para `{ id: 73, nombre: "Órbita" }`, y lanza `Error` con ID inválido.
- Suite acumulada (`npm test`) → `Test Files 11 passed (11)`, `Tests 52 passed (52)` en 956 ms.
- Raíz: `npm run lint`, `npm run format:check`, `npm run typecheck` y `npm run build` (`127 modules transformed`, 273 ms) → todos en verde.
- `apps/web`: `npm run lint` → 0 errores/warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 547 ms, TypeScript sin errores y generó `8/8` páginas más las rutas dinámicas `/heroes/[id]` y `/formacion/[id]`.
- Comprobación manual en `apps/web` (`npm run dev`): navegar desde `/catalogo` con `EnlaceHeroe` hacia `/heroes/1`, recargar directamente con `F5`, y abrir `/heroes/0`, `/heroes/1.5` o `/heroes/abc` mostrando la vista `not-found.tsx` con vuelta al catálogo.

**Decisión propia:** migré `EnlaceHeroe` de `<a>` a `Link` de `next/link` para aprovechar la navegación cliente sin recarga de Next.js manteniendo `rutaHeroe` como única fuente de validación de enteros positivos; ubiqué `not-found.tsx` dentro de `app/heroes/[id]/` junto a la comprobación `Number.isInteger(idNum) && idNum > 0` con `notFound()` para dar un 404 específico de expedientes, y aislé `apps/**` en el ESLint y Prettier de la raíz para que el laboratorio Vite y la app Next.js convivan sin conflictos de configuración. Commit `49fe8ec`.

## Módulo 4 · Arquitecturas de rendering

**Requisito:** implementar `cargarCatalogoServidor(api)` en `apps/web/lib/catalogoServidor.ts` consultando `GET {api}/catalogo` con `cache: "no-store"`, normalizando una barra final, devolviendo el JSON recibido, lanzando `Error` con propiedad `status` numérica ante fallos HTTP y propagando errores de red; invocarla desde el Server Component `apps/web/app/catalogo/page.tsx`, pasar los héroes a un Client Component para filtrar, contar con `loading.tsx` y `error.tsx`, y comprobar HTML inicial, filtro y diferencia entre `no-store` y datos estáticos.

**Dónde:**
- `apps/web/lib/catalogoServidor.ts`, líneas 1-29 → `cargarCatalogoServidor(api)` (normaliza `/` final con `.replace(/\/+$/, "")`, usa `fetch(..., { cache: "no-store" })`, adjunta `status` numérico al `Error` cuando `!respuesta.ok` y propaga errores de red) y helper `extraerHeroes(payload)` para estrechar `unknown` a `Heroe[]`.
- `apps/web/app/catalogo/page.tsx`, líneas 1-24 y `apps/web/app/formacion/[id]/page.tsx`, líneas 1-44 → Server Components `async` que invocan `cargarCatalogoServidor(API_NEXO)` + `extraerHeroes(payload)` y pasan el arreglo serializable a `<FiltrosCatalogo heroes={heroes} />` envuelto en `<Suspense>`.
- `apps/web/components/FiltrosCatalogo.tsx`, líneas 1-84 → Client Component (`"use client"`) que recibe `heroes`, lee filtros iniciales con `useSearchParams()`, arma el enlace compartible con `usePathname()` + `serializarFiltros`, aplica `filtrarHeroes(heroes, nombreFiltro, rolFiltro)` y renderiza estado vacío o `<TarjetaHeroe />`.
- `apps/web/components/TarjetaHeroe.tsx`, líneas 1-63 y `apps/web/context/equipo.tsx`, líneas 1-35 → tarjetas interactivas con `EnlaceHeroe` conectadas al `EquipoProveedor` con `useReducer(equipoReducer, [])`.
- `packages/dominio/filtrar.ts`, líneas 1-19 → amplía `filtrarHeroes(heroes, nombre, rol = null)` con filtro opcional por rol reutilizable en Vite y Next.js.

**Cómo se comprueba:**
- `npx vitest run tests/catalogoServidor.test.ts tests/filtrar.test.ts` → 10 de 10 casos en verde (315 ms): verifica `GET {api}/catalogo` con `cache: "no-store"`, normalización de barras finales, `Error` con `status` numérico (`400`), propagación de errores de red, validación en `extraerHeroes` y filtrado combinado por nombre y rol.
- Suite acumulada (`npm test`) → `Test Files 12 passed (12)`, `Tests 58 passed (58)` en 1.16 s.
- Raíz: `npm run lint`, `npm run format:check`, `npm run typecheck` y `npm run build` (`127 modules transformed`, 242 ms) → todos en verde.
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 613 ms, TypeScript sin errores, generando `8/8` páginas con `/catalogo` marcado como **`ƒ (Dynamic)`** (SSR por petición gracias a `cache: "no-store"`).
- Comprobación manual en `apps/web` (`npm start` / `npm run dev`): al abrir `/catalogo` cargan los 18 héroes desde el servidor (presentes ya en el HTML inicial), los filtros por nombre y rol actualizan la lista en cliente sin peticiones adicionales, y `app/loading.tsx` / `app/error.tsx` cubren estados de carga y fallo.

**Decisión propia:** separé la frontera Server/Client cargando los 18 héroes en `catalogo/page.tsx` con `cargarCatalogoServidor` (`cache: "no-store"`) para garantizar datos frescos en cada solicitud y renderizado dinámico `ƒ` (en contraste con datos estáticos/`force-cache`, que se congelan en build o requieren revalidación periódica pero reducen latencia), delegando solo la interactividad a `FiltrosCatalogo` (`"use client"`) con `useSearchParams` y `usePathname` sin tocar `window` en SSR; además centralicé `extraerHeroes` en `catalogoServidor.ts` para reutilizarlo en `/formacion/[id]` y amplié `filtrarHeroes` con `rol` opcional para mantener una única lógica de filtrado compartida entre Vite y Next.js. Commit `61dc317`.

## Módulo 5 · Servicios web

**Requisito:** implementar en `apps/web/lib/servicios.ts` los métodos `obtenerHeroes(pagina)` (`GET /heroes?pagina={pagina}`), `obtenerHeroe(id)` (`GET /heroes/{id}`) y `crearEquipo(token, datos)` (`POST /equipos` con `Content-Type: application/json` y `Authorization: Bearer <token>`) sobre `/api/nexo/v2`, devolviendo el JSON recibido, rechazando HTTP fallido con `Error` que conserve `error.mensaje` de la API y `status` numérico, y propagando errores de red sin `status`; importarlos (o separarlos en `catalogo.ts` y `equipos.ts`) en catálogo, detalle y formulario mostrando carga, error, reintento y resultado.

**Dónde:**
- `apps/web/lib/servicios.ts`, líneas 1-138 → tipos `EntradaEquipo`, `Pagina<T>`, `Equipo` y `ErrorHttp`; helpers internos `leerErrorApi` (extrae `error.mensaje` y `error.codigo` del sobre `{ error: { codigo, mensaje } }` de la API v2) y `pedirJSON` (adjunta `status` numérico en respuestas `!ok`, propaga fallos de red sin `status` y rechaza respuestas malformadas con `Error("Respuesta inválida")`), junto a `obtenerHeroes`, `obtenerHeroe` y `crearEquipo`.
- `apps/web/lib/catalogo.ts`, líneas 1-6 y `apps/web/lib/equipos.ts`, líneas 1-6 → módulos separados por dominio que re-exportan `obtenerHeroes`/`obtenerHeroe` y `crearEquipo` (preparando `equipos.ts` para el CRUD completo del paso 18).
- `apps/web/app/catalogo/page.tsx`, líneas 1-33 y `apps/web/components/CatalogoPaginado.tsx`, líneas 1-105 → Server Component dinámico (`export const dynamic = "force-dynamic"`) que carga la página inicial con `obtenerHeroes(paginaInicial)` y delega en `CatalogoPaginado` la navegación `Anterior`/`Siguiente`/`Recargar página` con estados de carga (`role="status"`), error (`role="alert"` + botón `Reintentar`) y tarjetas filtrables.
- `apps/web/app/heroes/[id]/page.tsx`, líneas 1-81 y `packages/dominio/tipos.ts`, líneas 1-29 → consulta `obtenerHeroe(idNum)`, redirige a `notFound()` si el ID es inválido o si la API responde `404` (dejando otros errores subir a `app/error.tsx` con `Intentar de nuevo`), y muestra retrato, rol, coste, poder, descripción y estadísticas recorriendo el objeto con `Object.entries`.
- `apps/web/app/formacion/[id]/page.tsx`, líneas 1-44 y `apps/web/components/PanelEquipo.tsx`, líneas 1-196 → pasa `heroes` al panel lateral, muestra los 4 puestos del escuadrón con `Retirar`/`Vaciar`, calcula el resumen con `resumirEquipo` e integra el formulario `Guardar equipo` que llama a `crearEquipo(token, { nombre, integrantes })` mostrando carga, error con `Reintentar` y resultado (`Equipo guardado` en `role="status"`).

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador → aprobadas para `obtenerHeroes`, `obtenerHeroe` y `crearEquipo` (incluyendo conservación de `error.mensaje`, `status` y propagación de error de red).
- `npx vitest run tests/servicios.test.ts` → 8 de 8 casos en verde (330 ms): `GET /heroes?pagina=1` paginado, JSON malformado (`Respuesta inválida` sin `status`), `GET /heroes/37`, `404` con `error.mensaje`/`codigo`/`status`, `POST /equipos` con `Content-Type` + `Authorization: Bearer` + cuerpo JSON, `401`, fallo de red sin `status` y re-exportación en `catalogo.ts`/`equipos.ts`.
- Suite acumulada (`npm test`) → `Test Files 13 passed (13)`, `Tests 66 passed (66)` en 1.14 s.
- Comprobación en vivo contra `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`: `GET /heroes?pagina=1` devolvió `count: 18`, 6 resultados y `next` a página 2; `GET /heroes/1` devolvió `Voltaria` (`Vanguardia`, `18` créditos); `GET /heroes/9999` respondió `404` (`HTTP_404: Recurso inexistente`); `POST /equipos` sin token respondió `401` (`HTTP_401: Inicia sesión`).
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`127 modules transformed`, 201 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 859 ms, TypeScript sin errores, con `/catalogo`, `/formacion/[id]` y `/heroes/[id]` renderizados dinámicamente (`ƒ`).

**Decisión propia:** centralicé la lectura del formato de error `{ error: { codigo, mensaje } }` y la validación de JSON en `pedirJSON`/`leerErrorApi` dentro de `apps/web/lib/servicios.ts`, y expuse las fachadas `catalogo.ts` y `equipos.ts` para evitar duplicación y dejar la estructura lista para el paso 18; en `/heroes/[id]` distinguí `404` (delegado a `notFound()` para mostrar `not-found.tsx`) de otros errores HTTP o de red (propagados a `app/error.tsx` con reintento), y en `PanelEquipo.tsx` mantuve las etiquetas accesibles `Nombre del equipo`, `Guardar equipo` y `Equipo guardado` (`role="status"`) junto al token de `useSesion()` en memoria (con campo opcional temporal hasta el paso 19) para alinear desde ya el formulario con el recorrido E2E. Commit `8a65ceb`.

## Módulo 5 · REST API

**Requisito:** implementar los 12 métodos REST en `apps/web/lib/operaciones.ts` (y organizarlos en `apps/web/lib/equipos.ts` conservando `crearEquipo` y `apps/web/lib/asignaciones.ts`) para `GET` colección (`listar*` devolviendo array), `GET /{id}` (`obtener*`), `POST` (`crear*`), `PUT /{id}` (`reemplazar*`), `PATCH /{id}` (`actualizar*`) y `DELETE /{id}` (`eliminar*` devolviendo `undefined` en `204` sin invocar `response.json()`), todos con `Authorization: Bearer <token>`, `Content-Type: application/json` en escritura, propagación de errores `400/401/403/404/409` con `status` y `error.mensaje` y errores de red sin `status`, conectados a listas, formularios y botones que vuelven a consultar tras cada escritura.

**Dónde:**
- `apps/web/lib/operaciones.ts`, líneas 1-231 → tipos `EntradaEquipo`, `Equipo`, `EntradaAsignacion`, `Asignacion` y `ErrorHttp`, helpers `leerErrorApi`, `pedirPrivado`, `pedirLista` y `pedirRecurso`, y los 12 métodos REST: `listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo`, `actualizarEquipo`, `eliminarEquipo`, `listarAsignaciones`, `obtenerAsignacion`, `crearAsignacion`, `reemplazarAsignacion`, `actualizarAsignacion` y `eliminarAsignacion`.
- `apps/web/lib/equipos.ts`, líneas 1-11; `apps/web/lib/asignaciones.ts`, líneas 1-11 y `apps/web/lib/servicios.ts`, líneas 1-74 → reparten los métodos en `equipos.ts` (6) y `asignaciones.ts` (6), reutilizando `leerErrorApi` y `crearEquipo` de `operaciones.ts` sin duplicar lógica ni romper los imports del paso 17.
- `apps/web/app/equipos/page.tsx`, líneas 1-18 y `apps/web/components/GestorEquipos.tsx`, líneas 1-697 → vista `/equipos` con enlace a `/ingresar` sin sesión, carga simultánea de `listarEquipos` y `listarAsignaciones`, consulta de detalle (`obtenerEquipo`/`obtenerAsignacion`), edición parcial con `PATCH` (`Guardar cambios`) y reemplazo completo con `PUT` (`Reemplazar equipo (PUT)` / `Reemplazar asignación (PUT)`), creación de asignaciones (`crearAsignacion`), eliminación `DELETE` (`204`) y recarga automática desde la API tras cada escritura; muestra errores HTTP (`400`, `401`, `403`, `404`, `409`) en `role="alert"` con botón `Reintentar`.
- `apps/web/components/PanelEquipo.tsx`, líneas 1-259 → además de `crearEquipo`, conecta `crearAsignacion(token, { equipoId, misionId })` tras guardar un equipo en `/formacion/[id]` con estados de carga, error/reintento y confirmación.
- `tests/operaciones.test.ts`, líneas 1-346 → 20 pruebas unitarias en Vitest que verifican URL, verbo HTTP, `Authorization`, `Content-Type`, cuerpo JSON, `204` sin llamar a `response.json()`, matriz de errores `400/401/403/404/409`, fallo de red sin `status`, validación de array en listas y re-exportación en `equipos.ts`/`asignaciones.ts`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/operaciones.ts`) → aprobadas las 12 operaciones (URL, verbo, token, cuerpo, retorno real, `204` sin JSON y errores `400/401/403/404/409` y de red).
- `npx vitest run tests/operaciones.test.ts` → 20 de 20 casos en verde (578 ms).
- Suite acumulada (`npm test`) → `Test Files 14 passed (14)`, `Tests 86 passed (86)` en 1.19 s (incluyendo las 8 pruebas previas de `tests/servicios.test.ts` sin regresiones).
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`127 modules transformed`, 369 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 1639 ms, TypeScript sin errores, generando todas las rutas incluyendo `/equipos` y `/formacion/[id]`.

**Decisión propia:** unifiqué los 12 métodos privados sobre un único helper `pedirPrivado` en `apps/web/lib/operaciones.ts` que inyecta `Authorization: Bearer` en todas las rutas, agrega `Content-Type: application/json` solo cuando hay cuerpo (`POST`/`PUT`/`PATCH`) y retorna `undefined` inmediatamente en `DELETE`/`204` antes de tocar `respuesta.json()`; re-exporté `equipos.ts` y `asignaciones.ts` desde `operaciones.ts` (y compartí `crearEquipo`/`leerErrorApi` con `servicios.ts`) para mantener una sola fuente de verdad, y en `GestorEquipos.tsx` derivé el estado de carga inicial con `claveActual`/`claveResuelta` (evitando `setState` síncrono en `useEffect`), consultando de nuevo `listarEquipos` y `listarAsignaciones` tras cada escritura y conservando las etiquetas exactas (`Editar`, `Nombre del equipo`, `Guardar cambios`, `Eliminar` y `<strong>{equipo.nombre}</strong>`) requeridas por el recorrido E2E. Commit `7ef8c1f`.

## Módulo 5 · Autenticación y autorización

**Requisito:** implementar en `apps/web/lib/autenticacion.ts` los tipos `Credenciales`, `Usuario` y `Sesion`, y los cuatro métodos `registrarUsuario(datos)` (`POST /auth/registro`), `iniciarSesion(datos)` (`POST /auth/login`), `obtenerUsuarioActual(token)` (`GET /auth/me` con `Authorization: Bearer`) y `cerrarSesion(token)` (`POST /auth/logout` con `204` sin `response.json()`); conectarlos a registro, login, `SesionContext` en memoria (sin `localStorage` ni cookies) y botón `Salir`, manejando carga, errores HTTP (`400`, `401`, `403`, `409`), limpieza de sesión en `401`, reintento en fallo de red al salir, protección frente a respuestas tardías tras cerrar sesión y verificación de permisos por rol.

**Dónde:**
- `apps/web/lib/autenticacion.ts`, líneas 1-123 → tipos `Credenciales`, `Usuario`, `Sesion`; type guards `esUsuario` y `esSesion` (rechazan `Error("Respuesta inválida")` sin `status` ante JSON corrupto); helper `pedirAuth` (reutiliza `leerErrorApi`, propaga `status` numérico y evita `respuesta.json()` en `204`), y `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual` y `cerrarSesion`.
- `apps/web/context/sesion.tsx`, líneas 1-137 → `SesionProveedor` mantiene el token exclusivamente en memoria React, expone `guardarSesion`, `limpiarSesion`, `verificarSesion` (con `versionRef` para ignorar respuestas tardías de `/auth/me` tras cerrar sesión y limpiar en `401`) y `salir` (llama `cerrarSesion`, limpia en `204` y `401`, y ante fallo de red conserva el error en `errorSalida` para permitir reintento).
- `apps/web/app/ingresar/page.tsx`, líneas 1-17 y `apps/web/components/FormularioAcceso.tsx`, líneas 1-232 → formulario dual `Iniciar sesión` / `Crear cuenta` con etiquetas `Alias` y `Clave`, botón `Ingresar` (`Ingresando…` bloqueando doble envío) / `Registrarse`, redirección a `/` al entrar, errores en `role="alert"` y controles de verificación (`/auth/me`) y cierre cuando ya existe sesión.
- `apps/web/components/Cabecera.tsx`, líneas 1-83 → muestra `sesion.usuario.usuario` y rol, enlaza a `/coordinacion` solo cuando `rol === "coordinador"`, activa el botón `Salir` (limpia sesión y escuadrón y redirige a `/ingresar`) y muestra `errorSalida` con botón `Reintentar` ante fallo de red.
- `apps/web/lib/misiones.ts`, líneas 1-53; `apps/web/components/FormularioMision.tsx`, líneas 1-165 y `apps/web/app/coordinacion/page.tsx`, líneas 1-18 → conecta `POST /misiones` con `Authorization: Bearer` para evidenciar la autorización por rol en servidor (`403` para operador que acceda por URL, `201` para coordinador, `401` limpiando sesión).
- `apps/web/components/GestorEquipos.tsx`, líneas 45-120 y `apps/web/components/PanelEquipo.tsx`, líneas 20-195 → limpian la sesión del contexto automáticamente cuando una operación privada recibe `401` y enlazan a `/ingresar` sin sesión.
- `tests/autenticacion.test.ts`, líneas 1-256 → 11 pruebas unitarias en Vitest cubriendo registro (`201` y `409`), login (`200`, `401` y JSON inválido), `/auth/me` (`200` y `401`), `/auth/logout` (`204` sin `json()` y error de red sin `status`), revocación de token seguida de `401` en `/equipos`, y autorización por rol (`403` operador vs `201` coordinador en `POST /misiones`).

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/autenticacion.ts`) → aprobadas (registro/login con credenciales, `me`/`logout` con `Bearer`, `204` sin JSON y rechazo HTTP/red).
- `npx vitest run tests/autenticacion.test.ts` → 11 de 11 casos en verde (311 ms).
- Suite acumulada (`npm test`) → `Test Files 15 passed (15)`, `Tests 97 passed (97)` en 1.24 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`127 modules transformed`, 171 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 605 ms, TypeScript sin errores, generando todas las rutas incluyendo `/ingresar` y `/coordinacion`.

**Decisión propia:** mantuve la sesión estrictamente en memoria dentro de `SesionProveedor` y añadí un contador monotónico `versionRef` para descartar cualquier respuesta tardía de `obtenerUsuarioActual` que llegue después de un cierre o cambio de sesión; al salir (`cerrarSesion`), traté `204` y `401` como sesión terminada limpiando además el escuadrón de `EquipoContext`, mientras que un fallo de red conserva el mensaje en `errorSalida` con botón `Reintentar` sin fingir cierre remoto; además conecté la limpieza automática ante `401` en `GestorEquipos`, `PanelEquipo` y `FormularioMision` (donde `POST /misiones` verifica en servidor el `403` para operadores), conservando las etiquetas `Alias`, `Clave`, `Ingresar` y `Salir` alineadas con `tests/e2e/recorrido.spec.ts`. Commit `eed67a2`.

## Módulo 5 · Formularios complejos

**Requisito:** definir `equipoSchema` con Zod (`nombre` recortado de 3 a 60 caracteres; `integrantes` como array de 2 a 4 enteros positivos únicos) y `leerFormulario(form)` en `apps/web/lib/formulario.ts` (leyendo `nombre` y `FormData.getAll("integrantes")`, convirtiendo los IDs a números y devolviendo `equipoSchema.safeParse(datos)`); instalar `react-hook-form`, `zod` y `@hookform/resolvers` en `apps/web`, conectar los esquemas con React Hook Form y `zodResolver`, usar campos dinámicos y errores junto a cada campo, enviar a la API solo cuando `success` sea `true` y mostrar también los errores del servidor.

**Dónde:**
- `apps/web/package.json`, líneas 11-18 → agrega `react-hook-form`, `zod` y `@hookform/resolvers` (con `apps/web/package-lock.json` actualizado).
- `apps/web/lib/formulario.ts`, líneas 1-126 → `equipoSchema` (`.trim().min(3).max(60)` y `integrantes` de 2 a 4 enteros positivos únicos vía `.refine`), `leerFormulario(form)` (con `FormData.getAll("integrantes")` y `equipoSchema.safeParse`), `formularioEquipoSchema` + `aFormDataEquipo` (puente entre filas de `useFieldArray` y `integrantes: number[]`), además de `accesoSchema` y `misionSchema`.
- `apps/web/components/PanelEquipo.tsx`, líneas 1-360 → integra `useForm` + `zodResolver(formularioEquipoSchema)` + `useFieldArray({ control, name: "puestos" })` sincronizado con `EquipoContext` (`Añadir puesto`, selector por fila, `Retirar`, `Vaciar escuadrón`), errores por campo con `aria-invalid`/`aria-describedby`, validación final con `leerFormulario(aFormDataEquipo(valores))` antes de invocar `crearEquipo` solo si `validacion.success` es `true`, y errores de servidor en `errors.root.servidor` con botón `Reintentar`.
- `apps/web/components/FormularioAcceso.tsx`, líneas 1-240 (`apps/web/app/ingresar/page.tsx`, líneas 1-12) y `apps/web/components/FormularioMision.tsx`, líneas 1-218 (`apps/web/app/coordinacion/page.tsx`, líneas 1-13) → conectan `accesoSchema` y `misionSchema` (con `useFieldArray` para roles requeridos dinámicos sin duplicados) mediante `useForm` + `zodResolver`, mostrando errores accesibles junto a cada campo y errores del servidor.
- `tests/formulario.test.ts`, líneas 1-145 → 12 pruebas unitarias en Vitest para `equipoSchema`, `leerFormulario`, `aFormDataEquipo`, `accesoSchema` y `misionSchema`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/formulario.ts`) → aprobadas (recorte de nombre, conversión de `FormData`, límites, unicidad y resultado discriminado de Zod).
- `npx vitest run tests/formulario.test.ts` → 12 de 12 casos en verde (614 ms): verifica `FormData` con `" Equipo norte "` + `["2", "9"]` → `{ success: true, data: { nombre: "Equipo norte", integrantes: [2, 9] } }`, límites de longitud (3..60) y cantidad (2..4), IDs repetidos, IDs inválidos (`0`, negativos, decimales, texto, vacío), conversión desde `useFieldArray` y esquemas de acceso y misión.
- Suite acumulada (`npm test`) → `Test Files 16 passed (16)`, `Tests 109 passed (109)` en 1.31 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`127 modules transformed`, 182 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 985 ms, TypeScript sin errores, generando todas las rutas.

**Decisión propia:** como `useFieldArray` de React Hook Form trabaja con arrays de objetos (`{ heroeId }[]`) pero la API REST espera `integrantes: number[]`, separé `formularioEquipoSchema` (para el formulario con campos dinámicos) y el adaptador `aFormDataEquipo` → `leerFormulario` → `equipoSchema.safeParse`, garantizando que solo se envíe `validacion.data` a `crearEquipo` cuando `validacion.success === true`; además reutilicé el mismo patrón (`useForm` + `zodResolver` + `aria-invalid`/`aria-describedby` + `errors.root.servidor`) en `FormularioAcceso` y `FormularioMision` (con roles dinámicos vía `useFieldArray`) para cerrar los tres formularios pendientes del paso 20 con validación consistente y accesible. Commit `de451fd`.

## Módulo 5 · APIs type-safe

**Requisito:** implementar en `apps/web/lib/respuestaEquipo.ts` el tipo completo `Equipo`, el type guard `esEquipo(valor)` (validando en runtime `id` y `usuarioId` enteros positivos, `nombre` string, `integrantes` array de enteros positivos, `coste` y `potencia` números finitos no negativos y `roles` array de strings, sin convertir datos inválidos con `as`) y `interpretarEquipo(valor)` devolviendo `{ ok: true, equipo: valor }` o `{ ok: false, error: "Respuesta inválida" }`; aplicarlo sobre la respuesta de `crearEquipo` (y en el listado/detalle) antes de renderizar, distinguiendo fallo de formato de rechazos HTTP o de red, y ejecutar `typecheck` para comprobar los tipos.

**Dónde:**
- `apps/web/lib/respuestaEquipo.ts`, líneas 1-80 → define `Equipo`, `ResultadoEquipo`, `ResultadoListaEquipos`, los helpers `esEnteroPositivo` y `esNumeroFinitoNoNegativo`, el type guard `esEquipo(valor: unknown): valor is Equipo` (basado en *narrowing* con `typeof`, `null`, `!Array.isArray` y `"clave" in valor`, cero `as`), `interpretarEquipo(valor)` y `interpretarListaEquipos(valor)`.
- `apps/web/lib/operaciones.ts`, líneas 1-14 y 135-197 → unifica el tipo `Equipo` importándolo desde `respuestaEquipo.ts` y valida en el borde de red las respuestas de `listarEquipos`, `obtenerEquipo`, `crearEquipo`, `reemplazarEquipo` y `actualizarEquipo` mediante `interpretarListaEquipos` y `interpretarEquipo` (lanzando `Error("Respuesta inválida")` sin `status` si el esquema falla).
- `apps/web/components/PanelEquipo.tsx`, líneas 11-31 y 120-143 → invoca `interpretarEquipo` sobre el resultado de `crearEquipo` antes de guardar/renderizar `equipoGuardado` y usa `describirFallo` para diferenciar en pantalla `Error HTTP {status}`, `Error de formato: Respuesta inválida` y `Error de red`.
- `apps/web/components/GestorEquipos.tsx`, líneas 25-44, 90-170 y `apps/web/app/equipos/page.tsx`, líneas 1-17 → valida listas y detalles de equipos con `interpretarListaEquipos` e `interpretarEquipo` antes de actualizar el estado, distinguiendo errores HTTP, de formato y de red.
- `tests/respuestaEquipo.test.ts`, líneas 1-152 → 32 pruebas unitarias en Vitest cubriendo `Equipo` válido (conservado intacto), valores `0`, `id: "83"`, `null`/`undefined`/primitivos/arrays, los 7 campos ausentes, 14 casos de tipos alterados y números no finitos (`NaN`, `Infinity`, `-Infinity`, negativos, decimales), `interpretarListaEquipos` y `crearEquipo` rechazando esquema alterado sin `status`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/respuestaEquipo.ts`) → aprobadas (campos y números finitos, rechazo de `null`/campos ausentes/tipos alterados, y resultado discriminado conservando el equipo).
- `npx vitest run tests/respuestaEquipo.test.ts` → 32 de 32 casos en verde (306 ms).
- Suite acumulada (`npm test`) → `Test Files 17 passed (17)`, `Tests 141 passed (141)` en 1.27 s.
- Typecheck en ambos entornos: raíz `npm run typecheck` (`tsc --noEmit`) → exit 0; `apps/web` `npx tsc --noEmit` → exit 0.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`) y `npm run build` (`127 modules transformed`, 167 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 524 ms, TypeScript sin errores.

**Decisión propia:** implementé `esEquipo` con *narrowing* nativo de TypeScript (`"clave" in valor`, `Number.isInteger`, `Number.isFinite`) evitando por completo aserciones `as` para que ninguna respuesta alterada (como `id: "83"`, `NaN` o `Infinity`) se cuele como `Equipo` válido; además apliqué defensa en profundidad validando tanto en `operaciones.ts` (borde HTTP) como explícitamente con `interpretarEquipo`/`interpretarListaEquipos` en `PanelEquipo` y `GestorEquipos` antes de renderizar, y separé los mensajes en tres categorías claras (`Error HTTP`, `Error de formato` y `Error de red`). Commit `4b50c67`.

## Módulo 5 · GraphQL

**Requisito:** implementar en `apps/web/lib/consultas.ts` las funciones `consultarMision(id)` (consulta `mision(id: $id)` con `$id: Int!`, solicitando `nombre`, `lugar { nombre }` y `heroes { id nombre rol }` y devolviendo `data.mision`) y `asignarEquipo(token, input)` (mutación `asignarEquipo(input: $input)` con `$input: AsignarInput!`, pidiendo `id`, `equipoId` y `misionId`, enviando `Authorization: Bearer <token>` y devolviendo `data.asignarEquipo`), ambas por `POST /graphql` con `{ query, variables }` rechazando `errors` incluso con HTTP `200`, HTTP fallido y red; mostrar el detalle de misión y conectar la mutación al botón `Asignar` actualizando la lista y permitiendo reintentar errores GraphQL (sin implementar resolvers).

**Dónde:**
- `apps/web/lib/consultas.ts`, líneas 1-177 → define `HeroeMision`, `MisionGraphQL`, `EntradaAsignarGraphQL`, `AsignacionGraphQL`, las operaciones `CONSULTA_MISION` (`$id: Int!`) y `MUTACION_ASIGNAR` (`$input: AsignarInput!`), el ejecutor `ejecutarGraphQL` (envía `POST /graphql`, rechaza `errors` incluso con HTTP `200`, HTTP fallido con `status` y fallos de red sin `status`), `consultarMision(id)` y `asignarEquipo(token, input)`.
- `apps/web/components/BriefingMision.tsx`, líneas 1-144; `apps/web/app/formacion/[id]/page.tsx`, líneas 1-59 y `apps/web/app/esqueleto.css`, líneas 76-88 → consulta `consultarMision(misionId)` desde el Server Component de `/formacion/[id]`, muestra nombre, lugar, presupuesto, objetivo, roles y héroes compatibles, ofrece el briefing en un `<dialog>` nativo (`showModal()`, foco atrapado, `Escape`, retorno automático de foco y `overscroll-behavior: contain`) y maneja errores GraphQL con botón `Reintentar`.
- `apps/web/components/PanelEquipo.tsx`, líneas 1-388 → conecta el botón `Asignar` a la mutación GraphQL `asignarEquipo(token, { equipoId, misionId })`, recarga y muestra la lista actualizada con `listarAsignaciones(token)` al terminar, y muestra errores GraphQL en `role="alert"` con botón `Reintentar`.
- `tests/consultas.test.ts`, líneas 1-148 → 6 pruebas unitarias en Vitest cubriendo `consultarMision(2)`, `asignarEquipo` con `Authorization: Bearer` y `$input: AsignarInput!`, rechazo de HTTP `200` con `errors: [{ message: "Sin permiso" }]`, HTTP fallido (`401`) con `status`, fallo de red sin `status` y respuesta sin `data`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/consultas.ts`) → aprobadas (consulta válida contra el esquema de prueba, variables y autorización de la mutación, y HTTP `200` con `errors` rechazado).
- Comprobación en vivo contra `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/graphql/schema` y `POST /api/nexo/v2/graphql` (`id: 1`) → devolvió HTTP `200` con `data.mision` (`Apagón en el puerto`, lugar `Puerto Cristal`, presupuesto `100`, objetivo `180`, roles `["Vanguardia", "Control"]` y 12 héroes compatibles).
- `npx vitest run tests/consultas.test.ts` → 6 de 6 casos en verde (278 ms).
- Suite acumulada (`npm test`) → `Test Files 18 passed (18)`, `Tests 147 passed (147)` en 1.23 s.
- Typecheck: raíz `npm run typecheck` → exit 0; `apps/web` `npx tsc --noEmit` → exit 0.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`) y `npm run build` (`127 modules transformed`, 144 ms).
- `apps/web`: `npm run lint` → 0 errores y 0 warnings; `npm run build` → Next.js 16.5.1 (Turbopack) compiló en 761 ms, TypeScript sin errores.

**Decisión propia:** centralicé la comunicación GraphQL en `ejecutarGraphQL` verificando explícitamente `cuerpo.errors` incluso ante respuestas HTTP `200` (diferencia clave frente a REST) y consultando el esquema oficial `/api/nexo/v2/graphql/schema` para pedir también `presupuesto`, `objetivo` y `rolesRequeridos` en la app; para el briefing modal en `BriefingMision.tsx` utilicé el elemento nativo `<dialog>` con `showModal()` y `overscroll-behavior: contain` (foco atrapado, `Esc` y retorno de foco nativos sin reimplementar trampas manuales), y conecté `asignarEquipo` al botón `Asignar` de `PanelEquipo.tsx` refrescando `listarAsignaciones` tras cada mutación exitosa. Commit `5a29405`.

## Módulo 4 · Reactividad y signals

**Requisito:** implementar `crearPresupuesto(limite)` en `labs/signals/src/presupuesto.ts` devolviendo `{ costes, disponible, añadir, retirar }` con `costes = signal<number[]>([])`, `disponible = computed(...)` calculando `limite` menos la suma de `costes`, `añadir(coste)` y `retirar(indice)` sin mutar el arreglo anterior y creando instancias independientes en cada llamada; montar el laboratorio Vite + React + TypeScript en `labs/signals` con `@preact/signals-core` y `@preact/signals-react`, mostrar `disponible.value` usando `useSignals()` con controles de reclutar/retirar sin `useEffect`, y comparar el enfoque con el `Context` del proyecto.

**Dónde:**
- `labs/signals/src/presupuesto.ts`, líneas 1-19 → `crearPresupuesto(limite)` crea `costes = signal<number[]>([])` y `disponible = computed(...)` dentro de la fábrica, e implementa `añadir(coste)` (`[...costes.value, coste]`) y `retirar(indice)` (`filter((_, i) => i !== indice)` validando límites) sin mutar arreglos.
- `labs/signals/src/App.tsx`, líneas 1-104 → conecta `presupuestoMision` mediante `useSignals()` de `@preact/signals-react/runtime` en `PanelSaldo` (lee `disponible.value` sin `useEffect` ni `useState`), `ListaCostes` (botón `Retirar` por posición) y la lista de candidatos (`Reclutar`).
- `labs/signals/package.json`, líneas 1-27 → declara `@preact/signals-core` (`^1.14.5`) y `@preact/signals-react` (`^3.12.0`).
- `eslint.config.js`, líneas 10-18 y `.prettierignore`, líneas 1-8 → aíslan `labs/signals/**` del tooling de la raíz porque el laboratorio cuenta con su propia configuración (`oxlint` + `tsc -b` + Vite).
- `tests/presupuesto.test.ts`, líneas 1-75 → 5 pruebas en Vitest verificando `disponible.value` (`100 → 45 → 70`), inmutabilidad de arrays, notificaciones con `disponible.subscribe(...)`, independencia entre dos instancias e índices fuera de rango.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`labs/signals/src/presupuesto.ts`) → aprobadas (saldo derivado tras añadir/retirar, notificación de cambios y arrays sin mutar, y dos presupuestos independientes).
- `npx vitest run tests/presupuesto.test.ts` → 5 de 5 casos en verde (261 ms).
- Suite acumulada (`npm test`) → `Test Files 19 passed (19)`, `Tests 152 passed (152)` en 1.45 s.
- `labs/signals`: `npm run lint` (`oxlint`) → `Found 0 warnings and 0 errors` (27 ms); `npm run build` (`tsc -b && vite build`) → `22 modules transformed` en 175 ms.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`127 modules transformed`, 194 ms).

**Decisión propia:** implementé `crearPresupuesto` como fábrica con las señales encapsuladas localmente (evitando estado global acoplado) y protegí `retirar(indice)` frente a índices fuera de rango para no disparar notificaciones innecesarias; en `App.tsx` dividí la vista en `PanelSaldo` y `ListaCostes` con `useSignals()` para evidenciar la diferencia frente a `EquipoContext` de la app principal: con `Context` + `useReducer`, cualquier cambio de estado re-renderiza a todos los consumidores del proveedor (aunque el flujo es predecible y explícito para acciones de dominio), mientras que con Signals el estado derivado `disponible` se recalcula automáticamente por dependencias finas sin `useEffect` ni proveedores envolventes. Commit `c266cf5`.

## Módulo 6 · WebAssembly

**Requisito:** escribir en `wasm/potencia.wat` un módulo WAT que exporte `media` recibiendo tres parámetros `f64` y devolviendo `(fuerza + inteligencia + velocidad) / 3` como `f64` sin redondear (`local.get`, `f64.add`, `f64.const`, `f64.div`); compilarlo con `wat2wasm` a `labs/vite/public/potencia.wasm`, cargarlo con `WebAssembly.instantiateStreaming` y usarlo al calcular la potencia del equipo redondeando después de sumar las medias, con fallback JavaScript comprobado ante carga fallida.

**Dónde:**
- `wasm/potencia.wat`, líneas 1-11 → módulo WAT que exporta `(func (export "media") (param $fuerza f64) (param $inteligencia f64) (param $velocidad f64) (result f64) ...)` calculando `(fuerza + inteligencia + velocidad) / 3` sin redondear.
- `labs/vite/public/potencia.wasm` (57 bytes) → binario WebAssembly compilado desde `wasm/potencia.wat` mediante `npx wat2wasm wasm/potencia.wat -o labs/vite/public/potencia.wasm` (con `wabt` instalado en `devDependencies` de `package.json`).
- `labs/vite/src/potenciaWasm.ts`, líneas 1-79 → `cargarMotorPotencia(url)` intenta `WebAssembly.instantiateStreaming(fetch(url))`, cae a `arrayBuffer()` + `WebAssembly.instantiate` si el servidor no soporta streaming, y ante fallo HTTP, de red o export ausente devuelve `{ media: mediaFallbackJS, origen: "js" }`; `calcularPotenciaEquipo(equipo, media)` suma las medias exactas y aplica `Math.round` al final.
- `labs/vite/src/App.tsx`, líneas 1-278 → `VistaFormacion` carga `/potencia.wasm` en `useEffect` (con cancelación segura), muestra si el motor activo es `WebAssembly (potencia.wasm)` o `Fallback JavaScript`, y calcula la potencia del escuadrón con `calcularPotenciaEquipo`.
- `tests/potenciaWasm.test.ts`, líneas 1-101 → 4 pruebas en Vitest contra el binario real `labs/vite/public/potencia.wasm`: export `media(60, 61, 61) ≈ 60.666666666666664` y `media(0, 0, 0) === 0`, carga vía `WebAssembly.instantiateStreaming`, caída al fallback JS ante HTTP `404` y fallo de red, y redondeo tras sumar las medias (`3 × 182/3 = 182`, evitando `183`).

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`wasm/potencia.wat`) → aprobadas (el WAT compila y exporta `media`, media de enteros/cero/decimales y sin redondeo prematuro).
- `npx wat2wasm wasm/potencia.wat -o labs/vite/public/potencia.wasm` → exit 0, generando el binario de 57 bytes (copiado también a `dist/potencia.wasm` en `npm run build`).
- `npx vitest run tests/potenciaWasm.test.ts` → 4 de 4 casos en verde (282 ms).
- Suite acumulada (`npm test`) → `Test Files 20 passed (20)`, `Tests 156 passed (156)` en 2.04 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`128 modules transformed`, 157 ms).

**Decisión propia:** mantuve la función `media` en `f64` sin redondear en `potencia.wat` y delegué `Math.round` a `calcularPotenciaEquipo` después de acumular todas las medias del escuadrón para evitar sesgos de redondeo por integrante (por ejemplo, 3 héroes de `(60, 61, 61)` suman `182` exacto y no `183`); además estructuré `cargarMotorPotencia` con degradación progresiva en tres niveles (`instantiateStreaming` → `instantiate(arrayBuffer)` si falla el MIME de streaming → `mediaFallbackJS` ante 404/red/error de binario), exponiendo `origen: "wasm" | "js"` en `VistaFormacion` para hacer observable qué motor está activo. Commit `b406229`.

## Módulo 6 · Performance web

**Requisito:** implementar `crearCacheCatalogo<T>(cargar)` en `apps/web/lib/cacheCatalogo.ts` devolviendo `{ obtener, invalidar }` de modo que `obtener()` reutilice tanto el resultado exitoso como una petición pendiente simultánea, `invalidar()` fuerce una nueva carga en la siguiente llamada, un error nunca quede cacheado y una petición antigua invalidada que resuelva tarde no pise la caché nueva; usarla exclusivamente para el catálogo público (nunca para datos privados entre sesiones), añadir un botón `Actualizar` que invalide, registrar peticiones/tiempos antes y después y ejecutar Lighthouse tres veces en las mismas condiciones contra `apps/web` en producción (`npm run build` + `npm start`).

**Dónde:**
- `apps/web/lib/cacheCatalogo.ts`, líneas 1-91 → `crearCacheCatalogo<T>(cargar)` con bandera `tieneValor`, promesa en vuelo `pendiente` y contador `version` (evita que respuestas tardías de peticiones invalidadas sobrescriban la caché nueva y limpia `pendiente` tras rechazos); además `obtenerPaginaCatalogoCacheada(pagina)`, `invalidarCacheCatalogo(pagina?)` y `reiniciarCachesCatalogo()` exclusivos del catálogo público.
- `apps/web/components/CatalogoPaginado.tsx`, líneas 1-125 → consulta páginas mediante `obtenerPaginaCatalogoCacheada(destino)`, muestra el tiempo de la última lectura en `ms` y añade el botón `Actualizar` que llama a `invalidarCacheCatalogo(paginaActual)` antes de recargar.
- `tests/cacheCatalogo.test.ts`, líneas 1-155 → 6 pruebas unitarias en Vitest cubriendo deduplicación de lecturas simultáneas, reutilización en caché, recarga tras `invalidar()`, reintento tras fallo, no sobrescritura por respuesta tardía (resolviendo antes o después de la nueva) y caché por página sobre `fetch`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`apps/web/lib/cacheCatalogo.ts`) → aprobadas (dos lecturas simultáneas hacen una carga, invalidación fuerza recarga, error permite reintentar y pendiente antigua no pisa la nueva).
- `npx vitest run tests/cacheCatalogo.test.ts` → 6 de 6 casos en verde (298 ms).
- Suite acumulada (`npm test`) → `Test Files 21 passed (21)`, `Tests 162 passed (162)` en 1.46 s.
- Medición real de deduplicación contra `GET /api/nexo/v2/heroes?pagina=1` (2 lecturas simultáneas + 2 posteriores): **antes (sin caché)** = `4` peticiones HTTP en `1088 ms`; **después (con `crearCacheCatalogo`)** = `1` petición HTTP en `238 ms` (las 2 lecturas posteriores en caché en `0 ms`); tras `invalidar()` = recarga fresca en `242 ms` (`2` peticiones totales).
- Lighthouse (3 corridas en las mismas condiciones contra `apps/web` en producción `npm run build` + `npm start`, ruta `/catalogo`, Chromium headless):
  - Corrida 1: Performance `94`, Accessibility `100`, Best Practices `100` (`FCP 0.8 s`, `LCP 2.5 s`, `CLS 0.11`, `TBT 40 ms`).
  - Corrida 2: Performance `95`, Accessibility `100`, Best Practices `100` (`FCP 0.8 s`, `LCP 2.4 s`, `CLS 0.11`, `TBT 50 ms`).
  - Corrida 3: Performance `95`, Accessibility `100`, Best Practices `100` (`FCP 0.8 s`, `LCP 2.4 s`, `CLS 0.11`, `TBT 40 ms`).
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`128 modules transformed`, 187 ms).
- `apps/web`: `npx tsc --noEmit` (exit 0), `npm run lint` (0 errores/warnings) y `npm run build` (Next.js 16.5.1, compilado en 477 ms).

**Decisión propia:** usé un contador monotónico `version` combinado con `tieneValor` (en vez de comprobar `if (valor)`) para soportar cualquier tipo genérico `T` y garantizar que una promesa anterior invalidada jamás sobrescriba la caché nueva ni limpie la promesa en vuelo más reciente; mantuve el mapa `cachesPorPagina` estrictamente acotado al catálogo público (evitando mezclar datos privados entre sesiones) y conecté el botón `Actualizar` en `CatalogoPaginado.tsx` para invalidar la página activa y medir en pantalla el tiempo de lectura. Commit `3ea615b`.

## Módulo 6 · Desarrollo asistido por IA

**Requisito:** analizar por qué la propuesta de IA `valor.map(Number).filter(Boolean)` incumple el contrato, implementar `normalizarIds(valor: unknown): number[]` en `packages/dominio/normalizarIds.ts` (devolviendo `[]` si no es array, conservando solo enteros positivos sin convertir strings ni booleanos, eliminando duplicados en orden y sin mutar la entrada), usarla para validar una selección importada sin ocultar errores del formulario, y documentar en `docs/ia.md` el fragmento propuesto, fallos, corrección, pruebas y otros usos de IA en el proyecto.

**Dónde:**
- `packages/dominio/normalizarIds.ts`, líneas 1-22 → `normalizarIds(valor)` valida `Array.isArray(valor)`, filtra con `typeof elemento === "number" && Number.isInteger(elemento) && elemento > 0`, deduplica en orden con `Set<number>` y construye un arreglo nuevo sin mutar la entrada.
- `apps/web/components/GestorEquipos.tsx`, líneas 3, 46-54, 155-184, 550-564 y 775-805 (`apps/web/app/equipos/page.tsx`, líneas 1-14) → usa `normalizarIds` al importar una selección externa (botón `Cargar en formación` sobre equipos guardados y sección `Importar selección de héroes` desde JSON), manteniendo intacta la validación explícita de errores en los formularios de guardado.
- `docs/ia.md`, líneas 1-80 → registra el fragmento defectuoso `valor.map(Number).filter(Boolean)`, los 4 fallos detectados (`TypeError` si no es array, coerción `"2" -> 2` y `true -> 1`, aceptación de `-3`/`1.5`/`Infinity`, y duplicados), la corrección, el criterio de uso, las pruebas y la tabla de otros usos verificados de IA en el taller.
- `tests/normalizarIds.test.ts`, líneas 1-59 → 10 casos en Vitest (`[2, "2", 0, -3, 1.5, true, 2, 9] -> [2, 9]`, inmutabilidad con `Object.freeze`, 6 entradas no-array, descarte de tipos/límites inválidos, orden sin duplicados y contraste explícito con la propuesta defectuosa).

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`packages/dominio/normalizarIds.ts`) → aprobadas (no convierte strings ni booleanos, descarta cero/negativos/decimales/`NaN`, elimina duplicados sin mutar).
- `npx vitest run tests/normalizarIds.test.ts` → 10 de 10 casos en verde (246 ms).
- Suite acumulada (`npm test`) → `Test Files 22 passed (22)`, `Tests 172 passed (172)` en 1.64 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`128 modules transformed`, 188 ms).
- `apps/web`: `npx tsc --noEmit` (exit 0), `npm run lint` (0 errores/warnings) y `npm run build` (Next.js 16.5.1, compilado en 533 ms).

**Decisión propia:** en lugar de usar `normalizarIds` dentro de los formularios de `PanelEquipo` (donde ocultaría silenciosamente errores del usuario en vez de mostrarlos con Zod + React Hook Form), lo integré exclusivamente en el borde de importación de selecciones externas en `/equipos` (`Cargar en formación` e `Importar selección de héroes` desde JSON); además añadí en `tests/normalizarIds.test.ts` una aserción directa comparando el resultado erróneo de `valor.map(Number).filter(Boolean)` (`[2, 2, -3, 1.5, 1, 2, 9]`) contra la salida correcta `[2, 9]`, y documenté en `docs/ia.md` las verificaciones reales aplicadas a cada intervención asistida por IA. Commit `7a1ce1b`.

## Módulo 6 · CI/CD y DevOps

**Requisito:** escribir el workflow `.github/workflows/ci.yml` con eventos `push` y `pull_request`, job `verificar` en `ubuntu-latest`, acciones `actions/checkout` y `actions/setup-node` con versión explícita (Node 22 o superior compatible), y los pasos separados en orden estricto sin ignorar errores: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test -- --run` y `npm run build`; incluir también la verificación de `apps/web` y `labs/signals`, y conservar al ejecutarlo en GitHub una ejecución roja (fallo que detiene antes de `build`) y una verde con despliegue dependiente de checks.

**Dónde:**
- `.github/workflows/ci.yml`, líneas 1-99 → declara `name: Calidad`, `on: [push, pull_request]`, `permissions: { contents: read }`, el job `verificar` (Node `22`, `actions/checkout@v4`, `actions/setup-node@v4`, `npm ci`, instalación de subproyectos `--prefix` para pruebas integradas, `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test -- --run` y `npm run build` sin `continue-on-error`), más los jobs paralelos `verificar-web` (`working-directory: apps/web`) y `verificar-signals` (`working-directory: labs/signals`).
- `tests/ciWorkflow.test.ts`, líneas 1-51 → 3 pruebas en Vitest que verifican eventos, runner `ubuntu-latest`, versiones explícitas `@v4` y `node-version: 22`, orden exacto de los 5 comandos sin `continue-on-error` ni `|| true`, y la presencia de `verificar-web` y `verificar-signals`.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`.github/workflows/ci.yml`) → aprobadas (eventos y job requeridos, checkout y Node antes de instalar, y cinco comandos en orden sin ignorar errores).
- `npx vitest run tests/ciWorkflow.test.ts` → 3 de 3 casos en verde (250 ms).
- Ejecución local de la secuencia exacta del job `verificar`: `npm run lint` (exit 0), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0), `npm test -- --run` (`Test Files 23 passed (23)`, `Tests 175 passed (175)` en 1.75 s) y `npm run build` (`128 modules transformed`, 173 ms).
- Verificación de compatibilidad Linux para `ubuntu-latest`: `package-lock.json` (12 entradas `linux-x64`), `apps/web/package-lock.json` (25) y `labs/signals/package-lock.json` (21), y todos los `engines.node` compatibles con Node `22`.
- *Pendiente al publicar en GitHub:* subir la rama para disparar GitHub Actions y añadir aquí los enlaces reales a una ejecución roja (p. ej. un test temporalmente fallido que detenga antes de `build`) y la ejecución verde final en `Actions`.

**Decisión propia:** además del job `verificar` exigido en la raíz, añadí `npm ci --prefix apps/web` y `npm ci --prefix labs/signals` antes de `npm test -- --run` porque las suites integradas en `tests/` importan `next/link` y `@preact/signals-core` desde sus subproyectos (sin esto, Vitest fallaría en un runner limpio de GitHub); también separé `verificar-web` y `verificar-signals` en jobs paralelos con caché propio por `package-lock.json` y restringí el token con `permissions: contents: read` por principio de mínimo privilegio. Commit `b9353ac`.

## Módulo 6 · Despliegue en producción

**Requisito:** implementar `comprobarPublicacion(frontend, api)` en `scripts/comprobarPublicacion.ts` consultando `GET {frontend}/catalogo` y `GET {api}/salud` sin duplicar barras finales, devolviendo `{ lista, frontend, api }` donde `null` indica error de red sin impedir la otra consulta y `lista` es `true` solo si ambas responden `200`; preparar la publicación de `apps/web` en Vercel (`Root Directory: apps/web`, `Install Command: npm install --prefix ../.. && npm install`, `NEXT_PUBLIC_NEXO_API`) y registrar URL HTTPS, commit, verificación y ensayo de rollback en `docs/despliegue.md`.

**Dónde:**
- `scripts/comprobarPublicacion.ts`, líneas 1-31 → `limpiarBarraFinal`, `consultarEstado` (envuelve `fetch` en `try / catch` devolviendo `respuesta.status` o `null`) y `comprobarPublicacion(frontend, api)` ejecutando ambas consultas en paralelo con `Promise.all`.
- `scripts/verificar.ts`, líneas 1-21 → script CLI ejecutable con Node (`node scripts/verificar.ts <URL_FRONTEND> [URL_API_V2]`) que invoca `comprobarPublicacion`, imprime el JSON y retorna código de salida `0` (`lista: true`) o `1` (`lista: false`).
- `docs/despliegue.md`, líneas 1-75 → documenta la configuración exacta de Vercel según `/guias/nexo-publicar-estudiante.md`, los resultados del ensayo previo local en producción (`next build` + `next start`), el procedimiento de rollback (*Promote to Production* / *Instant Rollback*) y la plantilla para registrar la URL HTTPS final y el ensayo de rollback al publicar.
- `tests/comprobarPublicacion.test.ts`, líneas 1-82 → 5 pruebas unitarias en Vitest (`200/200` con barras finales múltiples, `200/503`, red fallida en frontend + API `200`, frontend `200` + red fallida en API, y `404/200`).

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`scripts/comprobarPublicacion.ts`) → aprobadas (consulta ambas URLs sin duplicar barras, `200/200` produce `lista: true`, `404` o red produce `lista: false` conservando la otra respuesta).
- `npx vitest run tests/comprobarPublicacion.test.ts` → 5 de 5 casos en verde (267 ms).
- Ejecución real con Node contra `apps/web` en producción (`npm run build` + `npm start`) y la API docente v2 (`node scripts/verificar.ts "http://127.0.0.1:3056/" "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/"`) → `{ "lista": true, "frontend": 200, "api": 200 }` (`exit 0`), más `GET /heroes/3` (`200`) y `GET /formacion/1` (`200`).
- Suite acumulada (`npm test`) → `Test Files 24 passed (24)`, `Tests 180 passed (180)` en 1.53 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`128 modules transformed`, 143 ms).
- *Pendiente al publicar en Vercel:* conectar el repositorio en Vercel con la configuración de `docs/despliegue.md`, ejecutar `node scripts/verificar.ts <URL_VERCEL>` + Playwright E2E + ensayo de rollback, y completar la sección 3 y 4 de `docs/despliegue.md`.

**Decisión propia:** separé la función pura `comprobarPublicacion` en `scripts/comprobarPublicacion.ts` del punto de entrada CLI `scripts/verificar.ts` para poder probarla en Vitest sin efectos secundarios y ejecutarla directamente en Node (`node scripts/verificar.ts`) sin depender de CORS del navegador ni de `tsx`; además cada consulta usa su propio `try / catch` dentro de `Promise.all` para diagnosticar siempre ambos extremos aunque uno esté caído, y probé el flujo completo en vivo contra `next start` y `/api/nexo/v2/salud` antes de la publicación en Vercel. Commit `6b93792`.

## Módulo 6 · Profesionalización frontend

**Requisito:** implementar `revisarEntrega(evidencias)` en `packages/dominio/revisarEntrega.ts` verificando los pasos 1 al 29 (cada paso completo solo si aparece exactamente una vez con `ruta`, `simbolo` y `prueba` no vacíos tras recortar espacios; ignorando números fuera de 1–29, marcando duplicados como pendientes y devolviendo `faltantes` ordenados con `lista: true` solo si no falta ninguno); completar `docs/evidencias.md` con las 29 rutas, símbolos y pruebas reales, auditar huecos con `revisarEntrega`, mejorar `README.md` para ejecutarlo desde cero y dejar lista la defensa de 5 minutos.

**Dónde:**
- `packages/dominio/revisarEntrega.ts`, líneas 1-53 → tipo `Evidencia`, helper `tieneTexto` y función `revisarEntrega(evidencias)` que agrupa por `Map<number, Evidencia[]>` en rango `1..29`, detecta ausentes, duplicados y campos vacíos/espacios, y retorna `{ lista, faltantes }` ordenado ascendentemente.
- `scripts/auditarEntrega.ts`, líneas 1-232 → reúne el índice `EVIDENCIAS_ENTREGA` con las 29 rutas, símbolos y comandos reales del proyecto y ejecuta `auditarEntregaEnDisco()` combinando `revisarEntrega(EVIDENCIAS_ENTREGA)`, verificación real en disco con `fs.access` de los 29 archivos y revisión de que las 29 secciones de `docs/evidencias.md` no tengan plantillas vacías.
- `README.md`, líneas 16-47 → mejora práctica derivada de revisar la ejecución desde cero: añade la sección `## Ejecución y verificación desde cero` con los comandos reproducibles (`npm ci` en raíz, `apps/web` y `labs/signals`, calidad, pruebas, auditoría de entrega y verificación de publicación).
- `tests/revisarEntrega.test.ts`, líneas 1-87 → 6 suites en Vitest: 29 evidencias completas (`lista: true`), paso ausente (`[19]`), campos vacíos/espacios (`[3, 10, 25]`), duplicados (`[7]`), números fuera de 1–29 y orden ascendente (`[4, 22]`), y validación integrada de las 29 rutas reales de `EVIDENCIAS_ENTREGA` existiendo en disco.

**Cómo se comprueba:**
- Pruebas del editor del taller en el navegador (`packages/dominio/revisarEntrega.ts`) → aprobadas (detecta pasos ausentes y campos vacíos, marca duplicados, ordena faltantes y 29 completas producen `lista: true`).
- `npx vitest run tests/revisarEntrega.test.ts` → 6 de 6 casos en verde (259 ms).
- `node scripts/auditarEntrega.ts` → antes de completar esta sección detectó `plantillasSinLlenar: 1` (`exit 1`); tras completarla devuelve `{ "lista": true, "faltantes": [], "rutasInexistentes": [], "seccionesEvidenciasMd": 29, "plantillasSinLlenar": 0, "entregaCompleta": true }` (`exit 0`).
- Suite acumulada (`npm test`) → `Test Files 25 passed (25)`, `Tests 186 passed (186)` en 1.70 s.
- Raíz: `npm run lint` (0 errores/warnings), `npm run format:check` (`All matched files use Prettier code style!`), `npm run typecheck` (exit 0) y `npm run build` (`128 modules transformed`, 157 ms).
- *Guion para la defensa de 5 minutos:* (1) arquitectura y evolución de `packages/dominio` compartido entre Vite y Next.js App Router; (2) frontera Server/Client + servicios HTTP/REST/Auth/GraphQL con sesión solo en memoria y validación en runtime sin `as`; (3) calidad automatizada (186 pruebas en Vitest, ESLint, Prettier, CI en GitHub Actions y caché deduplicada + WebAssembly + Signals); (4) cierre y verificación reproducible (`auditarEntrega.ts`, `verificar.ts`, Vercel y E2E).

**Decisión propia:** complementé la validación estructural de `revisarEntrega` (que por diseño solo inspecciona el índice en memoria) con `scripts/auditarEntrega.ts` para comprobar además con `fs.access` que las 29 rutas existen realmente en disco y que `docs/evidencias.md` tiene cero plantillas sin rellenar; como mejora de documentación para ejecución desde cero, incorporé en `README.md` la secuencia exacta de instalación con `npm ci` para los tres paquetes (`raíz`, `apps/web`, `labs/signals`) y la configuración de `apps/web/.env.local`. Commit `ee260ab`.
