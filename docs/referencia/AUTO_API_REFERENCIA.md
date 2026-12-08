# 🤖 Referencia de API Auto-Generada — MitaDOM v2.12.0

- **Versión:** `v2.12.0`
- **Fecha de Auto-Generación:** `2026-12-08`
- **Comando:** `npm run docs:auto` (`scripts/auto-docs.js`)
- **Referencia Modular Estilo `react.dev/reference`:** `docs/referencia/REF_OVERVIEW_MITADOM.md`
- **Total de Símbolos Públicos Indexados:** `216`

> Este documento se regenera automáticamente leyendo los `export` y JSDoc reales de `src/` y está verificado al 100% por `test/docs-cobertura-api.test.js`.

## 🔤 Índice Alfabético A–Z de Palabras Reservadas y APIs

| Símbolo / API | Tipo | Subpath Export | Resumen |
| --- | --- | --- | --- |
| `$` | `class` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `activarResumabilidadPorDelegacion` | `function` | `mita-dom/ssr-pro` | Activa **Resumability por Delegación Global** (`0` hidratación al cargar). Escucha eventos delegados en `raiz` y recién  |
| `actualizar$` | `function` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `actualizarTexto` | `function` | `mita-dom/dom` | Actualiza solo el `textContent` si cambió el valor (0 XSS, 0 reflow redundante). |
| `agruparActualizaciones` | `function` | `mita-dom/dag` | Agrupa múltiples escrituras de signals en una sola transacción atómica (0 glitches, 1 solo ciclo de efectos). |
| `ALTERNATIVAS_ANTI_ADBLOCK` | `const` | `mita-dom/audit` | Símbolo público exportado por el núcleo de MitaDOM. |
| `aplicarETagAResponse` | `function` | `mita-dom/ssr-pro` | Aplica `ETag` a un `Response` y devuelve **`304 Not Modified`** (0 bytes de body) si coincide `If-None-Match`. |
| `auditarAntiAdBlocker` | `function` | `mita-dom/audit` | Audita un árbol DOM en ejecución (Navegador o JSDOM) para detectar clases bloqueables y elementos cuyo estilo computado  |
| `auditarBrechasProyectoMita` | `function` | `mita-dom/beta` | 🧪 [BETA] Motor puro del Bot Auditor de Brechas de MitaDOM. Analiza qué exports públicos faltan testear, qué exports car |
| `auditarCodigoAntiAdBlocker` | `function` | `mita-dom/audit` | Escanea código fuente (HTML, JS o CSS) buscando clases CSS propensas a bloqueo por AdBlockers. |
| `auditarHistorial$` | `function` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `batch` | `const` | `mita-dom/dag` | Símbolo público exportado por el núcleo de MitaDOM. |
| `calcularETag` | `function` | `mita-dom/ssr-pro` | Calcula un **ETag débil (`W/"..."`)** usando SHA-256 (Web Crypto API, compatible Node 24 y Edge). |
| `calcularRecomendacionSemVer` | `function` | `mita-dom/devtools` | 📦 `SemVer Release Advisor`: Ayuda al mantenedor a decidir si puede dejar la versión actual o a qué número exacto debe s |
| `cambiarEstrategiaRender` | `function` | `mita-dom/async` | 🔄 Alias explícito y ultra-legible para cambiar la estrategia de una ruta existente. |
| `CATALOGO_DIAGNOSTICOS_AGENTE` | `const` | `mita-dom/async` | Catálogo estable de códigos de diagnóstico diseñados para humanos y Agentes IA. |
| `checkMitaDomVersion` | `function` | `mita-dom` | Comprueba de forma asíncrona si existe una nueva versión de MitaDOM Se recomienda invocar esto solo en entornos de desar |
| `CIENTIFICOS_DEMO` | `const` | `mita-dom/props` | Catálogo oficial de científicos para demos y tests del tutorial de Props. |
| `clasificarOrigenError` | `function` | `mita-dom/errors` | Clasifica el origen de un error para separar fallos propios de ruido de extensiones. |
| `comprimirRespuestaHTTP` | `function` | `mita-dom/ssr-pro` | Comprime un `Response` HTTP con `CompressionStream` (`gzip` / `deflate`) según `Accept-Encoding`. Evita comprimir respue |
| `computado` | `function` | `mita-dom/vue-dx` | Crea un valor reactivo derivado que auto-rastrea **múltiples** Signals (equivalente a `computed()` de Vue 3). |
| `computed` | `const` | `mita-dom/dag` | Símbolo público exportado por el núcleo de MitaDOM. |
| `conAmbitoDom` | `function` | `mita-dom/dom` | Ejecuta una función recolectando automáticamente sus suscripciones reactivas de `h()`. |
| `conectarClicDelegado` | `function` | `mita-dom` | Registra un clic delegado sobre el componente que sobrevive a re-renders internos. |
| `conectarEnvioFormulario` | `function` | `mita-dom` | Maneja el envío de un formulario con `preventDefault()`, extracción de `datos`, bloqueo anti doble-clic y error handling |
| `conectarEventoDOM` | `function` | `mita-dom` | Escucha un evento DOM en un nodo, `window`, `document` o selector y devuelve función de limpieza. |
| `conectarTareaPeriodica` | `function` | `mita-dom` | Ejecuta una tarea periódica inteligente que se pausa al ocultar pestaña, se detiene tras fallos consecutivos y se limpia |
| `configurarControlDeErroresMita` | `function` | `mita-dom/errors` | Configura el comportamiento del Centro Único de Errores de MitaDOM. |
| `congelarProfundamenteInmutable` | `function` | `mita-dom/rust` | Congela recursivamente un objeto o array para simular una referencia inmutable `&T` de Rust. |
| `construirRutasDesdeMapaArchivos` | `function` | `mita-dom/ssr-pro` | Convierte un mapa de módulos por archivo (compatible con `import.meta.glob('./pages/**\/*.js')` de Vite o escaneo con `f |
| `crearAccionServidorIsomorfica` | `function` | `mita-dom/devtools` | 🖥️ Crea una Acción de Servidor Isomórfica (Inspirada en Server Actions para Node.js + Express + ORM). Permite ejecutar  |
| `crearAdaptadorPrismaMita` | `function` | `mita-dom/orm` | Adaptador 1-línea para delegados de Prisma Client (`prisma.anuncio`, `prisma.usuario`, etc.). |
| `crearAdaptadorSequelizeMita` | `function` | `mita-dom/orm` | Adaptador 1-línea para modelos de Sequelize ORM (MySQL / PostgreSQL / SQLite). |
| `crearAliasViteMita` | `function` | `mita-dom/vite` | Genera un mapa estándar de alias para `vite.config.js` (`resolve.alias`) evitando rutas relativas `../../../`. Compatibl |
| `crearAlmacenSesionCookie` | `function` | `mita-dom/router` | Almacén de sesiones en cookie firmada (`createCookieSessionStorage`). |
| `crearAlmacenSesionMemoria` | `function` | `mita-dom/router` | Almacén de sesiones en memoria del servidor con ID en cookie (`createMemorySessionStorage`). |
| `crearAmbitoConLimpiezaAutomatica` | `function` | `mita-dom/rust` | 🦀 Ownership & RAII Scope (`Drop` Trait de Rust para Web Components): Agrupa todas las suscripciones a Signals, efectos, |
| `crearAmbitoDom` | `function` | `mita-dom/dom` | Crea un ámbito RAII para recolectar y limpiar todas las suscripciones creadas por `h()`. |
| `crearArbolVNode` | `function` | `mita-dom/dom` | Ejecuta una fábrica `h()` forzando salida VNode isomórfica (usado por SSR y Cursor de Adopción). |
| `crearCacheISR` | `function` | `mita-dom/ssr-pro` | Motor **ISR (Incremental Static Regeneration)** por ruta con caché LRU o adaptador externo (**Redis**). - Dentro de `ttl |
| `crearCacheLRU` | `function` | `mita-dom/ssr-pro` | Caché **LRU (Least Recently Used)** en memoria con complejidad O(1). Compatible con la interfaz `{ get, set, delete, cle |
| `crearClienteHttpMita` | `function` | `mita-dom/http` | Crea un cliente HTTP resiliente para consumir APIs REST / JSON. |
| `crearClienteSSE` | `function` | `mita-dom/ssr-pro` | Cliente SSE reactivo conectado a un `Signal` de MitaDOM (ideal para notificaciones, dashboards y logs). |
| `crearClienteWebSocket` | `function` | `mita-dom/ssr-pro` | Cliente **WebSocket bidireccional** con reconexión automática (backoff exponencial), cola de mensajes offline y estado r |
| `crearComputadoDag` | `function` | `mita-dom/dag` | Crea un valor computado Push-Pull perezoso, Glitch-Free (orden topológico), con poda dinámica y corte temprano `Object.i |
| `crearConsultaReactiva` | `function` | `mita-dom/http` | Crea una consulta reactiva con `AbortController` automático (cancela consultas anteriores ante race conditions). |
| `crearConsultaSWR` | `function` | `mita-dom` | 🔄 Consulta SWR (Stale-While-Revalidate) + Mutación Optimista con Rollback Automático (v2.11.0). Muestra instantáneament |
| `crearContextoRouter` | `function` | `mita-dom/router` | Crea un contenedor de contexto tipado y aislado por navegación/petición HTTP (`RouterContextProvider`). Evita usar `glob |
| `crearControladorAuth` | `function` | `mita-dom` | 🔐 Controlador Reactivo de Autenticación con Render Condicional (Login / Registro / Logout). Permite montar en cualquier |
| `crearControladorCrudCategorias` | `function` | `mita-dom` | 1. 📦 CRUD Completo Multi-Categoría con Filtración, Búsqueda y Auditoría Ideal para administrar Empleos, Productos, Curs |
| `crearControladorEstrategiaPorVista` | `function` | `mita-dom` | 2. 🌐 Controlador Granular de Estrategia de Render por Vista (`Hybrid`, `SSR`, `SSG`, `CSR`) Permite configurar, cambiar |
| `crearControladorFetchingPorModo` | `function` | `mita-dom/devtools` | 📡 Controlador Pedagógico de Data Fetching con 2 Modos de Disparo: - `'al-hacer-click'` (Lazy / Bajo Demanda): NO hace n |
| `crearControladorPaginacion` | `function` | `mita-dom/ui` | 📄 Controlador Reactivo de Paginación UI (Ahorra nodos en el DOM y memoria RAM). |
| `crearControladorSalaChatYGrupos` | `function` | `mita-dom/ui` | 💬 Controlador de Salas de Chat y Grupos con: - Ventana modal obligatoria de aceptación de reglas antes de dejar entrar  |
| `crearControlSpam` | `function` | `mita-dom` | Crea un guardián Anti-Spam con control de frecuencia (cooldown), detección de mensajes duplicados, límite de longitud y  |
| `crearCookie` | `function` | `mita-dom/router` | Crea una cookie isomórfica (Web Standards) con firma opcional HMAC-SHA256 y rotación de secretos (`createCookie`). path? |
| `crearEfecto` | `function` | `mita-dom/signals` | ⚡ Crea un efecto reactivo con auto-rastreo de dependencias. Cualquier Signal leído con `.get()` dentro de `fn` re-ejecut |
| `crearEfectoDag` | `function` | `mita-dom/dag` | Crea un efecto reactivo Glitch-Free con poda dinámica de dependencias y limpieza RAII. |
| `crearErrorDeRuta` | `function` | `mita-dom/router` | Crea una respuesta de error estructurada para Error Boundaries por ruta. |
| `crearEstadoCalculado` | `function` | `mita-dom/signals` | 🧮 Crea un estado calculado (solo lectura) explícito a partir de uno o varios Signals (P1.3). |
| `crearEstadoCompartido` | `function` | `mita-dom/signals` | 🤝 Crea o recupera un Estado Compartido con nombre explícito. Pensado para máxima claridad y legibilidad al compartir da |
| `crearEstadoGlobal` | `function` | `mita-dom/signals` | Crea un estado global. Ideal para compartir datos entre múltiples componentes (ej. Sesión, Tema, Configuración). Provee  |
| `crearEstadoLocal` | `function` | `mita-dom/signals` | Crea un estado local. Ideal para uso efímero dentro de un solo componente web (ej. contadores, formularios). Provee feed |
| `crearEstadoOptimistaConRollback` | `function` | `mita-dom/async` | 🛡️ Solid 2.0 Speculative State + React 19 `useOptimistic`: Aplica un cambio inmediato en la UI y revierte automáticamen |
| `crearEstadoReactivoInmutable` | `function` | `mita-dom/rust` | 🦀 Crea un estado reactivo protegido con instantáneas inmutables (estilo Rust `&T`) y límite detector de fugas de suscri |
| `crearEstadoVinculado` | `function` | `mita-dom/async` | 🔗 Angular 20 `linkedSignal` + Solid 2.0 Cascading Signal: Crea un estado escribible cuyo valor se recalcula/resetea aut |
| `crearFetcherConCacheYEstados` | `function` | `mita-dom/ui` | 📡 Controlador de Data Fetching con Caché TTL y Ahorro de Recursos. Evita golpear la base de datos o red innecesariament |
| `crearFormularioReactivoConSignals` | `function` | `mita-dom/props` | 📝 Crea un Formulario Reactivo Basado en Signals (Inspirado en `Signal Forms` de `angular.dev/tutorials/signal-forms`).  |
| `crearFormularioReusable` | `function` | `mita-dom` | Crea un formulario HTML5 semántico, accesible y 100% re-usable para Login, Registro, Contacto, Anuncios o Configuración. |
| `crearFuncionServidor` | `function` | `mita-dom/async` | 🌐 Solid 2.0 Server Function (RPC Isomórfico Request/Response): Envuelve una función de servidor (Express/Node) con esta |
| `crearFuncionServidorEnVivo` | `function` | `mita-dom/async` | 📡 Solid 2.0 `live(async function* ...)` — Server Function en Tiempo Real (SSE / Async Iterator): Consume un generador a |
| `crearGestorBitacoraPorHora` | `function` | `mita-dom/devtools` | 🕒 Gestor de Changelogs Combinados, Versiones y Copias por Hora (Hourly Snapshots & Checklists) para la sección `/blog`  |
| `crearGestorConsentimiento` | `function` | `mita-dom` | Crea o recupera un controlador compartido y auto-administrable de Consentimiento. |
| `crearGestorGamificacionLectura` | `function` | `mita-dom` | 3. 🏆 Gestor de Gamificación de Lectura, Resaltado de Texto y Analíticas de Precisión |
| `crearGestorPerfilesYDispositivo` | `function` | `mita-dom/ui` | 👤 Gestor de Perfiles Rápidos (sin obligar a registrar cuenta), Detección de Dispositivo en DB Local, Regla de 15 Días p |
| `crearGestorTemaYAnimacionNavegacion` | `function` | `mita-dom/devtools` | 🎨 Gestor Reactivo de Paletas de Colores CSS3 y Manera/Animación de Navegación del Router. |
| `crearGuardiaTresCapas` | `function` | `mita-dom/router` | Construye una **Defensa en 3 Capas** sincronizada sobre el mismo `userId` de sesión (patrón SolidStart): 1. **Capa 1 (`m |
| `crearHandlerPaginaHibridaExpressMita` | `function` | `mita-dom/express` | Crea un handler Express para `/api/v1/page?url=...` compatible 100% con `crearNavegadorMita()`. |
| `crearHeadPorPeticion` | `function` | `mita-dom/streaming` | Crea un gestor de `<head>` aislado por petición HTTP (sin singletons globales). Garantiza 0 contaminación entre usuarios |
| `crearLimiteSuspense` | `function` | `mita-dom/streaming` | Frontera Suspense coordinada para múltiples promesas simultáneas (`crearLimiteSuspense`). Mantiene un único `fallback` c |
| `crearManejadorEstatico` | `function` | `mita-dom/router` | Crea un manejador estático para SSR/SSG en servidor (`createStaticHandler`). Cada llamada a `consultar(request)` está 10 |
| `crearManejadorPeticionSSR` | `function` | `mita-dom/streaming` | Crea un manejador HTTP SSR/Streaming estándar (`(Request) => Promise<Response>`). - 100% Request-Scoped: cada petición t |
| `crearMemoAsincrono` | `function` | `mita-dom/async` | ⚡ Solid 2.0 Async Graph + Angular `resource()`: Crea un cómputo asíncrono reactivo que: - Rastrea automáticamente cualqu |
| `crearMiddlewareErroresExpressMita` | `function` | `mita-dom/express` | Middleware central de errores Express 5 compatible con `MITA_ORM_*` y `errorHub`. |
| `crearMiddlewareExpressSSR` | `function` | `mita-dom/streaming` | Adaptador ligero para conectar `crearManejadorPeticionSSR` directamente en Express 5 (`app.use(...)`). Soporta tanto res |
| `crearNavegadorMita` | `function` | `mita-dom` | Crea un navegador híbrido SSR+SPA avanzado, configurable y testeable. |
| `crearRecurso` | `function` | `mita-dom` | Crea un recurso reactivo a partir de una promesa o función asíncrona. Ideal para el "Granular Fetching". |
| `crearRepositorioOrmMita` | `function` | `mita-dom/orm` | Crea un Repositorio ORM agnóstico (Sequelize, Prisma o Memoria) con validación, unicidad y paginación. |
| `crearRespuestaSSE` | `function` | `mita-dom/ssr-pro` | Crea una respuesta HTTP **Server-Sent Events (SSE)** estándar (`text/event-stream`). Compatible con Node.js 24, Express  |
| `crearRouterCrudExpressMita` | `function` | `mita-dom/express` | Genera rutas CRUD REST (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`) sobre un `express.Router()` conectad |
| `crearRouterDatos` | `function` | `mita-dom/router` | Crea un Data Router completo de MitaDOM con soporte de los 3 modos, loaders, actions, fetchers, bloqueadores, prefetch,  |
| `crearRouterHash` | `function` | `mita-dom/router` | Atajo: Router por Hash (`#/ruta` — `createHashRouter`). |
| `crearRouterMemoria` | `function` | `mita-dom/router` | Atajo: Router en memoria (tests, Electron, widgets embebidos — `createMemoryRouter`). |
| `crearRouterNavegador` | `function` | `mita-dom/router` | Atajo: Router de navegador (`History API` + `ViewTransitions` — `createBrowserRouter`). |
| `crearSearchParams` | `function` | `mita-dom/router` | Crea un `URLSearchParams` desde string, objeto o iterable. |
| `crearSenalDag` | `function` | `mita-dom/dag` | Crea un Signal DAG compatible con `.get()`, `.set()`, `.update()` y `.suscribir()` (integrable directo en `h()`). |
| `crearSistemaModeracionAnuncios` | `function` | `mita-dom/ui` | 📢 Sistema Integral de Anuncios con: - Descargo de Responsabilidad Legal editable y visible. - Badge `"⚠️ No Verificado" |
| `crearSnapshotDevtools` | `function` | `mita-dom/devtools-panel` | Crea un snapshot estructurado del estado actual de la aplicación para DevTools o consola (`mita.inspect()`). |
| `crearStubRutas` | `function` | `mita-dom/router` | Helper de testing (`createRoutesStub`) para montar rutas aisladas con `loader`, `action` y `errorBoundary` en Vitest/Nod |
| `definirComponente` | `function` | `mita-dom` | Define un nuevo Web Component de forma funcional o basada en opciones (Options API). Provee una excelente Experiencia de |
| `definirComponenteServidor` | `function` | `mita-dom/ssr-pro` | Define un **Componente Solo-Servidor Asíncrono** (0 KB de JS enviado al cliente). Ejecuta consultas SQL/ORM directamente |
| `definirEmits` | `function` | `mita-dom/vue-dx` | Crea un emisor de `CustomEvent` validado contra una lista declarada de eventos (equivalente a `defineEmits()` de Vue 3). |
| `definirEstrategiaRenderRuta` | `function` | `mita-dom/async` | 🧭 Define o cambia en 1 línea la estrategia de renderizado para una ruta específica. |
| `definirProps` | `function` | `mita-dom/vue-dx` | Lee, convierte y valida props de un Web Component con defaults y avisos claros (equivalente a `defineProps()` de Vue 3). |
| `detectarDesajusteHidratacion` | `function` | `mita-dom/ssr-pro` | Compara la estructura/firma del HTML entregado por servidor contra lo esperado por el cliente para detectar **Hydration  |
| `diferirEnStream` | `function` | `mita-dom/streaming` | Declara un fragmento asíncrono diferido para Streaming SSR (`diferirEnStream`). Se pinta primero su `fallback` dentro de |
| `Easings` | `const` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `effect` | `const` | `mita-dom/dag` | Símbolo público exportado por el núcleo de MitaDOM. |
| `ejecutarCicloDeRuta` | `function` | `mita-dom/router` | Ejecuta middlewares + action (si aplica) + loaders en paralelo para una URL dada. Reutilizado tanto por el Data Router d |
| `ejecutarConsejeroMitaDoc` | `function` | `mita-dom/devtools` | 🩺 `Mita Doc Advisor`: Analiza la aplicación en vivo y aconseja al desarrollador qué está usando BIEN y qué debería corr |
| `ejecutarMiniBenchmarkDom` | `function` | `mita-dom/beta` | 🧪 [BETA] Ejecuta un micro-benchmark reproducible estilo `krausest/js-framework-benchmark` midiendo creación de `filas`  |
| `ejecutarSuiteVerificacionMita` | `function` | `mita-dom/rust` | 🧪 Suite Automática de Auto-Verificación de Mita-DOM (Ejecutable en Browser y en Node Tests). Verifica las garantías tip |
| `eliminarEstadoCompartido` | `function` | `mita-dom/signals` | 🧹 Elimina un Estado Compartido del registro y limpia sus suscriptores. Útil en tests o al cerrar sesión administrativa. |
| `emitirDiagnosticoAgente` | `function` | `mita-dom/async` | 🤖 Emite un diagnóstico estructurado legible tanto por desarrolladores como por Agentes IA. |
| `enableAIDevMode` | `function` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `escaparHtmlSeguro` | `function` | `mita-dom/dom` | Escapa texto para serialización HTML segura en SSR. |
| `escaparJsonParaHtml` | `function` | `mita-dom/streaming` | Escapa JSON para incrustarlo en `<script>` sin vulnerabilidad XSS (`</script>`, `<!--`, U+2028/U+2029). |
| `esErrorDeRuta` | `function` | `mita-dom/router` | Determina si un error atrapado es una respuesta de error HTTP de ruta (`isRouteErrorResponse`). |
| `esFragmentoStream` | `function` | `mita-dom/streaming` | Determina si un objeto es un fragmento diferido creado con `diferirEnStream()`. |
| `esperarDatos` | `function` | `mita-dom/streaming` | Primitiva `<Await>` / Suspense individual en Light DOM (`esperarDatos`). - Muestra `fallback` mientras la promesa está p |
| `esSignalReactivo` | `function` | `mita-dom/dom` | Detecta si un valor cumple el contrato de Signal reactivo (`get` + `suscribir`). |
| `establecerHtmlSeguro` | `function` | `mita-dom/dom` | Inserta HTML externo de forma segura usando la Sanitizer API nativa (`el.setHTML`) o `DOMParser` + allowlist estricta (n |
| `estado$` | `const` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `ESTRATEGIAS_RENDER_MITA` | `const` | `mita-dom/async` | 🌐 Catálogo claro de las 5 estrategias de renderizado soportadas por MitaDOM (combinando SPA, SSR, SSG, Hybrid Islands y |
| `extraerDatosFormulario` | `function` | `mita-dom` | Convierte un `<form>` en un objeto plano leyendo todos sus controles vía `FormData`. |
| `filtrarColeccion` | `function` | `mita-dom` | 🔍 Filtra una colección de objetos por término de búsqueda y categoría. Ideal para buscadores de documentación, salas de |
| `fragmento` | `function` | `mita-dom/dom` | Construye un `DocumentFragment` (navegador) o fragmento VNode (SSR) para montaje por lote (1 reflow). |
| `generarJsConfigAlias` | `function` | `mita-dom/vite` | Genera el objeto `compilerOptions.paths` para `jsconfig.json` o `tsconfig.json`, sincronizado con `crearAliasViteMita()` |
| `generarLinksPrefetch` | `function` | `mita-dom/ssr-pro` | Genera etiquetas `<link rel="prefetch">` y `<link rel="modulepreload">` para rutas futuras. |
| `generarRuta` | `function` | `mita-dom/router` | Genera una URL concreta rellenando `:param`, `:param?` y `*` splat (`generatePath`). |
| `h` | `function` | `mita-dom/dom` | Crea un nodo DOM nativo (en navegador) o un VNode isomórfico (en Node SSR / modo adopción). Inmune a XSS: todo texto hij |
| `habilitarPrefetchEnlaces` | `function` | `mita-dom` | Habilita prefetch predictivo en enlaces internos (`<a href="/...">`) al pasar el puntero (`pointerenter`) o recibir foco |
| `hidratarConCursor` | `function` | `mita-dom/hydrate` | Hidrata un contenedor SSR adoptando los nodos DOM existentes mediante Cursor Determinista. Si detecta un mismatch estruc |
| `hidratarConsultaUnaVez` | `function` | `mita-dom/streaming` | Patrón **"Queries Render Once"** (adoptar datos SSR sin doble `fetch` en hidratación). - Si el servidor ya serializó la  |
| `hidratarIslaDiferida` | `function` | `mita-dom/hydrate` | Hidrata una isla de forma diferida según su estrategia (`load`, `idle`, `visible`). |
| `hidratarSegunEstrategia` | `function` | `mita-dom/streaming` | Orquestador oficial de **Hidratación por Estrategia** (`CSR` \| `SSR` \| `SSG` \| `HYBRID` Islands). - **`CSR`**: monta la  |
| `iniciarIslasAutomaticas` | `function` | `mita-dom/hydrate` | Escanea un contenedor buscando islas declarativas `[data-mita-isla][data-mita-modulo]` y ejecuta su carga diferida (`loa |
| `inspeccionarGrafoDag` | `function` | `mita-dom/beta` | 🧪 [BETA] Inspecciona un mapa de nodos DAG (`signal` / `computed`) y devuelve su snapshot diagnóstico para depuración en |
| `invalidarConsultaHidratada` | `function` | `mita-dom/streaming` | Invalida una consulta cacheada tras una mutación (ej. `signIn`, `signOut`, creación de pedido). |
| `invalidarTodasLasConsultasHidratadas` | `function` | `mita-dom/streaming` | Invalida TODAS las consultas hidratadas (útil al iniciar o cerrar sesión para refrescar `<Header>` y rutas protegidas). |
| `inyectar` | `function` | `mita-dom/vue-dx` | Inyecta un valor provisto previamente por un ancestro o módulo raíz (`inject()` de Vue 3). |
| `leer$` | `function` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `leerDatosHidratacion` | `function` | `mita-dom/streaming` | Lee los datos de hidratación serializados por el servidor en `window.__MITA_HYDRATION__`. |
| `leerEstadoInmutable` | `function` | `mita-dom/rust` | 📖 Préstamo Inmutable (`&T` en Rust): Devuelve el valor actual del Signal profundamente congelado (`Object.freeze`). Cua |
| `leerPropsDeElemento` | `function` | `mita-dom/props` | 📖 Lee las props de un Web Component combinando: 1) Valores por defecto (`valoresPorDefecto`), 2) Atributos HTML declara |
| `leerStreamComoTexto` | `function` | `mita-dom/streaming` | Consume un `ReadableStream<Uint8Array>` completo a string UTF-8 (útil en SSG, tests o bots). |
| `limpiarDiagnosticosAgente` | `function` | `mita-dom/async` | 🧹 Limpia el historial de diagnósticos (útil en tests y DevTools). |
| `limpiarHistorialErroresMita` | `function` | `mita-dom/errors` | Limpia el historial de errores registrados (mantiene configuración y suscriptores). |
| `listarEstadosCompartidos` | `function` | `mita-dom/signals` | 📋 Lista todos los estados compartidos activos para inspección en Panel Admin / DevTools. |
| `marcarIslaSSR` | `function` | `mita-dom/hydrate` | Envuelve un VNode SSR en un marcador semántico de isla hidratable. |
| `matchRuta` | `function` | `mita-dom/router` | Evalúa si un patrón de ruta coincide con un `pathname` concreto (`matchPath`). |
| `matchRutas` | `function` | `mita-dom/router` | Empareja un árbol de rutas anidadas (`children`, `index`, `:params`, `*`) contra una ubicación (`matchRoutes`). |
| `materializarVNode` | `function` | `mita-dom/dom` | Materializa un VNode isomórfico a nodos DOM reales en el navegador. |
| `medirPresupuestoDeRenderizado` | `function` | `mita-dom/rust` | ⏱️ Guardián de Performance: mide cuánto tarda una función de renderizado o cálculo y alerta si supera el presupuesto de  |
| `MITA_ERROR_EVENT` | `const` | `mita-dom/errors` | 🩺 Centro Único de Errores y Diagnóstico de MitaDOM (`v2.10.0` — Prioridad P0). Unifica en un solo contrato JSON los err |
| `MitaAnim` | `class` | `mita-dom` | MitaAnim - Envoltura pragmática sobre la Web Animations API (WAAPI). Permite ejecutar transiciones sobre el Light/Shadow |
| `MitaDevtoolsPanel` | `class` | `mita-dom/devtools-panel` | Web Component nativo `<mita-devtools>` en Light DOM semántico (0 `innerHTML`). |
| `MitaElement` | `class` | `mita-dom/element` | Clase base MitaElement para crear Web Components Nativos con ciclo de vida completo y legible. Orden garantizado del cic |
| `MitaGuiaErrorElement` | `class` | `mita-dom/guia-error` | Símbolo público exportado por el núcleo de MitaDOM. |
| `mitaHmrPlugin` | `function` | `mita-dom/vite` | /*'] }; } /** Plugin oficial de MitaDOM para Vite que activa HMR granular en plantillas `.html?raw`. |
| `MitaMeta` | `const` | `mita-dom/ssr` | 🏷️ Gestor Isomórfico de SEO y `<head>` (Funciona en Node SSR/SSG y en Browser SPA). |
| `mitaResult` | `function` | `mita-dom` | Patrón "Result" (Inspirado en Rust y Go) Evita el uso del destructivo `try/catch` que rompe el flujo léxico y obliga al  |
| `MitaRouter` | `class` | `mita-dom` | MitaRouter - Paginación Animada NATIVA. Consume `<template data-path="/ruta">` de su Light DOM y los renderiza con anima |
| `MitaTween` | `class` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `mitaVitePlugin` | `function` | `mita-dom/vite` | Plugin integral `mitaVitePlugin` (`mita-dom/vite`): 1) Inyecta alias automáticos (`crearAliasViteMita`) en `resolve.alia |
| `montarDevtoolsMita` | `function` | `mita-dom/devtools-panel` | Monta e inicializa rápidamente el panel DevTools Light DOM conectado al router y reporte de hidratación. |
| `montarRaiz` | `function` | `mita-dom/dom` | Monta un contenedor raíz semántico dentro de un Web Component sin `this.innerHTML`. |
| `montarRouterEnContenedor` | `function` | `mita-dom/router` | Renderiza una cadena de rutas anidadas en Light DOM resolviendo `<mita-outlet></mita-outlet>` y atrapando errores por ru |
| `mutarEstadoConHistorial` | `function` | `mita-dom/rust` | ✍️ Préstamo Mutable Controlado (`&mut T` en Rust): Actualiza el estado de forma atómica, congela el nuevo snapshot para  |
| `navegarA` | `function` | `mita-dom` | Función helper para navegar programáticamente con Graceful Fallback (Navigation API -> History API -> SSR Signal) |
| `observar` | `function` | `mita-dom/vue-dx` | Observa un Signal o función getter y ejecuta `callback(valorNuevo, valorAnterior)` solo cuando cambia (equivalente a `wa |
| `observarEfecto` | `function` | `mita-dom/vue-dx` | Alias ergonómico de `crearEfecto(fn)` (equivalente a `watchEffect()` de Vue 3). |
| `obtenerAnaliticaMejoraMita` | `function` | `mita-dom/errors` | 📊 Genera analítica agregada de errores, ruido filtrado y recomendaciones para mejorar `mita-dom`. |
| `obtenerDiagnosticosAgente` | `function` | `mita-dom/async` | 📋 Devuelve una copia inmutable del historial de diagnósticos emitidos para humanos/Agentes IA. |
| `obtenerEstadoCompartido` | `function` | `mita-dom/signals` | 🔎 Recupera un Estado Compartido previamente registrado por su nombre. |
| `obtenerHistorialDeMutaciones` | `function` | `mita-dom/rust` | 📜 Obtiene el historial auditable de mutaciones realizadas con `mutarEstadoConHistorial()`. |
| `obtenerHistorialErroresMita` | `function` | `mita-dom/errors` | Devuelve una copia inmutable del historial actual de errores propios capturados. |
| `obtenerHuellaDispositivoLocal` | `function` | `mita-dom/ui` | Genera o recupera una huella determinista del dispositivo en la DB Local (`localStorage`) para reconocer si es el mismo  |
| `obtenerMapaEstrategiasRender` | `function` | `mita-dom/async` | 📋 Lista todas las rutas configuradas con su estrategia de render activa. |
| `obtenerUrlImagenCientifico` | `function` | `mita-dom/props` | 👩‍🔬 Helper Oficial del Tutorial "Pasando Props a un Componente" (Inspirado en `react.dev/learn/passing-props-to-a-comp |
| `PALETAS_COLORES_MITA` | `const` | `mita-dom/devtools` | Símbolo público exportado por el núcleo de MitaDOM. |
| `parsearRuta` | `function` | `mita-dom/router` | Parsea una URL o ruta relativa en `{ pathname, search, hash }`. |
| `pasarPropsAElemento` | `function` | `mita-dom/props` | 📦 Pasa un objeto de Props rico (objetos anidados, números, booleanos, funciones) a un Web Component en Light DOM y disp |
| `programarMicrotarea` | `function` | `mita-dom/dag` | Programa una tarea coalescida en el microtask queue (`queueMicrotask`) evitando múltiples renders en el mismo tick. |
| `proveer` | `function` | `mita-dom/vue-dx` | Provee un servicio o configuración por clave para cualquier componente descendiente (`provide()` de Vue 3). |
| `redirigir` | `function` | `mita-dom/router` | Crea una respuesta de redirección HTTP estándar (`redirect`). |
| `reemplazarHijos` | `function` | `mita-dom/dom` | Reemplaza todos los hijos de un nodo de forma atómica (`replaceChildren`, 1 solo reflow, 0 `innerHTML`). |
| `REGEX_CLASES_BLOQUEABLES_ADBLOCK` | `const` | `mita-dom/audit` | Símbolo público exportado por el núcleo de MitaDOM. |
| `registrarGuiaErrorMita` | `function` | `mita-dom/guia-error` | Registra `<mita-guia-error>` en `customElements` de forma segura e idempotente. |
| `registrarLimpiezaDom` | `function` | `mita-dom/dom` | Registra una función de limpieza dentro del ámbito activo de `conAmbitoDom()`. |
| `reiniciarControlDeErroresMita` | `function` | `mita-dom/errors` | Reinicia configuración, historial y suscriptores del hub (útil en suites de pruebas). |
| `renderCondicional` | `const` | `mita-dom` | Motor de Renderizado Condicional Granular para MitaDOM. Evalúa un Signal y decide qué template insertar dentro del nodo  |
| `renderizarAStringSSR` | `function` | `mita-dom/ssr-pro` | Renderiza un documento SSR completo a `string` HTML (`renderToString` equivalente). Útil para SSG, caché HTML, bots o re |
| `renderizarLista` | `function` | `mita-dom` | Renderiza una colección reactiva con conciliación keyed sin destruir nodos existentes. |
| `renderizarSiSeCumpleCondicion` | `function` | `mita-dom/rust` | 🔀 Wrapper Verboso y Auto-Explicativo sobre `renderCondicional`. Ideal para desarrolladores que prefieren nombres de pro |
| `renderizarStreamSSR` | `function` | `mita-dom/streaming` | Renderiza un documento HTML completo en **Streaming SSR real** (`ReadableStream<Uint8Array>`). - Chunk 1 inmediato: `<!d |
| `renderizarVistaDiferida` | `function` | `mita-dom/props` | ⏳ Renderiza una Vista Diferida (Inspirado en `Deferrable Views / @defer` de `angular.dev/tutorials/deferrable-views`). P |
| `renderizarVistaUniversal` | `function` | `mita-dom/ssr` | 🚀 Renderizador Universal de Vistas de MitaDOM. Soporta las 4 estrategias: - `'ssr'`: Server-Side Rendering dinámico por |
| `renderizarVNodeAString` | `function` | `mita-dom/dom` | Serializa un VNode isomórfico (producido por `h()` / `fragmento()` en Node.js) a string HTML5 seguro. |
| `reportarErrorMita` | `function` | `mita-dom/errors` | Registra y distribuye un error al Centro Único de Errores de MitaDOM. |
| `resolverManifiestoVite` | `function` | `mita-dom/ssr-pro` | Resuelve recursivamente el `manifest.json` generado por Vite (`build.manifest: true`) devolviendo `<link rel="stylesheet |
| `resolverRuta` | `function` | `mita-dom/router` | Resuelve una ruta destino (absoluta o relativa) respecto a una ruta origen. |
| `respuestaDatos` | `function` | `mita-dom/router` | Envuelve datos con status y headers HTTP personalizados (`data()`). |
| `rutaActual` | `const` | `mita-dom` | 🧭 Signal global que contiene el `pathname` actual de la aplicación (Modo Declarativo). |
| `sanitizarTexto` | `function` | `mita-dom` | 🔒 Sanitiza strings antes de inyectarlos en el DOM Justificación: Previene que un usuario malicioso inyecte un <script>  |
| `serializarEstadoResumible` | `function` | `mita-dom/ssr-pro` | Serializa el estado resumible (tipo Qwik) en un bloque `<script type="application/json">` para reanudar sin hidratar en  |
| `signal` | `const` | `mita-dom/dag` | Símbolo público exportado por el núcleo de MitaDOM. |
| `Signal` | `class` | `mita-dom/signals` | Motor Reactivo Granular Avanzado (Signals con CRUD, Auth y Telemetría) |
| `SignalDerivado` | `class` | `mita-dom/signals` | 🧠 SignalDerivado (Estado Derivado o Calculado) Inspirado en Vue.js (computed) y SolidJS (createMemo). Actúa como un cac |
| `simularComandoCliMita` | `function` | `mita-dom` | Genera en memoria los archivos para un componente, store, página universal o diagnóstico `doctor`. |
| `sinRastrear` | `function` | `mita-dom/signals` | 🙈 Ejecuta una función leyendo o mutando Signals SIN registrarlos como dependencias del `crearEfecto()` activo (equivale |
| `suscribirErroresMita` | `function` | `mita-dom/errors` | Suscribe un observador global a todos los errores propios detectados por MitaDOM. |
| `telemetry` | `const` | `mita-dom` | Símbolo público exportado por el núcleo de MitaDOM. |
| `validarSiguienteRutaSegura` | `function` | `mita-dom/router` | Valida un parámetro `next` de redirección post-login para prevenir **Open Redirect** (`safeNext`). Acepta únicamente rut |
| `vincularModelo` | `function` | `mita-dom/vue-dx` | Enlace bidireccional de formularios (`v-model` de Vue 3 en 1 línea) sobre un Signal nativo. Soporta `<input>`, `<textare |
| `vincularTexto` | `const` | `mita-dom` | 🎯 Enlaza un Signal directamente al `textContent` de un nodo DOM (Granular Light DOM). Nunca usa `innerHTML`, previniend |

## 🧭 Mapa Rápido (React → MitaDOM)

| Concepto (`react.dev/reference/react`) | Equivalente en MitaDOM |
| --- | --- |
| `useState(inicial)` | `crearEstadoLocal(inicial)` |
| `useMemo(() => ..., [deps])` | `signal.derivar(fn)` o `crearMemoAsincrono(async () => ...)` |
| `useEffect(() => ..., [deps])` | `crearEfecto(() => ...)` (auto-rastreo + `sinRastrear()`) |
| `useContext(Ctx)` | `crearEstadoCompartido(nombre, val)` + `obtenerEstadoCompartido(nombre)` |
| `useOptimistic` / `useActionState` | `crearEstadoOptimistaConRollback()` + `crearFuncionServidor()` |
| `<Suspense>` / `lazy()` | `renderizarVistaDiferida()` (`@defer`) + `crearMemoAsincrono()` |
| `ErrorBoundary` | `MitaElement` nativo (`fallbackUI(err)` + `alError(err, fase)`) |

## 🗺️ Inventario de Módulos y Exports

| Grupo | Archivo Fuente | Símbolos Públicos Exportados |
| --- | --- | --- |
| 1. | `src/core/signals.js` | `Signal`, `SignalDerivado`, `crearEstadoGlobal`, `crearEstadoLocal`, `crearEfecto`, `sinRastrear`, `crearEstadoCompartido`, `obtenerEstadoCompartido`, `listarEstadosCompartidos`, `eliminarEstadoCompartido`, `crearEstadoCalculado` |
| 1. | `src/core/signalsDag.js` | `agruparActualizaciones`, `batch`, `programarMicrotarea`, `crearSenalDag`, `signal`, `crearComputadoDag`, `computed`, `crearEfectoDag`, `effect` |
| 1. | `src/core/domGranular.js` | `esSignalReactivo`, `escaparHtmlSeguro`, `crearAmbitoDom`, `conAmbitoDom`, `crearArbolVNode`, `registrarLimpiezaDom`, `h`, `materializarVNode`, `fragmento`, `reemplazarHijos`, `actualizarTexto`, `montarRaiz`, `establecerHtmlSeguro`, `renderizarVNodeAString` |
| 1. | `src/core/vueDx.js` | `computado`, `observar`, `observarEfecto`, `definirProps`, `definirEmits`, `proveer`, `inyectar`, `vincularModelo` |
| 1. | `src/core/render.js` | `renderCondicional`, `vincularTexto` |
| 1. | `src/core/renderLista.js` | `renderizarLista` |
| 1. | `src/core/resource.js` | `crearRecurso` |
| 1. | `src/core/httpClient.js` | `crearClienteHttpMita`, `crearConsultaReactiva` |
| 1. | `src/core/httpSwr.js` | `crearConsultaSWR` |
| 2. | `src/core/mitaElement.js` | `MitaElement` |
| 2. | `src/core/elementHelpers.js` | `extraerDatosFormulario`, `conectarEventoDOM`, `conectarClicDelegado`, `conectarEnvioFormulario`, `conectarTareaPeriodica` |
| 2. | `src/core/errorHub.js` | `MITA_ERROR_EVENT`, `clasificarOrigenError`, `suscribirErroresMita`, `configurarControlDeErroresMita`, `reportarErrorMita`, `obtenerHistorialErroresMita`, `limpiarHistorialErroresMita`, `reiniciarControlDeErroresMita`, `obtenerAnaliticaMejoraMita` |
| 2. | `src/core/guiaErrorElement.js` | `MitaGuiaErrorElement`, `registrarGuiaErrorMita` |
| 2. | `src/core/componentes.js` | `definirComponente` |
| 2. | `src/core/propsYDefer.js` | `obtenerUrlImagenCientifico`, `CIENTIFICOS_DEMO`, `pasarPropsAElemento`, `leerPropsDeElemento`, `renderizarVistaDiferida`, `crearFormularioReactivoConSignals` |
| 3. | `src/core/asyncGraph.js` | `CATALOGO_DIAGNOSTICOS_AGENTE`, `emitirDiagnosticoAgente`, `obtenerDiagnosticosAgente`, `limpiarDiagnosticosAgente`, `crearMemoAsincrono`, `crearEstadoVinculado`, `crearEstadoOptimistaConRollback`, `crearFuncionServidor`, `crearFuncionServidorEnVivo`, `ESTRATEGIAS_RENDER_MITA`, `definirEstrategiaRenderRuta`, `cambiarEstrategiaRender`, `obtenerMapaEstrategiasRender` |
| 3. | `src/core/dataRouter.js` | `parsearRuta`, `resolverRuta`, `crearSearchParams`, `generarRuta`, `matchRuta`, `matchRutas`, `redirigir`, `respuestaDatos`, `crearErrorDeRuta`, `esErrorDeRuta`, `crearContextoRouter`, `crearCookie`, `crearAlmacenSesionCookie`, `crearAlmacenSesionMemoria`, `ejecutarCicloDeRuta`, `crearRouterDatos`, `crearRouterMemoria`, `crearRouterNavegador`, `crearRouterHash`, `crearManejadorEstatico`, `montarRouterEnContenedor`, `crearStubRutas`, `validarSiguienteRutaSegura`, `crearGuardiaTresCapas` |
| 3. | `src/core/router/ssrBridge.js` | `crearNavegadorMita`, `habilitarPrefetchEnlaces` |
| 3. | `src/core/hydrationCursor.js` | `marcarIslaSSR`, `hidratarConCursor`, `hidratarIslaDiferida`, `iniciarIslasAutomaticas` |
| 3. | `src/core/ormBridge.js` | `crearAdaptadorSequelizeMita`, `crearAdaptadorPrismaMita`, `crearRepositorioOrmMita` |
| 3. | `src/core/expressKit.js` | `crearRouterCrudExpressMita`, `crearMiddlewareErroresExpressMita`, `crearHandlerPaginaHibridaExpressMita` |
| 3. | `src/core/streamingSsr.js` | `escaparJsonParaHtml`, `esperarDatos`, `crearLimiteSuspense`, `diferirEnStream`, `esFragmentoStream`, `renderizarStreamSSR`, `leerStreamComoTexto`, `crearHeadPorPeticion`, `crearManejadorPeticionSSR`, `crearMiddlewareExpressSSR`, `leerDatosHidratacion`, `hidratarConsultaUnaVez`, `invalidarConsultaHidratada`, `invalidarTodasLasConsultasHidratadas`, `hidratarSegunEstrategia` |
| 3. | `src/core/ssrInfraYRealtime.js` | `renderizarAStringSSR`, `detectarDesajusteHidratacion`, `resolverManifiestoVite`, `generarLinksPrefetch`, `crearRespuestaSSE`, `crearClienteSSE`, `crearClienteWebSocket`, `definirComponenteServidor`, `serializarEstadoResumible`, `activarResumabilidadPorDelegacion`, `crearCacheLRU`, `crearCacheISR`, `calcularETag`, `aplicarETagAResponse`, `comprimirRespuestaHTTP`, `construirRutasDesdeMapaArchivos` |
| 3. | `src/core/ssr.js` | `MitaMeta`, `renderizarVistaUniversal` |
| 3. | `src/core/router.js` | `rutaActual`, `navegarA` |
| 3. | `src/core/mitaRouter.js` | `MitaRouter` |
| 4. | `src/core/rustGuard.js` | `congelarProfundamenteInmutable`, `crearEstadoReactivoInmutable`, `leerEstadoInmutable`, `mutarEstadoConHistorial`, `obtenerHistorialDeMutaciones`, `renderizarSiSeCumpleCondicion`, `medirPresupuestoDeRenderizado`, `crearAmbitoConLimpiezaAutomatica`, `ejecutarSuiteVerificacionMita` |
| 4. | `src/core/adBlockGuard.js` | `ALTERNATIVAS_ANTI_ADBLOCK`, `REGEX_CLASES_BLOQUEABLES_ADBLOCK`, `auditarCodigoAntiAdBlocker`, `auditarAntiAdBlocker` |
| 4. | `src/seguridad.js` | `sanitizarTexto` |
| 4. | `src/utils/result.js` | `mitaResult` |
| 4. | `src/core/mitaAnim.js` | `MitaAnim` |
| 4. | `src/core/mitaTween.js` | `Easings`, `MitaTween` |
| 5. | `src/utils/chatGuard.js` | `crearControlSpam`, `filtrarColeccion` |
| 5. | `src/utils/formBuilder.js` | `crearFormularioReusable`, `crearControladorAuth` |
| 5. | `src/utils/consentimiento.js` | `crearGestorConsentimiento` |
| 5. | `src/utils/cliSimulator.js` | `simularComandoCliMita`, `$`, `estado$`, `leer$`, `actualizar$`, `auditarHistorial$` |
| 5. | `src/utils/crudCategorias.js` | `crearControladorCrudCategorias`, `crearControladorEstrategiaPorVista`, `crearGestorGamificacionLectura` |
| 5. | `src/utils/uiModeracionYComunidad.js` | `obtenerHuellaDispositivoLocal`, `crearControladorPaginacion`, `crearFetcherConCacheYEstados`, `crearGestorPerfilesYDispositivo`, `crearControladorSalaChatYGrupos`, `crearSistemaModeracionAnuncios` |
| 5. | `src/utils/fullstackYDevtools.js` | `crearControladorFetchingPorModo`, `crearAccionServidorIsomorfica`, `ejecutarConsejeroMitaDoc`, `calcularRecomendacionSemVer`, `PALETAS_COLORES_MITA`, `crearGestorTemaYAnimacionNavegacion`, `crearGestorBitacoraPorHora` |
| 5. | `src/core/betaLab.js` | `inspeccionarGrafoDag`, `ejecutarMiniBenchmarkDom`, `auditarBrechasProyectoMita` |
| 5. | `src/core/devtoolsPanel.js` | `crearSnapshotDevtools`, `MitaDevtoolsPanel`, `montarDevtoolsMita` |
| 5. | `src/core/telemetry.js` | `telemetry`, `enableAIDevMode` |
| 5. | `src/core/versionCheck.js` | `checkMitaDomVersion` |
| 5. | `src/plugins/vite.js` | `crearAliasViteMita`, `generarJsConfigAlias`, `mitaHmrPlugin`, `mitaVitePlugin` |

---

## ⚡ 1. Hooks / Signals, Vue 3 DX y Reactividad Granular

> Equivalente a `useState`, `useMemo`, `useEffect`, `useContext`, `untrack` y Vue 3 (`computed`, `watch`, `defineProps`, `defineEmits`, `provide`/`inject`, `v-model`) sin Virtual DOM.

### 📦 Módulo `src/core/signals.js`

#### `class Signal`

Motor Reactivo Granular Avanzado (Signals con CRUD, Auth y Telemetría)

#### `class SignalDerivado`

🧠 SignalDerivado (Estado Derivado o Calculado) Inspirado en Vue.js (computed) y SolidJS (createMemo). Actúa como un caché matemático: solo recalcula su valor cuando el Signal Padre cambia. Ahorra CPU evitando cálculos pesados en cada renderizado.

#### `function crearEstadoGlobal(valorInicial, options = {})`

Crea un estado global. Ideal para compartir datos entre múltiples componentes (ej. Sesión, Tema, Configuración). Provee feedback visual en consola en desarrollo (silencioso en test/producción salvo `{ debug: true }`).
- `@param {T} valorInicial El valor inicial del estado (puede ser de cualquier tipo)`
- `@param {Object} [options={}] Opciones de Signal (ej. persistKey, onMutate, debug)`
- `@returns {Signal<T>} Instancia de Signal estricta`

#### `function crearEstadoLocal(valorInicial, options = {})`

Crea un estado local. Ideal para uso efímero dentro de un solo componente web (ej. contadores, formularios). Provee feedback visual en consola en desarrollo (silencioso en test/producción salvo `{ debug: true }`).
- `@param {T} valorInicial El valor inicial del estado local`
- `@param {Object} [options={}] Opciones de Signal`
- `@returns {Signal<T>} Instancia de Signal local estricta`

#### `function crearEfecto(fn)`

⚡ Crea un efecto reactivo con auto-rastreo de dependencias. Cualquier Signal leído con `.get()` dentro de `fn` re-ejecutará automáticamente este efecto cuando su valor cambie.
- `@param {() => void} fn Función reactiva a ejecutar`
- `@returns {() => void} Función `detener()` para limpiar todas las suscripciones (0 memory leaks)`

#### `function sinRastrear(fn)`

🙈 Ejecuta una función leyendo o mutando Signals SIN registrarlos como dependencias del `crearEfecto()` activo (equivalente a `untrack()` en SolidJS). Evita bucles infinitos al escribir en un Signal interno dentro de un efecto.
- `@param {() => T} fn Función a ejecutar fuera del rastreo reactivo`
- `@returns {T} Resultado de `fn``

#### `function crearEstadoCompartido(nombreUnico, valorInicial, opciones = {})`

🤝 Crea o recupera un Estado Compartido con nombre explícito. Pensado para máxima claridad y legibilidad al compartir datos entre múltiples componentes (ej: Configuración de Empleos, Sesión Admin, Carrito).
- `@param {string} nombreUnico Identificador único y legible del estado (ej. 'empleos:config')`
- `@param {T} valorInicial Valor inicial si aún no existe en el registro`
- `@param {Object} [opciones={}] Opciones claras de comportamiento`
- `@param {boolean} [opciones.persistirLocal=false] Si es true, guarda automáticamente en localStorage`
- `@param {string} [opciones.persistKey] Clave personalizada en localStorage (sobreescribe persistirLocal)`
- `@param {string} [opciones.descripcion=''] Descripción legible para auditoría y panel Admin`
- `@param {string} [opciones.reglas=''] Reglas de negocio documentadas sobre quién puede mutar este estado`
- `@param {boolean} [opciones.immutable=false] Congela el estado con deepFreeze`
- `@param {Function} [opciones.guard] Función (nuevo, anterior) => boolean para controlar permisos`
- `@param {Function} [opciones.onMutate] Hook de telemetría al mutar`
- `@param {any} [opciones.storageAdapter] Adaptador de almacenamiento personalizado`
- `@returns {Signal<T>} Instancia compartida de Signal`

#### `function obtenerEstadoCompartido(nombreUnico)`

🔎 Recupera un Estado Compartido previamente registrado por su nombre.
- `@param {string} nombreUnico Nombre con el que se creó el estado`
- `@returns {Signal<any> | null} El Signal compartido o null si no existe`

#### `function listarEstadosCompartidos()`

📋 Lista todos los estados compartidos activos para inspección en Panel Admin / DevTools.
- `@returns {Array<{ nombre: string, descripcion: string, reglas: string, persistKey: string | null, valorActual: any, suscriptores: number }>}`

#### `function eliminarEstadoCompartido(nombreUnico)`

🧹 Elimina un Estado Compartido del registro y limpia sus suscriptores. Útil en tests o al cerrar sesión administrativa.
- `@param {string} nombreUnico Nombre del estado a eliminar`

#### `function crearEstadoCalculado({ nombre = 'estado-calculado', dependeDe, calcular })`

🧮 Crea un estado calculado (solo lectura) explícito a partir de uno o varios Signals (P1.3).
- `@param {{ nombre?: string, dependeDe: Signal<any> | Array<Signal<any>>, calcular: (...valores: any[]) => R }} configuracion`
- `@returns {Signal<R>}`

### 📦 Módulo `src/core/signalsDag.js`

#### `function agruparActualizaciones(fn)`

Agrupa múltiples escrituras de signals en una sola transacción atómica (0 glitches, 1 solo ciclo de efectos).
- `@param {() => T} fn`
- `@returns {T}`

#### `const batch`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function programarMicrotarea(fn)`

Programa una tarea coalescida en el microtask queue (`queueMicrotask`) evitando múltiples renders en el mismo tick.
- `@param {() => void} fn`

#### `function crearSenalDag(valorInicial, opciones = {})`

Crea un Signal DAG compatible con `.get()`, `.set()`, `.update()` y `.suscribir()` (integrable directo en `h()`).
- `@param {T} valorInicial`
- `@param {{ nombre?: string }} [opciones={}]`

#### `const signal`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function crearComputadoDag(calcularFn, opciones = {})`

Crea un valor computado Push-Pull perezoso, Glitch-Free (orden topológico), con poda dinámica y corte temprano `Object.is`.
- `@param {() => T} calcularFn`
- `@param {{ nombre?: string }} [opciones={}]`

#### `const computed`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function crearEfectoDag(efectoFn)`

Crea un efecto reactivo Glitch-Free con poda dinámica de dependencias y limpieza RAII.
- `@param {() => void | (() => void)} efectoFn`
- `@returns {() => void} Función `detener()``

#### `const effect`

Símbolo público exportado por el núcleo de MitaDOM.

### 📦 Módulo `src/core/domGranular.js`

#### `function esSignalReactivo(val)`

Detecta si un valor cumple el contrato de Signal reactivo (`get` + `suscribir`).
- `@param {any} val`
- `@returns {boolean}`

#### `function escaparHtmlSeguro(texto)`

Escapa texto para serialización HTML segura en SSR.
- `@param {any} texto`
- `@returns {string}`

#### `function crearAmbitoDom()`

Crea un ámbito RAII para recolectar y limpiar todas las suscripciones creadas por `h()`.

#### `function conAmbitoDom(fn)`

Ejecuta una función recolectando automáticamente sus suscripciones reactivas de `h()`.
- `@param {() => T} fn`
- `@returns {{ resultado: T, limpiar: () => void }}`

#### `function crearArbolVNode(fn)`

Ejecuta una fábrica `h()` forzando salida VNode isomórfica (usado por SSR y Cursor de Adopción).
- `@param {() => T} fn`
- `@returns {T}`

#### `function registrarLimpiezaDom(unsub)`

Registra una función de limpieza dentro del ámbito activo de `conAmbitoDom()`.
- `@param {(() => void) | null | undefined} unsub`

#### `function h(tag, props = {}, ...children)`

Crea un nodo DOM nativo (en navegador) o un VNode isomórfico (en Node SSR / modo adopción). Inmune a XSS: todo texto hijo se inserta como `TextNode` (o escapado en SSR).
- `@param {string} tag`
- `@param {Record<string, any>} [props={}]`
- `@param {...any} children`
- `@returns {any}`

#### `function materializarVNode(vnode)`

Materializa un VNode isomórfico a nodos DOM reales en el navegador.
- `@param {any} vnode`
- `@returns {Node}`

#### `function fragmento(...children)`

Construye un `DocumentFragment` (navegador) o fragmento VNode (SSR) para montaje por lote (1 reflow).
- `@param {...any} children`
- `@returns {any}`

#### `function reemplazarHijos(el, ...children)`

Reemplaza todos los hijos de un nodo de forma atómica (`replaceChildren`, 1 solo reflow, 0 `innerHTML`).
- `@param {Element | null} el`
- `@param {...any} children`

#### `function actualizarTexto(el, valor)`

Actualiza solo el `textContent` si cambió el valor (0 XSS, 0 reflow redundante).
- `@param {Element | null} el`
- `@param {any} valor`

#### `function montarRaiz(host, tag = 'section', props = {})`

Monta un contenedor raíz semántico dentro de un Web Component sin `this.innerHTML`.
- `@param {HTMLElement} host`
- `@param {string} [tag='section']`
- `@param {Record<string, any>} [props={}]`
- `@returns {HTMLElement}`

#### `function establecerHtmlSeguro(el, htmlString)`

Inserta HTML externo de forma segura usando la Sanitizer API nativa (`el.setHTML`) o `DOMParser` + allowlist estricta (nunca `innerHTML` directo).
- `@param {Element | null} el`
- `@param {string} htmlString`

#### `function renderizarVNodeAString(node)`

Serializa un VNode isomórfico (producido por `h()` / `fragmento()` en Node.js) a string HTML5 seguro.
- `@param {any} node`
- `@returns {string}`

### 📦 Módulo `src/core/vueDx.js`

#### `function computado(calcularFn)`

Crea un valor reactivo derivado que auto-rastrea **múltiples** Signals (equivalente a `computed()` de Vue 3).
- `@param {() => T} calcularFn`
- `@returns {{ get: () => T, suscribir: (cb: (val: T) => void) => () => void, destruir: () => void }}`

#### `function observar(fuente, callback, opciones = {})`

Observa un Signal o función getter y ejecuta `callback(valorNuevo, valorAnterior)` solo cuando cambia (equivalente a `watch()` de Vue 3).
- `@param {{ get: () => T } | (() => T)} fuente`
- `@param {(nuevo: T, anterior: T | undefined) => void} callback`
- `@param {{ inmediato?: boolean, unaVez?: boolean }} [opciones={}]`
- `@returns {() => void} Función para detener la observación`

#### `function observarEfecto(fn)`

Alias ergonómico de `crearEfecto(fn)` (equivalente a `watchEffect()` de Vue 3).
- `@param {() => void} fn`
- `@returns {() => void}`

#### `function definirProps(elemento, esquema)`

Lee, convierte y valida props de un Web Component con defaults y avisos claros (equivalente a `defineProps()` de Vue 3).
- `@param {HTMLElement | Record<string, any>} elemento`
- `@param {Record<string, { tipo?: Function, requerido?: boolean, defecto?: any, validador?: (v: any) => boolean }>} esquema`
- `@returns {{ props: Record<string, any>, advertencias: string[], valido: boolean }}`

#### `function definirEmits(elemento, eventosPermitidos = [])`

Crea un emisor de `CustomEvent` validado contra una lista declarada de eventos (equivalente a `defineEmits()` de Vue 3). Previene errores silenciosos por nombres mal escritos.
- `@param {EventTarget} elemento`
- `@param {string[]} eventosPermitidos`
- `@returns {(nombreEvento: string, detalle?: any) => boolean}`

#### `function proveer(clave, valor)`

Provee un servicio o configuración por clave para cualquier componente descendiente (`provide()` de Vue 3).
- `@param {string | symbol} clave`
- `@param {T} valor`
- `@returns {() => void} Función para retirar el proveedor al desmontar`

#### `function inyectar(clave, valorPorDefecto)`

Inyecta un valor provisto previamente por un ancestro o módulo raíz (`inject()` de Vue 3).
- `@param {string | symbol} clave`
- `@param {T} [valorPorDefecto]`
- `@returns {T}`

#### `function vincularModelo(signal, campo, modificadores = {})`

Enlace bidireccional de formularios (`v-model` de Vue 3 en 1 línea) sobre un Signal nativo. Soporta `<input>`, `<textarea>`, `<select>`, `checkbox` y modificadores `{ trim, number, lazy }`.
- `@param {{ get: () => any, set: (v: any) => any, suscribir: (cb: (v: any) => void) => () => void }} signal`
- `@param {HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null} campo`
- `@param {{ trim?: boolean, number?: boolean, lazy?: boolean }} [modificadores={}]`
- `@returns {() => void} Función de limpieza para `this.registrarLimpieza()``

### 📦 Módulo `src/core/render.js`

#### `const renderCondicional`

Motor de Renderizado Condicional Granular para MitaDOM. Evalúa un Signal y decide qué template insertar dentro del nodo contenedor. Evita re-rendereos masivos y muta únicamente el fragmento involucrado. Soporta DOS formas de llamada: 1) Forma declarativa (RECOMENDADA por claridad y legibilidad): renderCondicional({ estado: miSignal, contenedor: this.querySelector('#zona'), cuando: (valor) => valor.habilitado === true, mostrar: (valor) => `<div>Activo: ${valor.titulo}</div>`, sino: () => `<p>Desactivado</p>` }); 2) Forma posicional (retro-compatible): renderCondicional(signal, mountNode, conditionFn, trueTemplate, falseTemplate);
- `@param {any} signalOConfig Instancia de Signal o configuracion declarativa `{ estado, contenedor, cuando, mostrar, sino }``
- `@param {HTMLElement} [mountNodeArg] Contenedor DOM (modo posicional)`
- `@param {(state: any) => boolean} [conditionFnArg] Función evaluadora (modo posicional)`
- `@param {(state: any) => string} [trueTemplateArg] Generador HTML si es TRUE (modo posicional)`
- `@param {(state: any) => string} [falseTemplateArg] Generador HTML si es FALSE (modo posicional)`
- `@returns {() => void} Función `detener()` para desuscribir y liberar memoria`

#### `const vincularTexto`

🎯 Enlaza un Signal directamente al `textContent` de un nodo DOM (Granular Light DOM). Nunca usa `innerHTML`, previniendo XSS y preservando 100% la referencia del nodo.
- `@param {Signal<T>} signal Signal a observar`
- `@param {HTMLElement | null} nodo Elemento DOM cuyo texto se actualizará`
- `@param {(valor: T) => string} [formateador] Función opcional para transformar el valor a texto`
- `@returns {() => void} Función de limpieza para desuscribir`

### 📦 Módulo `src/core/renderLista.js`

#### `function renderizarLista(configuracion)`

Renderiza una colección reactiva con conciliación keyed sin destruir nodos existentes.
- `@param {Object} configuracion`
- `@param {Signal<T>} configuracion.estado Signal fuente`
- `@param {HTMLElement | string | null} configuracion.contenedor Nodo DOM o selector CSS donde montar los ítems`
- `@param {ParentNode | null} [configuracion.raiz] Raíz opcional cuando `contenedor` es selector`
- `@param {(estado: T) => Array<I>} [configuracion.obtenerItems] Extractor del arreglo desde el estado (por defecto asume que el estado ya es un Array)`
- `@param {(item: I, indice: number) => string | number} configuracion.claveUnica Clave estable única por ítem (ej. `item.id`)`
- `@param {(item: I, indice: number) => Element} configuracion.crearNodo Crea el nodo DOM para un ítem nuevo`
- `@param {(nodo: Element, item: I, indice: number) => void} [configuracion.actualizarNodo] Actualiza un nodo existente cuando cambia el ítem`
- `@param {() => string | Element} [configuracion.cuandoEstaVacia] Contenido a mostrar cuando hay 0 ítems`
- `@returns {() => void} Función de limpieza`

### 📦 Módulo `src/core/resource.js`

#### `function crearRecurso(funcionFetch)`

Crea un recurso reactivo a partir de una promesa o función asíncrona. Ideal para el "Granular Fetching".
- `@param {() => Promise<any>} funcionFetch`

### 📦 Módulo `src/core/httpClient.js`

#### `function crearClienteHttpMita(config = {})`

Crea un cliente HTTP resiliente para consumir APIs REST / JSON.
- `@param {Object} [config={}]`
- `@param {string} [config.origenBase='']`
- `@param {() => string} [config.resolverOrigenBase]`
- `@param {() => Record<string, string>} [config.obtenerHeaders]`
- `@param {number} [config.esperaSinConexionMs=15000]`
- `@param {typeof fetch} [config.fetchImpl]`

#### `function crearConsultaReactiva({
  cliente,
  nombre = 'consulta-http',
  ruta,
  valorInicial = null,
  cargarAlInicio = false,
  transformar = (x)`

Crea una consulta reactiva con `AbortController` automático (cancela consultas anteriores ante race conditions).
- `@param {Object} opciones`
- `@param {ReturnType<typeof crearClienteHttpMita>} opciones.cliente`
- `@param {string} [opciones.nombre='consulta-http']`
- `@param {string | (() => string)} opciones.ruta`
- `@param {T | null} [opciones.valorInicial=null]`
- `@param {boolean} [opciones.cargarAlInicio=false]`
- `@param {(raw: any) => T} [opciones.transformar]`

### 📦 Módulo `src/core/httpSwr.js`

#### `function crearConsultaSWR({
  cliente,
  ruta,
  nombre = 'consulta-swr',
  valorInicial = null,
  staleMs = 15000,
  reintentos = 1
})`

🔄 Consulta SWR (Stale-While-Revalidate) + Mutación Optimista con Rollback Automático (v2.11.0). Muestra instantáneamente el último valor cacheado mientras revalida en segundo plano.
- `@param {Object} opciones`
- `@param {{ get: (ruta: string, ops?: Record<string, any>) => Promise<any> }} opciones.cliente`
- `@param {string | (() => string)} opciones.ruta`
- `@param {string} [opciones.nombre='consulta-swr']`
- `@param {T | null} [opciones.valorInicial=null]`
- `@param {number} [opciones.staleMs=15000]`
- `@param {number} [opciones.reintentos=1]`

## 🧬 2. Componentes Nativos, Ciclo de Vida, Control de Errores (errorHub) y Props/@defer

> Web Components Light DOM con ciclo de vida en español (`alCrear` → `render` → `alMontar` → `alCambiarProp` → `alError` → `alDesmontar`), Centro Único de Errores (`errorHub`), filtro de extensiones, Props complejas y `@defer`.

### 📦 Módulo `src/core/mitaElement.js`

#### `class MitaElement`

Clase base MitaElement para crear Web Components Nativos con ciclo de vida completo y legible. Orden garantizado del ciclo de vida: 1. `alCrear()` — Constructor (inicializar `crearEstadoLocal`, sin depender aún del DOM). 2. `alAntesDeRenderizar()` — Justo antes del primer `render()` al conectar al DOM. 3. `render()` — Pinta el Light DOM una vez, protegido con Error Boundary (`fallbackUI` / `alError`). 4. `alMontar()` — DOM ya montado (`this.querySelector` garantizado): enlazar `vincularTexto`, `escucharEstado`, `mostrarSi` y eventos. 5. `alCambiarAtributo(nombre, antes, ahora)` / `alCambiarProp(propCamel, antes, ahora)` — Cambios en `observedAttributes`. 6. `alActualizar(motivo)` — Tras `this.solicitarActualizacion(motivo)`. 7. Auto-limpieza de `this._limpiezas` + `alDesmontar()` — Al salir del DOM (0 fugas de memoria).

### 📦 Módulo `src/core/elementHelpers.js`

#### `function extraerDatosFormulario(formulario)`

Convierte un `<form>` en un objeto plano leyendo todos sus controles vía `FormData`.
- `@param {HTMLFormElement} formulario`
- `@returns {Record<string, any>}`

#### `function conectarEventoDOM(componente, objetivo, evento, manejador, opciones)`

Escucha un evento DOM en un nodo, `window`, `document` o selector y devuelve función de limpieza.
- `@param {any} componente`
- `@param {EventTarget | string | null} objetivo`
- `@param {string} evento`
- `@param {(ev: Event) => void} manejador`
- `@param {AddEventListenerOptions | boolean} [opciones]`
- `@returns {() => void}`

#### `function conectarClicDelegado(componente, selector, manejador)`

Registra un clic delegado sobre el componente que sobrevive a re-renders internos.
- `@param {any} componente`
- `@param {string} selector`
- `@param {(elemento: Element, evento: Event) => void | Promise<void>} manejador`
- `@returns {() => void}`

#### `function conectarEnvioFormulario(componente, selector, opciones)`

Maneja el envío de un formulario con `preventDefault()`, extracción de `datos`, bloqueo anti doble-clic y error handling.
- `@param {any} componente`
- `@param {string} selector`
- `@param {Object} opciones`
- `@param {(datos: Record<string, any>, formulario: HTMLFormElement) => boolean | string | null | undefined} [opciones.validar]`
- `@param {(datos: Record<string, any>, contexto: { formulario: HTMLFormElement, evento: Event }) => void | Promise<void>} opciones.alEnviar`
- `@param {(error: Error, contexto: { formulario: HTMLFormElement, datos: Record<string, any> }) => void} [opciones.siFalla]`
- `@param {boolean} [opciones.bloquearMientrasEnvia=true]`
- `@returns {() => void}`

#### `function conectarTareaPeriodica(componente, tarea, intervaloMs, opciones = {})`

Ejecuta una tarea periódica inteligente que se pausa al ocultar pestaña, se detiene tras fallos consecutivos y se limpia al desmontar.
- `@param {any} componente`
- `@param {() => void | Promise<void>} tarea`
- `@param {number} intervaloMs`
- `@param {Object} [opciones={}]`
- `@param {boolean} [opciones.pausarCuandoPestanaOculta=true]`
- `@param {number} [opciones.detenerTrasFallosConsecutivos=3]`
- `@param {boolean} [opciones.ejecutarAlInicio=false]`
- `@param {(error: Error, fallos: number) => void} [opciones.siFalla]`
- `@returns {() => void}`

### 📦 Módulo `src/core/errorHub.js`

#### `const MITA_ERROR_EVENT`

🩺 Centro Único de Errores y Diagnóstico de MitaDOM (`v2.10.0` — Prioridad P0). Unifica en un solo contrato JSON los errores provenientes de: - Suscriptores de `Signal.notificar()` - Ciclo de vida y `escucharEstado()` de `MitaElement` - Errores globales de `telemetry.js` (`window.onerror` y `unhandledrejection`) Incluye clasificación nativa para filtrar ruido ajeno de extensiones del navegador (`content-script-start.js`, `Could not establish connection. Receiving end does not exist`, `message channel closed`, bloqueadores como Kaspersky `main.js?attr=`).

#### `function clasificarOrigenError(entrada)`

Clasifica el origen de un error para separar fallos propios de ruido de extensiones.
- `@param {Error | string | { mensaje?: string, message?: string, archivo?: string, source?: string, stack?: string } | null | undefined} entrada`
- `@returns {{ origen: OrigenErrorMita, esRuidoExterno: boolean, razon: string }}`

#### `function suscribirErroresMita(callback)`

Suscribe un observador global a todos los errores propios detectados por MitaDOM.
- `@param {(diagnostico: DiagnosticoErrorMita) => void} callback`
- `@returns {() => void} Función para desuscribir`

#### `function configurarControlDeErroresMita(opciones = {})`

Configura el comportamiento del Centro Único de Errores de MitaDOM.
- `@param {Object} [opciones={}]`
- `@param {boolean} [opciones.ignorarRuidoDeExtensiones] Ignora errores de extensiones del navegador (por defecto `true`)`
- `@param {number} [opciones.limiteHistorial] Máximo de errores retenidos en memoria FIFO (por defecto `50`)`
- `@param {boolean} [opciones.mostrarEnConsola] Si imprime el error formateado en consola (por defecto `true`)`
- `@param {(diagnostico: DiagnosticoErrorMita) => void} [opciones.alDetectarError] Callback global para Bot, Logger o UI`
- `@returns {() => void} Función de limpieza para desuscribir `alDetectarError``

#### `function reportarErrorMita(entrada = {})`

Registra y distribuye un error al Centro Único de Errores de MitaDOM.
- `@param {Object} entrada`
- `@param {string} [entrada.codigo='MITA_RUNTIME_ERROR']`
- `@param {string} [entrada.tipo='RUNTIME_ERROR']`
- `@param {string} [entrada.componente='app']`
- `@param {string | null} [entrada.nombreEstado=null]`
- `@param {string} [entrada.fase='runtime']`
- `@param {Error | unknown} [entrada.error]`
- `@param {string} [entrada.mensaje]`
- `@param {string} [entrada.sugerencia]`
- `@param {string | null} [entrada.archivo=null]`
- `@param {number | null} [entrada.linea=null]`
- `@param {string} [entrada.stack]`
- `@returns {DiagnosticoErrorMita}`

#### `function obtenerHistorialErroresMita()`

Devuelve una copia inmutable del historial actual de errores propios capturados.
- `@returns {Array<DiagnosticoErrorMita>}`

#### `function limpiarHistorialErroresMita()`

Limpia el historial de errores registrados (mantiene configuración y suscriptores).

#### `function reiniciarControlDeErroresMita()`

Reinicia configuración, historial y suscriptores del hub (útil en suites de pruebas).

#### `function obtenerAnaliticaMejoraMita()`

📊 Genera analítica agregada de errores, ruido filtrado y recomendaciones para mejorar `mita-dom`.

### 📦 Módulo `src/core/guiaErrorElement.js`

#### `class MitaGuiaErrorElement`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function registrarGuiaErrorMita()`

Registra `<mita-guia-error>` en `customElements` de forma segura e idempotente.

### 📦 Módulo `src/core/componentes.js`

#### `function definirComponente(etiqueta, setupOuOpciones)`

Define un nuevo Web Component de forma funcional o basada en opciones (Options API). Provee una excelente Experiencia de Desarrollador (DX) al encapsular la complejidad de las Clases y el Prototype.
- `@param {string} etiqueta - El nombre del tag HTML (debe incluir un guión, ej: 'mi-boton')`
- `@param {Function | Object} setupOuOpciones - Función de setup (Composition API) o un Objeto de configuración (Options API)`

### 📦 Módulo `src/core/propsYDefer.js`

#### `function obtenerUrlImagenCientifico(person, size = 's')`

👩‍🔬 Helper Oficial del Tutorial "Pasando Props a un Componente" (Inspirado en `react.dev/learn/passing-props-to-a-component`). Construye la URL de imagen del científico a partir de `person.imageId` y `size` (`'s'` o `'b'`).
- `@param {{ name?: string, nombre?: string, imageId: string }} person`
- `@param {'s' | 'b' | string} [size='s']`
- `@returns {string}`

#### `const CIENTIFICOS_DEMO`

Catálogo oficial de científicos para demos y tests del tutorial de Props.

#### `function pasarPropsAElemento(elemento, nuevasProps = {})`

📦 Pasa un objeto de Props rico (objetos anidados, números, booleanos, funciones) a un Web Component en Light DOM y dispara su actualización reactiva si el componente define `render()`. Ejemplo equivalente a `<Avatar size={100} person={{ name: 'Katsuko Saruhashi', imageId: 'YfeOqp2' }} />`: ```js pasarPropsAElemento(avatarEl, { size: 100, person: { name: 'Katsuko Saruhashi', imageId: 'YfeOqp2' } }); ```
- `@param {Element | null} elemento`
- `@param {Record<string, any>} nuevasProps`

#### `function leerPropsDeElemento(elemento, valoresPorDefecto = /** @type {any} */ ({})`

📖 Lee las props de un Web Component combinando: 1) Valores por defecto (`valoresPorDefecto`), 2) Atributos HTML declarativos (`size="100"`, `data-person='{"name":"..."}'`), 3) Objetos pasados con `pasarPropsAElemento()`.
- `@param {Element | null} elemento`
- `@param {T} [valoresPorDefecto]`
- `@returns {Readonly<T>}`

#### `function renderizarVistaDiferida(config)`

⏳ Renderiza una Vista Diferida (Inspirado en `Deferrable Views / @defer` de `angular.dev/tutorials/deferrable-views`). Permite mostrar primero un `@placeholder` ligero, luego un estado `@loading` cuando se dispara el evento (`'interaccion' | 'temporizador' | 'inmediato'`), y finalmente el contenido pesado o `@error`.
- `@param {Object} config`
- `@param {HTMLElement | null} config.contenedor Elemento donde se montará el bloque diferido`
- `@param {'interaccion' | 'temporizador' | 'inmediato'} [config.disparador='interaccion'] Cuándo iniciar la carga`
- `@param {number} [config.demoraMs=600] Tiempo para el disparador `'temporizador'``
- `@param {() => string} config.plantillaPlaceholder HTML inicial antes de disparar (`@placeholder`)`
- `@param {() => string} [config.plantillaCargando] HTML mientras resuelve la promesa (`@loading`)`
- `@param {() => Promise<string> | string} config.cargarContenidoDiferido Función que devuelve el HTML final`
- `@param {(err: Error) => string} [config.plantillaError] HTML si ocurre un fallo (`@error`)`

#### `function crearFormularioReactivoConSignals(
  definicionCampos,
  nombreEstado = 'form:signal_form_reactivo'
)`

📝 Crea un Formulario Reactivo Basado en Signals (Inspirado en `Signal Forms` de `angular.dev/tutorials/signal-forms`). Cada campo mantiene su valor, estado `tocado`, mensaje de error y validez en tiempo real dentro de un Signal inmutable. valorInicial?: any, requerido?: boolean, minLongitud?: number, patronRegex?: string, validadorPersonalizado?: (valor: any) => string | null }>} definicionCampos
- `@param {Record<string, {`
- `@param {string} [nombreEstado='form:signal_form_reactivo']`

## 🌐 3. Async Graph (Solid 2.0), Data Router Maduro, Streaming SSR, Suspense e Islands

> Promesas en el grafo reactivo, `live()` SSE, Optimistic Rollback, Data Router multi-modo (nested routes, loaders, actions, fetchers, cookies/sesiones HMAC, blocker), Streaming SSR (`ReadableStream`) y Suspense/Await.

### 📦 Módulo `src/core/asyncGraph.js`

#### `const CATALOGO_DIAGNOSTICOS_AGENTE`

Catálogo estable de códigos de diagnóstico diseñados para humanos y Agentes IA.

#### `function emitirDiagnosticoAgente(codigo, contexto = {})`

🤖 Emite un diagnóstico estructurado legible tanto por desarrolladores como por Agentes IA.
- `@param {keyof typeof CATALOGO_DIAGNOSTICOS_AGENTE} codigo`
- `@param {{ origen?: string, detalle?: string, silencioso?: boolean }} [contexto]`

#### `function obtenerDiagnosticosAgente()`

📋 Devuelve una copia inmutable del historial de diagnósticos emitidos para humanos/Agentes IA.

#### `function limpiarDiagnosticosAgente()`

🧹 Limpia el historial de diagnósticos (útil en tests y DevTools).

#### `function crearMemoAsincrono(fnAsincrona, opciones = {})`

⚡ Solid 2.0 Async Graph + Angular `resource()`: Crea un cómputo asíncrono reactivo que: - Rastrea automáticamente cualquier Signal leído antes del `await`. - Cancela automáticamente race conditions (solo aplica la última respuesta). - Preserva el valor anterior (UI *stale* sin parpadeo) mientras `estaPendiente()` es `true`. - Dispara el diagnóstico `[MITA_ESPERA_PROLONGADA]` (`LONG_HOLD`) si excede el umbral.
- `@param {(ctx: { signal: AbortSignal }) => Promise<T> | T} fnAsincrona`
- `@param {{ valorInicial?: T | null, umbralEsperaProlongadaMs?: number, nombre?: string, silenciosoDiagnostico?: boolean }} [opciones]`

#### `function crearEstadoVinculado(leerFuente, calcularValor)`

🔗 Angular 20 `linkedSignal` + Solid 2.0 Cascading Signal: Crea un estado escribible cuyo valor se recalcula/resetea automáticamente cuando cambia su fuente padre. Ideal para selects en cascada (ej. Departamento -> Ciudad seleccionada por defecto).
- `@param {() => TFuente} leerFuente Función que lee uno o más Signals padre`
- `@param {(valorFuente: TFuente, valorAnterior: TValor | undefined) => TValor} calcularValor`

#### `function crearEstadoOptimistaConRollback(valorInicial)`

🛡️ Solid 2.0 Speculative State + React 19 `useOptimistic`: Aplica un cambio inmediato en la UI y revierte automáticamente al último valor confirmado por el servidor si la operación remota falla.
- `@param {T} valorInicial`

#### `function crearFuncionServidor(nombre, handlerServidor, opciones = {})`

🌐 Solid 2.0 Server Function (RPC Isomórfico Request/Response): Envuelve una función de servidor (Express/Node) con estado reactivo, validación y medición de latencia.
- `@param {string} nombre Nombre único (ej. 'menu/crearPlato')`
- `@param {(payload: TPayload) => Promise<TResultado> | TResultado} handlerServidor`
- `@param {{ validar?: (payload: TPayload) => string | null, endpoint?: string }} [opciones]`

#### `function crearFuncionServidorEnVivo(nombre, generadorAsync)`

📡 Solid 2.0 `live(async function* ...)` — Server Function en Tiempo Real (SSE / Async Iterator): Consume un generador asíncrono (`async function*`) y expone cada `yield` directamente en un Signal.
- `@param {string} nombre Identificador del stream (ej. 'cocina/pedidosEnVivo')`
- `@param {(...args: any[]) => AsyncGenerator<T, void, unknown>} generadorAsync`

#### `const ESTRATEGIAS_RENDER_MITA`

🌐 Catálogo claro de las 5 estrategias de renderizado soportadas por MitaDOM (combinando SPA, SSR, SSG, Hybrid Islands y Qwik Resumability).

#### `function definirEstrategiaRenderRuta(ruta, estrategia, opciones = {})`

🧭 Define o cambia en 1 línea la estrategia de renderizado para una ruta específica.
- `@param {string} ruta Ej. '/empleos', '/docs', '/admin'`
- `@param {keyof typeof ESTRATEGIAS_RENDER_MITA} estrategia`
- `@param {{ cacheSegundos?: number }} [opciones]`

#### `function cambiarEstrategiaRender(ruta, nuevaEstrategia, opciones = {})`

🔄 Alias explícito y ultra-legible para cambiar la estrategia de una ruta existente.
- `@param {string} ruta`
- `@param {keyof typeof ESTRATEGIAS_RENDER_MITA} nuevaEstrategia`
- `@param {{ cacheSegundos?: number }} [opciones]`

#### `function obtenerMapaEstrategiasRender()`

📋 Lista todas las rutas configuradas con su estrategia de render activa.

### 📦 Módulo `src/core/dataRouter.js`

#### `function parsearRuta(entrada = '/')`

Parsea una URL o ruta relativa en `{ pathname, search, hash }`.
- `@param {string} entrada`
- `@returns {{ pathname: string, search: string, hash: string }}`

#### `function resolverRuta(destino, desde = '/')`

Resuelve una ruta destino (absoluta o relativa) respecto a una ruta origen.
- `@param {string} destino`
- `@param {string} [desde='/']`
- `@returns {{ pathname: string, search: string, hash: string }}`

#### `function crearSearchParams(inicial = '')`

Crea un `URLSearchParams` desde string, objeto o iterable.
- `@param {string | Record<string, string> | URLSearchParams} [inicial='']`
- `@returns {URLSearchParams}`

#### `function generarRuta(patron, params = {})`

Genera una URL concreta rellenando `:param`, `:param?` y `*` splat (`generatePath`).
- `@param {string} patron`
- `@param {Record<string, string | number | undefined | null>} [params={}]`
- `@returns {string}`

#### `function matchRuta(patronOConfig, pathname)`

Evalúa si un patrón de ruta coincide con un `pathname` concreto (`matchPath`).
- `@param {string | { path: string, end?: boolean }} patronOConfig`
- `@param {string} pathname`
- `@returns {{ patron: string, pathname: string, pathnameBase: string, params: Record<string, string> } | null}`

#### `function matchRutas(rutas, ubicacion)`

Empareja un árbol de rutas anidadas (`children`, `index`, `:params`, `*`) contra una ubicación (`matchRoutes`).
- `@param {Array<Record<string, any>>} rutas`
- `@param {string | { pathname: string }} ubicacion`
- `@returns {Array<{ ruta: Record<string, any>, params: Record<string, string>, pathname: string, pathnameBase: string }> | null}`

#### `function redirigir(url, init = 302)`

Crea una respuesta de redirección HTTP estándar (`redirect`).
- `@param {string} url`
- `@param {number | ResponseInit} [init=302]`
- `@returns {Response}`

#### `function respuestaDatos(valor, init = 200)`

Envuelve datos con status y headers HTTP personalizados (`data()`).
- `@param {T} valor`
- `@param {number | { status?: number, statusText?: string, headers?: HeadersInit }} [init=200]`

#### `function crearErrorDeRuta(status, statusText = 'Error de Ruta', datos = null)`

Crea una respuesta de error estructurada para Error Boundaries por ruta.
- `@param {number} status`
- `@param {string} [statusText='Error de Ruta']`
- `@param {any} [datos=null]`

#### `function esErrorDeRuta(error)`

Determina si un error atrapado es una respuesta de error HTTP de ruta (`isRouteErrorResponse`).
- `@param {any} error`
- `@returns {boolean}`

#### `function crearContextoRouter(inicial = {})`

Crea un contenedor de contexto tipado y aislado por navegación/petición HTTP (`RouterContextProvider`). Evita usar `globalThis` compartido entre usuarios concurrentes en SSR.

#### `function crearCookie(nombre, opciones = {})`

Crea una cookie isomórfica (Web Standards) con firma opcional HMAC-SHA256 y rotación de secretos (`createCookie`). path?: string, maxAge?: number, httpOnly?: boolean, secure?: boolean, sameSite?: 'Lax' | 'Strict' | 'None', secrets?: string[] }} [opciones={}]
- `@param {string} nombre`
- `@param {{`

#### `function crearAlmacenSesionCookie(opciones = {})`

Almacén de sesiones en cookie firmada (`createCookieSessionStorage`).
- `@param {{ cookie?: ReturnType<typeof crearCookie> | Record<string, any> }} [opciones={}]`

#### `function crearAlmacenSesionMemoria(opciones = {})`

Almacén de sesiones en memoria del servidor con ID en cookie (`createMemorySessionStorage`).
- `@param {{ cookie?: ReturnType<typeof crearCookie> | Record<string, any> }} [opciones={}]`

#### `function ejecutarCicloDeRuta(rutas, opciones)`

Ejecuta middlewares + action (si aplica) + loaders en paralelo para una URL dada. Reutilizado tanto por el Data Router del cliente como por el Manejador SSR del servidor. url: string, metodo?: string, formData?: FormData | Record<string, any> | null, request?: Request, signal?: AbortSignal, contexto?: ReturnType<typeof crearContextoRouter>, datosPrevios?: Record<string, any>, ubicacionPrevia?: string | null }} opciones
- `@param {Array<Record<string, any>>} rutas`
- `@param {{`

#### `function crearRouterDatos(rutas, opciones = {})`

Crea un Data Router completo de MitaDOM con soporte de los 3 modos, loaders, actions, fetchers, bloqueadores, prefetch, scroll restoration y view transitions. modo?: 'memoria' | 'navegador' | 'hash' | 'estatico', entradasIniciales?: string[], indiceInicial?: number, datosHidratacion?: { datosLoaders?: Record<string, any>, datosAccion?: any, errores?: Record<string, any> } | null, viewTransition?: boolean, restaurarScrollAuto?: boolean }} [opciones={}]
- `@param {Array<Record<string, any>>} rutas`
- `@param {{`

#### `function crearRouterMemoria(rutas, opciones = {})`

Atajo: Router en memoria (tests, Electron, widgets embebidos — `createMemoryRouter`).

#### `function crearRouterNavegador(rutas, opciones = {})`

Atajo: Router de navegador (`History API` + `ViewTransitions` — `createBrowserRouter`).

#### `function crearRouterHash(rutas, opciones = {})`

Atajo: Router por Hash (`#/ruta` — `createHashRouter`).

#### `function crearManejadorEstatico(rutas)`

Crea un manejador estático para SSR/SSG en servidor (`createStaticHandler`). Cada llamada a `consultar(request)` está 100% aislada (Request-Scoped).
- `@param {Array<Record<string, any>>} rutas`

#### `function montarRouterEnContenedor(router, contenedorRaiz)`

Renderiza una cadena de rutas anidadas en Light DOM resolviendo `<mita-outlet></mita-outlet>` y atrapando errores por ruta con `errorBoundary` (sin envolver con `<div>` innecesarios).
- `@param {ReturnType<typeof crearRouterDatos>} router`
- `@param {HTMLElement} contenedorRaiz`
- `@returns {() => void} Función de limpieza para desmontar la suscripción`

#### `function crearStubRutas(rutas, opciones = {})`

Helper de testing (`createRoutesStub`) para montar rutas aisladas con `loader`, `action` y `errorBoundary` en Vitest/Node.
- `@param {Array<Record<string, any>>} rutas`
- `@param {{ entradasIniciales?: string[] }} [opciones={}]`

#### `function validarSiguienteRutaSegura(valor, rutaLogin = '/sign-in')`

Valida un parámetro `next` de redirección post-login para prevenir **Open Redirect** (`safeNext`). Acepta únicamente rutas relativas al mismo origen que inicien con un único `/`. Rechaza `//attacker.example`, `/\attacker.example`, esquemas (`https:`, `javascript:`) y bucles a `rutaLogin`. IMPORTANTE: Debe ejecutarse SIEMPRE en el servidor (action/endpoint), no solo en el formulario cliente.
- `@param {unknown} valor`
- `@param {string} [rutaLogin='/sign-in']`
- `@returns {string | undefined}`

#### `function crearGuardiaTresCapas(config)`

Construye una **Defensa en 3 Capas** sincronizada sobre el mismo `userId` de sesión (patrón SolidStart): 1. **Capa 1 (`middlewarePeticion`)**: protege peticiones HTTP completas (`/account/*`) respondiendo `302` antes de pintar HTML. 2. **Capa 2 (`crearRutaProtegidaSinSegmento`)**: Pathless Route Guard que protege navegaciones cliente/SSR sin añadir segmento a la URL (`/sign-in` debe ir como hermana). 3. **Capa 3 (`protegerFuncionServidor`)**: protege llamadas directas a funciones de servidor (`curl`, `/_server/*`) leyendo identidad únicamente del `contexto` de servidor. obtenerUsuarioId: (args: { request?: Request, contexto?: any }) => Promise<string | null | undefined> | string | null | undefined, rutaLogin?: string, prefijoProtegido?: string }} config
- `@param {{`

### 📦 Módulo `src/core/router/ssrBridge.js`

#### `function crearNavegadorMita(opciones = {})`

Crea un navegador híbrido SSR+SPA avanzado, configurable y testeable.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.endpointPagina='/api/v1/page']`
- `@param {string} [opciones.selectorMain='main']`
- `@param {number} [opciones.prefetchTtlMs=30000]`
- `@param {Array<(ctx: { destino: string, actual: string }) => boolean | { permitir?: boolean, redirigirA?: string } | Promise<any>>} [opciones.middlewares]`
- `@param {(destino: string) => string} [opciones.resolverUrlEndpoint]`
- `@param {(destino: string) => boolean | { permitir?: boolean, redirigirA?: string } | Promise<boolean | { permitir?: boolean, redirigirA?: string }>} [opciones.guardiaAntesDeNavegar]`
- `@param {(pagina: { url: string, title?: string, mainHtml?: string, initialState?: any, desdePrefetch?: boolean }) => void} [opciones.alNavegar]`
- `@param {(destino: string, error: Error) => void} [opciones.alFallarNavegacion]`
- `@param {typeof fetch} [opciones.fetchImpl]`

#### `function habilitarPrefetchEnlaces(navegador, opciones = {})`

Habilita prefetch predictivo en enlaces internos (`<a href="/...">`) al pasar el puntero (`pointerenter`) o recibir foco de teclado (`focusin`), reutilizando `navegador.precargarRuta()`.
- `@param {{ precargarRuta: (destino: string) => Promise<any> }} navegador Instancia devuelta por `crearNavegadorMita``
- `@param {{ raiz?: Document | Element, selector?: string, ignorarAtributo?: string, alPrecargar?: (href: string) => void }} [opciones]`
- `@returns {() => void} Función de limpieza RAII para desconectar los listeners`

### 📦 Módulo `src/core/hydrationCursor.js`

#### `function marcarIslaSSR(nombreIsla, estrategia = 'load', props = {}, ...contenido)`

Envuelve un VNode SSR en un marcador semántico de isla hidratable.
- `@param {string} nombreIsla`
- `@param {'load' | 'idle' | 'visible'} [estrategia='load']`
- `@param {Record<string, any>} [props={}]`
- `@param {...any} contenido`

#### `function hidratarConCursor(contenedor, fabricaVNode, opciones = {})`

Hidrata un contenedor SSR adoptando los nodos DOM existentes mediante Cursor Determinista. Si detecta un mismatch estructural, aplica fallback seguro solo en ese contenedor.
- `@param {Element | null} contenedor Nodo DOM con HTML ya renderizado por SSR`
- `@param {() => any} fabricaVNode Función que construye el árbol usando `h()``
- `@param {{ alDetectarMismatch?: (detalle: string) => void }} [opciones={}]`
- `@returns {{ ok: boolean, adoptados: number, mismatches: string[], fallbackCliente: boolean, limpiar: () => void }}`

#### `function hidratarIslaDiferida(elemento, cargadorFn, estrategia = 'load')`

Hidrata una isla de forma diferida según su estrategia (`load`, `idle`, `visible`).
- `@param {Element | null} elemento`
- `@param {() => void | Promise<void>} cargadorFn`
- `@param {'load' | 'idle' | 'visible'} [estrategia='load']`
- `@returns {() => void} Función para cancelar antes de que dispare`

#### `function iniciarIslasAutomaticas(registroModulos = {}, opciones = {})`

Escanea un contenedor buscando islas declarativas `[data-mita-isla][data-mita-modulo]` y ejecuta su carga diferida (`load`, `idle`, `visible`) mediante `import()` perezoso.
- `@param {Record<string, () => Promise<any>>} registroModulos Mapa `{ nombreModulo: () => import('./isla.js') }``
- `@param {{ raiz?: Document | Element, alHidratar?: (info: { nombre: string, modulo: string, estrategia: string, elemento: Element }) => void, alFallar?: (err: Error, info: { nombre: string, modulo: string, elemento: Element }) => void }} [opciones]`
- `@returns {{ total: number, islas: Array<{ nombre: string, modulo: string, estrategia: string }>, limpiar: () => void }}`

### 📦 Módulo `src/core/ormBridge.js`

#### `function crearAdaptadorSequelizeMita(ModeloSequelize)`

Adaptador 1-línea para modelos de Sequelize ORM (MySQL / PostgreSQL / SQLite).
- `@param {any} ModeloSequelize Modelo retornado por `sequelize.define(...)``

#### `function crearAdaptadorPrismaMita(modeloPrisma)`

Adaptador 1-línea para delegados de Prisma Client (`prisma.anuncio`, `prisma.usuario`, etc.).
- `@param {any} modeloPrisma Delegado de tabla Prisma`

#### `function crearRepositorioOrmMita(opciones)`

Crea un Repositorio ORM agnóstico (Sequelize, Prisma o Memoria) con validación, unicidad y paginación.
- `@param {Object} opciones`
- `@param {string} opciones.nombre Nombre de la entidad (ej. `'anuncios'`)`
- `@param {Array<string>} [opciones.camposPermitidos] Lista blanca de columnas editables (anti Mass-Assignment)`
- `@param {Array<string>} [opciones.camposUnicos] Columnas que no pueden duplicarse (lanza `409 MITA_ORM_CONFLICT`)`
- `@param {(datos: Record<string, any>, modo: 'crear' | 'actualizar') => boolean | string | Array<string>} [opciones.validar]`
- `@param {any} [opciones.adaptador=null] Adaptador (`crearAdaptadorSequelizeMita`, `crearAdaptadorPrismaMita` o `null` para Memoria)`
- `@param {Array<Record<string, any>>} [opciones.datosIniciales=[]] Semilla inicial cuando usa Memoria`

### 📦 Módulo `src/core/expressKit.js`

#### `function crearRouterCrudExpressMita({
  router,
  repositorio,
  rutaBase = '/',
  verificarPermiso = null,
  alMutarse = null
})`

Genera rutas CRUD REST (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`) sobre un `express.Router()` conectadas a un repositorio `crearRepositorioOrmMita()`.
- `@param {Object} configuracion`
- `@param {any} configuracion.router Instancia de `express.Router()` (o router compatible)`
- `@param {any} configuracion.repositorio Repositorio creado con `crearRepositorioOrmMita()``
- `@param {string} [configuracion.rutaBase='/'] Prefijo de la entidad (ej. `'/anuncios'`)`
- `@param {(req: any, accion: 'listar' | 'ver' | 'crear' | 'actualizar' | 'eliminar') => boolean | Promise<boolean>} [configuracion.verificarPermiso]`
- `@param {(evento: { accion: string, registro: any, req: any }) => void | Promise<void>} [configuracion.alMutarse]`
- `@returns {any} El mismo router con las 5 rutas CRUD registradas`

#### `function crearMiddlewareErroresExpressMita(opciones = {})`

Middleware central de errores Express 5 compatible con `MITA_ORM_*` y `errorHub`.
- `@param {{ esProduccion?: boolean, alError?: (err: Error, req: any, status: number) => void }} [opciones={}]`

#### `function crearHandlerPaginaHibridaExpressMita({ resolverVista })`

Crea un handler Express para `/api/v1/page?url=...` compatible 100% con `crearNavegadorMita()`.
- `@param {{ resolverVista: (url: string, req: any) => Promise<{ status?: number, title: string, mainHtml: string, initialState?: any }> }} configuracion`

### 📦 Módulo `src/core/streamingSsr.js`

#### `function escaparJsonParaHtml(valor)`

Escapa JSON para incrustarlo en `<script>` sin vulnerabilidad XSS (`</script>`, `<!--`, U+2028/U+2029).
- `@param {any} valor`
- `@returns {string}`

#### `function esperarDatos(config)`

Primitiva `<Await>` / Suspense individual en Light DOM (`esperarDatos`). - Muestra `fallback` mientras la promesa está pendiente (con `umbralMs` anti-parpadeo opcional). - Al resolver, reemplaza con `mostrar(valor)`. - Si falla, activa el Error Boundary local `enError(error)`. - Devuelve `cancelar()` para evitar mutaciones si el componente se desmonta antes de terminar. promesa: Promise<T> | T, contenedor: HTMLElement | null, fallback?: string | (() => string), mostrar: (valor: T) => string, enError?: (error: Error) => string, umbralMs?: number }} config
- `@param {{`
- `@returns {{ cancelar: () => void, listo: Promise<void> }}`

#### `function crearLimiteSuspense(opciones)`

Frontera Suspense coordinada para múltiples promesas simultáneas (`crearLimiteSuspense`). Mantiene un único `fallback` coherente hasta que todas las fuentes resuelven, evitando cascadas de spinners. contenedor: HTMLElement | null, fallback?: string | (() => string), enError?: (error: Error) => string, umbralMs?: number }} opciones
- `@param {{`

