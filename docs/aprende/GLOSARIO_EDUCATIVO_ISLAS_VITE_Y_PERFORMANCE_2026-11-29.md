# 🎓 Glosario Educativo Universal: ¿Qué Son las Islas, Vite, Performance y Cada Palabra de MitaDOM?

- **Fecha:** `2026-11-29`
- **Nivel:** **Para Todos** (empezamos desde `0`, en español simple y sin jerga escondida, hasta llegar al código real).
- **Prueba todo en vivo:** `/laboratorio` (17 lecciones interactivas responsive).

---

## 🏝️ 1. ¿Qué es *Island Architecture* (Arquitectura de Islas) y Por Qué Existe?

### Analogía en 10 Segundos (Sin Tecnicismos)
Imagina un **periódico impreso** (como *El Deber* o *La Razón*):
- El **90% del periódico es texto e imágenes quietas** que solo quieres leer rápido (noticias, título, fotos, pie de página). No necesitan pilas ni cables.
- Solo **2 pedacitos pequeños** necesitan electricidad: una **barra de búsqueda** arriba y una **caja de comentarios** abajo.

En un sitio tradicional (SPA pesada), es como si le pusieras motor eléctrico y cables a **cada hoja y cada párrafo del periódico**: tarda mucho en abrir en un celular con 3G/4G lento.

En **Islands Architecture (Arquitectura de Islas)**:
- El **océano estático (90%)** es **HTML puro enviado por el servidor** (`0 KB` de JavaScript ejecutado en tu celular). Abre al instante y Google lo indexa perfecto.
- Las **Islas interactivas (10%)** son pequeños bloques marcados con **`mita-client="..."`** donde **solo ahí** se enciende JavaScript.

```text
+-------------------------------------------------------+
|  🌊 OCÉANO HTML ESTÁTICO (0 KB JS — Carga en <100ms)  |
|  - Encabezado, Menú, Artículo, Fotos, Footer          |
|                                                       |
|   +-----------------------+   +-------------------+   |
|   | 🏝️ ISLA 1 (5 KB JS)   |   | 🏝️ ISLA 2 (8 KB)  |   |
|   | mita-client="only"    |   | mita-client=      |   |
|   | Buscador interactivo  |   | "interaction"     |   |
|   +-----------------------+   | Carrito al clic   |   |
|                               +-------------------+   |
+-------------------------------------------------------+
```

### ¿Por Qué Justifica Usarla en MitaDOM? (Números Reales)
- **Web SPA monolítica:** descarga y ejecuta `~250 KB` de JS antes de que el usuario pueda tocar un botón.
- **Web MitaDOM Hybrid (Islas):** el artículo pesa **`0 KB` de JS**; el buscador hidrata `~5 KB` al entrar (`mita-client="only"`) y el chat hidrata `~8 KB` **recién cuando el usuario hace clic** (`mita-client="interaction"`).
- **¿Cuándo NO usar Islas?** Si estás construyendo una app donde **toda** la pantalla es un editor vivo 100% interactivo (como Figma, Photoshop web o un tablero Trello interno sin SEO), ahí conviene **CSR/SPA** puro.

### Ejemplo Real Copiable
```html
<main>
  <!-- Océano estático: 0 KB de JS en el navegador -->
  <article><h1>Platos Típicos de Bolivia</h1><p>Keperí, Majadito y Salteñas...</p></article>

  <!-- Isla 1: despierta al cargar -->
  <section mita-client="only" data-mita-isla="buscador-menu"></section>

  <!-- Isla 2: despierta recién cuando el cliente hace clic o pasa el mouse -->
  <aside mita-client="interaction" data-mita-isla="carrito">
    <button type="button">🛒 Ver Carrito</button>
  </aside>
</main>
```

---

## ⚡ 2. ¿Qué es Vite, Por Qué lo Usamos y Qué Son los Alias (`@/`)?

