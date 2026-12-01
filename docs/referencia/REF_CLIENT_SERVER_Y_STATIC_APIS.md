# 🌐 Referencia: Client APIs, Server APIs, Static/Infra APIs y Router (`mita-dom/router`, `/streaming`, `/ssr-pro`)

- **Equivalente en `react.dev/reference/react-dom`:** `react-dom/client`, `react-dom/server`, `react-dom/static` + React Router v8 Data/Framework APIs.
- **Guías prácticas completas:** [Guía SSR 6 Niveles](/docs/guia_ssr_hidratacion_tiempo_real_infra_y_vite_6_niveles_2026-11-29) y [Guía Maestra Anti-RSC + Rutas Protegidas](/docs/guia_maestra_rsc_hidratacion_estrategias_express_y_rutas_protegidas_2026-11-29).

---

## 1. 🖥️ Client APIs (`mita-dom/streaming`, `mita-dom/ssr-pro`, `mita-dom/router`)

| API | ¿Por qué se creó? | ¿Para qué sirve? (Ejemplo Rápido) |
| :--- | :--- | :--- |
| **`hidratarSegunEstrategia(cfg)`** | Hidratar toda una página estática desperdicia CPU en móviles. | Activa `CSR`, `SSR`, `SSG` o `HYBRID` (solo islas `[mita-client]`). |
| **`hidratarConsultaUnaVez(clave, fn)`** | Evitar el clásico **doble fetch** tras SSR ("Queries Render Once"). | Adopta `window.__MITA_HYDRATION__` en `0ms`; tras login/logout usa `invalidarTodasLasConsultasHidratadas()`. |
| **`detectarDesajusteHidratacion(nodo, html)`** | Detectar silenciosamente *hydration mismatches* antes de romper el DOM. | Compara firma normalizada servidor vs cliente y reporta diferencias. |
| **`esperarDatos(cfg)`** / **`crearLimiteSuspense(cfg)`** | Mostrar UI coherente ante promesas lentas sin cascadas de spinners ni fugas al desmontar. | `<Await>` y Suspense en Light DOM con `umbralMs` anti-flash, `enError` y `cancelar()`. |
| **`activarResumabilidadPorDelegacion(cfg)`** | Arranque en `0ms` en páginas con muchos botones interactivos (tipo Qwik). | Delega eventos en `document` y carga el handler recién al primer clic. |
| **`crearClienteSSE(url)`** / **`crearClienteWebSocket(url)`** | Evitar código repetitivo de reconexión, backoff y sincronización con UI. | Conecta streams SSE o WebSockets bidireccionales directamente a un `Signal` (WS incluye cola offline). |
| **`crearRouterNavegador(rutas, opts)`** | Un `Signal` de pathname no basta para apps reales con `:params`, `loader`, `action`, `fetcher` y bloqueadores. | Data Router completo conectado a **Navigation API (`window.navigation`)** con fallback a `History API`, `ViewTransitions` y `ScrollRestoration`. |

---

## 2. 🚂 Server APIs (`mita-dom/streaming`, `mita-dom/router`, `mita-dom/ssr-pro`)

| API | ¿Por qué se creó? | ¿Para qué sirve? |
| :--- | :--- | :--- |
| **`crearManejadorPeticionSSR(cfg)`** | El SSR antiguo con `globalThis` mezclaba `<title>` y sesiones entre usuarios concurrentes. | Manejador Web Standard `(Request) => Promise<Response>` **100% Request-Scoped** (aislado por petición), con Resource Routes JSON, `302`/`404`/`500` y Streaming SSR. |
| **`crearMiddlewareExpressSSR(manejador)`** | Conectar MitaDOM en Express 5 (`food-show-1`) en 1 línea sin reescribir headers/streams. | Adapta `req`/`res` de Express 5 y transmite chunks vía `res.write()`. |
| **`renderizarStreamSSR(opts)`** + **`diferirEnStream(p, opts)`** | Un `await` lento a MySQL bloqueaba el primer byte (TTFB) de toda la página. | Devuelve `ReadableStream<Uint8Array>` enviando shell inmediato + chunks *out-of-order* (`<template>` + `window.__mitaSwap`) + `__MITA_HYDRATION__` anti-XSS (`\u003c`). |
| **`definirComponenteServidor(nombre, fn)`** | Renderizar consultas pesadas en servidor sin enviar ni `1 byte` de JS al cliente (alternativa HTML estándar a RSC). | Ejecuta `fn` asíncrona solo en servidor y emite `<section data-mita-server-component>`. |
| **`crearGuardiaTresCapas(cfg)`** | Proteger solo la ruta dejaba endpoints abiertos a `curl`; proteger solo el middleware no veía navegaciones SPA. | Genera las 3 capas sincronizadas: `middlewarePeticion` (HTTP `302`), `crearRutaProtegidaSinSegmento` (Pathless Route) y `protegerFuncionServidor` (datos). |
| **`validarSiguienteRutaSegura(val)` (`safeNext`)** | Un `?next=//attacker.example` provoca ataques **Open Redirect** tras el login. | Valida **en servidor** que `next` inicie con un único `/`, rechazando `//`, `/\`, `https://`, `javascript:` y bucles al login. |
| **`crearCookie(nombre, opts)`** + **`crearAlmacenSesionCookie()`** | Manejar cookies firmadas seguras sin dependencias de Node específicas. | Firma y verifica con **Web Crypto HMAC-SHA256**, soporta rotación de claves (`secrets: [nueva, vieja]`) y mensajes `flash`. |
| **`crearRespuestaSSE(alConectar)`** | Enviar eventos en tiempo real sobre HTTP estándar sin configurar WebSockets. | Retorna `Response` con `text/event-stream` compatible con Express 5, Node 24 y Edge. |

---

## 3. 📦 Static & Infrastructure APIs (`mita-dom/ssr-pro`)

| API | ¿Por qué se creó? | ¿Para qué sirve? |
| :--- | :--- | :--- |
| **`renderizarAStringSSR(opts)`** | Generar HTML completo en disco para SSG, bots o caché. | Consume `renderizarStreamSSR()` a `string` UTF-8 (`renderToString`). |
| **`resolverManifiestoVite(manifest, entrada)`** | En producción Vite hashea los archivos (`main-a1b2.js`) y el servidor necesita inyectar CSS/JS exactos. | Lee `.vite/manifest.json` recursivamente generando `<link rel="stylesheet">`, `modulepreload`, `prefetch` y `<script type="module">`. |
| **`crearCacheLRU()`** / **`crearCacheISR(opts)`** | Evitar recalcular HTML idéntico en cada visita (ISR tipo Next.js). | Caché O(1) en memoria o adaptador **Redis** con `ttlSegundos` + `staleWhileRevalidateSegundos` en background. |
| **`aplicarETagAResponse(req, res)`** | Ahorrar ancho de banda cuando el documento no cambió. | Calcula ETag SHA-256 (`W/"..."`) y responde **`304 Not Modified`** ante `If-None-Match`. |
| **`comprimirRespuestaHTTP(req, res)`** | Reducir peso de HTML/JSON en red sin depender de paquetes externos. | Comprime con `CompressionStream` (`gzip`/`deflate`) cuando supera `umbralBytes`. |
| **`construirRutasDesdeMapaArchivos(mapa)`** | Evitar registrar manualmente 50 rutas una por una (DX tipo Next/Astro). | Convierte `pages/index.js`, `[id].js`, `[...slug].js`, `_layout.js`, `api/*` al árbol del router ordenado por especificidad. |