#### `function diferirEnStream(promesaOFabrica, opciones)`

Declara un fragmento asíncrono diferido para Streaming SSR (`diferirEnStream`). Se pinta primero su `fallback` dentro del shell y cuando `promesa` resuelve se transmite el HTML real en un chunk posterior del `ReadableStream`. id: string, fallback?: string, renderizar: (valor: T) => string, enError?: (error: Error) => string }} opciones
- `@param {Promise<T> | (() => Promise<T>)} promesaOFabrica`
- `@param {{`

#### `function esFragmentoStream(valor)`

Determina si un objeto es un fragmento diferido creado con `diferirEnStream()`.
- `@param {any} valor`
- `@returns {boolean}`

#### `function renderizarStreamSSR(opciones)`

Renderiza un documento HTML completo en **Streaming SSR real** (`ReadableStream<Uint8Array>`). - Chunk 1 inmediato: `<!doctype html>...<head>...</head><body>...shell con placeholders...` - Chunks 2..N (out-of-order): `<template id="mita-tpl-ID">HTML</template><script>window.__mitaSwap("ID")</script>` - Chunk final: `window.__MITA_HYDRATION__` escapado contra XSS + `</body></html>`. head?: string, shell: string, fragmentosDiferidos?: Array<ReturnType<typeof diferirEnStream>>, datosHidratacion?: Record<string, any> | null, lang?: string, tiempoMaximoMs?: number }} opciones
- `@param {{`
- `@returns {ReadableStream<Uint8Array>}`