- **Vite (`vite`):** es el motor moderno que **sirve tu código al instante en desarrollo** (sin esperar compilaciones lentas) y **empaqueta y comprime** tu sitio para producción usando **Oxc + Rolldown (Rust)** en milisegundos.
- **HMR (*Hot Module Replacement*):** cuando guardas un archivo CSS o JS, Vite actualiza el navegador **sin perder tu estado ni recargar todo** (`mitaHmrPlugin()`).
- **Code Splitting (*División en Chunks*):** en vez de mandar un solo archivo gigante de `600 KB`, Vite parte tu app en pedacitos pequeños (`index.js` de `70 KB` + vistas bajo demanda).
- **Asset Manifest (`manifest.json`):** es el mapa que Vite crea al compilar para que tu servidor Express sepa exactamente cómo se llaman los archivos con hash (`main-a1b2c3.js`, `main-a1b2c3.css`) usando `resolverManifiestoVite()`.
- **Alias (`@/`, `@componentes/`, `@stores/`):** atajos de carpeta para escribir `import { userStore } from '@stores/user.js'` en vez del horrible `import { userStore } from '../../../../store/user.js'`. Con `crearAliasViteMita()` + `jsconfig.json` funcionan en **Vite + VS Code (JS y TS)**.

---

## 📊 3. Performance y Métricas Web (*Core Web Vitals*) — Cómo Hacemos una Web Mejor

| Métrica | 💡 En Español Simple | Meta Buena | Qué usa MitaDOM para Ganar |
| :--- | :--- | :---: | :--- |
| **TTFB** (*Time To First Byte*) | Cuánto tarda el servidor en responder el primer pedacito. | `< 200 ms` | **Streaming SSR** (`renderizarStreamSSR`) + **Caché ISR** (`crearCacheISR`) |
| **LCP** (*Largest Contentful Paint*) | Cuánto tarda en verse el título/imagen principal de la pantalla. | `< 2.5 s` | **SSR / SSG / Hybrid Islands** (HTML real sin esperar JS) + `<link rel="modulepreload">` |
| **INP** (*Interaction to Next Paint*) | Qué tan rápido responde un botón cuando lo tocas. | `< 200 ms` | **Signals granulares** (`vincularTexto`, `0` Virtual DOM) + **Resumability** |
| **CLS** (*Cumulative Layout Shift*) | Si la página "salta" de golpe mientras cargan cosas. | `< 0.1` | CSS3 Grid Mobile-First estable + `fallback` del mismo alto en Suspense |
| **Peso de Transferencia** | Cuántos kilobytes gasta el celular del usuario. | Lo menor posible | **ETag `304 Not Modified`** + **Compresión `gzip`** + **13 Subpath Exports** tree-shakeables |

---

## 📚 4. Glosario Completo de TODO lo Mencionado en la Documentación (A–Z)

### A. Reactividad, Signals y Vue 3 DX

