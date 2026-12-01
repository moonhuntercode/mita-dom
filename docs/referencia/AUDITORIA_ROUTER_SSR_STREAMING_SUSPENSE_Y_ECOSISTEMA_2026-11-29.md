# 🔍 Auditoría Técnica Completa: Router Maduro, SSR, Streaming SSR, Suspense y Ecosistema (`2026-11-29`)

- **Fecha de auditoría:** `2026-11-29`
- **Versión auditada y ampliada:** `mita-dom@2.9.0` (frente a **React Router v7/v8**, **SolidStart**, **Qwik City** y **Angular 20**)
- **Objetivo:** Responder con **100% honestidad de ingeniería** qué ya tiene `mita-dom@2.9.0` funcionando y testeado, qué se acaba de cerrar hoy, y **qué le sigue faltando realmente** para consolidar un ecosistema completo en `v3.0`.

---

## 1. 📊 Diagnóstico de los 5 Pilares (Antes vs Hoy `v2.9.0` vs Meta `v3.0`)

| Pilar | Estado en `v2.8.0` | Estado REAL hoy en `v2.9.0` (`2026-11-29`) | Brecha Real Pendiente (`v3.0`) |
| :--- | :---: | :---: | :--- |
| **1. Router Maduro** | ⚠️ Básico (`rutaActual` + match exacto) | ✅ **Cubierto en Core (`mita-dom/router`)**: 3 modos, rutas anidadas `<mita-outlet>`, `:params`/`*`, `loader` paralelo + `AbortSignal`, `action`, `crearFetcher`, `middlewares`, `registrarBloqueador`, `restaurarScroll`, `precargarRuta`, `ViewTransitions`, Error Boundaries, `crearStubRutas` | File-System Routing en build (`routes.ts` / Vite plugin), Lazy Route Discovery en servidor, Codegen de tipos por ruta (`Route.LoaderArgs`) |
| **2. SSR (Server-Side Rendering)** | ⚠️ Parcial (singleton global no seguro en concurrencia) | ✅ **Cubierto en Core (`mita-dom/streaming`)**: `crearManejadorPeticionSSR` 100% Request-Scoped (aislado por petición), Resource Routes JSON, status `302`/`404`/`500`, headers, `crearCookie` HMAC-SHA256 + sesiones, `crearMiddlewareExpressSSR` | Adaptadores oficiales empaquetados por plataforma (`@mita-dom/node`, `@mita-dom/cloudflare`, `@mita-dom/vercel`, `@mita-dom/bun`), Server Bundles por ruta y Pre-rendering CLI (`mita prerender`) |
| **3. Streaming SSR** | ❌ Inexistente | ✅ **Cubierto en Core (`mita-dom/streaming`)**: `renderizarStreamSSR` (`ReadableStream<Uint8Array>`) + `diferirEnStream` con *out-of-order HTML streaming* (`<template>` + `window.__mitaSwap`) + timeout seguro + `window.__MITA_HYDRATION__` anti-XSS | Hidratación selectiva automática por isla al llegar el chunk (hoy el swap reemplaza el DOM y los Web Components registrados en `customElements` se auto-hidratan nativamente vía `connectedCallback`) |
| **4. Suspense / `<Await>`** | ❌ Inexistente | ✅ **Cubierto en Core (`mita-dom/streaming`)**: `esperarDatos` (`Await`) + `crearLimiteSuspense` (coordina `N` promesas en paralelo, `umbralMs` anti-flash, Error Boundary local, `cancelar()`) | Transiciones diferidas de prioridad concurrente (`startTransition` scheduler cooperativo) |
| **5. Ecosistema Consolidado** | ⚠️ Inicial | ⚠️ **En construcción (Honesto)**: 10 Subpath Exports, CLI `npx mita`, `types/index.d.ts`, Vite HMR, Agent `SKILL.md`, 17 Labs y 3 apps reales (`docs-mita-dom`, `food-show-1`, `optica-01`) | Ver **Sección 3** (los 9 bloques que aún faltan para competir con ecosistemas maduros) |