#### `function leerStreamComoTexto(stream)`

Consume un `ReadableStream<Uint8Array>` completo a string UTF-8 (útil en SSG, tests o bots).
- `@param {ReadableStream<Uint8Array>} stream`
- `@returns {Promise<string>}`

#### `function crearHeadPorPeticion(tituloInicial = 'MitaDOM App')`

Crea un gestor de `<head>` aislado por petición HTTP (sin singletons globales). Garantiza 0 contaminación entre usuarios concurrentes en Node/Express/Edge.

#### `function crearManejadorPeticionSSR(config)`

Crea un manejador HTTP SSR/Streaming estándar (`(Request) => Promise<Response>`). - 100% Request-Scoped: cada petición tiene su propio `contexto` y `head` aislados. - Soporta Resource Routes (si la ruta no tiene `render` y su `loader`/`action` devuelve datos/Response). - Soporta redirecciones (`302`), códigos `404`/`500`, headers personalizados y Streaming SSR con `diferirEnStream`. rutas: Array<Record<string, any>>, streaming?: boolean, lang?: string, tiempoMaximoMs?: number }} config
- `@param {{`

#### `function crearMiddlewareExpressSSR(manejadorSSR)`

Adaptador ligero para conectar `crearManejadorPeticionSSR` directamente en Express 5 (`app.use(...)`). Soporta tanto respuestas completas como Streaming SSR chunk-by-chunk vía `res.write()`.
- `@param {(req: Request) => Promise<Response>} manejadorSSR`

