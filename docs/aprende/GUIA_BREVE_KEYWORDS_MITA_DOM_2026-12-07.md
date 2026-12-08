# 🔑 Guía Breve de Qué Hace Cada Keyword de `mita-dom` (`v2.10.0`)

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Objetivo:** Consulta rápida en 1 línea de cada keyword/primitiva oficial de `mita-dom`.  
👉 **¿Quieres ver código completo y casos de uso de cada una?** Abre la ruta separada: [🧪 Ejemplos y Casos de Uso por Keyword](./EJEMPLOS_Y_CASOS_DE_USO_POR_KEYWORD_2026-12-07.md).

---

## 1. ⚡ Estado y Reactividad Granular (`mita-dom/signals`)

| Keyword | Qué Hace en 1 Frase | Cuándo Usarla |
| :--- | :--- | :--- |
| `crearEstadoLocal(inicial, { nombre, validar })` | Crea un estado reactivo privado para un componente con validación y nombre trazable. | Formularios, filtros, pestañas o estado temporal de una vista. |
| `crearEstadoCompartido(nombre, inicial, opts)` | Crea o recupera un estado global único accesible desde cualquier componente (opcional `persistirLocal`). | Sesión del usuario, origen API Local↔VPS, carrito o notificaciones. |
| `obtenerEstadoCompartido(nombre)` | Recupera un estado compartido ya creado sin importar archivos circulares. | Leer o mutar sesión/config desde componentes desacoplados. |
| `crearEstadoCalculado({ nombre, dependeDe, calcular })` | Calcula un valor derivado de solo lectura desde 1 o varios Signals sin bucles. | Totales, contadores filtrados, permisos `esAdmin`. |
| `crearEfecto(fn)` | Ejecuta una reacción automática cuando cambia cualquier Signal leído con `.get()`. | Sincronizar título del documento, analytics o storage externo. |
| `sinRastrear(fn)` | Lee un Signal dentro de un efecto SIN crear dependencia reactiva. | Leer un contador o configuración sin provocar re-ejecuciones. |

---

## 2. 🧩 Componentes Light DOM y DX (`mita-dom/element`)

| Keyword | Qué Hace en 1 Frase | Cuándo Usarla |
| :--- | :--- | :--- |
| `MitaElement` | Clase base de Web Component nativo Light DOM (`0` Shadow DOM) con ciclo `alCrear → render → alMontar → alDesmontar`. | Toda isla interactiva o componente UI reutilizable. |
| `this.vincularTexto(signal, selector, fmt)` | Actualiza únicamente el `textContent` de un nodo (0 `innerHTML`, 0 XSS). | Contadores, precios, relojes, etiquetas en vivo. |
| `this.mostrarSi({ estado, contenedor, cuando, claveDeRender, mostrar, sino, siFalla })` | Monta o desmonta HTML real según condición con Error Boundary local y auto-limpieza. | Gates de login/Admin, banners de estado, modales condicionales. |
| `this.alEnviarFormulario(selector, { validar, alEnviar, siFalla })` | Maneja `submit`, extrae `FormData`, evita doble clic y captura errores automáticamente. | Cualquier formulario CRUD, login o registro. |
| `this.alHacerClic(selector, fn)` | Escucha clics delegados dentro del componente (sobrevive a re-renders) con limpieza automática. | Botones de editar, borrar, chips o tabs dinámicos. |
| `this.escucharEventoDOM(objetivo, evento, fn)` | Suscribe eventos de `window`, `document` o nodos y los libera al desmontar. | `visibilitychange`, `keydown`, eventos custom. |
| `this.ejecutarCada(fn, ms, { pausarCuandoPestanaOculta, detenerTrasFallosConsecutivos })` | Intervalo inteligente que se pausa en pestañas ocultas y frena ante caídas del servidor. | Polling en tiempo real (ej. Delivery o KPIs). |
| `renderizarLista({ estado, contenedor, claveUnica, crearNodo, actualizarNodo })` | Concilia listas por clave única conservando nodos DOM y foco de `<input>` intactos. | Listados CRUD con formularios inline o feeds en tiempo real. |

---

## 3. 🌐 HTTP Resiliente y Navegación Híbrida (`mita-dom/http` y `mita-dom/router`)

