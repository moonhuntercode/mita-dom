# 📜 Changelog Consolidado de MitaDOM (hasta v2.12.0)

> Auto-consolidado el `2026-12-08` desde `changelogs/*.md` mediante `npm run docs:auto`.

---

<!-- Fuente: changelogs/2026-12-08-v2.12.0.md -->
# 🚀 Changelog `v2.12.0` (`2026-12-08`) — `mita-dom/core` (`< 5 KB gzip`), `MitaElement` Granular, Islas Automáticas, Prefetch Predictivo, Bot Auditor y `mita-dom/beta`

**Versión:** `2.12.0` (MINOR 100% retrocompatible sobre `v2.11.1`)

---

## 🎯 Resumen Ejecutivo

1. **⚡ `mita-dom/core` (`dist/mita-core.js` <= 5.00 KB gzip):** Sub-paquete ultracompacto autocontenido con DOM Granular (`0 innerHTML`), Push-Pull DAG Signals e Hidratación Determinista/Islas, validado en cada `npm run build` (`scripts/build-core.js`) y en la suite de tests.
2. **🧱 `MitaElement.render()` soportando `Node | DocumentFragment`:** Ahora puedes retornar `h(...)` o `fragmento(...)` directamente desde `render()` y MitaDOM monta los nodos con `replaceChildren()` (**0 `innerHTML`**) manteniendo 100% retrocompatibilidad.
3. **🏝️ `iniciarIslasAutomaticas(registroModulos, opciones)` (`mita-dom/hydrate`):** Auto-descubrimiento declarativo de `[data-mita-isla][data-mita-modulo]` con carga perezosa `import()` según `load`, `idle` o `visible` + limpieza RAII.
4. **⚡ `habilitarPrefetchEnlaces(navegador, opciones)` (`src/core/router/ssrBridge.js`):** Prefetch predictivo sobre enlaces internos `<a href="/...">` al `pointerenter` o `focusin`, respetando `data-mita-no-prefetch`.
5. **🤖 Bot Auditor de Brechas (`scripts/mita-gap-bot.js` + `npm run qa:bot` + `npx mita audit:gaps`):** Escanea automáticamente exports, tests, `docs/aprende/` y planes del roadmap generando `INFORME_BOT_BRECHAS_Y_PENDIENTES_AUTO.md` y `AUTO_BOT_BRECHAS.json`.
6. **🧪 `mita-dom/beta` (`src/core/betaLab.js`):** Laboratorio beta para investigar y testear `inspeccionarGrafoDag()`, `ejecutarMiniBenchmarkDom()` y `auditarBrechasProyectoMita()`.
7. **📚 Documentación Reorganizada por Niveles + Auditoría Exhaustiva:** Nueva `GUIA_INVESTIGACION_CASOS_DE_USO_Y_KEYWORDS_V2_12.md`, `AUDITORIA_PLANIFICACION_CUMPLIMIENTO_Y_PENDIENTES_V2_12.md` y `GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md` ampliada con `gh release create` + Glosario.

---

## 🔄 Antes vs Después (Copiable)

### 1. `MitaElement.render()` sin `innerHTML`

```js
// ❌ Antes (re-parseaba HTML)
class MiContador extends MitaElement {
  render() {
    this.innerHTML = `<button>Clic</button>`;
  }
}

// ✅ Después (v2.12.0 — 0 innerHTML, nodos reales + Signal directo)
import { MitaElement, h, signal } from 'mita-dom';

class MiContador extends MitaElement {
  alCrear() { this.cuenta = signal(0); }
  render() {
    return h('button', { type: 'button', onClick: () => this.cuenta.update((n) => n + 1) }, 'Clics: ', this.cuenta);
  }
}
```

### 2. Carga Diferida de Islas Declarativas

```js
// ❌ Antes (IntersectionObserver manual por cada isla)
// ✅ Después (v2.12.0 — 1 línea declarativa)
import { iniciarIslasAutomaticas } from 'mita-dom/hydrate';

const islas = iniciarIslasAutomaticas({
  buscador: () => import('./islas/buscador.js'),
  mapa: () => import('./islas/mapa.js')
});
```

### 3. Prefetch Predictivo en Navegación Híbrida

```js
// ✅ Después (v2.12.0)
import { crearNavegadorMita, habilitarPrefetchEnlaces } from 'mita-dom';

const nav = crearNavegadorMita({ endpointPagina: '/api/v1/page', prefetchTtlMs: 30000 });
const detenerPrefetch = habilitarPrefetchEnlaces(nav);
```

### 4. Sub-paquete Ligero `< 5 KB gzip` + Beta Lab

```js
import { h, signal, computed, hidratarConCursor } from 'mita-dom/core';
import { inspeccionarGrafoDag, ejecutarMiniBenchmarkDom } from 'mita-dom/beta';
```

---

<!-- Fuente: changelogs/2026-12-08-v2.11.1.md -->
# 📝 Changelog `v2.11.1` (`2026-12-08`) — Parche de Empaquetado, Sincronización Documental y Seguimiento Estratégico

**Versión:** `2.11.1` (PATCH 100% retrocompatible sobre `v2.11.0`) · **NPM:** `mita-dom@2.11.1` (`latest`)

---

## 🎯 Qué Corrige y Consolida `v2.11.1`

- **Sincronización de metadatos y artefactos auto-generados:** regeneración limpia de `CHANGELOG.md`, `docs/changelogs/CHANGELOG.md`, `docs/referencia/AUTO_API_REFERENCIA.md` (`43` módulos, `211` símbolos) y `docs/referencia/AUTO_INDICE_KEYWORDS.json`.
- **Seguimiento estratégico oficial:** inclusión de `docs/referencia/PLAN_MAESTRO_ESTRATEGICO_V2_11_A_V3_2026-12-08.md` y actualización de `README.md` + `docs/INDEX_MAESTRO_DOCUMENTACION.md` en el paquete publicado en NPM.
- **Verificación de calidad completa:** `123/123` tests PASS (`0` errores ESLint/Stylelint) y verificación de tarball NPM (`158` archivos).

---

## 🔄 Antes vs Después

### Antes (`v2.11.0`)
- El paquete `2.11.0` se publicó antes del commit documental `1790793` (`PLAN_MAESTRO_ESTRATEGICO_V2_11_A_V3_2026-12-08.md`, `README.md` e índice maestro actualizados).

### Después (`v2.11.1`)
- `npm install mita-dom@2.11.1` incluye los 43 módulos, los 211 símbolos auto-documentados, las guías `v2.11`, el tutorial práctico y el tablero estratégico en el tarball oficial.

---

<!-- Fuente: changelogs/2026-12-07-v2.11.0.md -->
# Changelog `v2.11.0` — DOM Granular Cero `innerHTML`, Signals Push-Pull DAG Glitch-Free, Hidratación Determinista, Routing Avanzado y Data Fetching SWR

**Fecha (Bolivia):** `2026-12-07` · **Rama Git Flow:** `feat/v2.11.0-granular-dom-dag-signals-hydrate-routing` (local, sin push)

---

## Resumen de Novedades (Antes vs Después)

### 1. Motor Granular Cero `innerHTML` e Isomorfismo SSR (`mita-dom/dom`)
- **Antes (`v2.10.0`):** No existía helper `h()`, `DocumentFragment` ni saneamiento `setHTML`; `renderCondicional` y `MitaDevtoolsPanel` dependían de `innerHTML`.
- **Después (`v2.11.0`):** Nuevo módulo `src/core/domGranular.js` (`h`, `fragmento`, `reemplazarHijos`, `actualizarTexto`, `montarRaiz`, `establecerHtmlSeguro`, `conAmbitoDom`, `crearArbolVNode`, `renderizarVNodeAString`). `renderCondicional` ahora acepta `Node | DocumentFragment` (usando `replaceChildren`) y `devtoolsPanel.js` usa **0 `innerHTML`**.

### 2. Motor Reactivo Push-Pull DAG Glitch-Free (`mita-dom/dag`)
- **Antes (`v2.10.0`):** `SignalDerivado` recalculaba en cada cambio del padre sin batching transaccional ni detección de ciclos DFS.
- **Después (`v2.11.0`):** Nuevo módulo `src/core/signalsDag.js` (`signal` / `crearSenalDag`, `computed` / `crearComputadoDag`, `effect` / `crearEfectoDag`, `batch` / `agruparActualizaciones`, `programarMicrotarea`) con Push-Pull lazy, orden topológico sin glitches en diamantes, DFS 3 colores (`MITA_DAG_CYCLE_ERROR`), poda dinámica de dependencias `if` y corte temprano `Object.is`.

### 3. Hidratación Determinista e Islas (`mita-dom/hydrate`)
- **Antes (`v2.10.0`):** Hidratación basada en strings sin cursor de adopción de nodos SSR ni aislamiento por mismatch.
- **Después (`v2.11.0`):** Nuevo módulo `src/core/hydrationCursor.js` (`marcarIslaSSR`, `hidratarConCursor`, `hidratarIslaDiferida`) adoptando nodos SSR existentes sin recrearlos, con recuperación aislada ante mismatch y estrategias `client:load`, `client:idle` y `client:visible`.

### 4. Routing Híbrido Avanzado (`src/core/router/ssrBridge.js`)
- Agregados **middlewares encadenados (`middlewares: [...]`)**, **prefetch con caché TTL (`precargarRuta`)**, **scroll restoration**, preservación de `#hash` y `customElements.upgrade()` automático.