#### `function leerDatosHidratacion()`

Lee los datos de hidratación serializados por el servidor en `window.__MITA_HYDRATION__`.
- `@returns {{ datosLoaders?: Record<string, any>, datosAccion?: any, status?: number } | null}`

#### `function hidratarConsultaUnaVez(clave, fetcherFn, opciones = {})`

Patrón **"Queries Render Once"** (adoptar datos SSR sin doble `fetch` en hidratación). - Si el servidor ya serializó la clave en `window.__MITA_HYDRATION__.datosLoaders[clave]`, el cliente adopta ese valor instantáneamente (`0` peticiones HTTP redundantes). - Tras mutaciones de sesión (`signIn` / `signOut`), llama a `invalidarConsultaHidratada(clave)` o `invalidarTodasLasConsultasHidratadas()` para volver a pedir datos frescos.
- `@param {string} clave`
- `@param {() => Promise<T> | T} fetcherFn`
- `@param {{ datosHidratacion?: Record<string, any> | null }} [opciones={}]`
- `@returns {Promise<{ valor: T, origen: 'cache' | 'hidratacion-ssr' | 'red' }>}`

#### `function invalidarConsultaHidratada(clave)`

Invalida una consulta cacheada tras una mutación (ej. `signIn`, `signOut`, creación de pedido).
- `@param {string} clave`