| Keyword | Qué Hace en 1 Frase | Cuándo Usarla |
| :--- | :--- | :--- |
| `crearClienteHttpMita({ resolverOrigenBase, esperaSinConexionMs })` | Cliente `fetch` con verificación JSON (`MITA_HTTP_HTML_INESPERADO`), deduplicación GET y circuit breaker offline. | Toda comunicación cliente ↔ API REST (soporta Switch Local PC ↔ VPS). |
| `crearConsultaReactiva({ cliente, ruta })` | Consulta reactiva `{ cargando, datos, error }` que cancela peticiones viejas con `AbortController`. | Buscadores en vivo, filtros de catálogo y dashboards. |
| `crearNavegadorMita({ endpointPagina, guardiaAntesDeNavegar })` | Router SPA+SSR que ejecuta guardias, hace `history.pushState` antes de montar `<main>` y maneja fallos. | Proyectos Express SSR híbridos (`/api/v1/page`). |

---

## 4. 🚂 Backend Fullstack: Node.js + Express 5 + ORM + Vite

| Keyword | Subpath | Qué Hace en 1 Frase |
| :--- | :--- | :--- |
| `crearRepositorioOrmMita({ nombre, camposPermitidos, camposUnicos, validar, adaptador })` | `mita-dom/orm` | Repositorio CRUD agnóstico (Sequelize, Prisma o Memoria) con anti Mass-Assignment, unicidad y paginación. |
| `crearAdaptadorSequelizeMita(Modelo)` | `mita-dom/orm` | Conecta un modelo Sequelize (MySQL/Postgres) al repositorio estándar en 1 línea. |
| `crearAdaptadorPrismaMita(modelo)` | `mita-dom/orm` | Conecta un delegado Prisma Client al repositorio estándar en 1 línea. |
| `crearRouterCrudExpressMita({ router, repositorio, rutaBase, verificarPermiso })` | `mita-dom/express` | Crea automáticamente `GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` en Express 5. |
| `crearMiddlewareErroresExpressMita({ esProduccion })` | `mita-dom/express` | Convierte errores `MITA_ORM_*`/HTTP en JSON limpio ocultando stacktrace en producción. |
| `crearHandlerPaginaHibridaExpressMita({ resolverVista })` | `mita-dom/express` | Sirve `/api/v1/page?url=...` listo para `crearNavegadorMita()`. |
| `mitaVitePlugin({ raiz, auditarAdBlock, modoEstrictoAdBlock })` | `mita-dom/vite` | Inyecta alias `@/*`, HMR de `.html?raw` y auditoría Anti-AdBlocker durante desarrollo y build. |
| `crearAliasViteMita` / `generarJsConfigAlias` | `mita-dom/vite` | Mantiene sincronizados los alias de Vite con VS Code (`jsconfig.json`/`tsconfig.json`). |

---

## 5. 🩺 Control de Errores y Auditoría (`mita-dom/errors`, `mita-dom/audit`, `mita-dom/guia-error`)

| Keyword | Qué Hace en 1 Frase | Cuándo Usarla |
| :--- | :--- | :--- |
| `configurarControlDeErroresMita({ ignorarRuidoDeExtensiones, alDetectarError })` | Centraliza errores de Signals, MitaElement y promesas filtrando 100% ruido de extensiones Chrome/Kaspersky. | Al arrancar la app (`entry-client.js`) para alimentar tu Bot o Logger. |
| `clasificarOrigenError(err)` | Clasifica un error en `'aplicacion'`, `'extension_navegador'` o `'red_externa'`. | Filtros personalizados de telemetría y monitoreo. |
| `auditarAntiAdBlocker(raiz)` / `npx mita audit` | Detecta clases `.ad-*`/`.ads-*`/`.sponsor-*` y nodos ocultados por AdBlockers (`display: none`). | En CI/CD, tests y DevTools para evitar tarjetas invisibles en PC. |
| `<mita-guia-error>` (`registrarGuiaErrorMita`) | Tarjeta visual HTML5 semántica (0 `<div>`) que explica cada error y permite copiar diagnóstico para IA. | Entornos de desarrollo, tutoriales o modo debug Admin. |

---

👉 **Siguiente paso:** Abre [🧪 Ejemplos y Casos de Uso por Keyword](./EJEMPLOS_Y_CASOS_DE_USO_POR_KEYWORD_2026-12-07.md) para copiar código real listo para producción de cada una de estas keywords.