### 5. Data Fetching Resiliente con Backoff y SWR (`src/core/httpClient.js`)
- Agregados **reintentos con backoff exponencial** (`reintentos`, `backoffBaseMs`) ante red/`502`/`503`/`504` y **`crearConsultaSWR`** con **mutación optimista y rollback automático**.

## Pruebas Automáticas
- Nueva suite integral `test/v211-dom-granular-dag-hydration-routing-swr.test.js` cubriendo las 5 áreas + casos borde XSS, diamantes glitch-free, ciclos DFS, mismatch de hidratación, prefetch/middlewares y rollback SWR.

---

<!-- Fuente: changelogs/2026-12-07-v2.10.0.md -->
# 📝 Changelog v2.10.0 — 2026-12-07 (Prioridad P0: Centro Único de Errores `errorHub`, Filtro de Extensiones Chrome/Kaspersky y Trazabilidad `Signal → MitaElement`)

- **Fecha:** `2026-12-07 (-04:00, Bolivia)`
- **Versión:** `v2.10.0` (SemVer **MINOR** — 100% retrocompatible con `v2.9.0`, `0` breaking changes, `0` dependencias externas)
- **Prioridad ejecutada:** **🔴 P0 (P0.1 + P0.2 + P0.3)** de [PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md](../docs/referencia/PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md).

---

## 1. Qué Problema Real Resolvimos

En producción (`busca-en-potosi`) ocurrieron dos incidentes críticos simultáneos:
1. Un crash dentro de un suscriptor (`TypeError: Cannot read properties of undefined (reading 'engine')`) quedaba atrapado únicamente en `console.error('🔥 [MitaDOM Signal] ...')` sin notificar a `telemetry`, sin informar qué componente ni qué estado falló, y sin disparar `MitaElement.alError()`.
2. Extensiones externas del navegador (`content-script-start.js: Could not establish connection. Receiving end does not exist`, `message channel closed`, Kaspersky `main.js?attr=`) contaminaban `unhandledrejection`, y en tests Node/JSDOM `telemetry.js` arrojaba `ReferenceError: requestAnimationFrame is not defined`.

## 2. Causa Raíz Exacta

- `src/core/signals.js:254-263` (`Signal.notificar()`): atrapaba la excepción solo con `console.error`, creando un agujero negro de observabilidad.
- `src/core/telemetry.js:43-76`: capturaba todos los errores globales sin clasificar si venían de una extensión de navegador e invocaba `requestAnimationFrame` sin verificar existencia en entornos sin DOM completo.
- `src/core/mitaElement.js:101`: `escucharEstado()` pasaba el callback sin contexto de `tagName` ni `nombreEstado` y no enlazaba errores de notificaciones al hook `alError()`.

## 3. Solución Antes vs Después

### Antes (`v2.9.0`)
```js
// Error ciego en consola: no se sabía qué componente ni qué estado falló
const estado = crearEstadoLocal({ database: undefined });
estado.suscribir((st) => st.database.engine); // solo console.error genérico
```

### Después (`v2.10.0`)
```js
import {
  MitaElement,
  crearEstadoLocal,
  configurarControlDeErroresMita
} from 'mita-dom';

// 1. Conectar Bot, Logger o UI de diagnóstico en 1 solo punto (filtra ruido de extensiones)
configurarControlDeErroresMita({
  ignorarRuidoDeExtensiones: true,
  alDetectarError(diagnostico) {
    console.log(diagnostico.codigo, diagnostico.componente, diagnostico.nombreEstado, diagnostico.sugerencia);
  }
});

// 2. Dar identidad al estado y manejar errores por componente
class PanelDevops extends MitaElement {
  alMontar() {
    const estado = crearEstadoLocal({ database: undefined }, { nombre: 'devops:telemetria' });
    this.escucharEstado(estado, (st) => {
      // Si falla aquí, errorHub + alError() reciben componente="panel-devops" y nombreEstado="devops:telemetria"
      return st.database.engine;
    });
  }

  alError(err, fase, diagnostico) {
    this.innerHTML = `<output role="alert">⚠️ ${diagnostico.sugerencia}</output>`;
  }
}
```

## 4. Justificación Arquitectónica y Omisiones Conscientes (YAGNI)

- Se creó un módulo puro y liviano `src/core/errorHub.js` (`<= 230` líneas, `0` dependencias) exportado también como subpath tree-shakeable `mita-dom/errors`.
- Se evitó introducir clases EventEmitter pesadas o serializadores complejos: un `Set` de suscriptores + buffer FIFO configurable (`limiteHistorial: 50`) + evento nativo `window` (`mita:error`) logra **100% de visibilidad de errores (`TVE = 100%`)** y **0% de ruido de extensiones (`TRE = 0%`)**.

## 5. Pruebas Automáticas y Manuales

- **Suite automática:** `test/error-hub-y-extensiones.test.js` (4 pruebas cubriendo P0.1, P0.2 y P0.3).
- **Prueba manual rápida en navegador:**
  1. Abrir DevTools en una app con `mita-dom@2.10.0`.
  2. Registrar `window.addEventListener('mita:error', (e) => console.table([e.detail]))`.
  3. Disparar una mutación que lance excepción dentro de `this.escucharEstado(estado, ...)` y verificar que la tabla muestra `codigo: 'MITA_SIGNAL_ERROR'`, `componente`, `nombreEstado` y `sugerencia` en español.
  4. Verificar que errores de extensiones Chrome (`content-script-start.js`) ya no aparecen en `obtenerHistorialErroresMita()`.

## 6. Glosario Actualizado

Se añadieron `errorHub` (`configurarControlDeErroresMita`), `clasificarOrigenError`, `MITA_ERROR_EVENT` y `MitaElement.alError` en [GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md](../docs/aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md).


---

## Ampliación `v2.10.0` (2026-12-07) — Prioridades P1, P2 y P3.1–P3.2 Completadas Antes de Publicar

Además de **P0**, esta release `v2.10.0` incluye todas las piezas clave de **P1, P2 y P3** listas y probadas antes de publicar en NPM:

- **✅ P1.1 (`src/core/elementHelpers.js` + `MitaElement`):** `alEnviarFormulario`, `alHacerClic`, `escucharEventoDOM` y `ejecutarCada({ pausarCuandoPestanaOculta, detenerTrasFallosConsecutivos })` con auto-limpieza al desmontar.
- **✅ P1.2 (`src/core/render.js`):** `renderCondicional` / `mostrarSi` con selector CSS en `contenedor`, `claveDeRender` y Error Boundary local `siFalla`.
- **✅ P1.3 (`src/core/signals.js`):** `crearEstadoCalculado({ nombre, dependeDe, calcular })` (multi-signal, solo lectura) y validación declarativa `validar` en `Signal`.
- **✅ P1.4 (`src/core/httpClient.js` → `mita-dom/http`):** `crearClienteHttpMita` (check `Content-Type` JSON con `MITA_HTTP_HTML_INESPERADO`, deduplicación GET sin promesas huérfanas, circuit breaker offline, `resolverOrigenBase` Local↔VPS) y `crearConsultaReactiva` con `AbortController`.
- **✅ P2.1 (`src/core/router/ssrBridge.js`):** `crearNavegadorMita` (puente oficial SSR Express con `guardiaAntesDeNavegar` y `history.pushState` ANTES de reemplazar `<main>`).
- **✅ P2.2 (`src/core/adBlockGuard.js` → `mita-dom/audit` + `bin/mita.js`):** `auditarAntiAdBlocker`, `auditarCodigoAntiAdBlocker` y CLI `npx mita audit [directorio]` contra clases bloqueables por Kaspersky/uBlock.
- **✅ P2.3 (`mita-dom.d.ts`):** unificado como re-export directo de `./types/index` (1 sola fuente de verdad TypeScript).
- **✅ P3.1 (`src/core/renderLista.js`):** `renderizarLista` keyed en Light DOM preservando nodos y foco de `<input>`.
- **✅ P3.2 (`src/core/guiaErrorElement.js` → `mita-dom/guia-error`):** componente educativo `<mita-guia-error>` (0 `<div>`, tree-shakeable) conectado al `errorHub`.
- **🧪 6 suites nuevas:** `test/error-hub-y-extensiones.test.js`, `test/dx-verbosa-mita-element.test.js`, `test/http-client-resiliencia.test.js`, `test/router-modular-y-ssr-bridge.test.js`, `test/auditor-anti-adblocker.test.js` y `test/render-lista-keyed.test.js`.


---

## Ampliación Fullstack `v2.10.0` (2026-12-07) — ORM (`mita-dom/orm`), Node.js + Express 5 (`mita-dom/express`), Vite (`mita-dom/vite`) y Documentación Ordenada