#### `function invalidarTodasLasConsultasHidratadas()`

Invalida TODAS las consultas hidratadas (útil al iniciar o cerrar sesión para refrescar `<Header>` y rutas protegidas).

#### `function hidratarSegunEstrategia(config = {})`

Orquestador oficial de **Hidratación por Estrategia** (`CSR` | `SSR` | `SSG` | `HYBRID` Islands). - **`CSR`**: monta la app completa en cliente desde cero. - **`SSR`**: adopta `window.__MITA_HYDRATION__` sin re-fetch inicial y enlaza interactividad sobre el DOM del servidor. - **`SSG`**: detecta HTML precompilado estático (`window.__MITA_SSG__`) y activa listeners sin reemplazar contenido SEO. - **`HYBRID` (Islands)**: escanea nodos `[mita-client]` (`only`, `interaction`, `idle`, `visible`) e hidrata **solo las islas** registradas en `islas`, manteniendo `0` costo JS sobre el HTML estático circundante. modo?: 'CSR' | 'SSR' | 'SSG' | 'HYBRID', raiz?: HTMLElement | Document | null, islas?: Record<string, (elemento: HTMLElement, datos: any) => void | (() => void)>, datosHidratacion?: Record<string, any> | null, alHidratar?: (ctx: { modo: string, raiz: any, datos: any }) => void | (() => void) }} [config={}]
- `@param {{`