| Palabra / Keyword | 💡 En Español Simple | ⚙️ Cómo se Usa en MitaDOM | 🎯 Por Qué Hace Tu Web Mejor |
| :--- | :--- | :--- | :--- |
| **Signal** | Una caja inteligente que avisa automáticamente a quien la está mirando cuando cambia su valor. | `const c = crearEstadoLocal(0); c.set(1);` | Cambia **solo** el numerito en pantalla sin redibujar toda la página. |
| **`sinRastrear` (`untrack`)** | Mirar o cambiar una caja "en silencio" sin avisarle al efecto actual. | `sinRastrear(() => auditoria.set(n + 1))` | Evita **bucles infinitos** dentro de `crearEfecto()`. |
| **`crearEfecto`** | Una función que corre sola cada vez que cambia algún Signal que leyó adentro. | `const stop = crearEfecto(() => ...)` | Cero suscripciones manuales repetitivas. |
| **`computado` / `.derivar`** | Un resultado calculado (como `precio * cantidad`) que siempre está al día solo. | `const total = computado(() => a.get() + b.get())` | Evita bugs de datos desincronizados. |
| **`observar` (`watch`)** | Vigila un dato y te dice **qué valía antes y qué vale ahora**. | `observar(busqueda, (nuevo, antes) => ...)` | Ideal para disparar búsquedas o guardar cambios. |
| **`vincularModelo` (`v-model`)** | Conecta un `<input>` con un Signal en **dos direcciones** en 1 sola línea. | `vincularModelo(nombre, inputEl, { trim: true })` | Ahorra decenas de líneas de listeners manuales. |
| **`definirProps` / `definirEmits`** | Contrato claro de qué datos entran y qué eventos salen de un componente (estilo Vue 3). | `definirProps(this, { titulo: { tipo: String, requerido: true } })` | Detecta errores de tipo y eventos mal escritos al instante. |
| **`proveer` / `inyectar`** | Pasar un dato del abuelo al nieto sin pasarlo mano por mano por 5 padres. | `proveer('tema', 'oscuro')` → `inyectar('tema')` | Componentes más limpios y desacoplados. |
| **Light DOM** | HTML normal y visible directamente en la página (sin paredes ocultas). | `class MiCard extends MitaElement` | SEO perfecto, accesibilidad nativa y CSS `@scope` sencillo. |
| **Shadow DOM** | Una burbuja cerrada del navegador que aísla estilos pero complica SEO y CSS global. | **Prohibido en MitaDOM** (usamos `@scope`) | Evita peleas de estilos globales y problemas de formularios. |

### B. Routing, Datos y Seguridad

| Palabra / Keyword | 💡 En Español Simple | ⚙️ Cómo se Usa en MitaDOM | 🎯 Por Qué Hace Tu Web Mejor |
| :--- | :--- | :--- | :--- |
| **Data Router** | El cerebro que decide qué página mostrar **y** descarga sus datos antes de pintarla. | `crearRouterNavegador(rutas)` (`mita-dom/router`) | Cero pantallas vacías ni cascadas lentas. |
| **Nested Routes + `<mita-outlet>`** | Un marco fijo (barra lateral/header) donde solo cambia el contenido del centro. | `children: [...]` + `<mita-outlet></mita-outlet>` | Navegación fluida sin parpadear menús. |
| **Loader / Action** | `loader` lee datos al entrar; `action` guarda formularios y refresca la página sola. | `{ path: '/empleos/:id', loader, action }` | Separa lectura y escritura con orden cristalino. |
| **Fetcher (`crearFetcher`)** | Hace un "Me gusta" o guarda algo en el servidor **sin cambiar la URL**. | `const f = router.crearFetcher(); f.enviar(...)` | Acciones rápidas sin mover al usuario de pantalla. |
| **Race Condition + `AbortSignal`** | Dos pedidos compitiendo: el lento viejo llega tarde y borra al nuevo. `AbortSignal` cancela el viejo. | Automático en `loader({ signal })` y `crearMemoAsincrono` | Evita mostrar datos equivocados al hacer clic rápido. |
| **Navigation API (`window.navigation`)** | El sistema moderno del navegador para cambiar de ruta SPA sin hacks viejos. | Integrado en `crearRouterNavegador({ usarNavigationApi: true })` | Transiciones suaves y soporte nativo del botón Atrás. |
| **Pathless Route** | Un guardia invisible que agrupa varias rutas privadas sin cambiar su URL. | `guardia.crearRutaProtegidaSinSegmento([...])` | Proteges `/account/*` en un solo lugar. |
| **Defensa en 3 Capas** | Reja en la calle (Middleware) + guardia en pasillo (Route Guard) + llave en caja fuerte (Server Function). | `crearGuardiaTresCapas({ obtenerUsuarioId })` | Bloquea accesos por URL, clic SPA y `curl` directo. |
| **Open Redirect / `safeNext`** | Impedir que `?next=//sitio-falso.com` robe a tu usuario tras iniciar sesión. | `validarSiguienteRutaSegura(next, '/sign-in')` | Seguridad profesional obligatoria en logins. |
| **Cookie HMAC-SHA256** | Una credencial sellada con firma criptográfica: si alguien la altera 1 letra, se rechaza. | `crearCookie('__sid', { secrets: [...] })` | Sesiones seguras sin base de datos extra. |