- **✅ `mita-dom/orm` (`src/core/ormBridge.js`):** `crearRepositorioOrmMita`, `crearAdaptadorSequelizeMita` y `crearAdaptadorPrismaMita` con driver Memoria integrado (tests en 0 ms), anti Mass-Assignment (`camposPermitidos`), unicidad (`409 MITA_ORM_CONFLICT`), validación (`400 MITA_ORM_VALIDATION`) y paginación.
- **✅ `mita-dom/express` (`src/core/expressKit.js`):** `crearRouterCrudExpressMita`, `crearMiddlewareErroresExpressMita` y `crearHandlerPaginaHibridaExpressMita` (`/api/v1/page`).
- **✅ `mita-dom/vite` (`src/plugins/vite.js`):** `mitaVitePlugin` con inyección automática de alias (`@shared`, `@styles`, etc.), HMR para `.html?raw` y auditoría Anti-AdBlocker en `transform`.
- **✅ Documentación ordenada con 2 rutas separadas:**
  - `docs/INDEX_MAESTRO_DOCUMENTACION.md` (mapa ordenado)
  - `docs/aprende/GUIA_BREVE_KEYWORDS_MITA_DOM_2026-12-07.md` (qué hace cada keyword en 1 frase)
  - `docs/aprende/EJEMPLOS_Y_CASOS_DE_USO_POR_KEYWORD_2026-12-07.md` (ejemplos y casos de uso en ruta separada)
  - `docs/referencia/GUIA_COMPLETA_NODE_EXPRESS_ORM_Y_VITE_2026-12-07.md`
  - `docs/referencia/AUDITORIA_INTEGRAL_MITA_DOM_V2_10_2026-12-07.md`
- **🧪 Suite nueva:** `test/orm-express-vite.test.js` (`4/4 PASS`).

---

<!-- Fuente: changelogs/2026-11-29-v2.9.0.md -->
# 📝 Changelog v2.9.0 — 2026-11-29 (Data Router Maduro, SSR Request-Scoped, Streaming SSR Out-of-Order, Suspense/`<Await>` y Cookies/Sesiones HMAC)

- **Fecha de lanzamiento oficial:** `2026-11-29` (publicado LIVE en NPM y GitHub Release el `2026-11-30 23:15 hrs`)
- **Versión:** `v2.9.0` (SemVer **MINOR** — 100% retrocompatible con `v2.8.0`, `0` breaking changes, `0` dependencias externas)
- **Autor:** Victor Code (Bolivia) — `mita-dom`
- **GitHub Release:** https://github.com/moonhuntercode/mita-dom/releases/tag/v2.9.0
- **Tutorial Desde 0 (CLI + Web Components + Ciclo de Vida Legible):** [TUTORIAL_DESDE_CERO_CLI_WEB_COMPONENTS_Y_CICLO_DE_VIDA_2026-11-30.md](../docs/aprende/TUTORIAL_DESDE_CERO_CLI_WEB_COMPONENTS_Y_CICLO_DE_VIDA_2026-11-30.md)
- **Auditoría Completa y Brechas Restantes:** [AUDITORIA_ROUTER_SSR_STREAMING_SUSPENSE_Y_ECOSISTEMA_2026-11-29.md](../docs/referencia/AUDITORIA_ROUTER_SSR_STREAMING_SUSPENSE_Y_ECOSISTEMA_2026-11-29.md)
- **Guía Maestra (Anti-RSC, Glosario Dual, Hidratación, Rutas Protegidas 3 Capas, Express/Node y DevTools):** [GUIA_MAESTRA_RSC_HIDRATACION_ESTRATEGIAS_EXPRESS_Y_RUTAS_PROTEGIDAS_2026-11-29.md](../docs/referencia/GUIA_MAESTRA_RSC_HIDRATACION_ESTRATEGIAS_EXPRESS_Y_RUTAS_PROTEGIDAS_2026-11-29.md)
- **Guía Modular SSR 6 Niveles (Vite Manifest, SSE, WebSockets, Resumability, ISR, ETags, Gzip, File-Based Routing):** [GUIA_SSR_HIDRATACION_TIEMPO_REAL_INFRA_Y_VITE_6_NIVELES_2026-11-29.md](../docs/referencia/GUIA_SSR_HIDRATACION_TIEMPO_REAL_INFRA_Y_VITE_6_NIVELES_2026-11-29.md)

---

## 🕒 Bitácora de Seguimiento y Correcciones (`2026-11-30 23:25 hrs`)

- ✅ **Publicado en NPM:** `mita-dom@2.9.0` disponible públicamente (`npm view mita-dom version` → `2.9.0`).
- ✅ **Eliminados los 4 documentos incompletos (borradores WIP):** reescritos por completo `ECOSISTEMA_VITE.md`, `EJEMPLOS.md`, `ARQUITECTURA.md` y `DATOS_Y_APIS.md` + test automático anti-borradores en `test/docs-cobertura-api.test.js`.
- ✅ **Tutorial Desde 0 (`2026-11-30`):** guía completa para terminal/CLI (`npx mita`), Web Components desde cero, ciclo de vida explícito/verboso y checklist de tests automáticos y manuales.
- ✅ **Fix preventivo `bin/mita.js` y `LICENSE.md`:** normalizado `"bin": { "mita": "bin/mita.js" }` y eliminado `LICENSE.md` de `0B` (listo para `v2.9.1`).

---

## 📊 Resumen Ejecutivo: `v2.8.0` vs `v2.9.0`

| Capacidad | `v2.8.0` (`2026-11-24`) | `v2.9.0` (`2026-11-29`) |
| :--- | :--- | :--- |
| **Router** | `rutaActual` Signal + `<mita-router>` con match exacto | **`mita-dom/router`**: 3 modos (`memoria`/`navegador`/`hash`/`estatico`), rutas anidadas (`<mita-outlet>`), `:params`/`*`, `loader` paralelo + `AbortSignal`, `action` + revalidación, `crearFetcher()`, `middlewares`, `registrarBloqueador()`, `precargarRuta()`, `restaurarScroll()`, `ViewTransitions`, `crearStubRutas()` |
| **SSR Concurrente** | Singleton global (`globalThis.__SSR_CONTEXT__` y `estadoHeadGlobal`) | **`crearManejadorPeticionSSR()`** + **`crearHeadPorPeticion()`**: 100% Request-Scoped (`0` contaminación entre usuarios concurrentes), Resource Routes JSON, status `302`/`404`/`500` y `crearMiddlewareExpressSSR()` |
| **Streaming SSR** | ❌ No existía (espera bloqueante antes del primer byte) | **`renderizarStreamSSR()` + `diferirEnStream()`**: `ReadableStream<Uint8Array>` estándar con *out-of-order streaming* (`<template>` + `window.__mitaSwap`) y escape anti-XSS `window.__MITA_HYDRATION__` |
| **Suspense / `<Await>`** | ❌ Solo `@defer` por visibilidad | **`esperarDatos()` (`Await`) + `crearLimiteSuspense()`**: coordina 1 o `N` promesas con `fallback`, `umbralMs` anti-parpadeo, Error Boundary local y `cancelar()` |
| **Cookies & Sesiones** | Manual | **`crearCookie()` (HMAC-SHA256 + rotación de secretos)**, `crearAlmacenSesionCookie()`, `crearAlmacenSesionMemoria()` (con `flash`) |
| **Rutas Protegidas (3 Capas)** | Guard único manual | **`crearGuardiaTresCapas()`** (Middleware HTTP + Pathless Route Guard + Server Function Guard) + **`validarSiguienteRutaSegura()` (`safeNext`)** anti-Open-Redirect |
| **Hidratación Universal** | Manual | **`hidratarConsultaUnaVez()`** ("Queries Render Once", `0` doble fetch) + **`hidratarSegunEstrategia()`** (`CSR`/`SSR`/`SSG`/`HYBRID` Islands) |
| **Navigation API + DevTools** | Separados / solo consola | `window.navigation` integrado en `crearRouterNavegador()` + Web Component **`<mita-devtools>`** (`mita-dom/devtools-panel`) |
| **SSR Pro 6 Niveles (`mita-dom/ssr-pro`)** | No existía | `detectarDesajusteHidratacion`, `resolverManifiestoVite`, `generarLinksPrefetch`, `crearRespuestaSSE`/`crearClienteSSE`, `crearClienteWebSocket`, `definirComponenteServidor`, Resumability, `crearCacheLRU`/`crearCacheISR` (Redis-ready), `aplicarETagAResponse` (`304`), `comprimirRespuestaHTTP` (`gzip`), `construirRutasDesdeMapaArchivos` |
| **Vue 3 DX + TS/Alias Vite (`mita-dom/vue-dx`)** | Sin helpers Vue / tipos solo en `.` | `computado`, `observar`, `observarEfecto`, `definirProps`, `definirEmits`, `proveer`/`inyectar`, `vincularModelo` (`v-model`), `crearAliasViteMita`, `generarJsConfigAlias` + `types` en **los 13 Subpath Exports** + `AUTO_INDICE_KEYWORDS.json` |
| **Subpath Exports** | 8 subpaths | **13 Subpath Exports con tipos TS/JS** (`+ /router`, `+ /streaming`, `+ /ssr-pro`, `+ /vue-dx`, `+ /devtools-panel`) |

---

## 🔄 Cambios Detallados con Ejemplos **Antes vs Después**

### 1. 🧭 Data Router Maduro con Rutas Anidadas, `loader`, `action`, `fetcher` y Bloqueador (`mita-dom/router`)

#### ❌ Antes (`v2.8.0`)
```js
import { rutaActual, navegarA } from 'mita-dom';

// Solo había un Signal con el pathname; cada vista hacía su propio fetch, parseo de :id y manejo de errores
rutaActual.suscribir(async (ruta) => {
  if (ruta.startsWith('/empleos/')) {
    const id = ruta.split('/')[2];
    const datos = await fetch(`/api/empleos/${id}`).then((r) => r.json());
    document.querySelector('#app').innerHTML = `<h1>${datos.titulo}</h1>`;
  }
});
```