### 📦 Módulo `src/core/ssrInfraYRealtime.js`

#### `function renderizarAStringSSR(opciones)`

Renderiza un documento SSR completo a `string` HTML (`renderToString` equivalente). Útil para SSG, caché HTML, bots o respuestas no-streaming. head?: string, shell: string, fragmentosDiferidos?: any[], datosHidratacion?: Record<string, any> | null, lang?: string, tiempoMaximoMs?: number }} opciones
- `@param {{`
- `@returns {Promise<string>}`

#### `function detectarDesajusteHidratacion(nodoServidor, htmlEsperadoCliente)`

Compara la estructura/firma del HTML entregado por servidor contra lo esperado por el cliente para detectar **Hydration Mismatches** sin romper la aplicación.
- `@param {HTMLElement | null} nodoServidor`
- `@param {string} htmlEsperadoCliente`
- `@returns {{ coincide: boolean, diferencias: string[], firmaServidor: string, firmaCliente: string }}`

#### `function resolverManifiestoVite(manifiesto, entrada, opciones = {})`

Resuelve recursivamente el `manifest.json` generado por Vite (`build.manifest: true`) devolviendo `<link rel="stylesheet">`, `<link rel="modulepreload">`, `<link rel="prefetch">` y `<script type="module">`.
- `@param {Record<string, { file: string, css?: string[], imports?: string[], isEntry?: boolean }>} manifiesto`
- `@param {string} entrada Ej: `'src/entry-client.js'``
- `@param {{ base?: string, entradasPrefetch?: string[] }} [opciones={}]`