### C. Renderizado, Streaming, Tiempo Real e Infraestructura

| Palabra / Keyword | 💡 En Español Simple | ⚙️ Cómo se Usa en MitaDOM | 🎯 Por Qué Hace Tu Web Mejor |
| :--- | :--- | :--- | :--- |
| **CSR / SPA** | El servidor manda una hoja en blanco y el navegador dibuja todo con JS. | `modo: 'CSR'` | Rápido para dashboards internos privados. |
| **SSR** | El servidor dibuja el HTML completo en cada visita. | `crearManejadorPeticionSSR({ rutas })` | SEO perfecto con datos en tiempo real. |
| **SSG** | El HTML se dibuja una sola vez al compilar y se sirve como archivo estático. | `renderizarAStringSSR()` | Velocidad extrema y costo casi `$0` en blogs/docs. |
| **Streaming SSR** | El servidor manda el esqueleto ya mismo y va soltando bloques lentos apenas salen de MySQL. | `renderizarStreamSSR()` + `diferirEnStream()` | TTFB instantáneo aunque una consulta tarde 2 segundos. |
| **Suspense / `<Await>`** | Muestra "Cargando..." de forma limpia y lo cambia por el resultado (o error) al terminar. | `esperarDatos()` / `crearLimiteSuspense()` | UX pulida sin pantallas rotas ni spinners locos. |
| **Hidratación (*Hydration*)** | Conectar los cables (eventos y Signals) al HTML que ya llegó del servidor. | `hidratarSegunEstrategia()` + `hidratarConsultaUnaVez()` | Interactividad sin volver a dibujar ni refetchear. |
| **Hydration Mismatch** | Cuando el servidor dibujó una cosa y el navegador esperaba otra distinta. | `detectarDesajusteHidratacion(raiz, html)` | Te avisa antes de que cause bugs raros de UI. |
| **Resumability** | En vez de conectar todo al cargar, recién conecta un botón cuando lo tocas. | `serializarEstadoResumible()` + `activarResumabilidadPorDelegacion()` | Arranque en `0 ms` en páginas gigantes. |
| **SSE (*Server-Sent Events*)** | Canal de radio de 1 vía: el servidor avisa en vivo (notificaciones, KPIs, logs). | `crearRespuestaSSE()` + `crearClienteSSE()` | Simple, HTTP estándar y se reconecta solo. |
| **WebSockets (`ws`)** | Teléfono de 2 vías: servidor y cliente hablan a la vez (chat, juegos, cursores). | `crearClienteWebSocket(url)` | Tiempo real bidireccional con cola offline. |
| **Caché LRU / ISR** | Guardar la página ya cocinada 60 segundos; si se vence, dar la anterior y cocinar una nueva en secreto. | `crearCacheLRU()` + `crearCacheISR()` | Aguanta miles de visitas sin tumbar MySQL. |
| **ETag (`304 Not Modified`)** | Huella digital de la página: si no cambió, el servidor responde "usa tu copia" (`0 bytes`). | `aplicarETagAResponse(req, res)` | Ahorra datos móviles y ancho de banda. |
| **File-Based Routing** | Crear `pages/products/[id].js` y que la ruta `/products/:id` exista sola. | `construirRutasDesdeMapaArchivos(mapa)` | Menos código repetitivo y proyecto ordenado. |
| **RAII / RustGuard** | Si un componente se borra de la pantalla, su memoria y eventos se limpian solos. | `this.registrarLimpieza()` + `crearAmbitoConLimpiezaAutomatica()` | Cero fugas de memoria (*memory leaks*). |
| **SemVer (`MAJOR.MINOR.PATCH`)** | Regla universal de versiones: `2.9.0` = compatible con nuevas funciones; `3.0.0` = cambios que rompen. | `calcularRecomendacionSemVer()` | Actualizaciones predecibles sin romper producción. |