#### ✅ Después (`v2.9.0`)
```js
import {
  crearRouterNavegador,
  montarRouterEnContenedor,
  redirigir,
  crearErrorDeRuta
} from 'mita-dom/router';

const router = crearRouterNavegador(
  [
    {
      id: 'root',
      path: '/',
      render: () => '<main><header>MitaJobs</header><mita-outlet></mita-outlet></main>',
      children: [
        {
          id: 'empleo-detalle',
          path: 'empleos/:id',
          middlewares: [
            ({ contexto }) => {
              contexto.set('inicioMs', Date.now());
            }
          ],
          loader: async ({ params, signal }) => {
            const res = await fetch(`/api/v2/empleos/${params.id}`, { signal });
            if (res.status === 404) throw crearErrorDeRuta(404, 'Empleo no encontrado');
            return res.json();
          },
          action: async ({ formData }) => {
            if (!formData?.cvUrl) return { error: 'Adjunta tu CV' };
            return redirigir('/postulacion-exitosa');
          },
          render: ({ datos, params }) => `<article><h1>${datos.titulo} (#${params.id})</h1></article>`,
          errorBoundary: ({ error }) => `<section role="alert"><h2>${error.status}</h2><p>${error.statusText}</p></section>`
        }
      ]
    }
  ],
  { viewTransition: true, restaurarScrollAuto: true }
);

montarRouterEnContenedor(router, document.querySelector('#app'));
await router.iniciar();

// Fetcher sin cambiar URL (likes, favoritos, badges)
const fetcher = router.crearFetcher();
await fetcher.enviar('/api/favoritos', { metodo: 'POST', datos: { id: '42' } });

// Bloquear salida si hay formulario sin guardar
const quitarBloqueo = router.registrarBloqueador(() => formularioSucio.get());
```

---

### 2. 🌊 Streaming SSR Real (`ReadableStream` Out-of-Order) + Request-Scoped Express 5 (`mita-dom/streaming`)

#### ❌ Antes (`v2.8.0`)
```js
import { renderizarVistaUniversal } from 'mita-dom/ssr';

// Esperaba a que TODAS las consultas SQL terminaran antes de enviar el primer byte
// y compartía estado global en globalThis.__SSR_CONTEXT__
const { htmlDocumento } = await renderizarVistaUniversal(VistaEmpleos, { url: req.url, modo: 'ssr' });
res.send(htmlDocumento);
```

#### ✅ Después (`v2.9.0`)
```js
import {
  crearManejadorPeticionSSR,
  crearMiddlewareExpressSSR,
  diferirEnStream
} from 'mita-dom/streaming';

const manejador = crearManejadorPeticionSSR({
  streaming: true,
  rutas: [
    {
      id: 'empleo',
      path: '/empleos/:id',
      meta: ({ params }) => ({ title: `Empleo #${params.id} — Bolivia` }),
      loader: async ({ params }) => ({
        titulo: `Frontend MitaDOM #${params.id}`,
        // Promesa lenta NO bloquea el primer byte (TTFB instantáneo)
        similaresPromesa: consultarEmpleosSimilaresMySQL(params.id)
      }),
      render: ({ datos, diferir }) => `
        <main>
          <h1>${datos.titulo}</h1>
          ${diferir(
            diferirEnStream(datos.similaresPromesa, {
              id: 'similares',
              fallback: '<p aria-busy="true">Buscando empleos similares...</p>',
              renderizar: (lista) => `<ul>${lista.map((e) => `<li>${e.titulo}</li>`).join('')}</ul>`,
              enError: (err) => `<p role="alert">No se pudieron cargar similares: ${err.message}</p>`
            })
          )}
        </main>
      `
    },
    // Resource Route JSON (sin `render` -> responde application/json automáticamente)
    {
      id: 'api-salud',
      path: '/api/health',
      loader: () => ({ ok: true, streaming: true })
    }
  ]
});

// En Express 5 (food-show-1) o Cloudflare Workers / Deno / Bun:
app.use(crearMiddlewareExpressSSR(manejador));
```

---

### 3. ⏳ Suspense y `<Await>` en Light DOM (`esperarDatos` + `crearLimiteSuspense`)

```js
import { esperarDatos, crearLimiteSuspense } from 'mita-dom/streaming';

// Await individual con anti-parpadeo (umbralMs) y Error Boundary
const { cancelar } = esperarDatos({
  promesa: fetch('/api/perfil').then((r) => r.json()),
  contenedor: document.querySelector('#perfil-slot'),
  umbralMs: 120,
  fallback: '<p aria-busy="true">Cargando perfil...</p>',
  mostrar: (u) => `<article><h2>${u.nombre}</h2></article>`,
  enError: (err) => `<p role="alert">Error: ${err.message}</p>`
});

// Frontera Suspense coordinada para múltiples promesas en paralelo
const suspense = crearLimiteSuspense({
  contenedor: document.querySelector('#dashboard-slot'),
  fallback: '<section aria-busy="true">Cargando métricas...</section>'
});
suspense.ejecutar(
  { ventas: fetchVentas(), usuarios: fetchUsuarios() },
  ({ ventas, usuarios }) => `<section><p>Ventas: ${ventas.total}</p><p>Usuarios: ${usuarios.total}</p></section>`
);
```

---

### 4. 🍪 Cookies y Sesiones Firmadas con HMAC-SHA256 + Testing Stub (`crearStubRutas`)

```js
import { crearCookie, crearAlmacenSesionCookie, crearStubRutas } from 'mita-dom/router';

// Cookie firmada con rotación de claves (Web Crypto API)
const cookieSesion = crearCookie('__mita_session', {
  httpOnly: true,
  sameSite: 'Lax',
  secrets: ['clave-actual-2026', 'clave-anterior-2025']
});
const storage = crearAlmacenSesionCookie({ cookie: cookieSesion });
const sesion = await storage.obtenerSesion(request.headers.get('cookie'));
sesion.set('usuarioId', 'usr_42');
const setCookieHeader = await storage.confirmarSesion(sesion);

// Testing aislado de rutas sin navegador (createRoutesStub)
const stub = crearStubRutas([{ id: 'home', path: '/', loader: () => ({ msg: 'OK' }), render: ({ datos }) => `<p>${datos.msg}</p>` }]);
const { desmontar } = await stub.montarEn(document.body);
desmontar();
```

---

<!-- Fuente: changelogs/2026-11-24-v2.8.0.md -->
# 📝 Changelog v2.8.0 — 2026-11-24 (Ciclo de Vida Completo, Solid 2.0 Async Graph, `sinRastrear`, Subpath Exports y Laboratorios v2.8)

- **Fecha de lanzamiento oficial:** `2026-11-24`
- **Versión:** `v2.8.0` (SemVer **MINOR** — 100% retrocompatible con `v2.7.0`, `0` breaking changes)
- **Autor:** Victor Code (Bolivia) — `mita-dom`
- **Informe Técnico Complementario:** [INFORME_TECNICO_V2.8.0_2026-11-24.md](../docs/referencia/INFORME_TECNICO_V2.8.0_2026-11-24.md)
- **Laboratorio Interactivo:** `/laboratorio` (Lecciones **16** y **17** en vivo)

---

## 📊 Resumen Ejecutivo: `v2.7.0` vs `v2.8.0`

| Capacidad | `v2.7.0` (`2026-11-22`) | `v2.8.0` (`2026-11-24`) |
| :--- | :--- | :--- |
| **Ciclo de Vida `MitaElement`** | `render()` + `disconnectedCallback()` manual | Flujo completo garantizado: `alCrear()` → `alAntesDeRenderizar()` → `render()` (Error Boundary) → `alMontar()` → `alCambiarProp()` → `alActualizar()` → auto-limpieza + `alDesmontar()` + `obtenerCicloDeVida()` |
| **Reactividad Asíncrona** | `crearFetcherConCacheYEstados` (manual) | **Solid 2.0 Async Graph**: `crearMemoAsincrono()` (auto-cancela *race conditions* con `AbortSignal` + `LONG_HOLD`) + `crearEstadoVinculado()` (Angular 20 `linkedSignal`) |
| **Mutaciones y Streaming** | Server Actions simples | `crearEstadoOptimistaConRollback()` (React 19) + `crearFuncionServidor()` + `crearFuncionServidorEnVivo()` (`live()` `async function*` / SSE) |
| **Control de Rastreo y Logs** | Consola siempre verbosa en tests/CI | `sinRastrear(fn)` (`untrack`) contra bucles infinitos + **consola silenciosa por defecto** en `VITEST`/`CI`/`production` (`{ debug: true }` opcional) |
| **Estrategias de Render** | Configuración por objeto | Cambio en **1 línea**: `definirEstrategiaRenderRuta()` y `cambiarEstrategiaRender()` (`CSR`/`SSR`/`SSG`/`HYBRID`/`RESUMABLE`) |
| **Imports Granulares** | Solo entrada monolítica `'mita-dom'` | **8 Subpath Exports**: `mita-dom/signals`, `mita-dom/async`, `mita-dom/rust`, `mita-dom/ssr`, `mita-dom/props`, `mita-dom/element`, `mita-dom/ui`, `mita-dom/devtools` |
| **DX para Agentes IA** | Documentación humana únicamente | `emitirDiagnosticoAgente()` + `skills/reactivity-diagnostics/SKILL.md` empaquetada en NPM |
| **Build & Testing Ecosistema** | Terser + Legacy (`4.1s`, warnings) | Vite 8 Oxc nativo (`448ms`), Rolldown `codeSplitting` (`< 71 kB`), Vitest 5 `vmThreads`, `0` warnings |

---

## 🔄 Cambios Detallados con Ejemplos **Antes vs Después**

### 1. 🧬 Ciclo de Vida Unificado en `MitaElement` (`alCrear`, `render`, `alMontar`, `alCambiarProp`, `alDesmontar`)

Se unificó el ciclo de vida oficial para evitar dobles renders manuales y fugas de memoria. Además se agregaron `this.vincularTexto()`, `this.solicitarActualizacion(motivo)` y `this.obtenerCicloDeVida()`.

#### ❌ Antes (`v2.7.0`)
```js
import { MitaElement, crearEstadoLocal, vincularTexto } from 'mita-dom';