#### `function generarLinksPrefetch(urls = [], opciones = {})`

Genera etiquetas `<link rel="prefetch">` y `<link rel="modulepreload">` para rutas futuras.
- `@param {string[]} urls`
- `@param {{ tipo?: 'prefetch' | 'modulepreload' }} [opciones={}]`
- `@returns {string}`

#### `function crearRespuestaSSE(alConectar, opciones = {})`

Crea una respuesta HTTP **Server-Sent Events (SSE)** estándar (`text/event-stream`). Compatible con Node.js 24, Express 5 (`crearMiddlewareExpressSSR`), Cloudflare Workers, Deno y Bun. enviar: (datos: any, opts?: { evento?: string, id?: string, retryMs?: number }) => void, comentario: (texto: string) => void, cerrar: () => void }) => void | Promise<void>} alConectar
- `@param {(canal: {`
- `@param {{ headers?: HeadersInit, signal?: AbortSignal }} [opciones={}]`
- `@returns {Response}`

#### `function crearClienteSSE(url, opciones = {})`

Cliente SSE reactivo conectado a un `Signal` de MitaDOM (ideal para notificaciones, dashboards y logs).
- `@param {string} url`
- `@param {{ eventos?: string[], EventSourceImpl?: any, parseJson?: boolean }} [opciones={}]`

#### `function crearClienteWebSocket(url, opciones = {})`

Cliente **WebSocket bidireccional** con reconexión automática (backoff exponencial), cola de mensajes offline y estado reactivo en `Signal` (chats, colaboración, cursores). autoReconectar?: boolean, maxReintentos?: number, retrasoBaseMs?: number, WebSocketImpl?: any }} [opciones={}]
- `@param {string} url`
- `@param {{`

#### `function definirComponenteServidor(nombre, renderAsyncFn)`

Define un **Componente Solo-Servidor Asíncrono** (0 KB de JS enviado al cliente). Ejecuta consultas SQL/ORM directamente en servidor y retorna HTML5 semántico puro.
- `@param {string} nombre`
- `@param {(props: P, contexto?: any) => Promise<string> | string} renderAsyncFn`

#### `function serializarEstadoResumible(estadoPorId)`

Serializa el estado resumible (tipo Qwik) en un bloque `<script type="application/json">` para reanudar sin hidratar en el arranque (`0` ejecución JS inicial).
- `@param {Record<string, any>} estadoPorId`
- `@returns {string}`

#### `function activarResumabilidadPorDelegacion(config)`

Activa **Resumability por Delegación Global** (`0` hidratación al cargar). Escucha eventos delegados en `raiz` y recién cuando el usuario interactúa con un nodo `data-mita-on-click="accionClave"` reanuda el estado serializado y ejecuta el cargador perezoso. raiz?: Document | HTMLElement, cargadoresAccion: Record<string, () => Promise<(ctx: { elemento: HTMLElement, estado: any, guardarEstado: (nuevo: any) => void, evento: Event }) => void | Promise<void>>> }} config
- `@param {{`

#### `function crearCacheLRU(capacidadMaxima = 100)`

Caché **LRU (Least Recently Used)** en memoria con complejidad O(1). Compatible con la interfaz `{ get, set, delete, clear }` para alternar con Redis.
- `@param {number} [capacidadMaxima=100]`

#### `function crearCacheISR(opciones = {})`

Motor **ISR (Incremental Static Regeneration)** por ruta con caché LRU o adaptador externo (**Redis**). - Dentro de `ttlSegundos`: responde instantáneo (`HIT`). - Dentro de `staleWhileRevalidateSegundos`: responde versión previa al instante (`STALE`) y regenera en background. - Expirado o inexistente: regenera y almacena (`MISS`). ttlSegundos?: number, staleWhileRevalidateSegundos?: number, capacidadMaxima?: number, almacen?: { get: (k: string) => any, set: (k: string, v: any) => any, delete: (k: string) => any } }} [opciones={}]
- `@param {{`

#### `function calcularETag(contenido)`

Calcula un **ETag débil (`W/"..."`)** usando SHA-256 (Web Crypto API, compatible Node 24 y Edge).
- `@param {string | Uint8Array} contenido`
- `@returns {Promise<string>}`

#### `function aplicarETagAResponse(request, response)`

Aplica `ETag` a un `Response` y devuelve **`304 Not Modified`** (0 bytes de body) si coincide `If-None-Match`.
- `@param {Request} request`
- `@param {Response} response`
- `@returns {Promise<Response>}`

#### `function comprimirRespuestaHTTP(request, response, opciones = {})`

Comprime un `Response` HTTP con `CompressionStream` (`gzip` / `deflate`) según `Accept-Encoding`. Evita comprimir respuestas vacías, `304`, ya comprimidas o menores a `umbralBytes`.
- `@param {Request} request`
- `@param {Response} response`
- `@param {{ umbralBytes?: number }} [opciones={}]`
- `@returns {Promise<Response>}`

#### `function construirRutasDesdeMapaArchivos(mapaArchivos, opciones = {})`

Convierte un mapa de módulos por archivo (compatible con `import.meta.glob('./pages/**\/*.js')` de Vite o escaneo con `fs` en Node) en un árbol de rutas listo para `crearRouterDatos` y `crearManejadorPeticionSSR`. Convenciones soportadas: - `pages/index.js` -> `{ index: true }` (`/`) - `pages/about.js` -> `{ path: '/about' }` - `pages/products/[id].js` -> `{ path: '/products/:id' }` - `pages/blog/[...slug].js` -> `{ path: '/blog/*' }` - `pages/api/users.js` -> `{ path: '/api/users', loader, action }` (Resource Route) - `pages/_layout.js` -> envuelve todas las rutas hijas con `<mita-outlet></mita-outlet>`
- `@param {Record<string, Record<string, any>>} mapaArchivos`
- `@param {{ prefijoBase?: string }} [opciones={}]`
- `@returns {Array<Record<string, any>>}`

### 📦 Módulo `src/core/ssr.js`

#### `const MitaMeta`

🏷️ Gestor Isomórfico de SEO y `<head>` (Funciona en Node SSR/SSG y en Browser SPA).

#### `function renderizarVistaUniversal(VistaOClase, opciones = {})`

🚀 Renderizador Universal de Vistas de MitaDOM. Soporta las 4 estrategias: - `'ssr'`: Server-Side Rendering dinámico por petición. - `'ssg'`: Static Site Generation en tiempo de compilación (inyecta `window.__MITA_SSG__ = true`). - `'hybrid'`: SSR/SSG con hidratación selectiva e Islands Architecture (`mita-client="only"`, `mita-server="only"`). - `'csr'` (o `'spa'`): Client-Side Rendering puro (entrega esqueleto ligero en servidor).
- `@param {any} VistaOClase Clase de página o instancia con métodos `onInit?()`, `render()`, `hydrate?()``
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.url='/'] URL solicitada (soporta `?mita_mode=csr` o `?mita_mode=ssr`)`
- `@param {'ssr' | 'ssg' | 'hybrid' | 'csr' | 'spa'} [opciones.modo='hybrid'] Estrategia deseada`
- `@param {Record<string, any>} [opciones.contexto={}] Contexto isomórfico (ej. `isSlowNetwork`, usuario)`
- `@returns {Promise<{ modoAplicado: string, head: string, body: string, htmlDocumento: string }>}`

### 📦 Módulo `src/core/router.js`

#### `const rutaActual`

🧭 Signal global que contiene el `pathname` actual de la aplicación (Modo Declarativo).

#### `function navegarA(ruta)`

Función helper para navegar programáticamente con Graceful Fallback (Navigation API -> History API -> SSR Signal)
- `@param {string} ruta`

### 📦 Módulo `src/core/mitaRouter.js`

#### `class MitaRouter`

MitaRouter - Paginación Animada NATIVA. Consume `<template data-path="/ruta">` de su Light DOM y los renderiza con animaciones de WAAPI.

## 🦀 4. Seguridad, Protección de Memoria (RustGuard) y Animaciones

> Borrow Checker inmutable (`&T`/`&mut T`), RAII Drop, sanitización XSS, `mitaResult` y animaciones nativas.

### 📦 Módulo `src/core/rustGuard.js`

#### `function congelarProfundamenteInmutable(valor)`

Congela recursivamente un objeto o array para simular una referencia inmutable `&T` de Rust.
- `@param {T} valor`
- `@returns {T}`

#### `function crearEstadoReactivoInmutable(nombreIdentificador, valorInicial, opciones = {})`

🦀 Crea un estado reactivo protegido con instantáneas inmutables (estilo Rust `&T`) y límite detector de fugas de suscriptores.
- `@param {string} nombreIdentificador Nombre descriptivo del estado (ej. `'carrito:items'`)`
- `@param {T} valorInicial Valor inicial del estado`
- `@param {Object} [opciones={}]`
- `@param {boolean} [opciones.compartidoEntreComponentes=false] Si es `true`, usa el registro compartido`
- `@param {boolean} [opciones.persistirEnLocalStorage=false] Si es `true`, sincroniza con `localStorage``
- `@param {string} [opciones.descripcionDelEstado=''] Documentación viva del propósito del estado`
- `@param {string} [opciones.reglasDeNegocio=''] Reglas que debe cumplir este estado`
- `@param {number} [opciones.maximoSuscriptoresPermitidos=25] Umbral para alertar posibles fugas de memoria`
- `@returns {Signal}`

#### `function leerEstadoInmutable(signal)`

📖 Préstamo Inmutable (`&T` en Rust): Devuelve el valor actual del Signal profundamente congelado (`Object.freeze`). Cualquier intento de hacer `valor.prop = 'x'` lanzará un `TypeError` explicativo.
- `@param {Signal} signal`
- `@returns {T}`

#### `function mutarEstadoConHistorial(
  signal,
  nuevosDatosOMutador,
  motivoDelCambio = 'Actualización explícita'
)`

✍️ Préstamo Mutable Controlado (`&mut T` en Rust): Actualiza el estado de forma atómica, congela el nuevo snapshot para protegerlo contra mutaciones accidentales y guarda una entrada en el historial de auditoría.
- `@param {Signal} signal Instancia del Signal a modificar`
- `@param {any | ((estadoActualInmutable: any) => any)} nuevosDatosOMutador Objeto parcial, nuevo valor o función pura`
- `@param {string} [motivoDelCambio='Actualización explícita'] Explicación legible de por qué cambió el estado`

#### `function obtenerHistorialDeMutaciones(signal)`

📜 Obtiene el historial auditable de mutaciones realizadas con `mutarEstadoConHistorial()`.
- `@param {Signal} signal`

#### `function renderizarSiSeCumpleCondicion(config)`

🔀 Wrapper Verboso y Auto-Explicativo sobre `renderCondicional`. Ideal para desarrolladores que prefieren nombres de propiedades 100% explícitos en español.
- `@param {Object} config`
- `@param {Signal} config.estadoReactivo Signal que gobierna la condición`
- `@param {HTMLElement | null} config.contenedorDom Elemento HTML donde se montará o destruirá la vista`
- `@param {(valorEstado: any) => boolean} config.condicionParaMostrar Función booleana`
- `@param {(valorEstado: any) => string} config.plantillaHtmlSiSeCumple HTML cuando la condición es `true``
- `@param {(valorEstado: any) => string} [config.plantillaHtmlSiNoSeCumple] HTML cuando la condición es `false``

#### `function medirPresupuestoDeRenderizado(nombreOperacion, operacionFn, presupuestoMaximoMs = 16)`

⏱️ Guardián de Performance: mide cuánto tarda una función de renderizado o cálculo y alerta si supera el presupuesto de un frame a 60fps (`16ms` por defecto).
- `@param {string} nombreOperacion`
- `@param {() => T} operacionFn`
- `@param {number} [presupuestoMaximoMs=16]`
- `@returns {{ resultado: T, duracionMs: number, dentroDePresupuesto: boolean, alerta: string | null }}`

#### `function crearAmbitoConLimpiezaAutomatica(nombrePropietario, opciones = {})`

🦀 Ownership & RAII Scope (`Drop` Trait de Rust para Web Components): Agrupa todas las suscripciones a Signals, efectos, listeners del DOM y timers bajo un propietario explícito. Cuando el propietario se desmonta, `liberarMemoriaCompleta()` destruye todos los recursos garantizando 0 Memory Leaks.
- `@param {string} nombrePropietario Ej: `'<mi-componente-empleos>'``
- `@param {{ maxRecursos?: number }} [opciones={}]`

#### `function ejecutarSuiteVerificacionMita()`

🧪 Suite Automática de Auto-Verificación de Mita-DOM (Ejecutable en Browser y en Node Tests). Verifica las garantías tipo Rust (Borrow Checker, RAII Drop, Use-After-Free, Performance e Historial).

### 📦 Módulo `src/core/adBlockGuard.js`

#### `const ALTERNATIVAS_ANTI_ADBLOCK`

Símbolo público exportado por el núcleo de MitaDOM.

#### `const REGEX_CLASES_BLOQUEABLES_ADBLOCK`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function auditarCodigoAntiAdBlocker(codigo, archivo = 'desconocido')`

Escanea código fuente (HTML, JS o CSS) buscando clases CSS propensas a bloqueo por AdBlockers.
- `@param {string} codigo`
- `@param {string} [archivo='desconocido']`
- `@returns {Array<{ archivo: string, linea: number, clase: string, alternativa: string, mensaje: string }>}`

#### `function auditarAntiAdBlocker(raiz = typeof document !== 'undefined' ? document : null)`

Audita un árbol DOM en ejecución (Navegador o JSDOM) para detectar clases bloqueables y elementos cuyo estilo computado haya quedado colapsado a `display: none`.
- `@param {ParentNode | null} [raiz]`
- `@returns {{ limpio: boolean, totalHallazgos: number, clasesBloqueables: Array<{ tag: string, clase: string, alternativa: string }>, elementosColapsados: Array<{ tag: string, id: string, clases: string, razon: string }> }}`

### 📦 Módulo `src/seguridad.js`

#### `function sanitizarTexto(textoInseguro)`

🔒 Sanitiza strings antes de inyectarlos en el DOM Justificación: Previene que un usuario malicioso inyecte un <script> en un input.
- `@param {string} textoInseguro`
- `@returns {string}`

### 📦 Módulo `src/utils/result.js`

#### `function mitaResult(operacion)`

Patrón "Result" (Inspirado en Rust y Go) Evita el uso del destructivo `try/catch` que rompe el flujo léxico y obliga al desarrollador a manejar los errores explícitamente en una sola línea.
- `@param {Promise<T> | (() => T)} operacion - Una promesa o una función síncrona.`
- `@returns {Promise<[Error, null] | [null, T]> | [Error, null] | [null, T]} Retorna la tupla [error, data].`

### 📦 Módulo `src/core/mitaAnim.js`

#### `class MitaAnim`

MitaAnim - Envoltura pragmática sobre la Web Animations API (WAAPI). Permite ejecutar transiciones sobre el Light/Shadow DOM a 60FPS sin sobrecargar el hilo principal (compositor thread).

### 📦 Módulo `src/core/mitaTween.js`

#### `const Easings`

Símbolo público exportado por el núcleo de MitaDOM.

#### `class MitaTween`

Símbolo público exportado por el núcleo de MitaDOM.

## 🛡️ 5. UI, Formularios, Moderación, Fullstack y DevTools

> FormBuilder Auth, Consentimiento, Chat Anti-Spam, Paginación, Moderación `"DC"`, CLI `npx mita`, Mita Doc y SemVer Advisor.

### 📦 Módulo `src/utils/chatGuard.js`

#### `function crearControlSpam(opciones = {})`