---

## 2. 🗺️ Equivalencia Completa: React Router v7/v8 → `mita-dom@2.9.0`

### A. Los 3 Modos de Uso (`Picking a Mode`)

| Modo en React Router v7/v8 | Equivalente en `mita-dom@2.9.0` | Cuándo usarlo |
| :--- | :--- | :--- |
| **Declarative Mode** (`BrowserRouter`, `Routes`, `Route`) | `rutaActual`, `navegarA`, `<mita-router>` (`mita-dom`) | Widgets ligeros o SPAs simples sin loaders de servidor |
| **Data Mode** (`createBrowserRouter`, `createHashRouter`, `createMemoryRouter`, `RouterProvider`) | `crearRouterNavegador`, `crearRouterHash`, `crearRouterMemoria`, `montarRouterEnContenedor` (`mita-dom/router`) | SPAs complejas con `loader`, `action`, `fetcher`, `middlewares`, `blocker`, Pending UI |
| **Framework / SSR Mode** (`createStaticHandler`, `ServerRouter`, `HydratedRouter`) | `crearManejadorEstatico` + `crearManejadorPeticionSSR` + `crearMiddlewareExpressSSR` (`mita-dom/streaming`) | Apps Full-Stack SEO con Express 5, Node 24, Edge Workers y Streaming SSR |

### B. Mapa de APIs (Components, Hooks, Utils y Convenciones)

| API en React Router v7/v8 | Equivalente en `mita-dom@2.9.0` | Estado |
| :--- | :--- | :---: |
| `<Outlet />` | `<mita-outlet></mita-outlet>` + `montarRouterEnContenedor()` | ✅ |
| `<Await>` + `<Suspense>` | `esperarDatos()` + `crearLimiteSuspense()` + `diferirEnStream()` | ✅ |
| `<Meta />` / `<Links />` | `crearHeadPorPeticion()` (Request-Scoped) + `MitaMeta` | ✅ |
| `<ScrollRestoration />` | `restaurarScrollAuto: true` + `router.restaurarScroll()` | ✅ |
| `<PrefetchPageLinks />` | `router.precargarRuta(url)` | ✅ |
| `useLoaderData` / `useRouteLoaderData` | `router.obtenerDatosLoader(idRuta)` + `datos` en `render()` | ✅ |
| `useActionData` / `useSubmit` | `router.enviarAccion(url, { metodo, datos })` + `datosAccion` | ✅ |
| `useFetcher` / `useFetchers` | `router.crearFetcher()` + `router.obtenerFetchersActivos()` | ✅ |
| `useNavigation` (Pending UI) | `router.estado.get().navegacion` (`idle` \| `loading` \| `submitting`) | ✅ |
| `useRevalidator` | `router.revalidar()` + `shouldRevalidate()` por ruta | ✅ |
| `useBlocker` / `usePrompt` | `router.registrarBloqueador(fn)` | ✅ |
| `useParams` / `useSearchParams` / `useLocation` / `useMatches` | `router.estado.get().{ params, searchParams, ubicacion, coincidencias }` | ✅ |
| `useNavigate` / `replace` | `router.navegar(destino)` / `router.reemplazar(destino)` | ✅ |
| `useRouteError` / `isRouteErrorResponse` | `errorBoundary` por ruta + `crearErrorDeRuta()` + `esErrorDeRuta()` | ✅ |
| `useViewTransitionState` | `viewTransition: true` (`document.startViewTransition`) | ✅ |
| `redirect` / `data` | `redirigir(url, status)` / `respuestaDatos(valor, init)` | ✅ |
| `matchPath` / `matchRoutes` / `generatePath` / `resolvePath` / `parsePath` | `matchRuta`, `matchRutas`, `generarRuta`, `resolverRuta`, `parsearRuta` | ✅ |
| `createCookie` / `createCookieSessionStorage` / `createMemorySessionStorage` | `crearCookie` (HMAC-SHA256 + rotación), `crearAlmacenSesionCookie`, `crearAlmacenSesionMemoria` | ✅ |
| `RouterContextProvider` | `crearContextoRouter()` (aislado por petición) | ✅ |
| `createRoutesStub` | `crearStubRutas(rutas, { entradasIniciales })` | ✅ |
| `root.tsx` / `routes.ts` / `react-router.config.ts` / `.client` & `.server` modules | Convención manual en Vite/Express (sin compilador automático aún) | ⏳ Roadmap `v3.0` |
| `@react-router/dev` (CLI build SSR) / `@react-router/serve` / Adapters | `npx mita` (scaffolding) + `crearMiddlewareExpressSSR` (Express 5) | ⚠️ Parcial (`v3.0`) |
| `RSC` (`RSCHydratedRouter`, `getRSCStream`) | No aplica (MitaDOM usa Light DOM + Streaming HTML + Web Components sin protocolo RSC) | ➖ Por diseño |