export class MiContador extends MitaElement {
  constructor() {
    super();
    this._limpiezas = [];
  }

  connectedCallback() {
    super.connectedCallback();
    this.contador = crearEstadoLocal(0);
    this.innerHTML = '<button class="btn">0</button>';
    const stop = vincularTexto(this.contador, this.querySelector('.btn'), (n) => `Clics: ${n}`);
    this._limpiezas.push(stop);
  }

  disconnectedCallback() {
    this._limpiezas.forEach((fn) => fn());
    this.contador.destroy();
  }
}
```

#### ✅ Después (`v2.8.0`)
```js
import { MitaElement, crearEstadoLocal } from 'mita-dom';

export class MiContador extends MitaElement {
  static get observedAttributes() {
    return ['color-acento'];
  }

  // 1. Antes del DOM: inicializa Signals
  alCrear() {
    this.contador = crearEstadoLocal(0);
  }

  // 2. Pinta Light DOM una sola vez (protegido por Error Boundary automático)
  render() {
    this.innerHTML = '<button type="button" class="btn">0</button>';
  }

  // 3. DOM garantizado: enlaza texto y eventos con limpieza automática al desmontar
  alMontar() {
    this.vincularTexto(this.contador, '.btn', (n) => `Clics: ${n}`);

    const btn = this.querySelector('.btn');
    const alClick = () => this.contador.set(this.contador.get() + 1);
    btn?.addEventListener('click', alClick);
    this.registrarLimpieza(() => btn?.removeEventListener('click', alClick));
  }

  // 4. Reacción granular a atributos observados en camelCase
  alCambiarProp(prop, _antes, valorNuevo) {
    if (prop === 'colorAcento') {
      this.querySelector('.btn')?.style.setProperty('border-color', valorNuevo);
    }
  }

  // 5. Inspección instantánea de salud del ciclo de vida
  inspeccionar() {
    return this.obtenerCicloDeVida();
    // => { etiqueta: 'mi-contador', fase: 'montado', montado: true, renderizado: true, limpiezasPendientes: 2 }
  }

  // 6. Limpieza adicional opcional (todas las suscripciones registradas ya fueron liberadas)
  alDesmontar() {
    this.contador.destroy();
  }
}
```

---

### 2. ⚡ Solid 2.0 Async Graph (`crearMemoAsincrono`) + Angular 20 `linkedSignal` (`crearEstadoVinculado`)

Permite escribir cascadas asíncronas declarativas sin condiciones de carrera (*race conditions*), manteniendo el valor anterior (*stale*) mientras carga el nuevo y reiniciando selecciones hijas automáticamente cuando cambia el padre.

#### ❌ Antes (`v2.7.0`)
```js
let abortCtrl = null;
departamento.suscribir(async (dep) => {
  if (abortCtrl) abortCtrl.abort();
  abortCtrl = new AbortController();
  try {
    const res = await fetch(`/api/ciudades?dep=${dep}`, { signal: abortCtrl.signal });
    const lista = await res.json();
    ciudades.set(lista);
    ciudadActiva.set(lista[0] || '');
  } catch (err) {
    if (err.name !== 'AbortError') console.error(err);
  }
});
```

#### ✅ Después (`v2.8.0`)
```js
import { crearEstadoLocal } from 'mita-dom/signals';
import { crearMemoAsincrono, crearEstadoVinculado } from 'mita-dom/async';

const departamento = crearEstadoLocal('Santa Cruz');

// Cancela automáticamente requests viejos con AbortSignal y detecta LONG_HOLD
const ciudades = crearMemoAsincrono(
  async (signalAbort) => {
    const dep = departamento.get();
    const res = await fetch(`/api/ciudades?dep=${encodeURIComponent(dep)}`, { signal: signalAbort });
    return res.json();
  },
  { valorInicial: [], umbralEsperaProlongadaMs: 2500, nombre: 'ciudades:bolivia' }
);

// linkedSignal: seleccionable por el usuario, se resetea solo si cambia la lista padre
const ciudadActiva = crearEstadoVinculado(
  () => ciudades.estado.get().valor || [],
  (lista) => lista[0] || ''
);
```

---

### 3. 📡 Optimistic Rollback (React 19) + Live Server Functions (`async function*` / SSE)

Mutaciones instantáneas con reversión garantizada si el backend falla, y streams reactivos en tiempo real directos a Signals.

#### ❌ Antes (`v2.7.0`)
```js
const anterior = likes.get();
likes.set(anterior + 1);
try {
  const confirmado = await apiGuardarLike();
  likes.set(confirmado);
} catch (err) {
  likes.set(anterior); // Rollback manual repetido en cada botón
}
```

#### ✅ Después (`v2.8.0`)
```js
import {
  crearEstadoOptimistaConRollback,
  crearFuncionServidor,
  crearFuncionServidorEnVivo
} from 'mita-dom/async';

// 1. Optimistic UI + Rollback automático en caso de error de red/SQL
const likes = crearEstadoOptimistaConRollback(25);
await likes.aplicarConServidor(likes.valor() + 1, () => apiGuardarLike());

// 2. Server Function RPC con metadatos de servidor
const guardarPedido = crearFuncionServidor('pedidos/crear', async (payload) => {
  return { ok: true, id: Date.now(), ...payload };
});

// 3. Live Stream (async function* / SSE conectado a Signal)
const pedidosEnVivo = crearFuncionServidorEnVivo('cocina/pedidos', async function* () {
  yield '🧾 Pedido #208 recibido';
  yield '🔥 En parrilla (Keperí)';
  yield '✅ Listo para entregar';
});
await pedidosEnVivo.iniciar();
```

---

### 4. 🙈 `sinRastrear(fn)` (`untrack`) y Consola Silenciosa en Tests / Producción

Evita suscripciones accidentales dentro de `crearEfecto()` y mantiene las salidas de Vitest / CI / Producción 100% limpias sin truncamiento de logs.

#### ❌ Antes (`v2.7.0`)
```js
// Riesgo de bucle infinito si un efecto lee y muta el mismo Signal o lee un contador auxiliar
crearEfecto(() => {
  const total = filtro.get();
  const auditoria = contadorAuditoria.get(); // ❌ Suscribe el efecto también a contadorAuditoria
  contadorAuditoria.set(auditoria + 1);      // 💥 Auto-disparo / ruido en consola
});
```

#### ✅ Después (`v2.8.0`)
```js
import { crearEstadoLocal, crearEfecto, sinRastrear } from 'mita-dom/signals';

const filtro = crearEstadoLocal('remoto');
const contadorAuditoria = crearEstadoLocal(0);

// Solo se ejecuta cuando cambia `filtro`; leer/mutar `contadorAuditoria` NO dispara el efecto
const detener = crearEfecto(() => {
  const valorFiltro = filtro.get();
  sinRastrear(() => {
    contadorAuditoria.set(contadorAuditoria.get() + 1);
  });
  console.debug('Filtro aplicado:', valorFiltro);
});

// Consola silenciosa por defecto en VITEST/CI/production; activa trazas solo cuando las pidas:
const estadoConTraza = crearEstadoLocal(0, { debug: true });
```

---

### 5. 🌐 Cambio de Estrategia de Render en 1 Línea (`CSR` / `SSR` / `SSG` / `HYBRID` / `RESUMABLE`)

#### ❌ Antes (`v2.7.0`)
```js
// Requería crear e instanciar manualmente un controlador completo por ruta y reconfigurarlo
```

#### ✅ Después (`v2.8.0`)
```js
import { definirEstrategiaRenderRuta, cambiarEstrategiaRender } from 'mita-dom/async';

// Declaración inicial (1 línea)
definirEstrategiaRenderRuta('/empleos', 'SSR', { cacheSegundos: 60 });