Crea un guardián Anti-Spam con control de frecuencia (cooldown), detección de mensajes duplicados, límite de longitud y filtrado de palabras o enlaces no permitidos. evaluarMensaje: (texto: string, usuario?: string) => { permitido: boolean, motivo: string | null, textoLimpio: string, esperaMs: number }, reiniciar: () => void }}
- `@param {Object} [opciones={}] Configuración del guardián`
- `@param {number} [opciones.cooldownMs=1200] Tiempo mínimo entre mensajes del mismo usuario (ms)`
- `@param {number} [opciones.maxLongitud=280] Cantidad máxima de caracteres permitidos`
- `@param {string[]} [opciones.palabrasProhibidas=['spam', 'casino', 'phishing', 'estafa']] Lista negra`
- `@param {boolean} [opciones.bloquearLinks=false] Si es true, rechaza mensajes con http:// o https://`
- `@param {boolean} [opciones.bloquearDuplicados=true] Si es true, impide repetir el mismo texto seguido`
- `@returns {{`

#### `function filtrarColeccion(coleccion, filtros = {})`

🔍 Filtra una colección de objetos por término de búsqueda y categoría. Ideal para buscadores de documentación, salas de chat, listas de novedades o anuncios.
- `@param {T[]} coleccion Lista original de elementos`
- `@param {Object} [filtros={}] Opciones de filtrado`
- `@param {string} [filtros.busqueda=''] Texto a buscar`
- `@param {string} [filtros.categoria='todos'] Categoría seleccionada ('todos' o 'all' no filtra)`
- `@param {string} [filtros.campoCategoria='categoria'] Propiedad donde vive la categoría`
- `@param {string[]} [filtros.camposTexto=['titulo', 'texto', 'contenido', 'autor']] Propiedades donde buscar texto`
- `@returns {T[]} Subconjunto filtrado sin mutar la colección original`

### 📦 Módulo `src/utils/formBuilder.js`

#### `function crearFormularioReusable(opciones)`

Crea un formulario HTML5 semántico, accesible y 100% re-usable para Login, Registro, Contacto, Anuncios o Configuración. Incluye: - Campos `text`, `email`, `password` (con botón `👁️` para mostrar/ocultar), `select`, `textarea` y `checkbox` (ej. Términos y Condiciones). - Validación declarativa por `pattern` (RegExp), `minLength` y `required`. - Mensajes de error granulares en `<output>` por cada campo sin re-renderizar el formulario. name: string, label: string, type?: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox', placeholder?: string, required?: boolean, pattern?: string, minLength?: number, errorMsg?: string, options?: Array<{ value: string, label: string }>, hidden?: boolean }>} opciones.fields Lista declarativa de campos
- `@param {Object} opciones`
- `@param {string} [opciones.id] ID único del formulario`
- `@param {string} [opciones.titulo] Título opcional dentro de `<legend>``
- `@param {string} [opciones.submitText='Enviar'] Texto del botón submit`
- `@param {Array<{`
- `@param {(datos: Record<string, any>) => void | Promise<void>} [opciones.onSubmit] Callback al validar con éxito`

#### `function crearControladorAuth(opciones = {})`

🔐 Controlador Reactivo de Autenticación con Render Condicional (Login / Registro / Logout). Permite montar en cualquier contenedor un flujo completo que cambia dinámicamente entre: 1) Vista de Sesión Iniciada (Perfil + Botón Cerrar Sesión) 2) Formulario Re-usable de Login o Registro (con aceptación obligatoria de Términos)
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='auth:flujo_global'] Nombre del Signal compartido`
- `@param {boolean} [opciones.persistirLocal=true] Guardar sesión en localStorage`

### 📦 Módulo `src/utils/consentimiento.js`

#### `function crearGestorConsentimiento(opciones = {})`

Crea o recupera un controlador compartido y auto-administrable de Consentimiento.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='sistema:consentimiento_cookies']`
- `@param {boolean} [opciones.persistirLocal=true]`
- `@param {string} [opciones.versionTerminos='2026-11-22']`
- `@param {string} [opciones.textoTerminos]`
- `@param {string} [opciones.urlGuiaNube]`

### 📦 Módulo `src/utils/cliSimulator.js`

#### `function simularComandoCliMita(comandoRaw)`

Genera en memoria los archivos para un componente, store, página universal o diagnóstico `doctor`.
- `@param {string} comandoRaw Ejemplo: `'mita g c TarjetaOferta'`, `'mita g s empleos'`, `'mita g p Menu --hybrid'`, `'mita doctor'``

#### `class $`

Símbolo público exportado por el núcleo de MitaDOM.

#### `const estado$`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function leer$`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function actualizar$`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function auditarHistorial$`

Símbolo público exportado por el núcleo de MitaDOM.

### 📦 Módulo `src/utils/crudCategorias.js`

#### `function crearControladorCrudCategorias(opciones = {})`

1. 📦 CRUD Completo Multi-Categoría con Filtración, Búsqueda y Auditoría Ideal para administrar Empleos, Productos, Cursos, Documentos o Servicios con un solo motor.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='crud:catalogo_multicategoria']`
- `@param {boolean} [opciones.persistirEnLocalStorage=true]`
- `@param {Array<Record<string, any>>} [opciones.registrosIniciales]`
- `@param {string[]} [opciones.categoriasPermitidas]`

#### `function crearControladorEstrategiaPorVista(opciones = {})`

2. 🌐 Controlador Granular de Estrategia de Render por Vista (`Hybrid`, `SSR`, `SSG`, `CSR`) Permite configurar, cambiar en caliente o activar/desactivar el modo de renderizado de cada ruta específica sin tocar el resto de la aplicación.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='router:estrategias_por_vista']`

#### `function crearGestorGamificacionLectura(opciones = {})`

3. 🏆 Gestor de Gamificación de Lectura, Resaltado de Texto y Analíticas de Precisión
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='docs:gamificacion_y_resaltados']`

### 📦 Módulo `src/utils/uiModeracionYComunidad.js`

#### `function obtenerHuellaDispositivoLocal()`

Genera o recupera una huella determinista del dispositivo en la DB Local (`localStorage`) para reconocer si es el mismo cliente aunque intente cambiar su nombre público.

#### `function crearControladorPaginacion(opciones = {})`

📄 Controlador Reactivo de Paginación UI (Ahorra nodos en el DOM y memoria RAM).
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='ui:paginacion_activa']`
- `@param {number} [opciones.tamanoPaginaInicial=4]`

#### `function crearFetcherConCacheYEstados(opciones = {})`

📡 Controlador de Data Fetching con Caché TTL y Ahorro de Recursos. Evita golpear la base de datos o red innecesariamente si los datos siguen frescos en caché.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='ui:data_fetcher']`
- `@param {number} [opciones.tiempoCacheMs=60000]`

#### `function crearGestorPerfilesYDispositivo(opciones = {})`

👤 Gestor de Perfiles Rápidos (sin obligar a registrar cuenta), Detección de Dispositivo en DB Local, Regla de 15 Días para cambio de nombre, Bloqueo por Dispositivo/Usuario y Exportación JSON.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='comunidad:perfiles_y_dispositivos']`

#### `function crearControladorSalaChatYGrupos(opciones = {})`

💬 Controlador de Salas de Chat y Grupos con: - Ventana modal obligatoria de aceptación de reglas antes de dejar entrar al chat o grupo. - Cooldown configurable entre mensajes (por defecto `3 segundos` = `3000ms`). - Permisos granulares por grupo y usuario.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='comunidad:chat_grupos_gatekeeper']`
- `@param {number} [opciones.intervaloSegundosInicial=3]`

#### `function crearSistemaModeracionAnuncios(opciones = {})`

📢 Sistema Integral de Anuncios con: - Descargo de Responsabilidad Legal editable y visible. - Badge `"⚠️ No Verificado"` por defecto en cada autor. - CRUD obligatorio de Categorías (ningún anuncio se publica sin categoría válida). - Bloqueo de palabras prohibidas como `"DC"` configurable en `'minusculas'`, `'mayusculas'` o `'ambos'`. - Fecha, hora y duración predeterminada configurable. - Cola de revisión previa activable/desactivable (`requiereRevisionPrevia`) con botones `Permitir`, `Permitir Todos`, `Eliminar`. - Reportes de anuncios con justificación + pruebas/evidencia y notificación inmediata al Admin. - Botones exclusivos para Admin: borrar todo o borrar todas las publicaciones de un usuario o empresa específica.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.nombreEstado='comunidad:moderacion_anuncios']`
- `@param {any} [opciones.gestorPerfiles]`

### 📦 Módulo `src/utils/fullstackYDevtools.js`

#### `function crearControladorFetchingPorModo(opciones)`

📡 Controlador Pedagógico de Data Fetching con 2 Modos de Disparo: - `'al-hacer-click'` (Lazy / Bajo Demanda): NO hace ninguna petición al montar la vista; solo descarga los datos cuando el usuario pulsa explícitamente un botón. - `'automatico-al-entrar'` (Eager / Al Montar Vista): inicia la carga automáticamente al entrar a la vista y reutiliza la caché TTL en visitas posteriores.
- `@param {Object} opciones`
- `@param {string} [opciones.nombreEstado='fetch:controlador_modo']`
- `@param {'al-hacer-click' | 'automatico-al-entrar'} [opciones.modoDisparo='al-hacer-click']`
- `@param {number} [opciones.tiempoCacheMs=60000]`
- `@param {() => Promise<any>} opciones.cargadorAsyncFn`

#### `function crearAccionServidorIsomorfica(
  nombreAccion,
  controladorServidorORMFn,
  opciones = {}
)`

🖥️ Crea una Acción de Servidor Isomórfica (Inspirada en Server Actions para Node.js + Express + ORM). Permite ejecutar validaciones y mutaciones de base de datos (ORM) con estado reactivo de envío, medición de latencia y sincronización automática de Signals en el cliente.
- `@param {string} nombreAccion Ejemplo: `'empleos/crearAnuncioORM'``
- `@param {(payload: Record<string, any>) => Promise<any> | any} controladorServidorORMFn`
- `@param {{ validarPayload?: (payload: Record<string, any>) => string | null, signalsAInvalidar?: Array<any> }} [opciones={}]`

#### `function ejecutarConsejeroMitaDoc(contexto = {})`

🩺 `Mita Doc Advisor`: Analiza la aplicación en vivo y aconseja al desarrollador qué está usando BIEN y qué debería corregir para mantener 60FPS, cero fugas y HTML5 semántico.
- `@param {{ raizDom?: ParentNode | null, latenciaUltimoRenderMs?: number }} [contexto={}]`

#### `function calcularRecomendacionSemVer(criterios = {})`

📦 `SemVer Release Advisor`: Ayuda al mantenedor a decidir si puede dejar la versión actual o a qué número exacto debe subir `"version"` en `package.json` según `CONTRIBUTING.md`. versionActual?: string, hayCambiosEnCodigo?: boolean, rompeCompatibilidadAnterior?: boolean, agregaNuevaFuncionalidadOExport?: boolean, corrigeBugODocumentacion?: boolean }} criterios
- `@param {{`

#### `const PALETAS_COLORES_MITA`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function crearGestorTemaYAnimacionNavegacion(opciones = {})`

🎨 Gestor Reactivo de Paletas de Colores CSS3 y Manera/Animación de Navegación del Router.
- `@param {{ nombreEstado?: string }} [opciones={}]`

#### `function crearGestorBitacoraPorHora(opciones = {})`

🕒 Gestor de Changelogs Combinados, Versiones y Copias por Hora (Hourly Snapshots & Checklists) para la sección `/blog` y auditoría de entregas.

### 📦 Módulo `src/core/betaLab.js`

#### `function inspeccionarGrafoDag(mapaNodos = {})`

🧪 [BETA] Inspecciona un mapa de nodos DAG (`signal` / `computed`) y devuelve su snapshot diagnóstico para depuración en consola o futuro visor visual dentro de `<mita-devtools>`.
- `@param {Record<string, any>} mapaNodos Diccionario `{ nombreNodo: signalOComputado }``
- `@returns {{ total: number, senales: number, computados: number, nodos: Array<{ nombre: string, tipo: 'signal' | 'computed' | 'desconocido', valor: any, esReactivo: boolean }> }}`

#### `function ejecutarMiniBenchmarkDom(opciones)`

🧪 [BETA] Ejecuta un micro-benchmark reproducible estilo `krausest/js-framework-benchmark` midiendo creación de `filas` con `h()` + `fragmento()`, mutación granular de `TextNode`, intercambio de nodos (swap) y limpieza final sin usar `innerHTML`.
- `@param {{ contenedor: Element, filas?: number, mutaciones?: number, presupuestoMs?: number }} opciones`
- `@returns {{ filas: number, mutaciones: number, crearMs: number, actualizarMs: number, swapMs: number, limpiarMs: number, totalMs: number, cumplePresupuesto: boolean, presupuestoMs: number }}`

#### `function auditarBrechasProyectoMita(entrada)`

🧪 [BETA] Motor puro del Bot Auditor de Brechas de MitaDOM. Analiza qué exports públicos faltan testear, qué exports carecen de ejemplo educativo y cuál es el porcentaje real de cumplimiento del Roadmap (`✅`, `🧪`, `❌`). resumen: { totalExports: number, testeados: number, sinTest: number, coberturaTestsPct: number, ejemplificados: number, sinEjemplo: number, coberturaEjemplosPct: number, roadmapCumplidos: number, roadmapEnBeta: number, roadmapPendientes: number, roadmapAvancePct: number }, faltanTestear: string[], faltanEjemplos: string[], roadmap: { cumplidos: string[], enBeta: string[], pendientes: string[] }, recomendaciones: string[] }}
- `@param {{ exportsPublicos: string[], textoTests: string, textoDocsAprende: string, textoRoadmap: string }} entrada`
- `@returns {{`

### 📦 Módulo `src/core/devtoolsPanel.js`

#### `function crearSnapshotDevtools(fuentes = {})`

Crea un snapshot estructurado del estado actual de la aplicación para DevTools o consola (`mita.inspect()`).
- `@param {{ router?: any, hidratacion?: any }} [fuentes={}]`

#### `class MitaDevtoolsPanel`

Web Component nativo `<mita-devtools>` en Light DOM semántico (0 `innerHTML`).

#### `function montarDevtoolsMita(opciones = {})`

Monta e inicializa rápidamente el panel DevTools Light DOM conectado al router y reporte de hidratación.
- `@param {{ contenedor?: HTMLElement, router?: any, hidratacion?: any }} [opciones={}]`

### 📦 Módulo `src/core/telemetry.js`

#### `const telemetry`

Símbolo público exportado por el núcleo de MitaDOM.

#### `function enableAIDevMode()`

Símbolo público exportado por el núcleo de MitaDOM.

### 📦 Módulo `src/core/versionCheck.js`

#### `function checkMitaDomVersion()`

Comprueba de forma asíncrona si existe una nueva versión de MitaDOM Se recomienda invocar esto solo en entornos de desarrollo local.

### 📦 Módulo `src/plugins/vite.js`

#### `function crearAliasViteMita(dirRaiz = '.', aliasExtra = {})`

Genera un mapa estándar de alias para `vite.config.js` (`resolve.alias`) evitando rutas relativas `../../../`. Compatible con Windows 11, Docker y Debian 13.
- `@param {string} [dirRaiz='.']`
- `@param {Record<string, string>} [aliasExtra={}]`
- `@returns {Record<string, string>}`

#### `function generarJsConfigAlias(pathsExtra = {})`

Genera el objeto `compilerOptions.paths` para `jsconfig.json` o `tsconfig.json`, sincronizado con `crearAliasViteMita()` para autocompletado real en VS Code (JS y TS).
- `@param {Record<string, string[]>} [pathsExtra={}]`

#### `function mitaHmrPlugin()`

/*'] }; } /** Plugin oficial de MitaDOM para Vite que activa HMR granular en plantillas `.html?raw`.

#### `function mitaVitePlugin(opciones = {})`

Plugin integral `mitaVitePlugin` (`mita-dom/vite`): 1) Inyecta alias automáticos (`crearAliasViteMita`) en `resolve.alias`. 2) Activa recarga HMR segura para plantillas `.html?raw`. 3) Audita clases bloqueables por Kaspersky/AdBlockers (ver `ALTERNATIVAS_ANTI_ADBLOCK`) al transformar archivos en `src/`, avisando o deteniendo el build en `modoEstrictoAdBlock: true`.
- `@param {Object} [opciones={}]`
- `@param {string} [opciones.raiz='.'] Directorio raíz del proyecto`
- `@param {Record<string, string>} [opciones.aliasExtra={}] Alias adicionales`
- `@param {boolean} [opciones.inyectarAlias=true] Inyectar `resolve.alias` automáticamente`
- `@param {boolean} [opciones.hmrHtml=true] Recargar al editar `.html``
- `@param {boolean} [opciones.auditarAdBlock=true] Detectar clases bloqueables por AdBlockers`
- `@param {boolean} [opciones.modoEstrictoAdBlock=false] Si `true`, falla el build si hay clases bloqueables`


---

## 🧠 Para Profundizar y Glosario Esencial

- **Ciclo de Vida Completo (`MitaElement`):** `alCrear()` → `alAntesDeRenderizar()` → `render()` → `alMontar()` → `alCambiarProp()` → `alActualizar()` → Auto-Limpieza + `alDesmontar()`.
- **`sinRastrear(fn)` (`untrack`):** ejecuta lecturas/mutaciones internas sin registrar dependencias en `crearEfecto()`, eliminando bucles infinitos.
- **Light DOM + `@scope`:** 0 Virtual DOM y 0 Shadow DOM; el SEO, la accesibilidad y CSS3 nativo funcionan sin barreras.
- **Agent Repair Guide:** `skills/reactivity-diagnostics/SKILL.md` documenta cada código `[MITA_*]` para humanos y Agentes IA.