---

## 3. 🧱 Lo Que Sigue Faltando en el **Ecosistema Consolidado** (Roadmap Honesto `v3.0`)

Para que un equipo externo adopte `mita-dom` sin fricción en producción masiva, estas son las **9 piezas de ecosistema** que todavía faltan construir sobre el núcleo `v2.9.0`:

1. **🔌 Vite Plugin Full-Stack (`@mita-dom/vite`):**
   - File-System Routing automático (`src/routes/*.js` o `routes.ts`), división automática de código por ruta (*automatic route code-splitting*), y eliminación estricta en build de módulos `*.server.js` en el bundle de cliente (evitando fugas de credenciales/SQL al browser).
2. **📐 Typegen Automático por Ruta (`npx mita typegen`):**
   - Generar tipos automáticos `Route.LoaderArgs`, `Route.ActionArgs` y `Route.Params` a partir de `routes.ts` para autocompletado estricto en TypeScript/JSDoc (como React Router v7/v8).
3. **☁️ Adaptadores de Despliegue Oficiales (`@mita-dom/adapters`):**
   - Hoy tenemos `crearManejadorPeticionSSR` (Web Fetch Standard) y `crearMiddlewareExpressSSR`. Faltan paquetes plug-and-play testeados en CI para **Cloudflare Workers**, **Vercel Edge/Node**, **Docker Swarm Node 24 (`@mita-dom/serve`)** y **SSG Pre-renderer CLI (`npx mita prerender`)**.
4. **🚀 Scaffolding Real (`npm create mita@latest`):**
   - Generador interactivo con plantillas listas y verificadas: SPA Vite 8, Full-Stack Express 5 + MySQL/ORM + Docker Swarm, y SSG Docs.
5. **🧩 Librería Headless UI Accesible WAI-ARIA (`@mita-dom/primitives`):**
   - Primitivas accesibles con teclado, foco y ARIA completo (Combobox, Tabs, Accordion, Popover/Anchor Positioning, Toast, Data Table virtualizada, DatePicker sobre `Temporal`).
6. **🔍 DevTools Browser Extension (Chrome / Edge / Firefox):**
   - Panel visual para inspeccionar el grafo de Signals, árbol de rutas anidadas, tiempos de `loader`/`action`, estado de Fetchers, chunks de Streaming SSR y fugas de memoria RustGuard (hoy existe `window.mita.profile()` en consola).
7. **🌍 Internacionalización (`@mita-dom/i18n`) y Manejo de Formatos:**
   - Rutas prefijadas por locale (`/es-BO/`, `/en/`), carga diferida de diccionarios y formateo nativo con `Intl`.
8. **🧪 Testing Utilities Avanzadas y Benchmarks Públicos:**
   - Además de `crearStubRutas`, publicar benchmarks reproducibles (JS Framework Benchmark / TTFB Streaming SSR vs React/Solid/Vue) y helpers de Playwright para hidratación SSR.
9. **📦 Gestión de Versiones y Gobernanza:**
   - Publicación automatizada con provenance en NPM (`npm publish --provenance` vía GitHub Actions OIDC), RFCs públicas y guía de migración automática (`v2.x → v3.0`).