// Cambio en caliente o por entorno (CSR | SSR | SSG | HYBRID | RESUMABLE)
const resultado = cambiarEstrategiaRender('/empleos', 'RESUMABLE', { cacheSegundos: 120 });
// resultado.detalles.servidorExpress => instrucciones listas para Express 5
```

---

### 6. 📦 Subpath Exports Granulares (Mejor Tree-Shaking y Organización)

#### ❌ Antes (`v2.7.0`)
```js
// Todo pasaba por el barril raíz:
import { crearEstadoLocal, crearEfecto } from 'mita-dom';
```

#### ✅ Después (`v2.8.0` — compatible con ambos estilos)
```js
import { crearEstadoLocal, crearEfecto, sinRastrear } from 'mita-dom/signals';
import { crearMemoAsincrono, crearEstadoVinculado, cambiarEstrategiaRender } from 'mita-dom/async';
import { MitaElement } from 'mita-dom/element';
import { crearEstadoReactivoInmutable, crearAmbitoConLimpiezaAutomatica } from 'mita-dom/rust';
import { renderizarVistaUniversal, MitaMeta } from 'mita-dom/ssr';
import { pasarPropsAElemento, leerPropsDeElemento } from 'mita-dom/props';
import { crearControladorPaginacion, crearFormularioReactivoConSignals } from 'mita-dom/ui';
import { ejecutarConsejeroMitaDoc, calcularRecomendacionSemVer } from 'mita-dom/devtools';
```

---

### 7. 🤖 Built to Be Written by Agents (`emitirDiagnosticoAgente` + `SKILL.md`)

```js
import { emitirDiagnosticoAgente } from 'mita-dom/async';

const diag = emitirDiagnosticoAgente('MITA_LECTURA_SIN_RASTREO', {
  origen: '<mi-tarjeta> -> render()',
  silencioso: true
});
// => { codigo: 'MITA_LECTURA_SIN_RASTREO', solucion: '...', guiaAgente: 'skills/reactivity-diagnostics/SKILL.md' }
```

---

## 🧪 Verificación QA Real (`2026-11-24`)

- **`mita-dom@2.8.0`**: `69/69` tests en verde (`11` suites), `0` errores ESLint, `0` errores Stylelint, `npm pack --dry-run` limpio (`skills/`, `bin/`, `types/`, `dist/`).
- **`docs-mita-dom` (`example-mita-spa-01-js@2.8.0`)**: `17` laboratorios interactivos vivos, Vite 8 Oxc build `< 500ms`, Rolldown `codeSplitting` (`index.js` `< 75 kB`), `0` warnings de bundle, `0` warnings de Vitest `vmThreads`, `npm run test:vercel` 100% paridad NPM.

---

<!-- Fuente: changelogs/2026-11-22-v2.7.0.md -->
# 📝 Changelog v2.7.0 — 2026-11-22 (Claridad, Estado Compartido y Auto-Limpieza)

- **Fecha de lanzamiento:** `2026-11-22`
- **Autor:** Victor Code (Bolivia) — `mita-dom`
- **Enfoque:** Hacer que crear estados, compartir datos entre varios componentes y renderizar UI condicional sea **explícito, legible, libre de memory leaks y fácil de aprender** (aunque sea ligeramente más verboso cuando aporta claridad).

---

## 📊 Resumen Comparativo: Antes (`v2.6.0`) vs Ahora (`v2.7.0`)

| Necesidad | Antes (`v2.6.0`) | Ahora (`v2.7.0`) |
| --- | --- | --- |
| Reaccionar a varios Signals a la vez | Múltiples `.suscribir()` manuales + desuscribir uno por uno | `const detener = crearEfecto(() => { ... })` con auto-rastreo |
| Compartir datos entre 2+ componentes | Exportar variables sueltas o pasar props / imports circulares | `crearEstadoCompartido('nombre', valor, { persistirLocal, descripcion, reglas })` + `obtenerEstadoCompartido('nombre')` |
| Auditar estados locales en Admin | No existía inventario central | `listarEstadosCompartidos()` retorna nombre, reglas, clave `localStorage` y suscriptores |
| Estado calculado fluido | `new SignalDerivado(sig, fn)` (y `.derivar()` faltaba en runtime) | `const total = items.derivar((arr) => ...)` |
| Cancelar una suscripción | Guardar referencia a la función para `desuscribir(fn)` | `const salir = sig.suscribir(cb); salir();` |
| Render condicional legible | 5 parámetros posicionales difíciles de recordar | `renderCondicional({ estado, contenedor, cuando, mostrar, sino })` + cleanup |
| Cambiar solo texto sin XSS | `sig.suscribir((v) => { nodo.textContent = v; })` | `vincularTexto(sig, nodo, (v) => ...)` |
| Limpieza en Web Components | Escribir `disconnectedCallback()` repetitivo en cada clase | `this.escucharEstado()`, `this.mostrarSi()`, `this.registrarLimpieza()` (auto-limpieza) |

---

## ✨ Detalle de Mejoras con Ejemplos (Antes vs Después)

### 1. `crearEfecto(fn)` — Auto-rastreo de dependencias + función `detener()`

Cualquier `signal.get()` ejecutado dentro de `crearEfecto()` se suscribe automáticamente. Al invocar `detener()`, se liberan todas las suscripciones sin fugas de memoria.

```js
// ❌ ANTES (v2.6.0): suscripción manual duplicada por cada Signal
const recalcular = () => {
  totalEl.textContent = `Bs. ${precio.get() * cantidad.get()}`;
};
precio.suscribir(recalcular);
cantidad.suscribir(recalcular);
// Y luego debías recordar desuscribir ambos manualmente:
precio.desuscribir(recalcular);
cantidad.desuscribir(recalcular);

// ✅ AHORA (v2.7.0): 1 solo efecto limpio con limpieza automática
import { crearEstadoLocal, crearEfecto } from 'mita-dom';

const precio = crearEstadoLocal(35);
const cantidad = crearEstadoLocal(2);

const detener = crearEfecto(() => {
  totalEl.textContent = `Bs. ${precio.get() * cantidad.get()}`;
});

cantidad.set(4); // Re-ejecuta automáticamente -> "Bs. 140"
detener();       // Libera ambos Signals de una sola vez
```

---

### 2. Estados Compartidos entre 2 o más Componentes (`crearEstadoCompartido` / `obtenerEstadoCompartido` / `listarEstadosCompartidos` / `eliminarEstadoCompartido`)

Resuelve el patrón más común en aplicaciones reales (por ejemplo: un **Panel de Administración** controlando un **Tablón de Anuncios de Empleo** y un **Componente de KPIs**).

```js
// Paso 1: Definir el estado compartido (ej: src/store/empleosStore.js)
import { crearEstadoCompartido } from 'mita-dom';

export const configEmpleos = crearEstadoCompartido(
  'empleos:configuracion',
  {
    habilitado: true,
    requiereLogin: false,
    terminosCondiciones: 'Oferta laboral real según normativa boliviana.'
  },
  {
    persistirLocal: true, // Guarda en localStorage["mita_estado_empleos:configuracion"]
    descripcion: 'Controla visibilidad, términos y reglas del módulo de empleos.',
    reglas: 'Lectura pública; modificación exclusiva del rol ADMIN.'
  }
);

// Paso 2: Componente A (Admin) muta el estado compartido sin importar referencias internas
import { obtenerEstadoCompartido } from 'mita-dom';

const cfgAdmin = obtenerEstadoCompartido('empleos:configuracion');
cfgAdmin.patch({ habilitado: false });

// Paso 3: Componente B (Tablón Público) reacciona instantáneamente
const cfgPublico = obtenerEstadoCompartido('empleos:configuracion');
const salir = cfgPublico.suscribir((estado) => {
  console.log('¿Módulo habilitado?:', estado.habilitado);
});

// Paso 4: Auditoría en vivo desde la sección de Administración
import { listarEstadosCompartidos } from 'mita-dom';
console.table(listarEstadosCompartidos());
```

---

### 3. `Signal.prototype.derivar(fn)` — Estados Calculados de Solo Lectura

Método fluido implementado directamente en `Signal` (antes declarado en tipos pero ausente en runtime).

```js
import { crearEstadoLocal } from 'mita-dom';

const anuncios = crearEstadoLocal([
  { id: 1, titulo: 'Cocinero', estado: 'activo' },
  { id: 2, titulo: 'Mesero', estado: 'pausado' }
]);

// Se recalcula SOLO cuando cambia `anuncios` y bloquea mutaciones manuales (.set() lanza Error)
const totalActivos = anuncios.derivar(
  (lista) => lista.filter((item) => item.estado === 'activo').length
);

console.log(totalActivos.get()); // 1
anuncios.set([...anuncios.get(), { id: 3, titulo: 'Cajero', estado: 'activo' }]);
console.log(totalActivos.get()); // 2
```

---

### 4. `Signal.prototype.suscribir(callback)` ahora retorna `desuscribir()`

```js
// ❌ ANTES
const onCambio = (val) => console.log(val);
miSignal.suscribir(onCambio);
miSignal.desuscribir(onCambio);

// ✅ AHORA
const desuscribir = miSignal.suscribir((val) => console.log(val));
desuscribir(); // Limpieza directa en una línea
```

---

### 5. `renderCondicional` Declarativo + Limpieza (`detener()`)

Monta y destruye nodos reales del DOM (sin `display: none`) cuando cambia la evaluación booleana. Mantiene 100% compatibilidad con la firma posicional de 5 argumentos.

```js
// ❌ ANTES (5 argumentos posicionales difíciles de leer)
renderCondicional(configEmpleos, nodo, (c) => c.habilitado, () => `<form>...</form>`, () => `<p>Pausado</p>`);

// ✅ AHORA (Objeto declarativo legible + recibe `state` + retorna función de limpieza)
import { renderCondicional } from 'mita-dom';

const detener = renderCondicional({
  estado: configEmpleos,
  contenedor: this.querySelector('#zona-formulario'),
  cuando: (cfg) => cfg.habilitado === true,
  mostrar: (cfg) => `<form><p>${cfg.terminosCondiciones}</p><button>Publicar</button></form>`,
  sino: () => `<p>Módulo desactivado temporalmente por administración.</p>`,
  siempreActualizar: false // opcional: poner true si quieres re-renderizar al cambiar texto dentro del mismo estado booleano
});
```

---

### 6. `vincularTexto(signal, nodo, formateador)` — Granular Light DOM Seguro

Actualiza únicamente `textContent` preservando exactamente el mismo nodo en memoria y eliminando riesgo XSS.

```js
import { crearEstadoLocal, vincularTexto } from 'mita-dom';

const visitas = crearEstadoLocal(0);
const detenerTexto = vincularTexto(
  visitas,
  document.querySelector('#contador-visitas'),
  (n) => `Visitas registradas: ${n}`
);

visitas.set(15); // Muta SOLO el TextNode -> "Visitas registradas: 15"
detenerTexto();
```

---

### 7. `MitaElement`: `registrarLimpieza()`, `escucharEstado()` y `mostrarSi()`

Evita fugas de memoria por diseño: todo lo registrado con estos métodos se desuscribe automáticamente en `disconnectedCallback()`.

```js
import { MitaElement, obtenerEstadoCompartido } from 'mita-dom';

export class PanelAnuncios extends MitaElement {
  alMontar() {
    const config = obtenerEstadoCompartido('empleos:configuracion');
    this.innerHTML = `<section id="zona-anuncios"></section>`;

    // Auto-desuscrito al salir del DOM (0 boilerplate en alDesmontar)
    this.mostrarSi({
      estado: config,
      contenedor: this.querySelector('#zona-anuncios'),
      cuando: (cfg) => cfg.habilitado,
      mostrar: () => `<form id="form-empleo">Formulario Activo</form>`,
      sino: () => `<p>Módulo pausado por Admin.</p>`
    });
  }
}
```

---

## 🐛 Correcciones Técnicas Críticas

- **Prevención de bucle infinito en `Signal.notificar()`:** al recorrer suscriptores sobre `Array.from(this.suscriptores)` en lugar de iterar directamente el `Set`, se elimina el loop infinito de JavaScript cuando `crearEfecto()` limpia y vuelve a registrar dependencias dentro de una notificación.
- **Sincronización de tipos TypeScript (`types/index.d.ts`):** actualizadas todas las firmas de `Signal`, `SignalDerivado`, `crearEfecto`, estados compartidos, `renderCondicional`, `vincularTexto` y `MitaElement`.

---

## 📚 Documentación Relacionada

- Informe completo con fecha de hoy: `docs/referencia/INFORME_ESTADOS_Y_SIGNALS_2026-11-22.md`
- Tutorial Maestro, Checklist, Casos de Uso y Seguimiento: `docs/referencia/TUTORIAL_MAESTRO_CHECKLIST_Y_SEGUIMIENTO_2026-11-22.md`
- Bitácora de Errores y Aprendizaje del Sistema: `docs/referencia/BITACORA_ERRORES_Y_APRENDIZAJE_2026-11-22.md`
- Guía de CLI `npx mita` y Rust Memory Guard: `docs/referencia/GUIA_CLI_Y_RUST_MEMORY_GUARD_2026-11-22.md`
- Guía de SSR, SSG, Hybrid, Auth FormBuilder y Cookies: `docs/referencia/GUIA_RENDER_SSR_SSG_AUTH_Y_COOKIES_2026-11-22.md`
- Referencia auto-generada desde el código fuente: `docs/referencia/AUTO_API_REFERENCIA.md`
- Suites de pruebas de esta versión: `test/signals-v27.test.js`, `test/chat-y-filtros.test.js`, `test/ssr-auth-cookies.test.js`, `test/rust-guard-y-cli.test.js`

---

### 8. Protección de Memoria Estilo Rust (`rustGuard.js`) + Sintaxis Verbosa Ultra-Clara

- **`crearEstadoReactivoInmutable` + `leerEstadoInmutable` (`&T`) + `mutarEstadoConHistorial` (`&mut T`)**: congela instantáneas con `Object.freeze` recursivo para bloquear mutaciones directas accidentales y guarda historial auditable con motivo de cambio.
- **`crearAmbitoConLimpiezaAutomatica` (RAII `Drop`)**: agrupa suscripciones, efectos, listeners DOM e intervalos y los destruye con `.liberarMemoriaCompleta()`, bloqueando *Use-After-Free*.
- **`simularComandoCliMita` + `bin/mita.js`**: generador de componentes, stores, páginas universales y diagnóstico `npx mita doctor`.
- **`crearGestorConsentimiento` Auto-Administrable**: incluye `actualizarTerminosYPoliticas()`, `exportarSnapshotNube()` e `importarSnapshotNube()`.

---

### 9. Estrategias Universales de Renderizado (`ssr.js`) + Auth `FormBuilder` (`formBuilder.js`)

- **`renderizarVistaUniversal()` + `MitaMeta`**: soporte unificado para estrategias `CSR`, `SSR`, `SSG` e `Hybrid` con Islas (`mita-client="only"` / `mita-server="only"`) e hidratación selectiva.
- **`crearFormularioAuth()` + `crearControlSpam()`**: formularios accesibles con validación por campo, bloqueo anti-spam con cooldown, detección de enlaces/duplicados y filtro de palabras prohibidas.

---

### 10. UI Paginación, Data Fetching, Chat Gate (3s) y Moderación (`uiModeracionYComunidad.js`)

- **`crearPaginadorReactivo()` + `crearRecursoPaginado()`**: paginación declarativa con caché LRU y prefetch inteligente para minimizar lecturas innecesarias a base de datos.
- **`crearGestorComunidadYModeracion()`**: usuarios invitados sin registro previo, huella persistente local, modal de aceptación de normas para entrar a chat/grupos con cuenta regresiva de 3 segundos, prohibición case-insensitive de anuncios con palabras clave (como `"DC"` / `"dc"`), baneo individual y cola de aprobación manual ON/OFF.

---

### 11. Framework Opinionado: Props Reactivas, `@defer` y Signal Forms (`propsYDefer.js`)

- **`pasarPropsAElemento()` / `leerPropsDeElemento()` + `obtenerUrlImagenCientifico()`**: paso de objetos complejos (inspirado en `react.dev/learn/passing-props-to-a-component`) sobre Light DOM nativo.
- **`renderizarVistaDiferida()` (`@defer`) y `crearFormularioReactivoConSignals()`**: carga diferida por viewport/interacción/idle con estados `placeholder`/`loading`/`error` y formularios reactivos por campo (inspirados en Angular Signals).

---

### 12. CRUD Multi-Categoría, Fullstack Express+ORM y Herramientas Dev (`crudCategorias.js`, `fullstackYDevtools.js`)

- **`crearGestorCrudMultiCategoria()` + `crearGestorEstrategiaPorVista()`**: CRUD completo multi-categoría con control granular de estrategia de render por ruta.
- **`crearAccionServidorExpress()` + `crearRecursoFetchControlado()`**: Server Actions con diferenciación explícita entre petición manual por clic vs carga automática, más `analizarSaludDocumentacionMita()`, `calcularRecomendacionSemVer()`, `crearGestorBitacoraPorHora()` y `PALETAS_CSS3_MITA`.

---

### 13. Optimización de Empaquetado NPM (`package.json`)

- Inclusión explícita de `bin/` (`npx mita`), `types/index.d.ts` y `skills/reactivity-diagnostics/SKILL.md` en `"files"`.
- Exclusión de assets pesados no utilizados (`src/svg/**`) y pruebas internas (`src/**/*.test.js`), reduciendo el tarball NPM en ~85%.

---

### 14. Ciclo de Vida Completo `MitaElement` + Async Graph (`Solid 2.0`, `Angular 20`, `React 19`, `Vue Vapor`, `Qwik`)

- **`MitaElement` unificado y legible:** orden garantizado `alCrear()` → `alAntesDeRenderizar()` → `render()` (con Error Boundary `fallbackUI`/`alError`) → `alMontar()` → `alCambiarProp()` / `alCambiarAtributo()` → `alActualizar()` → Auto-Limpieza + `alDesmontar()`, más `this.vincularTexto()`, `this.solicitarActualizacion()` y `this.obtenerCicloDeVida()`.
- **`src/core/asyncGraph.js`:** `crearMemoAsincrono()` (Solid 2.0 Async Graph + cancelación de race conditions + `LONG_HOLD`), `crearEstadoVinculado()` (Angular 20 `linkedSignal`), `crearEstadoOptimistaConRollback()` (React 19 / Solid 2.0), `crearFuncionServidor()`, `crearFuncionServidorEnVivo()` (`live()` `async function*` SSE), `definirEstrategiaRenderRuta()` / `cambiarEstrategiaRender()` en 1 línea (`CSR`, `SSR`, `SSG`, `HYBRID`, `RESUMABLE`) y `emitirDiagnosticoAgente()` con Agent Repair Guide `skills/reactivity-diagnostics/SKILL.md`.
- **Documentación Nueva:** `GUIA_CICLO_DE_VIDA_Y_SOLID2_ASYNC_GRAPH_2026-11-23.md`, `GUIA_EXPRESS_ROUTING_DATA_FETCHING_Y_ALIAS_FOOD_SHOW_2026-11-23.md` y `GUIA_GIT_FLOW_PR_GH_CLI_Y_RELEASE_ECOSISTEMA_2026-11-23.md`.

---

### 15. `sinRastrear()` (`untrack`), Corrección de Bucle `LONG_HOLD`, Router sin `EnvironmentTeardownError` y Referencia estilo `react.dev/reference/react`

- **`sinRastrear(fn)` en `src/core/signals.js`:** permite leer/mutar estados internos dentro de `crearEfecto()` sin auto-suscribirse (equivalente a `untrack()` de SolidJS).
- **Fix Crítico en `crearMemoAsincrono()`:** al envolver los `estado.patch()` internos en `sinRastrear()`, se eliminó el bucle de re-ejecución cuando `timerLongHold` marcaba `esperaProlongada: true`.
- **Auto-Documentación Categorizada (`scripts/auto-docs.js`) + Glosario A–Z:** `AUTO_API_REFERENCIA.md` ahora agrupa los 22 módulos por categorías estilo `react.dev/reference/react` con mapa rápido de equivalencias, sección **Para Profundizar** y nueva guía `REFERENCIA_COMPLETA_REACT_A_MITADOM_GLOSARIO_Y_PROFUNDIZACION_2026-11-23.md`.
- **Code Splitting Vite 8 / Rolldown (Cero Warnings `> 500 kB`):** documentado el patrón de carga diferida + `rolldownOptions.output.codeSplitting` + verificación automática `test:bundle` sin alterar `chunkSizeWarningLimit`.
- **Subpath Exports + Consola Limpia en Tests/Prod + CI GitHub Actions:** exportados `mita-dom/signals`, `mita-dom/async`, `mita-dom/rust`, `mita-dom/ssr`, `mita-dom/props`, `mita-dom/element`, `mita-dom/ui` y `mita-dom/devtools`; logs de `crearEstadoLocal`/`crearEstadoGlobal` silenciados automáticamente en test/CI/producción (opt-in `{ debug: true }`); añadido `.github/workflows/ci.yml`.
- **Vite 8 Oxc Nativo (`[PLUGIN_TIMINGS]`):** documentado por qué cambiar `minify: 'terser'` → `minify: true` (Oxc en Rust) y activar `@vitejs/plugin-legacy` bajo demanda (`MITA_LEGACY=true`) acelera el build y elimina el aviso de callbacks JS lentos.

---

<!-- Fuente: changelogs/2026-09-08-v2.6.0.md -->
# v2.6.0 (2026-09-08) - "Titanium Core: Profiler & Resilience"

## 🚀 Nuevas Funcionalidades (Features)
- **Patrón "Result" Nativo (Rust/Go style):** Hemos introducido `mitaResult` para manejar el flujo asíncrono y síncrono de los ciclos de vida del Web Component sin depender de frágiles `try/catch`. Ahora tu DOM no explotará si un componente falla al renderizar.
- **Error Boundaries Robustos:** Los componentes ahora interceptan automáticamente fallos de renderizado aislando la vista fallida en un `Fallback UI` inyectado en Shadow DOM sin tumbar toda tu SPA.
- **Mita Telemetry & Local Profiler:** 
  - Se agregó soporte para batching de telemetría de rendimiento y errores en `localStorage` con huella "Zero-Network" para no afectar usuarios con conexiones 3G.
  - Nuevo comando en consola `mita.profile()`: Diagnostica rápidamente interacciones lentas (>50ms) y cuellos de botella en la renderización de la SPA.
- **Event Delegation Automático:** MitaDOM ahora mide silenciosamente cada click y evento del DOM, permitiendo detectar cuellos de botella reales sin modificar tu código fuente (solo disponible al importar `telemetry`).

## 🛠️ Correcciones y Mejoras de DX (Fixes & Chores)
- **Linter Integrado (DX):** Agregados `console.warn` inteligentes si MitaDOM detecta anti-patrones como abuso de `innerHTML` o renders por debajo de 50ms repetitivos.
- **Limpieza Interna:** Removidas las referencias huérfanas como `options` en la sobrecarga prohibida de `attachShadow()`.
- **Simplificación del Fallback UI:** Se eliminó el botón "Copiar Error" del fallback por defecto para mantener la ligereza del Framework (<7kB gzip).
- Mejorada la advertencia nativa que prohíbe el uso de `Shadow DOM` para mantener la Triada de CSS (Light DOM + `@scope`).

## ⚠️ Notas de Actualización
No hay "Breaking Changes" directos en la API de exportación (se mantiene compatibilidad hacia atrás), pero el comportamiento por defecto de errores asíncronos no capturados dentro de componentes mutará silenciosamente a una vista *Fallback* en lugar de crashear el stack trace de la app.

---

<!-- Fuente: changelogs/2026-09-08-v2.5.3.md -->
# 📝 Registro de Cambios - v2.5.3 (2026-09-08)

## 🚀 Novedades (Production Ready)
- Refactorización de la Documentación (División Aprende vs Referencia).
- Nuevo Profiler de Interacción: Medición de Latencia de Botones (INP).
- Sistema de Control de Acceso Granular (Vistas Ocultas).
- Nuevos Componentes UI: `<mita-code-editor>` y `<mita-loader>`.

## 🐛 Corrección de Errores (Codebase Fixes)
- [Router] Corregido error crítico de bloqueo al fallar la carga lazy de chunks.
- [MitaElement] Integración de `try/catch` para Error Boundaries locales y prevención de caída del DOM tree.
- [Profiler] Optimización de almacenamiento en `estadoProfiler` para separar `renderizados` de `interacciones` y evitar saturación de memoria.

## 🛠️ Modificaciones Arquitectónicas
- Migración de `ComputedSignal` a `SignalDerivado` para mejorar claridad semántica.
- Re-estructuración del directorio de `docs/` copiando los estándares de la industria.

---
*Generado automáticamente mediante `npm run changelog`*

---

<!-- Fuente: changelogs/2026-08-26-v2.5.2.md -->
# 📝 Registro de Cambios - v2.5.2 (2026-08-26)

## 🚀 Novedades (Production Ready)
- Refactorización de la Documentación (División Aprende vs Referencia).
- Nuevo Profiler de Interacción: Medición de Latencia de Botones (INP).
- Sistema de Control de Acceso Granular (Vistas Ocultas).
- Nuevos Componentes UI: `<mita-code-editor>` y `<mita-loader>`.

## 🐛 Corrección de Errores (Codebase Fixes)
- [Router] Corregido error crítico de bloqueo al fallar la carga lazy de chunks.
- [MitaElement] Integración de `try/catch` para Error Boundaries locales y prevención de caída del DOM tree.
- [Profiler] Optimización de almacenamiento en `estadoProfiler` para separar `renderizados` de `interacciones` y evitar saturación de memoria.

## 🛠️ Modificaciones Arquitectónicas
- Migración de `ComputedSignal` a `SignalDerivado` para mejorar claridad semántica.
- Re-estructuración del directorio de `docs/` copiando los estándares de la industria.

---
*Generado automáticamente mediante `npm run changelog`*

---

<!-- Fuente: changelogs/2026-08-26-v2.5.0.md -->
# 📝 Registro de Cambios - v2.5.0 (2026-08-26)

## 🚀 Novedades (Production Ready)
- Refactorización de la Documentación (División Aprende vs Referencia).
- Nuevo Profiler de Interacción: Medición de Latencia de Botones (INP).
- Sistema de Control de Acceso Granular (Vistas Ocultas).
- Nuevos Componentes UI: `<mita-code-editor>` y `<mita-loader>`.

## 🐛 Corrección de Errores (Codebase Fixes)
- [Router] Corregido error crítico de bloqueo al fallar la carga lazy de chunks.
- [MitaElement] Integración de `try/catch` para Error Boundaries locales y prevención de caída del DOM tree.
- [Profiler] Optimización de almacenamiento en `estadoProfiler` para separar `renderizados` de `interacciones` y evitar saturación de memoria.

## 🛠️ Modificaciones Arquitectónicas
- Migración de `ComputedSignal` a `SignalDerivado` para mejorar claridad semántica.
- Re-estructuración del directorio de `docs/` copiando los estándares de la industria.

---
*Generado automáticamente mediante `npm run changelog`*

---

<!-- Fuente: changelogs/2026-06-14-v2.3.0.md -->
# 📝 Registro de Cambios - v2.3.0 (2026-06-14)

## 🚀 Novedades (Production Ready)
- Refactorización de la Documentación (División Aprende vs Referencia).
- Nuevo Profiler de Interacción: Medición de Latencia de Botones (INP).
- Sistema de Control de Acceso Granular (Vistas Ocultas).
- Nuevos Componentes UI: `<mita-code-editor>` y `<mita-loader>`.

## 🐛 Corrección de Errores (Codebase Fixes)
- [Router] Corregido error crítico de bloqueo al fallar la carga lazy de chunks.
- [MitaElement] Integración de `try/catch` para Error Boundaries locales y prevención de caída del DOM tree.
- [Profiler] Optimización de almacenamiento en `estadoProfiler` para separar `renderizados` de `interacciones` y evitar saturación de memoria.

## 🛠️ Modificaciones Arquitectónicas
- Migración de `ComputedSignal` a `SignalDerivado` para mejorar claridad semántica.
- Re-estructuración del directorio de `docs/` copiando los estándares de la industria.

---
*Generado automáticamente mediante `npm run changelog`*
